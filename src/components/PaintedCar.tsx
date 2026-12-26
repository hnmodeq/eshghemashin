import { useEffect, useRef, useState } from 'react'
import type { Car } from '../data/cars'
import { STUDIO_RIMS } from '../data/cars'

// ---------- image assets (side cutout + paint mask + glass mask), cached per car ----------
interface Assets {
  w: number
  h: number
  base: Uint8ClampedArray // RGBA of the side cutout
  lum: Float32Array
  mask: Uint8ClampedArray // red channel of mask png
  glass: Uint8ClampedArray // red channel of glass png
  noise: Float32Array // deterministic per-pixel sparkle noise (-1..1)
  attn: Float32Array // metallic noise attention from luminance
}

const assetCache = new Map<string, Promise<Assets>>()

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`failed to load ${src}`))
    img.src = src
  })
}

function loadAssets(car: Car): Promise<Assets> {
  const key = car.slug
  const hit = assetCache.get(key)
  if (hit) return hit
  const p = (async (): Promise<Assets> => {
    const [img, maskImg, glassImg] = await Promise.all([
      loadImg(car.side.src),
      loadImg(car.side.mask),
      loadImg(car.side.glass),
    ])
    const w = img.naturalWidth
    const h = img.naturalHeight
    const grab = (im: HTMLImageElement) => {
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      const cx = cv.getContext('2d', { willReadFrequently: true })!
      cx.drawImage(im, 0, 0, w, h)
      return cx.getImageData(0, 0, w, h).data
    }
    const base = grab(img)
    const maskData = grab(maskImg)
    const glassData = grab(glassImg)
    const n = w * h
    const lum = new Float32Array(n)
    const mask = new Uint8ClampedArray(n)
    const glass = new Uint8ClampedArray(n)
    const noise = new Float32Array(n)
    const attn = new Float32Array(n)
    const { p5 } = car.side.geo
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        const o = i * 4
        const l = 0.2126 * base[o] + 0.7152 * base[o + 1] + 0.0722 * base[o + 2]
        lum[i] = l
        mask[i] = maskData[o]
        glass[i] = glassData[o]
        const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
        noise[i] = (v - Math.floor(v)) * 2 - 1
        attn[i] = Math.min(1, Math.max(0, (l - p5) / 120))
      }
    }
    return { w, h, base, lum, mask, glass, noise, attn }
  })()
  assetCache.set(key, p)
  return p
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Renders the transparent side cutout repainted live: hue from `hex`, gloss + metallic sparkle, optional window tint. */
export async function renderPainted(
  car: Car,
  hex: string,
  gloss: number, // 0..1
  metallic: number, // 0..1
  tint: number, // 0..1
): Promise<HTMLCanvasElement> {
  const a = await loadAssets(car)
  const { p5, p95 } = car.side.geo
  const [tr, tg, tb] = hexToRgb(hex)

  // factor LUT over normalized luminance t in [0,1]
  const low = 0.62 - 0.24 * gloss
  const high = 1.18 + 0.34 * gloss
  const gamma = 1 + 0.25 * gloss
  const lut = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) {
    const t = i / 1023
    lut[i] = low + (high - low) * Math.pow(t, gamma)
  }

  const out = new Uint8ClampedArray(a.base)
  const range = Math.max(p95 - p5, 1)
  const n = a.w * a.h
  for (let i = 0; i < n; i++) {
    const o = i * 4
    const m = a.mask[i] / 255
    if (m > 0.002) {
      let t = (a.lum[i] - p5) / range
      if (metallic > 0.001) t += a.noise[i] * metallic * 0.05 * a.attn[i] * 2
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const f = lut[Math.round(t * 1023)]
      out[o] = a.base[o] * (1 - m) + Math.min(255, tr * f) * m
      out[o + 1] = a.base[o + 1] * (1 - m) + Math.min(255, tg * f) * m
      out[o + 2] = a.base[o + 2] * (1 - m) + Math.min(255, tb * f) * m
    }
    const g = a.glass[i] / 255
    if (g > 0.002 && tint > 0.001) {
      out[o] *= 1 - g * tint * 0.82
      out[o + 1] *= 1 - g * tint * 0.82
      out[o + 2] *= 1 - g * tint * 0.68
    }
  }
  const cv = document.createElement('canvas')
  cv.width = a.w
  cv.height = a.h
  const cx = cv.getContext('2d')!
  cx.putImageData(new ImageData(out, a.w, a.h), 0, 0)
  return cv
}

// ---------- export composition (1600px stage shot) ----------
const rimImgCache = new Map<string, Promise<HTMLImageElement>>()
function loadRimImg(id: string): Promise<HTMLImageElement> {
  const hit = rimImgCache.get(id)
  if (hit) return hit
  const rim = STUDIO_RIMS.find((r) => r.id === id)!
  const p = loadImg(rim.src)
  rimImgCache.set(id, p)
  return p
}

export async function composeExport(
  car: Car,
  hex: string,
  gloss: number,
  metallic: number,
  tint: number,
  rimId: string | null,
  rimScale: number,
  title?: string,
): Promise<HTMLCanvasElement> {
  const painted = await renderPainted(car, hex, gloss, metallic, tint)
  const g = car.side.geo
  const W = 1600
  const carH = Math.round(W / g.aspect)
  const H = carH + 170
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const cx = cv.getContext('2d')!

  const grad = cx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#2e3740')
  grad.addColorStop(0.55, '#1a2027')
  grad.addColorStop(1, '#12161a')
  cx.fillStyle = grad
  cx.fillRect(0, 0, W, H)

  const y0 = 30
  // ground shadow ellipse under the tires
  const tireBottomY = y0 + (g.front.y + g.tireR * g.aspect) * carH
  cx.save()
  cx.fillStyle = 'rgba(0,0,0,0.5)'
  cx.beginPath()
  cx.ellipse(W / 2, tireBottomY + carH * 0.012, W * 0.44, carH * 0.035, 0, 0, Math.PI * 2)
  cx.shadowColor = 'rgba(0,0,0,0.55)'
  cx.shadowBlur = 40
  cx.fill()
  cx.restore()

  cx.drawImage(painted, 0, y0, W, carH)

  if (rimId) {
    const rimImg = await loadRimImg(rimId)
    const D = g.tireR * 2 * rimScale * 1.04 * W
    for (const wp of [g.rear, g.front]) {
      cx.drawImage(rimImg, wp.x * W - D / 2, y0 + wp.y * carH - D / 2, D, D)
    }
  }

  if (title) {
    cx.font = 'bold 44px Vazirmatn, Tahoma, sans-serif'
    cx.textAlign = 'left'
    cx.fillStyle = 'rgba(255,255,255,0.92)'
    cx.fillText(title, 36, 68)
  }
  return cv
}

// ---------- component ----------
interface Props {
  car: Car
  hex: string
  gloss?: number
  metallic?: number
  tint?: number
  rimId?: string | null
  rimScale?: number
  stage?: boolean
  className?: string
}

export default function PaintedCar({
  car,
  hex,
  gloss = 0.8,
  metallic = 0,
  tint = 0,
  rimId = null,
  rimScale = 1,
  stage = true,
  className = '',
}: Props) {
  const g = car.side.geo
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const rim = rimId ? STUDIO_RIMS.find((r) => r.id === rimId) : undefined
  const tireBottomFrac = g.front.y + g.tireR * g.aspect

  useEffect(() => {
    let dead = false
    renderPainted(car, hex, gloss, metallic, tint)
      .then((painted) => {
        if (dead) return
        const cv = canvasRef.current
        if (!cv) return
        cv.width = painted.width
        cv.height = painted.height
        cv.getContext('2d')?.drawImage(painted, 0, 0)
        setReady(true)
      })
      .catch(() => {})
    return () => {
      dead = true
    }
  }, [car, hex, gloss, metallic, tint])

  // reset fade when switching cars
  useEffect(() => {
    setReady(false)
  }, [car.slug])

  return (
    <div className={`relative w-full ${className}`} style={{ aspectRatio: String(g.aspect) }}>
      {stage && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg,#2e3740 0%,#1a2027 55%,#12161a 100%)',
          }}
        />
      )}
      {stage && (
        <div
          className="absolute left-1/2 rounded-full bg-black/50 blur-xl"
          style={{
            top: `${(tireBottomFrac * 100).toFixed(2)}%`,
            width: '88%',
            height: '6%',
            transform: 'translate(-50%,-35%)',
          }}
        />
      )}
      <img
        src={car.side.src}
        alt={car.name}
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full object-contain transition-opacity duration-200"
        style={{ opacity: ready ? 1 : 0 }}
      />
      {rim &&
        [g.rear, g.front].map((wp, i) => (
          <img
            key={`${rim.id}-${i}`}
            src={rim.src}
            alt={rim.name}
            draggable={false}
            className="absolute aspect-square"
            style={{
              left: `${wp.x * 100}%`,
              top: `${wp.y * 100}%`,
              width: `${(g.tireR * 2 * rimScale * 1.04 * 100).toFixed(3)}%`,
              transform: 'translate(-50%,-50%)',
              filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.4))',
            }}
          />
        ))}
    </div>
  )
}
