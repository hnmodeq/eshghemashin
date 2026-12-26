import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ALL_PAINTS, cars, faNum, STUDIO_RIMS } from '../data/cars'
import type { StudioRimId } from '../data/cars'
import PaintedCar, { composeExport } from '../components/PaintedCar'

// ---------- types & defaults ----------
interface Build {
  hex: string
  gloss: number // 0..1
  metallic: number // 0..1
  tint: number // 0..1
  rimId: StudioRimId
  rimScale: number
}

const DEFAULT_BUILD: Build = {
  hex: '#c1222b',
  gloss: 0.82,
  metallic: 0,
  tint: 0.25,
  rimId: 'te37',
  rimScale: 1,
}

function finishLabel(b: Build): string {
  if (b.metallic > 0.35) return 'متالیک'
  if (b.gloss < 0.3) return 'مات'
  return 'براق'
}

const PAINT_COST: Record<string, number> = { 'براق': 8_000_000, 'متالیک': 13_000_000, 'مات': 18_000_000 }

const PRESETS: { name: string; icon: string; build: Partial<Build> }[] = [
  { name: 'کارخانه‌ای', icon: '🏭', build: { hex: '#eef1f4', gloss: 0.8, metallic: 0.15, tint: 0.1, rimId: 'enkei', rimScale: 1 } },
  { name: 'اسپرت خیابانی', icon: '🔥', build: { hex: '#c1222b', gloss: 0.85, metallic: 0, tint: 0.5, rimId: 'vossen', rimScale: 1.06 } },
  { name: 'مشکی مات خفن', icon: '🥷', build: { hex: '#17181c', gloss: 0.08, metallic: 0, tint: 0.8, rimId: 'turbine', rimScale: 1.12 } },
  { name: 'مسابقه‌ای', icon: '🏎️', build: { hex: '#e8632a', gloss: 0.5, metallic: 0.85, tint: 0.55, rimId: 'te37', rimScale: 1.1 } },
  { name: 'کلاسیک لوکس', icon: '👑', build: { hex: '#caa24a', gloss: 0.6, metallic: 0.6, tint: 0.2, rimId: 'bbs', rimScale: 0.98 } },
  { name: 'سفید برفی', icon: '❄️', build: { hex: '#eef1f4', gloss: 0.75, metallic: 0.1, tint: 0.3, rimId: 'classic5', rimScale: 1 } },
]

export default function Studio() {
  const [params] = useSearchParams()
  const [carSlug, setCarSlug] = useState(params.get('car') ?? 'peugeot-207')
  const car = cars.find((c) => c.slug === carSlug) ?? cars[0]

  const [b, setB] = useState<Build>(DEFAULT_BUILD)
  const set = (patch: Partial<Build>) => setB((prev) => ({ ...prev, ...patch }))

  const [buildName, setBuildName] = useState('ماشین رویایی من 😍')
  const [downloading, setDownloading] = useState(false)

  const rim = STUDIO_RIMS.find((r) => r.id === b.rimId) ?? STUDIO_RIMS[0]
  const paintName = ALL_PAINTS.find((p) => p.hex.toLowerCase() === b.hex.toLowerCase())?.name ?? 'رنگ سفارشی'
  const finishName = finishLabel(b)
  const inchSize = Math.round(15 + (b.rimScale - 0.94) * 22)
  const isCustom = !ALL_PAINTS.some((p) => p.hex.toLowerCase() === b.hex.toLowerCase())

  const costs = useMemo(() => {
    const items: { label: string; amount: number }[] = [
      { label: `رنگ‌آمیزی کامل بدنه (${finishName} ـ ${paintName})`, amount: PAINT_COST[finishName] },
      { label: `دست کامل رینگ ${rim.name} + لاستیک`, amount: rim.price },
    ]
    const sizeExtra = Math.max(0, Math.round((b.rimScale - 1) * 20)) * 700_000
    if (sizeExtra > 0) items.push({ label: 'سایز بزرگ‌تر رینگ و لاستیک پهن‌تر', amount: sizeExtra })
    const tintCost = Math.round(b.tint * 3_000_000)
    if (tintCost > 0) items.push({ label: 'شیشه دودی', amount: tintCost })
    return { items, total: items.reduce((s, i) => s + i.amount, 0) }
  }, [b, finishName, paintName, rim])

  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const randomize = () => {
    const paint = pick(ALL_PAINTS)
    set({
      hex: paint.hex,
      gloss: 0.05 + Math.random() * 0.9,
      metallic: Math.random() < 0.5 ? 0 : Math.random() * 0.9,
      tint: Math.random() * 0.85,
      rimId: pick(STUDIO_RIMS).id,
      rimScale: 0.94 + Math.random() * 0.18,
    })
  }

  const downloadPng = async () => {
    setDownloading(true)
    try {
      const cv = await composeExport(car, b.hex, b.gloss, b.metallic, b.tint, b.rimId, b.rimScale, `${car.name} — ${buildName || 'کاستوم'}`)
      const a = document.createElement('a')
      a.download = `${car.slug}-custom.png`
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
            ماشین دوربری‌شده‌ست و رنگش زنده عوض می‌شه — با پالت رنگ کار کن: رنگ بدنه، براقیت و درخشش متالیک رو
            تنظیم کن، از بین رینگ‌های واقعی بازار ایران انتخاب کن و شیشه‌ها رو دودی کن. بعدش پیش‌نمایش رو دانلود کن!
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
              <PaintedCar
                car={car}
                hex={b.hex}
                gloss={b.gloss}
                metallic={b.metallic}
                tint={b.tint}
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
            <span className="chip">🎨 {paintName} — {finishName}</span>
            <span className="chip">🛞 رینگ {rim.name}</span>
            <span className="chip">📏 سایز تقریبی {faNum(inchSize)} اینچ</span>
            <span className="chip">🕶️ دودی شیشه: {faNum(Math.round(b.tint * 100))}٪</span>
            <span className="chip">✨ براقیت: {faNum(Math.round(b.gloss * 100))}٪</span>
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

        {/* ===== controls (palette) ===== */}
        <div className="space-y-4">
          <div className="card p-5">
            <label className="text-sm font-extrabold text-white">🏷️ اسم این ترکیب</label>
            <input
              value={buildName}
              onChange={(e) => setBuildName(e.target.value)}
              placeholder="مثلاً: ۲۰۷ مشکی مات خفن"
              className="input mt-2.5"
            />
          </div>

          {/* paint palette */}
          <div className="card p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">🎨 پالت رنگ بدنه</h3>
              <span className="text-[11px] text-slate-500">
                انتخابی: <b className="text-slate-200">{paintName}</b> <span dir="ltr" className="font-mono uppercase">{b.hex}</span>
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {ALL_PAINTS.map((p) => {
                const active = p.hex.toLowerCase() === b.hex.toLowerCase()
                return (
                  <button
                    key={p.hex}
                    title={p.name}
                    onClick={() => set({ hex: p.hex })}
                    className={`h-11 w-11 rounded-full border-2 transition ${
                      active
                        ? 'scale-110 border-accent shadow-[0_0_0_3px_rgba(230,57,70,0.35)]'
                        : 'border-white/25 hover:scale-105 hover:border-white/50'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,0.35), ${p.hex})` }}
                  />
                )
              })}
              {/* custom color */}
              <label
                title="رنگ سفارشی"
                className={`relative grid h-11 w-11 cursor-pointer place-items-center overflow-hidden rounded-full border-2 text-[15px] transition ${
                  isCustom
                    ? 'scale-110 border-accent shadow-[0_0_0_3px_rgba(230,57,70,0.35)]'
                    : 'border-dashed border-white/40 hover:scale-105 hover:border-white/70'
                }`}
                style={{
                  background:
                    'conic-gradient(from 0deg,#e63946,#f4a261,#e9c46a,#2a9d8f,#1f3f72,#9b5de5,#e63946)',
                }}
              >
                <span className="rounded-full bg-black/55 px-1 text-[10px] font-black leading-4 text-white">+</span>
                <input
                  type="color"
                  value={b.hex}
                  onChange={(e) => set({ hex: e.target.value })}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">
              رنگ دایره رنگین‌کمانی = انتخاب هر رنگ دلخواه با کد رنگ. رنگ روی بدنهٔ دوربری‌شده زنده اعمال می‌شه.
            </p>

            <h3 className="mt-5 text-sm font-extrabold text-white">✨ پوشش رنگ</h3>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                onClick={() => set({ gloss: 0.08, metallic: 0 })}
                className={`rounded-xl border px-2 py-2.5 text-center transition ${
                  finishName === 'مات' ? 'border-accent bg-accent/10 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]'
                }`}
              >
                <span className="block text-sm font-extrabold">مات 🌑</span>
                <span className="mt-0.5 block text-[10px] leading-4 text-slate-500">بدون بازتاب — استایل کاستوم</span>
              </button>
              <button
                onClick={() => set({ gloss: 0.85, metallic: 0 })}
                className={`rounded-xl border px-2 py-2.5 text-center transition ${
                  finishName === 'براق' ? 'border-accent bg-accent/10 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]'
                }`}
              >
                <span className="block text-sm font-extrabold">براق ✨</span>
                <span className="mt-0.5 block text-[10px] leading-4 text-slate-500">رنگ کارخانه‌ای درخشان</span>
              </button>
              <button
                onClick={() => set({ gloss: 0.55, metallic: 0.85 })}
                className={`rounded-xl border px-2 py-2.5 text-center transition ${
                  finishName === 'متالیک' ? 'border-accent bg-accent/10 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]'
                }`}
              >
                <span className="block text-sm font-extrabold">متالیک 💎</span>
                <span className="mt-0.5 block text-[10px] leading-4 text-slate-500">اکلیل و درخشش فلزی</span>
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {slider(
                '✨ براقیت رنگ',
                b.gloss, `${faNum(Math.round(b.gloss * 100))}٪`,
                0, 1, 0.01, (v) => set({ gloss: v }),
                ['ماتِ مات', 'آینه‌ای براق'],
              )}
              {slider(
                '💎 درخشش متالیک',
                b.metallic, `${faNum(Math.round(b.metallic * 100))}٪`,
                0, 1, 0.01, (v) => set({ metallic: v }),
                ['بدون اکلیل', 'اکلیل کامل'],
              )}
            </div>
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

          {/* tint */}
          <div className="card p-5">
            {slider(
              '🕶️ دودی شیشه',
              b.tint, `${faNum(Math.round(b.tint * 100))}٪`,
              0, 0.9, 0.01, (v) => set({ tint: v }),
              ['شفاف', 'دودی کامل 🥷'],
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
