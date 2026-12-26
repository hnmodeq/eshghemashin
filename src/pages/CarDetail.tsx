import { useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { cars, getCar, listings, priceFa, faNum } from '../data/cars'
import ListingCard from '../components/ListingCard'
import PaintedCar from '../components/PaintedCar'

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
  const [paintIdx, setPaintIdx] = useState(0)

  const relatedListings = useMemo(
    () => (car ? listings.filter((l) => l.carSlug === car.slug) : []),
    [car],
  )

  if (!car) return <Navigate to="/" replace />

  const trim = car.trims[trimIdx]
  const listingForTrim = relatedListings.find((l) => l.trimIndex === trimIdx) ?? relatedListings[0]
  const paint = car.colors[paintIdx] ?? car.colors[0]
  const finishCw = car.colorways[paintIdx] ?? car.colorways[0]
  const paintGloss = finishCw.finish === 'matte' ? 0.1 : finishCw.finish === 'metallic' ? 0.5 : 0.82
  const paintMetallic = finishCw.finish === 'metallic' ? 0.7 : 0.12
  const similar = listings.filter((l) => l.carSlug !== car.slug).slice(0, 3)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500">
        <Link to="/" className="transition hover:text-white">خانه</Link>
        <span>‹</span>
        <Link to="/#listings" className="transition hover:text-white">آگهی‌ها</Link>
        <span>‹</span>
        <span className="font-bold text-slate-200">{car.name}</span>
      </nav>

      {/* title */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">{trim.name}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400">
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
        <Link to={`/studio?car=${car.slug}`} className="btn-red !px-5 !py-2.5">
          🎨 کاستوم کن
        </Link>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        {/* ===== main column ===== */}
        <div className="space-y-6">
          {/* live repaintable side cutout */}
          <div className="card overflow-hidden">
            <div className="relative">
              <PaintedCar car={car} hex={paint.hex} gloss={paintGloss} metallic={paintMetallic} />
              <span className="absolute right-4 top-4 rounded-md bg-black/55 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                {paint.name}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 p-3">
              {car.colors.map((p, i) => (
                <button
                  key={p.hex}
                  onClick={() => setPaintIdx(i)}
                  title={p.name}
                  className={`h-10 w-10 shrink-0 rounded-full border-2 transition ${
                    i === paintIdx
                      ? 'scale-110 border-accent shadow-[0_0_0_3px_rgba(230,57,70,0.3)]'
                      : 'border-white/25 hover:scale-105 hover:border-white/50'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                />
              ))}
              <span className="mr-2 shrink-0 text-xs text-slate-500">
                رنگ بدنه: <b className="text-slate-200">{paint.name}</b>
              </span>
              <Link to={`/studio?car=${car.slug}`} className="btn-outline ms-auto !py-1.5 !text-[12px]">
                🎨 امتحان با پالت رنگ در استودیو ←
              </Link>
            </div>
          </div>

          {/* description */}
          <div className="card p-6">
            <h2 className="text-lg font-black text-white">دربارهٔ این خودرو</h2>
            <p className="mt-3 text-[15px] leading-9 text-slate-300">{car.description}</p>
            <ul className="mt-4 grid gap-2 text-sm text-slate-300 sm:grid-cols-3">
              {car.highlights.map((h) => (
                <li key={h} className="flex gap-2 rounded-xl bg-white/[0.03] px-3 py-2.5">
                  <span className="text-accent-soft">✦</span>
                  <span className="leading-6">{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* specs per trim */}
          <div className="card p-6">
            <h2 className="text-lg font-black text-white">مشخصات کامل تیپ‌ها</h2>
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
          <div className="card p-6" id="history">
            <h2 className="text-lg font-black text-white">تاریخچهٔ {car.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              از بدو تولد در {car.origin.split('—')[0].trim()} تا رسیدن به جاده‌های ایران.
            </p>
            <div className="relative mt-6">
              <span className="absolute bottom-2 right-[19px] top-2 w-px bg-gradient-to-b from-accent via-white/15 to-transparent" />
              <div className="space-y-4">
                {car.history.map((ev, i) => (
                  <div key={`${ev.year}-${i}`} className="relative flex gap-4">
                    <span className="z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-accent bg-[#121614] text-[13px] font-black text-accent-soft">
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
          <div className="card p-5">
            <p className="text-xs font-bold text-slate-500">قیمت {trim.name}</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
              {listingForTrim?.trimIndex === trimIdx && listingForTrim.oldPrice && (
                <span className="text-sm text-slate-500 line-through">{priceFa(listingForTrim.oldPrice)}</span>
              )}
              <span className="text-2xl font-black tracking-tight text-white">{priceFa(trim.price)}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">قیمت بازار آزاد — حدود {faNum(trim.price)} تومان</p>
            <a href="tel:+982191009100" className="btn-solid mt-4 w-full !rounded-xl !py-3">
              📞 تماس با فروشنده
            </a>
            <Link to={`/studio?car=${car.slug}`} className="btn-red mt-2 w-full !rounded-xl !py-3">
              🎨 این ماشین را کاستوم کن
            </Link>
            <p className="mt-3 text-center text-[11px] leading-5 text-slate-500">
              ⚠️ معامله را پس از کارشناسی و به‌صورت حضوری انجام دهید.
            </p>
          </div>

          {listingForTrim && (
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white font-black text-slate-900">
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
                <div className="rounded-lg bg-white/[0.04] px-2 py-2">
                  <p className="font-extrabold text-white">{listingForTrim.year}</p>
                  <p className="text-slate-500">سال ساخت</p>
                </div>
                <div className="rounded-lg bg-white/[0.04] px-2 py-2">
                  <p className="font-extrabold text-white">{faNum(listingForTrim.km)} کیلومتر</p>
                  <p className="text-slate-500">کارکرد</p>
                </div>
              </div>
            </div>
          )}

          <div className="card p-5">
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
        <h2 className="text-xl font-black tracking-tight text-white">آگهی‌های مشابه</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {similar.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>
    </div>
  )
}
