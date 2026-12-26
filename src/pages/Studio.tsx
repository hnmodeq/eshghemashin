import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cars, faNum, STUDIO_RIMS } from '../data/cars'
import type { StudioRimId } from '../data/cars'
import CarPaintPhoto, { composeExport, preloadPaints } from '../components/CarPaintPhoto'

// ---------- types & defaults ----------
// Colors are REAL factory photos (one PNG per color per car, baked from the
// studio side shot). Clicking a color swaps the photo — no live repaint.
interface Build {
  colorIdx: number // index into car.colors (white / black / titanium)
  rimId: StudioRimId
  rimScale: number
}

const DEFAULT_BUILD: Build = {
  colorIdx: 0,
  rimId: 'te37',
  rimScale: 1,
}

const PAINT_COST: Record<string, number> = {
  white: 8_000_000,
  black: 11_000_000,
  titanium: 13_000_000,
}

const PAINT_FINISH: Record<string, string> = {
  white: 'براق کارخانه‌ای',
  black: 'آبنوس متالیک',
  titanium: 'تیتانیوم متالیک',
}

const PRESETS: { name: string; icon: string; build: Partial<Build> }[] = [
  { name: 'کارخانه‌ای', icon: '🏭', build: { colorIdx: 0, rimId: 'enkei', rimScale: 1 } },
  { name: 'اسپرت خیابانی', icon: '🔥', build: { colorIdx: 1, rimId: 'vossen', rimScale: 1.06 } },
  { name: 'مشکی خفن', icon: '🥷', build: { colorIdx: 1, rimId: 'turbine', rimScale: 1.12 } },
  { name: 'مسابقه‌ای', icon: '🏎️', build: { colorIdx: 2, rimId: 'te37', rimScale: 1.1 } },
  { name: 'کلاسیک لوکس', icon: '👑', build: { colorIdx: 2, rimId: 'bbs', rimScale: 0.98 } },
  { name: 'سفید تمیز', icon: '❄️', build: { colorIdx: 0, rimId: 'classic5', rimScale: 1 } },
]

export default function Studio() {
  const [params] = useSearchParams()
  const [carSlug, setCarSlug] = useState(params.get('car') ?? 'peugeot-207')
  const car = cars.find((c) => c.slug === carSlug) ?? cars[0]

  const [b, setB] = useState<Build>(DEFAULT_BUILD)
  const set = (patch: Partial<Build>) => setB((prev) => ({ ...prev, ...patch }))

  const [buildName, setBuildName] = useState('ماشین رویایی من 😍')
  const [downloading, setDownloading] = useState(false)

  const paint = car.colors[b.colorIdx] ?? car.colors[0]
  const photoSrc = paint.src ?? car.side.src
  const rim = STUDIO_RIMS.find((r) => r.id === b.rimId) ?? STUDIO_RIMS[0]
  const inchSize = Math.round(15 + (b.rimScale - 0.94) * 22)

  useEffect(() => {
    preloadPaints(car)
  }, [car])

  const costs = useMemo(() => {
    const items: { label: string; amount: number }[] = [
      { label: `رنگ کارخانه‌ای بدنه (${paint.name} ـ ${PAINT_FINISH[paint.id] ?? ''})`, amount: PAINT_COST[paint.id] ?? 10_000_000 },
      { label: `دست کامل رینگ ${rim.name} + لاستیک`, amount: rim.price },
    ]
    const sizeExtra = Math.max(0, Math.round((b.rimScale - 1) * 20)) * 700_000
    if (sizeExtra > 0) items.push({ label: 'سایز بزرگ‌تر رینگ و لاستیک پهن‌تر', amount: sizeExtra })
    return { items, total: items.reduce((s, i) => s + i.amount, 0) }
  }, [b.rimScale, paint, rim])

  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const randomize = () => {
    set({
      colorIdx: Math.floor(Math.random() * car.colors.length),
      rimId: pick(STUDIO_RIMS).id,
      rimScale: 0.94 + Math.random() * 0.18,
    })
  }

  const downloadPng = async () => {
    setDownloading(true)
    try {
      const cv = await composeExport(car, photoSrc, b.rimId, b.rimScale, `${car.name} — ${buildName || 'کاستوم'}`)
      const a = document.createElement('a')
      a.download = `${car.slug}-${paint.id}-custom.png`
      a.href = cv.toDataURL('image/png')
      a.click()
    } catch {
      /* ignore */
    }
    setDownloading(false)
  }

  const slider = (
    label: string,
    value: number,
    display: string,
    min: number,
    max: number,
    step: number,
    onChange: (v: number) => void,
    hints: [string, string],
  ) => (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-extrabold text-white">{label}</span>
        <span className="chip">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-[10px] text-slate-500">
        <span>{hints[0]}</span>
        <span>{hints[1]}</span>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] text-slate-500">استودیو سفارشی‌سازی</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">🎨 ماشینت رو کاستوم کن</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">
            هر رنگ، عکس واقعی ماشین با همون رنگ کارخانه‌ایه — سفید، مشکی آبنوس یا نقره‌ای تیتانیوم.
            روی هر رنگ کلیک کنی عکس واقعی‌ش رو می‌بینی، بعد رینگت رو انتخاب کن و پیش‌نمایش PNG رو دانلود کن!
          </p>
        </div>
        <Link to={`/car/${car.slug}`} className="btn-outline !py-2 text-sm">
          مشخصات و تاریخچه {car.name} ←
        </Link>
      </div>

      {/* car picker */}
      <div className="mt-6 flex flex-wrap gap-2">
        {cars.map((c) => (
          <button
            key={c.slug}
            onClick={() => setCarSlug(c.slug)}
            className={`rounded-full px-4 py-2.5 text-sm font-bold transition ${
              c.slug === car.slug
                ? 'bg-white text-slate-900'
                : 'border border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.75fr_1fr]">
        {/* ===== preview ===== */}
        <div className="lg:sticky lg:top-20">
          <div className="card overflow-hidden">
            <div className="relative" dir="ltr">
              <CarPaintPhoto
                car={car}
                src={photoSrc}
                rimId={b.rimId}
                rimScale={b.rimScale}
                className="rounded-none"
              />
              <span className="absolute left-4 top-4 rounded-lg bg-black/55 px-3 py-1.5 text-sm font-extrabold text-white backdrop-blur">
                {car.name}
              </span>
              <span className="absolute right-4 top-4 max-w-[55%] truncate rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white shadow">
                {buildName || 'بدون نام'}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip">🎨 {paint.name} — {PAINT_FINISH[paint.id] ?? 'کارخانه‌ای'}</span>
            <span className="chip">🛞 رینگ {rim.name}</span>
            <span className="chip">📏 سایز تقریبی {faNum(inchSize)} اینچ</span>
          </div>

          {/* presets + actions */}
          <div className="card mt-4 p-4">
            <p className="text-sm font-extrabold text-white">پریست‌های آماده</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => set(p.build)}
                  className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 text-[13px] font-bold text-slate-200 transition hover:border-accent hover:bg-accent/10"
                >
                  {p.icon} {p.name}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <button onClick={randomize} className="btn-outline !py-2.5 text-sm">🎲 شانسی بساز!</button>
              <button onClick={() => set(DEFAULT_BUILD)} className="btn-outline !py-2.5 text-sm">↺ ریست کارخانه</button>
              <button onClick={downloadPng} disabled={downloading} className="btn-solid !py-2.5 text-sm disabled:opacity-60">
                {downloading ? '⏳ در حال ساخت…' : '⬇ دانلود پیش‌نمایش (PNG)'}
              </button>
            </div>
          </div>

          {/* cost */}
          <div className="card mt-4 p-5">
            <h3 className="text-sm font-extrabold text-white">💰 برآورد هزینه کاستوم</h3>
            <ul className="mt-3 space-y-2 text-[13px]">
              {costs.items.map((it) => (
                <li key={it.label} className="flex items-center justify-between gap-3 border-b border-dashed border-white/10 pb-2">
                  <span className="text-slate-400">{it.label}</span>
                  <span className="shrink-0 font-bold text-slate-100">{faNum(it.amount)} تومان</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between text-base font-black">
              <span className="text-white">جمع کل تقریبی</span>
              <span className="text-accent-soft">{faNum(costs.total)} تومان</span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">* قیمت‌ها تخمینی و برای سرگرمی‌اند؛ بازار واقعی نوسان دارد!</p>
          </div>
        </div>

        {/* ===== controls ===== */}
        <div className="space-y-4">
          <div className="card p-5">
            <label className="text-sm font-extrabold text-white">🏷️ اسم این ترکیب</label>
            <input
              value={buildName}
              onChange={(e) => setBuildName(e.target.value)}
              placeholder="مثلاً: ۲۰۷ مشکی آبنوس خفن"
              className="input mt-2.5"
            />
          </div>

          {/* real factory colors — photo swap */}
          <div className="card p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">🎨 رنگ بدنه — عکس واقعی</h3>
              <span className="text-[11px] text-slate-500">
                انتخابی: <b className="text-slate-200">{paint.name}</b>
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {car.colors.map((p, i) => {
                const active = i === b.colorIdx
                return (
                  <button
                    key={p.id}
                    title={p.name}
                    onClick={() => set({ colorIdx: i })}
                    className={`flex flex-col items-center rounded-xl border px-1.5 py-2 transition ${
                      active
                        ? 'border-accent bg-accent/10 shadow-[0_0_0_2px_rgba(230,57,70,0.25)]'
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                    }`}
                  >
                    <span
                      className="flex h-16 w-full items-center justify-center overflow-hidden rounded-lg"
                      style={{ background: 'linear-gradient(180deg,#2e3740 0%,#1a2027 55%,#12161a 100%)' }}
                    >
                      <img src={p.src} alt={p.name} className="max-h-full w-full object-contain" draggable={false} loading="lazy" />
                    </span>
                    <span className={`mt-1.5 flex items-center gap-1.5 text-center text-[12px] font-bold leading-4 ${active ? 'text-white' : 'text-slate-300'}`}>
                      <span
                        className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                      />
                      {p.name}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2.5 text-[11px] leading-5 text-slate-500">
              هر دایره رنگ، عکس واقعی همین ماشین با رنگ کارخانه‌ای خودشه (سفید / مشکی آبنوس / نقره‌ای تیتانیوم)؛
              با کلیک، عکس عوض می‌شه — بدون هیچ رنگ‌آمیزی دیجیتالی.
            </p>
          </div>

          {/* rims — real market photos */}
          <div className="card p-5">
            <h3 className="text-sm font-extrabold text-white">🛞 رینگ‌های واقعی بازار ایران</h3>
            <p className="mt-1 text-[11px] leading-5 text-slate-500">
              عکس واقعی رینگ + لاستیک؛ روی چرخ‌ها سوار می‌شه. قیمت‌ها دست کاملِ تقریبی بازارن.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {STUDIO_RIMS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => set({ rimId: r.id })}
                  className={`flex flex-col items-center rounded-xl border px-1.5 py-2 transition ${
                    b.rimId === r.id
                      ? 'border-accent bg-accent/10 shadow-[0_0_0_2px_rgba(230,57,70,0.25)]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <img src={r.src} alt={r.name} className="h-16 w-16 rounded-full object-cover" draggable={false} />
                  <span className={`mt-1.5 text-center text-[11px] font-bold leading-4 ${b.rimId === r.id ? 'text-white' : 'text-slate-300'}`}>
                    {r.name}
                  </span>
                  <span className="text-center text-[9.5px] leading-4 text-slate-500">{r.note}</span>
                  <span className="mt-0.5 text-center text-[10px] font-bold leading-4 text-accent-soft">
                    {faNum(Math.round(r.price / 1_000_000))} میلیون
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              {slider(
                '📏 سایز رینگ و لاستیک',
                b.rimScale, `${faNum(inchSize)} اینچ`,
                0.88, 1.22, 0.01, (v) => set({ rimScale: v }),
                ['شهری استاندارد', 'غول اسپرت'],
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
