import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      {/* ===== header ===== */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent-deep text-xl shadow-glow">
              🚗
            </span>
            <span className="leading-tight">
              <span className="block font-display text-xl tracking-wide text-white">عشق ماشین</span>
              <span className="block text-[10px] font-semibold text-slate-400">نمایشگاه ماشین‌های ملی</span>
            </span>
          </Link>

          <nav className="ms-4 hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? '!bg-white/10 !text-white' : ''}`}>
              خانه
            </NavLink>
            <a href="/#cars" className="nav-link">ماشین‌ها</a>
            <a href="/#listings" className="nav-link">آگهی‌ها</a>
          </nav>

          <Link to="/studio" className="btn-primary ms-auto !px-4 !py-2 text-sm">
            🎨 استودیو کاستوم
          </Link>
        </div>
      </header>

      {/* ===== main ===== */}
      <main className="flex-1">{children}</main>

      {/* ===== footer ===== */}
      <footer className="border-t border-white/10 bg-ink-950">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-deep text-lg">🚗</span>
              <span className="font-display text-lg text-white">عشق ماشین</span>
            </div>
            <p className="mt-3 max-w-sm text-[13px] leading-7 text-slate-400">
              نمایشگاه آنلاین ماشین‌های ملی ایران — پژو ۲۰۷، پژو ۴۰۵، دنا پلاس و تارا؛
              با عکس واقعی هر رنگ، مشخصات کامل و استودیوی کاستوم.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white">دسترسی سریع</h4>
            <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
              <li><Link to="/" className="transition hover:text-accent-soft">خانه</Link></li>
              <li><a href="/#cars" className="transition hover:text-accent-soft">ماشین‌ها</a></li>
              <li><a href="/#listings" className="transition hover:text-accent-soft">آگهی‌های فروش</a></li>
              <li><Link to="/studio" className="transition hover:text-accent-soft">استودیو کاستوم</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white">ماشین‌ها</h4>
            <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
              <li><Link to="/car/peugeot-207" className="transition hover:text-accent-soft">پژو ۲۰۷</Link></li>
              <li><Link to="/car/peugeot-405" className="transition hover:text-accent-soft">پژو ۴۰۵</Link></li>
              <li><Link to="/car/dena-plus" className="transition hover:text-accent-soft">دنا پلاس</Link></li>
              <li><Link to="/car/tara" className="transition hover:text-accent-soft">تارا</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 py-4 text-center text-[12px] text-slate-500">
          عشق ماشین ❤️ — قیمت‌ها حدود بازار آزادند؛ معامله را پس از کارشناسی حضوری انجام دهید.
        </div>
      </footer>
    </div>
  )
}
