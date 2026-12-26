import type { Car } from '../data/cars'
import { STUDIO_RIMS } from '../data/cars'

// Real factory-color photos: each color is a pre-baked PNG of the same studio
// side shot. Clicking a color circle swaps the photo — no live repaint, so the
// paint shading is photographic and there are no mask artifacts.

export function preloadPaints(car: Car | undefined) {
  if (!car) return
  for (const c of car.colors) {
    if (c.src) {
      const img = new Image()
      img.src = c.src
    }
  }
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`failed to load ${src}`))
    img.src = src
  })
}

// ---------- export composition (1600px stage shot: photo + rims) ----------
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
  photoSrc: string,
  rimId: string | null,
  rimScale: number,
  title?: string,
): Promise<HTMLCanvasElement> {
  const g = car.side.geo
  const photo = await loadImg(photoSrc)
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
  const tireBottomY = y0 + (g.front.y + g.tireR * g.aspect) * carH
  cx.save()
  cx.fillStyle = 'rgba(0,0,0,0.5)'
  cx.beginPath()
  cx.ellipse(W / 2, tireBottomY + carH * 0.012, W * 0.44, carH * 0.035, 0, 0, Math.PI * 2)
  cx.shadowColor = 'rgba(0,0,0,0.55)'
  cx.shadowBlur = 40
  cx.fill()
  cx.restore()

  cx.drawImage(photo, 0, y0, W, carH)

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
  src: string
  rimId?: string | null
  rimScale?: number
  stage?: boolean
  className?: string
}

export default function CarPaintPhoto({
  car,
  src,
  rimId = null,
  rimScale = 1,
  stage = true,
  className = '',
}: Props) {
  const g = car.side.geo
  const rim = rimId ? STUDIO_RIMS.find((r) => r.id === rimId) : undefined
  const tireBottomFrac = g.front.y + g.tireR * g.aspect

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
        key={src}
        src={src}
        alt={car.name}
        draggable={false}
        className="fade-in absolute inset-0 h-full w-full object-contain"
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
