import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { cars } from '../data/cars'

const NAV = [
  { to: '/', label: 'خانه' },
  { to: '/#listings', label: 'آگهی‌ها' },
  { to: '/studio', label: 'استودیو کاستوم 🎨' },
  { to: '/#contact', label: 'تماس با ما' },
]

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-[13px] font-semibold transition sm:px-4 ${
      isActive ? 'text-white' : 'text-slate-400 hover:text-white'
    }`

  return (
    <div className="flex min-h-full flex-col">
      {/* header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0e0c]/85 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-base font-black text-white">
              م
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-black tracking-tight text-white">ملی‌اتو</span>
              <span className="block text-[9px] font-medium tracking-[0.2em] text-slate-500">MELLI AUTO</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={navCls}>
                {n.label}
              </NavLink>
            ))}
            <span className="hidden pr-2 text-[12px] font-semibold text-slate-400 lg:inline">📞 ۰۲۱ - ۹۱۰۰ ۹۱۰۰</span>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* footer */}
      <footer id="contact" className="border-t border-white/10 bg-[#070a08]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-base font-black text-white">م</span>
              <span className="text-lg font-black text-white">ملی‌اتو</span>
            </div>
            <p className="mt-4 text-[13px] leading-7 text-slate-500">
              مرجع خرید و فروش ماشین‌های داخلی؛ با مشخصات کامل هر تیپ، تاریخچهٔ هر خودرو و استودیوی
              سفارشی‌سازی آنلاین برای کاستوم‌بازها.
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-bold text-white">دسترسی سریع</h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-slate-500">
              <li><Link to="/" className="transition hover:text-white">صفحه اصلی</Link></li>
              <li><Link to="/#listings" className="transition hover:text-white">تازه‌ترین آگهی‌ها</Link></li>
              <li><Link to="/studio" className="transition hover:text-white">استودیو سفارشی‌سازی</Link></li>
              <li><Link to="/car/peugeot-405" className="transition hover:text-white">تاریخچه خودروها</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-bold text-white">خودروهای داخلی</h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-slate-500">
              {cars.map((c) => (
                <li key={c.slug}>
                  <Link to={`/car/${c.slug}`} className="transition hover:text-white">
                    {c.name} — مشخصات و تاریخچه
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-bold text-white">تماس با ما</h3>
            <ul className="mt-4 space-y-2.5 text-[13px] leading-6 text-slate-500">
              <li>📍 تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴۱۵</li>
              <li>📞 <a href="tel:+982191009100" className="transition hover:text-white">۰۲۱ - ۹۱۰۰ ۹۱۰۰</a></li>
              <li>✉️ info@melliauto.ir</li>
              <li>🕘 شنبه تا پنجشنبه، ۹ صبح تا ۹ شب</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-slate-600 sm:px-6">
            <p>© ۱۴۰۵ ملی‌اتو — تمامی حقوق محفوظ است.</p>
            <p>همه قیمت‌ها به تومان • ساخته‌شده با علاقه در ایران 🇮🇷</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
