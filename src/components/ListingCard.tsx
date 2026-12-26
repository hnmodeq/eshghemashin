import { Link } from 'react-router-dom'
import { getCar, priceFa, faNum } from '../data/cars'
import type { Listing } from '../data/cars'

const TAG_LABELS: Record<string, string> = {
  new: '✨ تازه',
  featured: '⭐ ویژه',
  drop: '📉 افت قیمت',
  lowkm: 'کم‌کار',
  '360': '🎥 بازدید ۳۶۰°',
}

// real photo for this listing's color
export function listingPhoto(listing: Listing): string {
  const map: Record<string, string> = {
    سفید: 'white',
    مشکی: 'black',
    نقره‌ای: 'titanium',
    خاکستری: 'titanium',
    قرمز: 'red',
  }
  let key = map[listing.colorName] ?? 'white'
  if (key === 'red' && listing.carSlug !== 'peugeot-207') key = 'white'
  return `/cars/photos/${listing.carSlug}-${key}.jpg`
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const car = getCar(listing.carSlug)
  if (!car) return null
  const trim = car.trims[listing.trimIndex] ?? car.trims[0]

  return (
    <article className="panel group overflow-hidden transition hover:border-accent/50">
      <Link to={`/car/${car.slug}?trim=${listing.trimIndex}`} className="block">
        <div className="relative overflow-hidden">
          <img
            src={listingPhoto(listing)}
            alt={`${car.name} ${listing.colorName}`}
            loading="lazy"
            draggable={false}
            className="aspect-[2/1] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
          <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {listing.colorName}
          </span>
          {listing.tags.length > 0 && (
            <span className="absolute left-3 top-3 flex gap-1.5">
              {listing.tags.slice(0, 2).map((t) => (
                <span key={t} className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-extrabold text-white shadow-glow">
                  {TAG_LABELS[t] ?? t}
                </span>
              ))}
            </span>
          )}
          <span className="absolute bottom-3 right-3 text-[11px] font-bold text-white/90">📍 {listing.city}</span>
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/car/${car.slug}?trim=${listing.trimIndex}`} className="transition hover:text-accent-soft">
          <h3 className="truncate text-[15px] font-extrabold text-white">{trim.name}</h3>
        </Link>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-400">
          <span>📅 {listing.year}</span>
          <span>🛣️ {faNum(listing.km)} کیلومتر</span>
          <span>🏪 {listing.seller.name}</span>
        </p>
        <div className="mt-3 flex items-baseline gap-2 border-t border-white/5 pt-3">
          {listing.oldPrice && (
            <span className="text-[12px] text-slate-500 line-through">{priceFa(listing.oldPrice)}</span>
          )}
          <span className="ms-auto text-[15px] font-black text-accent-soft">{priceFa(listing.price)}</span>
        </div>
      </div>
    </article>
  )
}
