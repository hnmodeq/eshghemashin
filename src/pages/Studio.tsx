import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cars, faNum, STUDIO_RIMS } from '../data/cars'
import type { StudioRimId } from '../data/cars'

// ---------- studio v2 (reset) ----------
// Color = REAL photo of that factory color (white / ebony black / titanium).
// Rim = real market rim photo shown as a badge on the photo.
// No live repaint anywhere — everything the user sees is a real photo.

interface Build {
  colorIdx: number
  rimId: StudioRimId
  rimScale: number // 0.8 .. 1.3 (badge size)
}

const DEFAULT_BUILD: Build = { colorIdx: 0, rimId: 'te37', rimScale: 1 }

const PAINT_COST: Record<string, number> = {
  white: 8_000_000,
  black: 11_000_000,
  titanium: 13_000_000,
}

const PRESETS: { name: string; icon: string; build: Partial<Build> }[] = [
  { name: 'کارخانه‌ای', icon: '🏭', build: { colorIdx: 0, rimId: 'enkei', rimScale: 1 } },
  { name: 'اسپرت خیابانی', icon: '🔥', build: { colorIdx: 1, rimId: 'vossen', rimScale: 1.08 } },
  { name: 'مشکی خفن', icon: '🥷', build: { colorIdx: 1, rimId: 'turbine', rimScale: 1.18 } },
  { name: 'مسابقه‌ای', icon: '🏎️', build: { colorIdx: 2, rimId: 'te37', rimScale: 1.12 } },
  { name: 'کلاسیک لوکس', icon: '👑', build: { colorIdx: 2, rimId: 'bbs', rimScale: 1 } },
  { name: 'سفید تمیز', icon: '❄️', build: { colorIdx: 0, rimId: 'classic5', rimScale: 1 } },
]

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`failed to load ${src}`))
    img.src = src
  })
}

export default function Studio() {
  const [params] = useSearchParams()
  const [carSlug, setCarSlug] = useState(params.get('car') ?? 'peugeot-207')
  const car = cars.find((c) => c.slug === carSlug) ?? cars[0]

  const [b, setB] = useState<Build>(DEFAULT_BUILD)
  const set = (patch: Partial<Build>) => setB((prev) => ({ ...prev, ...patch }))

  const [buildName, setBuildName] = useState('ماشین رویایی من 😍')
  const [downloading, setDownloading] = useState(false)

  const paint = car.colors[b.colorIdx] ?? car.colors[0]
  const rim = STUDIO_RIMS.find((r) => r.id === b.rimId) ?? STUDIO_RIMS[0]
  const badgePx = Math.round(150 * b.rimScale)
  const inchSize = Math.round(13 + (b.rimScale - 0.8) * 12)

  useEffect(() => {
    for (const c of car.colors) {
      const img = new Image()
      img.src = c.src ?? ''
    }
  }, [car])

  const costs = useMemo(() => {
    const items: { label: string; amount: number }[] = [
      { label: `رنگ کارخانه‌ای بدنه (${paint.name})`, amount: PAINT_COST[paint.id] ?? 10_000_000 },
      { label: `دست کامل رینگ ${rim.name} + لاستیک`, amount: rim.price },
    ]
    const sizeExtra = Math.max(0, Math.round((b.rimScale - 1) * 20)) * 700_000
    if (sizeExtra > 0) items.push({ label: 'سایز بزرگ‌تر رینگ و لاستیک پهن‌تر', amount: sizeExtra })
    return { items, total: items.reduce((s, i) => s + i.amount, 0) }
  }, [b.rimScale, paint, rim])

  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const randomize = () =>
    set({
      colorIdx: Math.floor(Math.random() * car.colors.length),
      rimId: pick(STUDIO_RIMS).id,
      rimScale: 0.85 + Math.random() * 0.4,
    })

  const downloadPng = async () => {
    setDownloading(true)
    try {
      const [photo, rimImg] = await Promise.all([loadImg(paint.src ?? ''), loadImg(rim.src)])
      const W = 1600
      const H = 800
      const cv = document.createElement('canvas')
      cv.width = W
      cv.height = H
      const cx = cv.getContext('2d')!

      // cover-fit photo
      const scale = Math.max(W / photo.naturalWidth, H / photo.naturalHeight)
      const dw = photo.naturalWidth * scale
      const dh = photo.naturalHeight * scale
      cx.drawImage(photo, (W - dw) / 2, (H - dh) / 2, dw, dh)

      // bottom gradient + texts (right side)
      const gr = cx.createLinearGradient(0, 500, 0, H)
      gr.addColorStop(0, 'rgba(0,0,0,0)')
      gr.addColorStop(1, 'rgba(0,0,0,0.74)')
      cx.fillStyle = gr
      cx.fillRect(0, 500, W, H - 500)

      cx.textAlign = 'right'
      cx.fillStyle = '#ffffff'
      cx.font = '900 56px Vazirmatn, Tahoma, sans-serif'
      cx.fillText(buildName || car.name, W - 56, H - 92)
      cx.font = '600 30px Vazirmatn, Tahoma, sans-serif'
      cx.fillStyle = 'rgba(255,255,255,0.88)'
      cx.fillText(`${car.name} — ${paint.name} — رینگ ${rim.name}`, W - 56, H - 42)

      // rim disc badge (bottom-left)
      const D = Math.round(240 * b.rimScale)
      cx.save()
      cx.shadowColor = 'rgba(0,0,0,0.65)'
      cx.shadowBlur = 38
      cx.drawImage(rimImg, 52, H - 52 - D, D, D)
      cx.restore()

      const a = document.createElement('a')
      a.download = `${car.slug}-${paint.id}-custom.png`
      a.href = cv.toDataURL('image/png')
      a.click()
    } catch {
      /* ignore */
    }
    setDownloading(false)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] text-slate-500">استودیو کاستوم — نسخه تازه</p>
          <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">🎨 ماشینت رو کاستوم کن</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">
            این بار بدون هیچ ترفند دیجیتالی: هر رنگ، عکس واقعی همون ماشین با رنگ کارخانه‌ای خودشه؛
            رینگ هم عکس واقعی بازار ایرانه که روی عکس ماشین نشون داده می‌شه. ترکیب‌ت رو بساز و PNG بگیر!
          </p>
        </div>
        <Link to={`/car/${car.slug}`} className="btn-ghost !py-2 text-sm">
          مشخصات {car.name} ←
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
          <div className="panel overflow-hidden">
            <div className="relative">
              <img
                key={paint.src}
                src={paint.src}
                alt={`${car.name} ${paint.name}`}
                draggable={false}
                className="fade-in aspect-[2/1] w-full object-cover"
              />
              <span className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-sm font-extrabold text-white backdrop-blur">
                {car.name}
              </span>
              <span className="absolute left-4 top-4 max-w-[50%] truncate rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-white shadow-glow">
                {buildName || 'بدون نام'}
              </span>
              {/* rim badge */}
              <img
                src={rim.src}
                alt={rim.name}
                draggable={false}
                className="absolute bottom-4 left-4 rounded-full shadow-2xl transition-all duration-200"
                style={{ width: badgePx, height: badgePx, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))' }}
              />
              <span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur">
                🛞 {rim.name} — {faNum(inchSize)} اینچ
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip">🎨 {paint.name} — عکس واقعی</span>
            <span className="chip">🛞 رینگ {rim.name}</span>
            <span className="chip">📏 سایز تقریبی {faNum(inchSize)} اینچ</span>
          </div>

          {/* presets + actions */}
          <div className="panel mt-4 p-4">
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
              <button onClick={randomize} className="btn-ghost !py-2.5 text-sm">🎲 شانسی بساز!</button>
              <button onClick={() => set(DEFAULT_BUILD)} className="btn-ghost !py-2.5 text-sm">↺ ریست کارخانه</button>
              <button onClick={downloadPng} disabled={downloading} className="btn-primary !py-2.5 text-sm disabled:opacity-60">
                {downloading ? '⏳ در حال ساخت…' : '⬇ دانلود پیش‌نمایش (PNG)'}
              </button>
            </div>
          </div>

          {/* cost */}
          <div className="panel mt-4 p-5">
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
          <div className="panel p-5">
            <label className="text-sm font-extrabold text-white">🏷️ اسم این ترکیب</label>
            <input
              value={buildName}
              onChange={(e) => setBuildName(e.target.value)}
              placeholder="مثلاً: ۲۰۷ مشکی آبنوس خفن"
              className="input mt-2.5"
            />
          </div>

          {/* real colors */}
          <div className="panel p-5">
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
                    className={`overflow-hidden rounded-2xl border transition ${
                      active
                        ? 'border-accent shadow-[0_0_0_2px_rgba(255,106,0,0.35)]'
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                    }`}
                  >
                    <img src={p.src} alt={p.name} loading="lazy" draggable={false} className="aspect-[2/1] w-full object-cover" />
                    <span className={`flex items-center justify-center gap-1.5 px-1 py-2 text-[12px] font-bold ${active ? 'text-white' : 'text-slate-300'}`}>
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
              هر رنگ، عکس واقعی همین ماشینه — سفید، مشکی آبنوس یا نقره‌ای تیتانیوم.
            </p>
          </div>

          {/* rims */}
          <div className="panel p-5">
            <h3 className="text-sm font-extrabold text-white">🛞 رینگ‌های واقعی بازار ایران</h3>
            <p className="mt-1 text-[11px] leading-5 text-slate-500">
              عکس واقعی رینگ؛ روی پیش‌نمایش کنار ماشین نشون داده می‌شه. قیمت‌ها دست کامل تقریبی بازارن.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {STUDIO_RIMS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => set({ rimId: r.id })}
                  className={`flex flex-col items-center rounded-2xl border px-1.5 py-2 transition ${
                    b.rimId === r.id
                      ? 'border-accent bg-accent/10 shadow-[0_0_0_2px_rgba(255,106,0,0.25)]'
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
              <div className="flex items-center justify-between text-sm">
                <span className="font-extrabold text-white">📏 سایز نمایش رینگ</span>
                <span className="chip">{faNum(inchSize)} اینچ</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.3}
                step={0.01}
                value={b.rimScale}
                onChange={(e) => set({ rimScale: Number(e.target.value) })}
                className="mt-2 w-full"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>شهری استاندارد</span>
                <span>غول اسپرت</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
