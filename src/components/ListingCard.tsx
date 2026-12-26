import { useState } from 'react'
import { Link } from 'react-router-dom'
import { faNum, listingCar, listingTrim, priceFa } from '../data/cars'
import type { Listing } from '../data/cars'

function powerShort(trim: ReturnType<typeof listingTrim>): string {
  return trim.power.split('@')[0].trim()
}

function engineShort(trim: ReturnType<typeof listingTrim>): string {
  const base = trim.engine.split(' ')[0]
  const liters = trim.engine.includes('XU7')
    ? '۱.۸ لیتری'
    : trim.engine.includes('EF7')
      ? '۱.۷ لیتری'
      : '۱.۶ لیتری'
  return `${base} · ${liters}`
}

function dropPercent(l: Listing): number | null {
  if (!l.oldPrice) return null
  return Math.round((1 - l.price / l.oldPrice) * 100)
}

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill={filled ? '#fbbf24' : 'none'} stroke={filled ? '#fbbf24' : 'currentColor'} strokeWidth="1.8" strokeLinejoin="round">
    <path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.57l-5.9 3.11 1.13-6.58L2.45 9.44l6.6-.96L12 2.5z" />
  </svg>
)

const BellIcon = ({ active }: { active: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={active ? 'text-amber-300' : ''}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
)

const RotateIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
)

function SpecRows({ listing, big = false }: { listing: Listing; big?: boolean }) {
  const trim = listingTrim(listing)
  const items = [
    { v: listing.year, l: 'سال ساخت' },
    { v: powerShort(trim), l: 'قدرت' },
    { v: `${faNum(listing.km)} کیلومتر`, l: 'کارکرد' },
    { v: engineShort(trim), l: 'موتور' },
  ]
  return (
    <div className={big ? 'space-y-2.5' : 'space-y-2'}>
      {items.map((it) => (
        <div key={it.l} className={`flex items-baseline justify-between gap-3 ${big ? 'text-[13px]' : 'text-[12.5px]'}`}>
          <span className="text-slate-400">{it.l}</span>
          <span className="font-semibold text-white">{it.v}</span>
        </div>
      ))}
    </div>
  )
}

export default function ListingCard({ listing, wide = false }: { listing: Listing; wide?: boolean }) {
  const car = listingCar(listing)
  const trim = listingTrim(listing)
  const [fav, setFav] = useState(false)
  const [alert, setAlert] = useState(false)
  const pct = dropPercent(listing)

  const detailTo = `/car/${car.slug}?trim=${listing.trimIndex}`
  const studioTo = `/studio?car=${car.slug}`

  const starBtn = (
    <button
      onClick={() => setFav((f) => !f)}
      aria-label="نشان‌کردن"
      className="shrink-0 rounded-full p-1 text-slate-400 transition hover:text-amber-300"
    >
      <StarIcon filled={fav} />
    </button>
  )

  const locationRow = (
    <p className="mt-1 flex items-center gap-2 text-[13px] text-slate-400">
      {listing.city} · رنگ {listing.colorName}
      {listing.tags.includes('360') && (
        <span className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2 py-px text-[11px] font-semibold text-slate-200">
          <RotateIcon />
          ۳۶۰°
        </span>
      )}
      {pct !== null && (
        <span className="rounded bg-accent px-1.5 py-px text-[10px] font-black text-white">٪{faNum(pct)} ارزان‌تر</span>
      )}
    </p>
  )

  const priceRow = (priceCls: string) => (
    <div className="flex items-center gap-2">
      <span className={`${priceCls} font-extrabold text-white`}>{priceFa(listing.price)}</span>
      {listing.oldPrice && (
        <span className="text-[12px] font-medium text-slate-500 line-through">{priceFa(listing.oldPrice)}</span>
      )}
      <button
        onClick={() => setAlert((a) => !a)}
        aria-label="خبرم کن"
        title="تغییر قیمت را خبرم کن"
        className="rounded-full p-1 text-slate-400 transition hover:text-white"
      >
        <BellIcon active={alert} />
      </button>
      <span className="ms-auto flex items-center gap-2">
        <Link to={studioTo} title="کاستوم کن 🎨" aria-label="کاستوم کن" className="grid h-9 w-9 place-items-center rounded-lg border border-white/12 bg-white/[0.04] text-[15px] transition hover:border-accent hover:bg-accent/10">
          🎨
        </Link>
        <a href="tel:+982191009100" className="rounded-lg border border-white/12 bg-white/[0.06] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-white/10">
          تماس
        </a>
      </span>
    </div>
  )

  if (wide) {
    return (
      <article className="card group relative mt-24 rounded-2xl transition duration-300 hover:border-white/20 md:mt-32">
        <div className="grid md:grid-cols-[1fr_1.55fr]">
          {/* text column */}
          <div className="order-2 flex flex-col p-6 pt-2 md:order-1 md:p-8 md:pt-8">
            <div className="flex items-start justify-between gap-3">
              <Link to={detailTo}>
                <h3 className="text-[26px] font-extrabold leading-tight text-white transition group-hover:text-accent-soft">
                  {trim.name}
                </h3>
              </Link>
              {starBtn}
            </div>
            {locationRow}
            <div className="mt-5">
              <SpecRows listing={listing} big />
            </div>
            <div className="mt-auto pt-7">
              {priceRow('text-[22px]')}
              <Link to={detailTo} className="mt-3 inline-block text-[12px] font-semibold text-slate-400 underline-offset-4 transition hover:text-white hover:underline">
                جزئیات و مشخصات کامل ←
              </Link>
            </div>
          </div>
          {/* photo column — car overflows the top frame */}
          <div className="relative order-1 min-h-48 md:order-2 md:min-h-full">
            <Link to={detailTo} className="absolute inset-x-3 -top-16 block h-56 sm:-top-20 sm:h-64 md:-top-28 md:inset-x-6 md:h-[380px]">
              <img
                src={car.darkPhoto}
                alt={car.name}
                className="h-full w-full object-contain drop-shadow-[0_26px_30px_rgba(0,0,0,0.7)] transition duration-700 group-hover:scale-[1.03] group-hover:[transform:translateY(-4px)_scale(1.03)]"
              />
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="card group relative mt-20 rounded-[14px] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.9)]">
      {/* car — detached, overflowing the top frame of the card */}
      <Link
        to={detailTo}
        className="absolute inset-x-3 -top-[72px] flex h-[150px] items-end justify-center"
        aria-label={car.name}
      >
        <img
          src={car.darkPhoto}
          alt={car.name}
          className="max-h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.65)] transition duration-500 group-hover:-translate-y-1.5"
        />
      </Link>

      <div className="px-5 pb-5 pt-[88px]">
        <div className="flex items-start justify-between gap-3">
          <Link to={detailTo} className="min-w-0">
            <h3 className="truncate text-[16.5px] font-bold leading-6 text-white transition group-hover:text-accent-soft" title={trim.name}>
              {trim.name}
            </h3>
          </Link>
          {starBtn}
        </div>
        {locationRow}

        <div className="mt-4">
          <SpecRows listing={listing} />
        </div>

        <div className="mt-5">{priceRow('text-[17px]')}</div>
      </div>
    </article>
  )
}
