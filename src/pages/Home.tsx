import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cars, listings, priceFa, faNum } from '../data/cars'
import ListingCard from '../components/ListingCard'

function preload(carSlug: string) {
  for (const id of ['white', 'black', 'titanium']) {
    const img = new Image()
    img.src = `/cars/photos/${carSlug}-${id}.jpg`
  }
}

export default function Home() {
  const [featSlug, setFeatSlug] = useState('peugeot-207')
  const [featColor, setFeatColor] = useState(0)
  const [showAll, setShowAll] = useState(false)

  const featCar = cars.find((c) => c.slug === featSlug) ?? cars[0]
  const featPaint = featCar.colors[featColor] ?? featCar.colors[0]

  useEffect(() => {
    preload(featSlug)
  }, [featSlug])

  const visibleListings = showAll ? listings : listings.slice(0, 9)

  return (
    <div>
      {/* ===== hero ===== */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <span className="chip !border-accent/40 !bg-accent/10 !text-accent-soft">🚗 نمایشگاه ماشین‌های ملی ایران</span>
            <h1 className="mt-4 font-display text-5xl leading-[1.15] text-white sm:text-6xl">
              ماشینت رو با
              <span className="block bg-gradient-to-l from-accent to-accent-soft bg-clip-text text-transparent">
                رنگ واقعی
              </span>
              خودش ببین
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-8 text-slate-400">
              پژو ۲۰۷، پژو ۴۰۵، دنا پلاس و تارا — هر ماشین در سه رنگ کارخانه‌ای با عکس واقعی خودش.
              روی هر رنگ کلیک کن، عکس واقعی‌ش رو ببین و توی استودیو کاستومش کن.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#listings" className="btn-primary !px-6 !py-3">مشاهده آگهی‌ها ↓</a>
              <Link to="/studio" className="btn-ghost !px-6 !py-3">🎨 ورود به استودیو</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-center">
              <div>
                <p className="font-display text-2xl text-white">{faNum(4)}</p>
                <p className="text-[11px] text-slate-500">ماشین محبوب ملی</p>
              </div>
              <div>
                <p className="font-display text-2xl text-white">{faNum(3)}×{faNum(4)}</p>
                <p className="text-[11px] text-slate-500">عکس رنگ واقعی</p>
              </div>
              <div>
                <p className="font-display text-2xl text-white">{faNum(6)}</p>
                <p className="text-[11px] text-slate-500">رینگ واقعی بازار</p>
              </div>
              <div>
                <p className="font-display text-2xl text-white">{faNum(listings.length)}</p>
                <p className="text-[11px] text-slate-500">آگهی فروش تازه</p>
              </div>
            </div>
          </div>

          {/* interactive showcase */}
          <div className="panel overflow-hidden">
            <div className="relative">
              <img
                key={featPaint.src}
                src={featPaint.src}
                alt={`${featCar.name} ${featPaint.name}`}
                draggable={false}
                className="fade-in aspect-[2/1] w-full object-cover"
              />
              <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                {featCar.name} — {featPaint.name}
              </span>
              <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1.5 text-[11px] font-extrabold text-white shadow-glow">
                عکس واقعی
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 p-3">
              <div className="flex gap-1.5">
                {cars.map((c) => (
                  <button
                    key={c.slug}
                    onClick={() => { setFeatSlug(c.slug); setFeatColor(0) }}
                    className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                      c.slug === featSlug
                        ? 'bg-white text-slate-900'
                        : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="ms-auto flex items-center gap-1.5">
                {featCar.colors.map((p, i) => (
                  <button
                    key={p.id}
                    title={p.name}
                    onClick={() => setFeatColor(i)}
                    className={`h-9 w-9 rounded-full border-2 transition ${
                      i === featColor
                        ? 'scale-110 border-accent shadow-[0_0_0_3px_rgba(255,106,0,0.35)]'
                        : 'border-white/25 hover:scale-105 hover:border-white/50'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                  />
                ))}
                <span className="ms-1 text-[12px] font-bold text-slate-300">{featPaint.name}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== cars ===== */}
      <section id="cars" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-white sm:text-4xl">ماشین‌ها</h2>
            <p className="mt-1.5 text-sm text-slate-400">چهار ستارهٔ جاده‌های ایران — روی هرکدوم کلیک کن، رنگ‌های واقعی‌ش رو ببین.</p>
          </div>
          <Link to="/studio" className="btn-ghost !py-2 text-sm">🎨 کاستوم در استودیو</Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cars.map((car) => {
            const minPrice = Math.min(...car.trims.map((t) => t.price))
            return (
              <article key={car.slug} className="panel group overflow-hidden transition hover:border-accent/50">
                <Link to={`/car/${car.slug}`} className="block">
                  <div className="relative bg-gradient-to-b from-ink-600 via-ink-800 to-ink-900 px-4 pt-6">
                    <img
                      src={car.darkPhoto}
                      alt={car.name}
                      loading="lazy"
                      draggable={false}
                      className="aspect-[16/9] w-full object-contain transition duration-500 group-hover:scale-[1.05]"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                      {car.bodyStyle === 'hatchback' ? 'هاچ‌بک' : 'سدان'}
                    </span>
                  </div>
                </Link>
                <div className="p-4">
                  <Link to={`/car/${car.slug}`} className="transition hover:text-accent-soft">
                    <h3 className="font-display text-xl text-white">{car.name}</h3>
                  </Link>
                  <p className="mt-1 truncate text-[12px] text-slate-400">{car.tagline}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="flex gap-1">
                      {car.colors.map((p) => (
                        <span
                          key={p.id}
                          title={p.name}
                          className="inline-block h-4 w-4 rounded-full border border-white/25"
                          style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                        />
                      ))}
                    </span>
                    <span className="text-[11px] text-slate-500">از <b className="text-slate-200">{priceFa(minPrice)}</b></span>
                  </div>
                  <Link to={`/car/${car.slug}`} className="btn-primary mt-4 w-full !py-2.5">
                    مشاهده و رنگ‌ها ←
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* ===== features ===== */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: '📸', title: 'عکس واقعی هر رنگ', desc: 'سفید، مشکی آبنوس و نقره‌ای تیتانیوم — هر رنگ، عکس واقعی خودِ ماشینه؛ نه رنگ دیجیتالی.' },
            { icon: '🛞', title: 'رینگ‌های واقعی بازار', desc: 'شش مدل رینگ پرفروش بازار ایران با عکس واقعی و قیمت دست کامل تقریبی.' },
            { icon: '📋', title: 'مشخصات و تاریخچه کامل', desc: 'مشخصات فنی همه تیپ‌ها، امکانات و داستان ورود هر ماشین به ایران.' },
          ].map((f) => (
            <div key={f.title} className="panel p-5">
              <span className="text-3xl">{f.icon}</span>
              <h3 className="mt-3 text-[15px] font-extrabold text-white">{f.title}</h3>
              <p className="mt-1.5 text-[13px] leading-7 text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== listings ===== */}
      <section id="listings" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-white sm:text-4xl">آگهی‌های فروش</h2>
            <p className="mt-1.5 text-sm text-slate-400">عکس هر آگهی، ماشینِ همون رنگه — سفید رو سفید، مشکی رو مشکی ببین.</p>
          </div>
          <button onClick={() => setShowAll((v) => !v)} className="btn-ghost !py-2 text-sm">
            {showAll ? 'نمایش کمتر ↑' : `همه آگهی‌ها (${faNum(listings.length)}) ↓`}
          </button>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleListings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-accent-deep via-accent to-accent-soft p-8 shadow-glow sm:p-10">
          <span className="pointer-events-none absolute -left-6 -top-10 select-none text-[11rem] opacity-20">🎨</span>
          <h2 className="relative font-display text-3xl text-white sm:text-4xl">ترکیب رویایی‌ت رو بساز</h2>
          <p className="relative mt-2 max-w-xl text-[14px] leading-8 text-white/85">
            رنگ واقعی ماشین + رینگ واقعی بازار + اسم ترکیب خودت؛ خروجی PNG بگیر و ذخیره کن.
          </p>
          <Link to="/studio" className="btn relative mt-5 bg-white !px-7 !py-3 text-accent-deep shadow-card transition hover:brightness-95">
            شروع کاستوم ←
          </Link>
        </div>
      </section>
    </div>
  )
}
