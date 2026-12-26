import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { cars, getCar, listings, priceFa, faNum } from '../data/cars'
import ListingCard from '../components/ListingCard'

const SPECS: { key: keyof (typeof cars)[0]['trims'][0]; label: string }[] = [
  { key: 'engine', label: 'موتور' },
  { key: 'displacement', label: 'حجم موتور' },
  { key: 'power', label: 'حداکثر قدرت' },
  { key: 'torque', label: 'حداکثر گشتاور' },
  { key: 'transmission', label: 'گیربکس' },
  { key: 'topSpeed', label: 'حداکثر سرعت' },
  { key: 'zeroHundred', label: 'شتاب ۰ تا ۱۰۰ کیلومتر' },
  { key: 'fuel', label: 'سوخت' },
  { key: 'consumption', label: 'مصرف سوخت ترکیبی' },
  { key: 'weight', label: 'وزن خالص' },
]

export default function CarDetail() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const car = slug ? getCar(slug) : undefined

  const initialTrim = Math.min(
    Math.max(0, parseInt(params.get('trim') ?? '0', 10) || 0),
    (car?.trims.length ?? 1) - 1,
  )
  const [trimIdx, setTrimIdx] = useState(initialTrim)
  const [colorIdx, setColorIdx] = useState(0)

  // preload the other real color photos for instant swapping
  useEffect(() => {
    if (!car) return
    for (const c of car.colors) {
      const img = new Image()
      img.src = c.src ?? ''
    }
  }, [car])

  const relatedListings = useMemo(
    () => (car ? listings.filter((l) => l.carSlug === car.slug) : []),
    [car],
  )

  if (!car) return <Navigate to="/" replace />

  const trim = car.trims[trimIdx]
  const listingForTrim = relatedListings.find((l) => l.trimIndex === trimIdx) ?? relatedListings[0]
  const paint = car.colors[colorIdx] ?? car.colors[0]
  const similar = listings.filter((l) => l.carSlug !== car.slug).slice(0, 3)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500">
        <Link to="/" className="transition hover:text-white">خانه</Link>
        <span>‹</span>
        <a href="/#listings" className="transition hover:text-white">آگهی‌ها</a>
        <span>‹</span>
        <span className="font-bold text-slate-200">{car.name}</span>
      </nav>

      {/* title */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">{car.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400">
            <span>📍 {listingForTrim?.city ?? 'تهران'}</span>
            <span>·</span>
            <span>{car.tagline}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip">🌍 مبدأ: {car.origin}</span>
            <span className="chip">🧬 خانواده: {car.family}</span>
            <span className="chip">📅 در ایران: {car.yearsInIran}</span>
          </div>
        </div>
        <Link to={`/studio?car=${car.slug}`} className="btn-primary !px-5 !py-2.5">
          🎨 کاستوم کن
        </Link>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        {/* ===== main column ===== */}
        <div className="space-y-6">
          {/* real color gallery */}
          <div className="panel overflow-hidden">
            <div className="relative">
              <img
                key={paint.src}
                src={paint.src}
                alt={`${car.name} ${paint.name}`}
                draggable={false}
                className="fade-in aspect-[2/1] w-full object-cover"
              />
              <span className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                {car.name} — {paint.name}
              </span>
              <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1.5 text-[11px] font-extrabold text-white shadow-glow">
                عکس واقعی
              </span>
              {/* color pills */}
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 px-3">
                {car.colors.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => setColorIdx(i)}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-extrabold backdrop-blur transition ${
                      i === colorIdx
                        ? 'bg-accent text-white shadow-glow'
                        : 'bg-black/60 text-white hover:bg-black/80'
                    }`}
                  >
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/50"
                      style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                    />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            {/* thumbnails */}
            <div className="grid grid-cols-3 gap-2 p-3">
              {car.colors.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setColorIdx(i)}
                  className={`overflow-hidden rounded-xl transition ${
                    i === colorIdx ? 'ring-2 ring-accent ring-offset-2 ring-offset-ink-800' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={p.src} alt={p.name} loading="lazy" draggable={false} className="aspect-[2/1] w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
              <span className="text-xs text-slate-500">
                رنگ بدنه: <b className="text-slate-200">{paint.name}</b> — عکس واقعی همین رنگ
              </span>
              <Link to={`/studio?car=${car.slug}`} className="btn-ghost ms-auto !px-3.5 !py-1.5 !text-[12px]">
                🎨 مشاهده رنگ‌ها در استودیو ←
              </Link>
            </div>
          </div>

          {/* description */}
          <div className="panel p-6">
            <h2 className="font-display text-2xl text-white">دربارهٔ این خودرو</h2>
            <p className="mt-3 text-[15px] leading-9 text-slate-300">{car.description}</p>
            <ul className="mt-4 grid gap-2 text-sm text-slate-300 sm:grid-cols-3">
              {car.highlights.map((h) => (
                <li key={h} className="flex gap-2 rounded-2xl bg-white/[0.03] px-3 py-2.5">
                  <span className="text-accent-soft">✦</span>
                  <span className="leading-6">{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* specs per trim */}
          <div className="panel p-6">
            <h2 className="font-display text-2xl text-white">مشخصات کامل تیپ‌ها</h2>
            <p className="mt-1 text-sm text-slate-500">تیپ موردنظرت را انتخاب کن؛ همهٔ مشخصات فنی‌اش اینجاست.</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {car.trims.map((t, i) => (
                <button
                  key={t.name}
                  onClick={() => setTrimIdx(i)}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                    i === trimIdx
                      ? 'bg-white text-slate-900'
                      : 'border border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-xl font-extrabold text-white">{trim.name}</h3>
              <span className="text-sm text-slate-500">{trim.subtitle}</span>
            </div>

            <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {SPECS.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between gap-4 border-b border-white/5 py-3 text-sm">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="text-left font-bold text-slate-100">{trim[key]}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <h4 className="text-sm font-extrabold text-white">امکانات و آپشن‌ها</h4>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {trim.features.map((f) => (
                  <li key={f} className="chip !py-1.5 !text-[12px]">
                    <span className="text-emerald-400">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* history */}
          <div className="panel p-6" id="history">
            <h2 className="font-display text-2xl text-white">تاریخچهٔ {car.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              از بدو تولد در {car.origin.split('—')[0].trim()} تا رسیدن به جاده‌های ایران.
            </p>
            <div className="relative mt-6">
              <span className="absolute bottom-2 right-[19px] top-2 w-px bg-gradient-to-b from-accent via-white/15 to-transparent" />
              <div className="space-y-4">
                {car.history.map((ev, i) => (
                  <div key={`${ev.year}-${i}`} className="relative flex gap-4">
                    <span className="z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-accent bg-ink-800 text-[13px] font-black text-accent-soft">
                      {i + 1}
                    </span>
                    <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20">
                      <span className="inline-block rounded-md bg-accent/15 px-2.5 py-1 text-xs font-black text-accent-soft">{ev.year}</span>
                      <h3 className="mt-2 font-extrabold text-white">{ev.title}</h3>
                      <p className="mt-1 text-sm leading-7 text-slate-400">{ev.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ===== aside ===== */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          <div className="panel p-5">
            <p className="text-xs font-bold text-slate-500">قیمت {trim.name}</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
              {listingForTrim?.trimIndex === trimIdx && listingForTrim.oldPrice && (
                <span className="text-sm text-slate-500 line-through">{priceFa(listingForTrim.oldPrice)}</span>
              )}
              <span className="text-2xl font-black tracking-tight text-white">{priceFa(trim.price)}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">قیمت بازار آزاد — حدود {faNum(trim.price)} تومان</p>
            <a href="tel:+982191009100" className="btn bg-white mt-4 w-full !rounded-2xl !py-3 text-slate-900 shadow-card transition hover:bg-slate-200 active:scale-[0.98]">
              📞 تماس با فروشنده
            </a>
            <Link to={`/studio?car=${car.slug}`} className="btn-primary mt-2 w-full !rounded-2xl !py-3">
              🎨 این ماشین را کاستوم کن
            </Link>
            <p className="mt-3 text-center text-[11px] leading-5 text-slate-500">
              ⚠️ معامله را پس از کارشناسی و به‌صورت حضوری انجام دهید.
            </p>
          </div>

          {listingForTrim && (
            <div className="panel p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-accent font-black text-white">
                  {listingForTrim.seller.name.charAt(0)}
                </span>
                <div>
                  <p className="font-extrabold leading-6 text-white">{listingForTrim.seller.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {listingForTrim.seller.type === 'pro' ? 'فروشنده حرفه‌ای' : 'فروشنده شخصی'}
                    {listingForTrim.seller.rating && ` · ★ ${listingForTrim.seller.rating.toLocaleString('fa-IR')} (${faNum(listingForTrim.seller.reviews ?? 0)} دیدگاه)`}
                  </p>
                </div>
              </div>
              <p className="mt-3 truncate text-xs text-slate-500">📍 {listingForTrim.seller.address}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white/[0.04] px-2 py-2">
                  <p className="font-extrabold text-white">{listingForTrim.year}</p>
                  <p className="text-slate-500">سال ساخت</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] px-2 py-2">
                  <p className="font-extrabold text-white">{faNum(listingForTrim.km)} کیلومتر</p>
                  <p className="text-slate-500">کارکرد</p>
                </div>
              </div>
            </div>
          )}

          <div className="panel p-5">
            <h3 className="text-sm font-extrabold text-white">مشخصات کلی {car.name}</h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              {car.summary.map((s) => (
                <div key={s.label} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                  <dt className="text-slate-500">{s.label}</dt>
                  <dd className="font-bold text-slate-100">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      {/* similar ads */}
      <section className="mt-12">
        <h2 className="font-display text-3xl text-white">آگهی‌های مشابه</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {similar.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>
    </div>
  )
}
