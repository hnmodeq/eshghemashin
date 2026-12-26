import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { cars, listings, listingCar, listingTrim } from '../data/cars'
import ListingCard from '../components/ListingCard'

function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-[24px] font-medium tracking-tight text-white">{title}</h2>
      {sub && <p className="mt-0.5 text-[12px] text-slate-500">{sub}</p>}
    </div>
  )
}

const byId = (id: string) => listings.find((l) => l.id === id)!
const bySlug = (slug: string) => listings.filter((l) => l.carSlug === slug)
const pick = (ids: string[]) => ids.map(byId).filter(Boolean)

export default function Home() {
  const [query, setQuery] = useState('')
  const searching = query.trim().length > 0

  const shown = useMemo(() => {
    if (!searching) return listings.filter((l) => l.tags.includes('new'))
    const q = query.trim()
    return listings.filter((l) => {
      const car = listingCar(l)
      const trim = listingTrim(l)
      return `${car.name} ${trim.name} ${l.city} ${l.seller.name}`.includes(q)
    })
  }, [query, searching])

  const featured1 = byId('l4')
  const featured2 = byId('l5')
  const drops = listings.filter((l) => l.tags.includes('drop'))
  const lowkm = listings.filter((l) => l.tags.includes('lowkm')).slice(0, 3)
  const classics = bySlug('peugeot-405')
  const hatchbacks = bySlug('peugeot-207').slice(0, 3)
  const sedans = pick(['l6', 'l10', 'l14'])
  const peugeotMix = pick(['l13', 'l7', 'l2'])
  const denaAll = bySlug('dena-plus')
  const taraAll = pick(['l3', 'l4', 'l10'])

  const scrollToListings = () =>
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const grid = (list: typeof listings) => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {list.map((l) => (
        <ListingCard key={l.id} listing={l} />
      ))}
    </div>
  )

  return (
    <div>
      {/* ============ HERO (کلون مرجع: تیتر وسط‌چین + سرچ کپسولی) ============ */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-140px] h-80 w-[760px] -translate-x-1/2 rounded-full bg-emerald-300/[0.07] blur-[110px]" />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-14 text-center sm:pt-16">
          <p className="text-[11px] font-bold tracking-[0.35em] text-slate-500">
            ایران | خرید و فروش خودروهای داخلی
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">ماشین‌های داخلی</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-slate-400">
            پژو ۲۰۷، پژو ۴۰۵، دنا پلاس و تارا — مشخصات کامل هر تیپ و تاریخچهٔ هر خودرو، در یک نمایشگاه
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              scrollToListings()
            }}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] p-1.5 pl-1.5 pr-4 backdrop-blur transition focus-within:border-white/35"
          >
            <span className="shrink-0 text-slate-400">🔍</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در آگهی‌ها… مثلاً تارا یا تهران"
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
            <button type="submit" className="btn-solid shrink-0 !px-5 !py-2 !text-[13px]">
              جستجو
            </button>
          </form>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {['همه آگهی‌ها', ...cars.map((c) => c.name), 'تهران'].map((label) => {
              const active = label === 'همه آگهی‌ها' ? !searching : query === label
              return (
                <button
                  key={label}
                  onClick={() => {
                    setQuery(label === 'همه آگهی‌ها' ? '' : label)
                    scrollToListings()
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                    active
                      ? 'border-white bg-white text-slate-900'
                      : 'border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ SECTIONS ============ */}
      <div className="mx-auto max-w-6xl space-y-14 px-4 pb-20 pt-8 sm:px-6">
        {/* New arrivals */}
        <section id="listings" className="scroll-mt-24">
          <SectionHead
            title={searching ? `نتایج جستجو برای «${query.trim()}»` : 'تازه‌ترین آگهی‌ها'}
            sub={searching ? `${shown.length} آگهی پیدا شد` : undefined}
          />
          {shown.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-3xl">🔍</p>
              <p className="mt-3 font-bold text-white">آگهی‌ای پیدا نشد</p>
              <p className="mt-1 text-sm text-slate-500">عبارت دیگری امتحان کن؛ مثلاً نام مدل یا شهر.</p>
              <button onClick={() => setQuery('')} className="btn-pill mt-4">
                مشاهده همه آگهی‌ها
              </button>
            </div>
          ) : (
            grid(shown)
          )}
        </section>

        {/* Featured #1 */}
        <section>
          <SectionHead title="ویژه" />
          <ListingCard listing={featured1} wide />
        </section>

        {/* Price drop */}
        <section>
          <SectionHead title="کاهش قیمت" sub="آگهی‌هایی که تازه ارزان‌تر شدن" />
          {grid(drops)}
        </section>

        {/* Low mileage */}
        <section>
          <SectionHead title="کم‌کارکرد" sub="خشک و کم‌استهلاک، مثل روز اول" />
          {grid(lowkm)}
        </section>

        {/* Featured #2 */}
        <section>
          <SectionHead title="ویژه" />
          <ListingCard listing={featured2} wide />
        </section>

        {/* Studio banner */}
        <section>
          <div className="card group grid overflow-hidden rounded-2xl md:grid-cols-[1fr_1.35fr]">
            <div className="order-2 flex flex-col justify-center p-7 md:order-1">
              <span className="chip w-fit !border-accent/40 !bg-accent/15 !text-accent-soft">🎨 استودیو سفارشی‌سازی</span>
              <h3 className="mt-4 text-2xl font-black leading-snug text-white">
                ماشینت رو
                <br />
                به سبک خودت بساز
              </h3>
              <p className="mt-3 max-w-sm text-[13px] leading-7 text-slate-400">
                رنگ براق، متالیک و مشکی مات، رینگ‌های اسپرت و توری و شیشه دودی — زنده روی عکس واقعی
                ماشین اعمال می‌شه و همون لحظه می‌بینی چه شکلی می‌شه!
              </p>
              <div>
                <Link to="/studio" className="btn-red mt-5 !px-6 !py-2.5">
                  شروع سفارشی‌سازی ←
                </Link>
              </div>
            </div>
            <div className="relative order-1 min-h-56 bg-[radial-gradient(ellipse_75%_90%_at_50%_66%,rgba(255,255,255,0.08),transparent_70%)] md:order-2 md:min-h-full">
              <img
                src="/cars/peugeot-207-cut.png"
                alt="پژو ۲۰۷"
                className="absolute inset-0 h-full w-full object-contain p-8 drop-shadow-[0_22px_28px_rgba(0,0,0,0.65)] transition duration-700 group-hover:scale-[1.03]"
                style={{ objectPosition: 'center 58%' }}
              />
              <span className="absolute bottom-4 right-4 rounded-lg bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                پژو ۲۰۷ — آمادهٔ کاستوم 🔥
              </span>
            </div>
          </div>
        </section>

        {/* Classic */}
        <section>
          <SectionHead title="کلاسیک‌های ماندگار" sub="پژو ۴۰۵؛ افسانهٔ جاده‌های ایران" />
          {grid(classics)}
        </section>

        {/* Hatchbacks */}
        <section>
          <SectionHead title="هاچ‌بک‌ها" sub="کوچک، چابک و جوان‌پسند" />
          {grid(hatchbacks)}
        </section>

        {/* National sedans */}
        <section>
          <SectionHead title="سدان‌های ملی" sub="دنا پلاس و تارا" />
          {grid(sedans)}
        </section>

        {/* Peugeot */}
        <section>
          <SectionHead title="پژو" />
          {grid(peugeotMix)}
        </section>

        {/* Dena Plus */}
        <section>
          <SectionHead title="دنا پلاس" />
          {grid(denaAll)}
        </section>

        {/* Tara */}
        <section>
          <SectionHead title="تارا" />
          {grid(taraAll)}
        </section>
      </div>
    </div>
  )
}
