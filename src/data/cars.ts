// ===== Types =====
export type BodyStyle = 'hatchback' | 'sedan'
export type Finish = 'gloss' | 'matte' | 'metallic'
export type RimStyleId = 'five' | 'sport' | 'multi' | 'mesh' | 'turbine'
export type RimColorId = 'silver' | 'black' | 'bronze' | 'red'

export interface CarColor {
  id: string
  name: string
  hex: string
  // Real factory-color photo (pre-baked PNG of the studio side shot).
  // Clicking a color swaps the photo — no live repaint.
  src?: string
}

export interface Trim {
  name: string
  price: number
  subtitle: string
  engine: string
  displacement: string
  power: string
  torque: string
  transmission: string
  topSpeed: string
  zeroHundred: string
  fuel: string
  consumption: string
  weight: string
  features: string[]
}

export interface TimelineEvent {
  year: string
  title: string
  desc: string
}

export interface Shape {
  xFront: number
  rearWheelX: number
  frontWheelX: number
  roofY: number
  roofRearX: number
  roofFrontX: number
  cowlX: number
  hoodY: number
  deckY: number
  rearTopY: number
  style: BodyStyle
}

export interface PhotoGeo {
  aspect: number
  rear: { x: number; y: number }
  front: { x: number; y: number }
  tireR: number // radius as fraction of image width
  windows: { x: number; y: number; w: number; h: number }
}

// Transparent side-profile cutout used by the live-repaint studio:
// src = photo cutout, mask = body-paint mask, glass = window mask,
// geo = wheel/window geometry in cutout fractions, p5/p95 = luminance range of source paint.
export interface SideStudio {
  src: string
  mask: string
  glass: string
  geo: PhotoGeo & { p5: number; p95: number }
}

export interface Colorway {
  id: string
  name: string
  src: string
  finish: Finish
}

export interface Car {
  id: string
  slug: string
  name: string
  brand: string
  tagline: string
  bodyStyle: BodyStyle
  family: string
  origin: string
  yearsInIran: string
  description: string
  highlights: string[]
  summary: { label: string; value: string }[]
  colors: CarColor[]
  rims: RimStyleId[]
  rimColors: RimColorId[]
  trims: Trim[]
  history: TimelineEvent[]
  shape: Shape
  photo: string
  darkPhoto: string
  geo: PhotoGeo
  side: SideStudio
  colorways: Colorway[]
}

// ===== Shared palettes =====
const C = {
  white: { id: 'white', name: 'سفید یخی', hex: '#eef1f4' },
  black: { id: 'black', name: 'مشکی', hex: '#1b1d22' },
  silver: { id: 'silver', name: 'نقره‌ای', hex: '#c2c8cf' },
  gray: { id: 'gray', name: 'خاکستری تیتانیوم', hex: '#6e7681' },
  red: { id: 'red', name: 'قرمز کور', hex: '#c1222b' },
  blue: { id: 'blue', name: 'آبی سلطنتی', hex: '#1f3f72' },
  ocean: { id: 'ocean', name: 'آبی اقیانوسی', hex: '#0b6e8c' },
  green: { id: 'green', name: 'سبز جنگلی', hex: '#1f6b3b' },
  orange: { id: 'orange', name: 'نارنجی آتشفشانی', hex: '#e8632a' },
  bronze: { id: 'bronze', name: 'برنزی', hex: '#8a5a2b' },
  wine: { id: 'wine', name: 'بورگاندی', hex: '#5e1f2a' },
  gold: { id: 'gold', name: 'طلایی', hex: '#caa24a' },
}

// ===== Real factory paints (one photo per color per car) =====
// Colors offered by IKCO for these cars: white / ebony black / titanium silver.
// Each src is a pre-baked PNG of the same studio side photo in that color,
// calibrated against real photos of the cars in those colors.
const PAINT_DEFS = [
  { id: 'white', name: 'سفید', hex: C.white.hex },
  { id: 'black', name: 'مشکی آبنوس', hex: '#17181c' },
  { id: 'titanium', name: 'نقره‌ای تیتانیوم', hex: '#8f979f' },
]
function paintPhotos(slug: string): CarColor[] {
  return PAINT_DEFS.map((p) => ({ ...p, src: `/cars/photos/${slug}-${p.id}.jpg` }))
}

// ===== The cars =====
export const cars: Car[] = [
  {
    id: 'peugeot-207',
    slug: 'peugeot-207',
    photo: '/cars/peugeot-207.jpg',
    darkPhoto: '/cars/peugeot-207-cut.png',
    geo: { aspect: 2.0834, rear: { x: 0.185, y: 0.7146 }, front: { x: 0.788, y: 0.7146 }, tireR: 0.07, windows: { x: 0.245, y: 0.1771, w: 0.4, h: 0.25 } },
    side: {
      src: '/cars/peugeot-207-side.png', mask: '/cars/peugeot-207-mask.png', glass: '/cars/peugeot-207-glass.png',
      geo: { aspect: 2.0834, rear: { x: 0.1841, y: 0.7294 }, front: { x: 0.7896, y: 0.7294 }, tireR: 0.0728, windows: { x: 0.1294, y: 0.2014, w: 0.4556, h: 0.1831 }, p5: 24.0, p95: 172.0 }
    },
    colorways: [
      { id: 'red', name: 'قرمز براق', src: '/cars/peugeot-207.jpg', finish: 'gloss' },
      { id: 'matte', name: 'مشکی مات', src: '/cars/peugeot-207-matte.jpg', finish: 'matte' },
      { id: 'blue', name: 'آبی متالیک', src: '/cars/peugeot-207-blue.jpg', finish: 'metallic' },
      { id: 'orange', name: 'نارنجی آتشین', src: '/cars/peugeot-207-orange.jpg', finish: 'gloss' },
    ],
    name: 'پژو ۲۰۷',
    brand: 'ایران‌خودرو',
    tagline: 'هاچ‌بک خوش‌دست و جوان‌پسند',
    bodyStyle: 'hatchback',
    family: 'خانواده پژو ۲۰۶ / ۲۰۷ (پلتفرم PSA PF1)',
    origin: 'فرانسه — پژو (Project A9)',
    yearsInIran: 'از ۱۳۹۱ (۲۰۱۲) تا امروز',
    description:
      'پژو ۲۰۷ در واقع نسخهٔ ارتقایافته و فیس‌لیفت‌شدهٔ هاچ‌بک محبوب ۲۰۶ است. نسخهٔ مونتاژ ایران‌خودرو با نام ۲۰۷i شناخته می‌شود و پس از قطع همکاری پژو با ایران، با داخلی‌سازی بالا به تولید رسید. طراحی پرانرژی، فرمان تیز و کابین جمع‌وجور، آن را به یکی از محبوب‌ترین هاچ‌بک‌های بازار ایران تبدیل کرده است.',
    highlights: [
      'فرمان‌پذیری چابک و مناسب شهر',
      'کابین آی‌کابین با نمایشگر و کلاستر دیجیتال',
      'تنوع گیربکس دستی و اتوماتیک',
    ],
    summary: [
      { label: 'کلاس', value: 'هاچ‌بک ۵ در' },
      { label: 'پلتفرم', value: 'PSA PF1' },
      { label: 'موتور', value: 'TU5 ۱.۶ لیتری' },
      { label: 'تولید در ایران', value: '۱۳۹۱ تاکنون' },
    ],
    colors: paintPhotos('peugeot-207'),
    rims: ['five', 'sport', 'multi', 'mesh', 'turbine'],
    rimColors: ['silver', 'black', 'bronze', 'red'],
    trims: [
      {
        name: '۲۰۷i دنده‌ای',
        price: 790000000,
        subtitle: 'پایه با گیربکس ۵ سرعته دستی',
        engine: 'TU5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۰۵ اسب‌بخار @ ۵۸۰۰',
        torque: '۱۴۲ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۰.۳ ثانیه',
        fuel: 'بنزین',
        consumption: '۷.۵ لیتر در صد کیلومتر',
        weight: '۱۱۲۰ کیلوگرم',
        features: ['تهویه مطبوع دستی', 'شیشه‌بالابر برقی', 'ایموبیلایزر', 'رینگ ۱۴ اینچ'],
      },
      {
        name: '۲۰۷i اتوماتیک',
        price: 895000000,
        subtitle: 'گیربکس ۴ سرعته AL4',
        engine: 'TU5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۰۵ اسب‌بخار @ ۵۸۰۰',
        torque: '۱۴۲ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۴ سرعته اتوماتیک',
        topSpeed: '۱۸۵ کیلومتر/ساعت',
        zeroHundred: '۱۲.۱ ثانیه',
        fuel: 'بنزین',
        consumption: '۸.۲ لیتر در صد کیلومتر',
        weight: '۱۱۶۰ کیلوگرم',
        features: ['گیربکس اتوماتیک', 'کروزکنترل', 'سنسور دنده‌عقب', 'صندلی‌های برقی'],
      },
      {
        name: '۲۰۷i آی‌کابین',
        price: 845000000,
        subtitle: 'کابین دیجیتال و مالتی‌مدیا',
        engine: 'TU5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۰۵ اسب‌بخار @ ۵۸۰۰',
        torque: '۱۴۲ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۰.۳ ثانیه',
        fuel: 'بنزین',
        consumption: '۷.۶ لیتر در صد کیلومتر',
        weight: '۱۱۳۰ کیلوگرم',
        features: ['نمایشگر لمسی ۷ اینچ', 'کلاستر دیجیتال', 'دوربین عقب', 'بلوتوث و USB'],
      },
    ],
    history: [
      { year: '۲۰۰۶', title: 'تولد در اروپا', desc: 'پژو ۲۰۷ در پاریس رونمایی شد و جایگزین پرفروش‌ترین هاچ‌بک اروپا، یعنی ۲۰۶، گردید.' },
      { year: '۲۰۰۸', title: '۲۰۷+ (فیس‌لیفت ۲۰۶)', desc: 'پژو نسخهٔ ۲۰۷+ را معرفی کرد؛ همان پلتفرم ۲۰۶ با چهره و کابین جدید که بعدها پایهٔ ۲۰۷i ایران شد.' },
      { year: '۲۰۱۲', title: 'ورود به ایران', desc: 'ایران‌خودرو مونتاژ ۲۰۷i را آغاز کرد؛ اندکی پس از قطع همکاری PSA، تولید با قطعات داخلی ادامه یافت.' },
      { year: '۲۰۱۷', title: 'گیربکس اتوماتیک', desc: 'نسخهٔ اتوماتیک با گیربکس AL4 عرضه شد تا رانندگی شهری آسان‌تر شود.' },
      { year: '۲۰۲۰', title: 'عصر آی‌کابین', desc: 'نسخهٔ آی‌کابین با کلاستر دیجیتال و مالتی‌مدیا معرفی شد و چهرهٔ ۲۰۷ به‌روزرسانی گردید.' },
      { year: 'امروز', title: 'تولید ملی', desc: '۲۰۷ با ضریب داخلی‌سازی بالا، همچنان یکی از پرفروش‌ترین هاچ‌بک‌های بازار ایران است.' },
    ],
    shape: {
      xFront: 784, rearWheelX: 200, frontWheelX: 620, roofY: 98,
      roofRearX: 320, roofFrontX: 560, cowlX: 648, hoodY: 206, deckY: 220,
      rearTopY: 246, style: 'hatchback',
    },
  },

  {
    id: 'peugeot-405',
    slug: 'peugeot-405',
    photo: '/cars/peugeot-405.jpg',
    darkPhoto: '/cars/peugeot-405-cut.png',
    geo: { aspect: 2.5006, rear: { x: 0.234, y: 0.7125 }, front: { x: 0.795, y: 0.7125 }, tireR: 0.065, windows: { x: 0.26, y: 0.1375, w: 0.385, h: 0.2375 } },
    side: {
      src: '/cars/peugeot-405-side.png', mask: '/cars/peugeot-405-mask.png', glass: '/cars/peugeot-405-glass.png',
      geo: { aspect: 2.5006, rear: { x: 0.2314, y: 0.7131 }, front: { x: 0.7983, y: 0.7131 }, tireR: 0.0625, windows: { x: 0.2676, y: 0.2076, w: 0.3721, h: 0.1526 }, p5: 12.0, p95: 243.0 }
    },
    colorways: [
      { id: 'silver', name: 'نقره‌ای', src: '/cars/peugeot-405.jpg', finish: 'gloss' },
      { id: 'matte', name: 'مشکی مات', src: '/cars/peugeot-405-matte.jpg', finish: 'matte' },
      { id: 'red', name: 'قرمز براق', src: '/cars/peugeot-405-red.jpg', finish: 'gloss' },
      { id: 'blue', name: 'آبی متالیک', src: '/cars/peugeot-405-blue.jpg', finish: 'metallic' },
    ],
    name: 'پژو ۴۰۵',
    brand: 'ایران‌خودرو',
    tagline: 'افسانهٔ ماندگار جاده‌های ایران',
    bodyStyle: 'sedan',
    family: 'خانواده پژو ۴۰۵ (پلتفرم PSA)',
    origin: 'فرانسه — طراحی پینین‌فارینا',
    yearsInIran: 'از ۱۳۶۹ (۱۹۹۰) تا امروز',
    description:
      'پژو ۴۰۵ با طراحی کلاسیک پینین‌فارینا، در سال ۱۹۸۸ عنوان خودروی سال اروپا را برد. در ایران اما روایتی متفاوت داشت: پس از پیکان، ۴۰۵ به «ماشین مردم» بدل شد. فضای جادار، استهلاک پایین و شبکهٔ لوازم یدکی گسترده، آن را به یکی از پرتیراژترین خودروهای تاریخ صنعت ایران تبدیل کرده است.',
    highlights: [
      'سدان خانوادگی با فضای بار بزرگ',
      'تنوع موتور XU7 و TU5 و دوگانه‌سوز',
      'قطعات یدکی ارزان و فراوان در کل کشور',
    ],
    summary: [
      { label: 'کلاس', value: 'سدان خانوادگی' },
      { label: 'طراح', value: 'پینین‌فارینا' },
      { label: 'موتور', value: 'XU7 / TU5' },
      { label: 'تولید در ایران', value: '۱۳۶۹ تاکنون' },
    ],
    colors: paintPhotos('peugeot-405'),
    rims: ['five', 'sport', 'multi', 'mesh', 'turbine'],
    rimColors: ['silver', 'black', 'bronze'],
    trims: [
      {
        name: '۴۰۵ GLX',
        price: 615000000,
        subtitle: 'تیپ اقتصادی و پرمشتری',
        engine: 'XU7 / TU3 (بنزینی)',
        displacement: '۱۷۶۱ سی‌سی',
        power: '۹۵–۱۰۰ اسب‌بخار',
        torque: '۱۵۳ نیوتن‌متر',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۸۵ کیلومتر/ساعت',
        zeroHundred: '۱۱.۸ ثانیه',
        fuel: 'بنزین',
        consumption: '۸.۵ لیتر در صد کیلومتر',
        weight: '۱۰۹۰ کیلوگرم',
        features: ['تهویه مطبوع', 'شیشه‌بالابر برقی جلو', 'فرمان هیدرولیک', 'رینگ فولادی ۱۴ اینچ'],
      },
      {
        name: '۴۰۵ SLX',
        price: 685000000,
        subtitle: 'موتور TU5 و آپشن‌های بیشتر',
        engine: 'TU5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۰۵ اسب‌بخار @ ۵۸۰۰',
        torque: '۱۴۲ نیوتن‌متر',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۰.۹ ثانیه',
        fuel: 'بنزین',
        consumption: '۸.۰ لیتر در صد کیلومتر',
        weight: '۱۱۰۰ کیلوگرم',
        features: ['موتور ۱۶ سوپاپ', 'تهویه اتوماتیک', 'سان‌روف', 'رینگ آلومینیومی'],
      },
      {
        name: '۴۰۵ GLX دوگانه‌سوز',
        price: 649000000,
        subtitle: 'نسخه CNG',
        engine: 'XU7 دوگانه‌سوز',
        displacement: '۱۷۶۱ سی‌سی',
        power: '۹۰ اسب‌بخار (بنزین)',
        torque: '۱۴۵ نیوتن‌متر',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۷۵ کیلومتر/ساعت',
        zeroHundred: '۱۳.۰ ثانیه',
        fuel: 'بنزین / CNG',
        consumption: '۸.۷ لیتر + ۵.۵ مترمکعب CNG',
        weight: '۱۱۵۰ کیلوگرم',
        features: ['مخزن CNG', 'سوخت‌رسانی دوگانه', 'کاهش هزینهٔ سوخت', 'استاندارد آلایندگی بهبودیافته'],
      },
    ],
    history: [
      { year: '۱۹۸۷', title: 'رونمایی در پاریس', desc: 'پژو ۴۰۵ با بدنه‌ای به طراحی پینین‌فارینا معرفی شد و جایگزین ۳۰۵ گردید.' },
      { year: '۱۹۸۸', title: 'خودروی سال اروپا', desc: '۴۰۵ عنوان معتبر «Car of the Year» اروپا را از آن خود کرد.' },
      { year: '۱۳۶۹', title: 'خط تولید ایران', desc: 'ایران‌خودرو تولید ۴۰۵ را آغاز کرد و آن را جانشین پیکان نامید.' },
      { year: 'دهه ۸۰', title: 'موتور TU5', desc: 'نمونه‌های SLX با موتور ۱۶ سوپاپ TU5 عرضه شدند و چابکی بیشتری یافتند.' },
      { year: 'دهه ۹۰', title: 'دوگانه‌سوز', desc: 'برای کاهش هزینهٔ سوخت، نسخهٔ دوگانه‌سوز (CNG) به خط تولید اضافه شد.' },
      { year: 'امروز', title: 'تیراژ تاریخی', desc: '۴۰۵ پس از سه دهه، همچنان با تیراژ بالا و قطعات ارزان در ایران تولید می‌شود.' },
    ],
    shape: {
      xFront: 980, rearWheelX: 210, frontWheelX: 810, roofY: 92,
      roofRearX: 360, roofFrontX: 595, cowlX: 688, hoodY: 200, deckY: 222,
      rearTopY: 248, style: 'sedan',
    },
  },

  {
    id: 'dena-plus',
    slug: 'dena-plus',
    photo: '/cars/dena-plus.jpg',
    darkPhoto: '/cars/dena-plus-cut.png',
    geo: { aspect: 2.5397, rear: { x: 0.237, y: 0.7757 }, front: { x: 0.771, y: 0.7757 }, tireR: 0.063, windows: { x: 0.285, y: 0.25, w: 0.355, h: 0.1714 } },
    side: {
      src: '/cars/dena-plus-side.png', mask: '/cars/dena-plus-mask.png', glass: '/cars/dena-plus-glass.png',
      geo: { aspect: 2.5397, rear: { x: 0.2368, y: 0.7965 }, front: { x: 0.7728, y: 0.8002 }, tireR: 0.0607, windows: { x: 0.2949, y: 0.2754, w: 0.3199, h: 0.0999 }, p5: 52.0, p95: 242.0 }
    },
    colorways: [
      { id: 'white', name: 'سفید', src: '/cars/dena-plus.jpg', finish: 'gloss' },
      { id: 'matte', name: 'مشکی مات', src: '/cars/dena-plus-matte.jpg', finish: 'matte' },
      { id: 'red', name: 'قرمز براق', src: '/cars/dena-plus-red.jpg', finish: 'gloss' },
      { id: 'blue', name: 'آبی متالیک', src: '/cars/dena-plus-blue.jpg', finish: 'metallic' },
    ],
    name: 'دنا پلاس',
    brand: 'ایران‌خودرو',
    tagline: 'سدان ملی با چهره‌ای مدرن',
    bodyStyle: 'sedan',
    family: 'خانواده ۴۰۵ / سمند (پلتفرم ملی)',
    origin: 'ایران — بر پایه پلتفرم ۴۰۵',
    yearsInIran: 'از ۱۳۹۲ (دنا) — پلاس از ۱۳۹۶',
    description:
      'دنا نخستین سدان ملی ایران‌خودرو بر پایهٔ پلتفرم ۴۰۵ بود که با چهره‌ای به‌روزتر و کابین مجهزتر عرضه شد. دنا پلاس فیس‌لیفتی کامل با سپرهای اسپرت، مولتی‌مدیا و موتور EF7 است. نسخه‌های اتوماتیک و توربو نیز بعدها به خانوادهٔ آن پیوستند.',
    highlights: [
      'طراحی ملی با چهرهٔ اسپرت',
      'موتور EF7 با پایداری مناسب',
      'آپشن‌های رفاهی متنوع (اتوماتیک / توربو)',
    ],
    summary: [
      { label: 'کلاس', value: 'سدان ملی' },
      { label: 'پلتفرم', value: 'مشتق‌شده از ۴۰۵' },
      { label: 'موتور', value: 'EF7 ۱.۷ لیتری' },
      { label: 'تولید', value: '۱۳۹۲ تاکنون' },
    ],
    colors: paintPhotos('dena-plus'),
    rims: ['five', 'sport', 'multi', 'mesh', 'turbine'],
    rimColors: ['silver', 'black', 'bronze', 'red'],
    trims: [
      {
        name: 'دنا پلاس دنده‌ای',
        price: 875000000,
        subtitle: 'تیپ پایه با موتور EF7',
        engine: 'EF7 (بنزینی)',
        displacement: '۱۶۴۸ سی‌سی',
        power: '۱۱۳ اسب‌بخار @ ۶۰۰۰',
        torque: '۱۵۵ نیوتن‌متر @ ۴۲۰۰',
        transmission: '۵ سرعته دستی',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۱.۵ ثانیه',
        fuel: 'بنزین',
        consumption: '۷.۸ لیتر در صد کیلومتر',
        weight: '۱۲۵۰ کیلوگرم',
        features: ['مولتی‌مدیا ۷ اینچ', 'کروزکنترل', 'سنسور فشار باد تایر', 'رینگ ۱۵ اینچ'],
      },
      {
        name: 'دنا پلاس اتوماتیک',
        price: 985000000,
        subtitle: 'گیربکس ۶ سرعته',
        engine: 'EF7 (بنزینی)',
        displacement: '۱۶۴۸ سی‌سی',
        power: '۱۱۳ اسب‌بخار @ ۶۰۰۰',
        torque: '۱۵۵ نیوتن‌متر @ ۴۲۰۰',
        transmission: '۶ سرعته اتوماتیک',
        topSpeed: '۱۸۵ کیلومتر/ساعت',
        zeroHundred: '۱۲.۸ ثانیه',
        fuel: 'بنزین',
        consumption: '۸.۴ لیتر در صد کیلومتر',
        weight: '۱۲۹۰ کیلوگرم',
        features: ['گیربکس اتوماتیک', 'دوربین ۳۶۰', 'صندلی برقی راننده', 'آینهٔ تاشو برقی'],
      },
      {
        name: 'دنا پلاس توربو',
        price: 1049000000,
        subtitle: 'موتور پرخوران EF7-TC',
        engine: 'EF7-TC (توربو)',
        displacement: '۱۶۴۸ سی‌سی',
        power: '۱۵۰ اسب‌بخار @ ۵۵۰۰',
        torque: '۲۱۵ نیوتن‌متر @ ۲۲۰۰',
        transmission: '۶ سرعته دستی',
        topSpeed: '۲۰۵ کیلومتر/ساعت',
        zeroHundred: '۹.۸ ثانیه',
        fuel: 'بنزین',
        consumption: '۸.۰ لیتر در صد کیلومتر',
        weight: '۱۳۰۰ کیلوگرم',
        features: ['توربوشارژر', 'نمایشگر لمسی', 'خروجی اگزوز اسپرت', 'ترمزهای دیسکی بهبودیافته'],
      },
    ],
    history: [
      { year: '۱۳۹۰', title: 'معرفی دنا', desc: 'ایران‌خودرو نخستین سدان ملی خود را با نام دنا، بر پایهٔ پلتفرم ۴۰۵، رونمایی کرد.' },
      { year: '۱۳۹۲', title: 'تولید انبوه', desc: 'دنا وارد خط تولید شد و به‌عنوان جایگزینی مدرن‌تر برای ۴۰۵ و سمند معرفی گردید.' },
      { year: '۱۳۹۶', title: 'دنا پلاس', desc: 'فیس‌لیفت کامل با سپرهای اسپرت، کابین بازطراحی‌شده و مولتی‌مدیا عرضه شد.' },
      { year: '۱۳۹۸', title: 'موتور پایا', desc: 'نسخهٔ مجهز به موتور EF7 پایا (کم‌مصرف‌تر) به خانواده اضافه شد.' },
      { year: '۱۴۰۰', title: 'دنا پلاس اتوماتیک', desc: 'با گیربکس ۶ سرعتهٔ اتوماتیک، رانندگی راحت‌تری برای مشتریان فراهم شد.' },
      { year: 'امروز', title: 'خانوادهٔ کامل', desc: 'دنا پلاس با تیپ‌های دستی، اتوماتیک و توربو، یکی از ستون‌های سبد محصولات ملی است.' },
    ],
    shape: {
      xFront: 960, rearWheelX: 218, frontWheelX: 800, roofY: 96,
      roofRearX: 352, roofFrontX: 600, cowlX: 695, hoodY: 205, deckY: 228,
      rearTopY: 250, style: 'sedan',
    },
  },

  {
    id: 'tara',
    slug: 'tara',
    photo: '/cars/tara.jpg',
    darkPhoto: '/cars/tara-cut.png',
    geo: { aspect: 2.1741, rear: { x: 0.232, y: 0.7609 }, front: { x: 0.788, y: 0.7609 }, tireR: 0.063, windows: { x: 0.295, y: 0.25, w: 0.34, h: 0.1957 } },
    side: {
      src: '/cars/tara-side.png', mask: '/cars/tara-mask.png', glass: '/cars/tara-glass.png',
      geo: { aspect: 2.1741, rear: { x: 0.2305, y: 0.7633 }, front: { x: 0.7905, y: 0.7643 }, tireR: 0.0659, windows: { x: 0.2246, y: 0.2781, w: 0.4062, h: 0.1274 }, p5: 20.0, p95: 179.0 }
    },
    colorways: [
      { id: 'gray', name: 'خاکستری متالیک', src: '/cars/tara.jpg', finish: 'metallic' },
      { id: 'matte', name: 'مشکی مات', src: '/cars/tara-matte.jpg', finish: 'matte' },
      { id: 'red', name: 'قرمز براق', src: '/cars/tara-red.jpg', finish: 'gloss' },
      { id: 'blue', name: 'آبی متالیک', src: '/cars/tara-blue.jpg', finish: 'metallic' },
    ],
    name: 'تارا',
    brand: 'ایران‌خودرو',
    tagline: 'محصول ملی نوین بر پایهٔ پژو ۳۰۱',
    bodyStyle: 'sedan',
    family: 'خانواده پژو ۲۰۸ / ۳۰۱ (پلتفرم PSA PF1)',
    origin: 'ایران — بر پایه پلتفرم پژو ۳۰۱',
    yearsInIran: 'از ۱۳۹۹ (۲۰۲۰) تا امروز',
    description:
      'تارا بر پایهٔ پلتفرم مدرن PF1 پژو (هم‌خانوادهٔ ۲۰۸ و ۳۰۱) طراحی شد. قرار بود ابتدا با همکاری پژو و انتقال دانش فنی ۳۰۱ به تولید برسد، اما با خروج دوبارهٔ PSA، ایران‌خودرو آن را با داخلی‌سازی بالا به تولید رساند. بدنهٔ صلب، کیسه‌های هوای متعدد و گیربکس ۶ سرعته، تارا را به یکی از ایمن‌ترین و به‌روزترین سدان‌های ملی بدل کرده است.',
    highlights: [
      'پلتفرم مدرن PF1 با ایمنی بالا',
      'گیربکس ۶ سرعته دستی و اتوماتیک',
      'ضریب داخلی‌سازی بالا و قطع وابستگی',
    ],
    summary: [
      { label: 'کلاس', value: 'سدان جمع‌وجور' },
      { label: 'پلتفرم', value: 'PSA PF1 (پژو ۳۰۱)' },
      { label: 'موتور', value: 'EC5 / TU5 ۱.۶ لیتری' },
      { label: 'تولید', value: '۱۳۹۹ تاکنون' },
    ],
    colors: paintPhotos('tara'),
    rims: ['five', 'sport', 'multi', 'mesh', 'turbine'],
    rimColors: ['silver', 'black', 'bronze', 'red'],
    trims: [
      {
        name: 'تارا دستی',
        price: 895000000,
        subtitle: 'گیربکس ۶ سرعته دستی',
        engine: 'EC5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۱۳ اسب‌بخار @ ۵۸۵۰',
        torque: '۱۴۴ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۶ سرعته دستی',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۰.۹ ثانیه',
        fuel: 'بنزین',
        consumption: '۶.۹ لیتر در صد کیلومتر',
        weight: '۱۲۱۰ کیلوگرم',
        features: ['۶ کیسهٔ هوا', 'کنترل پایداری ESC', 'مولتی‌مدیا ۷ اینچ', 'رینگ ۱۵ اینچ'],
      },
      {
        name: 'تارا اتوماتیک',
        price: 985000000,
        subtitle: 'گیربکس ۶ سرعته اتوماتیک',
        engine: 'EC5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۱۳ اسب‌بخار @ ۵۸۵۰',
        torque: '۱۴۴ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۶ سرعته اتوماتیک',
        topSpeed: '۱۸۵ کیلومتر/ساعت',
        zeroHundred: '۱۲.۲ ثانیه',
        fuel: 'بنزین',
        consumption: '۷.۳ لیتر در صد کیلومتر',
        weight: '۱۲۴۰ کیلوگرم',
        features: ['گیربکس اتوماتیک', 'دوربین عقب', 'کروزکنترل', 'سنسور باران'],
      },
      {
        name: 'تارا پلاس',
        price: 945000000,
        subtitle: 'نسخهٔ فول‌آپشن',
        engine: 'EC5 / TU5 (بنزینی)',
        displacement: '۱۵۸۷ سی‌سی',
        power: '۱۱۳ اسب‌بخار @ ۵۸۵۰',
        torque: '۱۴۴ نیوتن‌متر @ ۴۰۰۰',
        transmission: '۶ سرعته دستی / اتوماتیک',
        topSpeed: '۱۹۰ کیلومتر/ساعت',
        zeroHundred: '۱۰.۹ ثانیه',
        fuel: 'بنزین',
        consumption: '۷.۰ لیتر در صد کیلومتر',
        weight: '۱۲۲۰ کیلوگرم',
        features: ['۶ کیسهٔ هوا', 'رینگ آلومینیومی ۱۶ اینچ', 'صفحهٔ کیلومتر دیجیتال', 'تهویه اتوماتیک'],
      },
    ],
    history: [
      { year: '۲۰۱۲', title: 'تولد پژو ۳۰۱', desc: 'پژو ۳۰۱ بر پایهٔ پلتفرم مدرن PF1 (هم‌خانوادهٔ ۲۰۸) معرفی شد.' },
      { year: '۱۳۹۵', title: 'انتقال دانش فنی', desc: 'در دوران پسابرجام، قراردادی برای انتقال پلتفرم ۳۰۱ به ایران‌خودرو امضا شد.' },
      { year: '۱۳۹۸', title: 'رونمایی تارا', desc: 'ایران‌خودرو محصول ملی خود را با نام تارا، بر پایهٔ ۳۰۱، معرفی کرد.' },
      { year: '۱۳۹۹', title: 'آغاز تولید', desc: 'تارا با گیربکس دستی وارد خط تولید شد؛ خروج PSA مانع توقف آن نشد.' },
      { year: '۱۴۰۰', title: 'نسخهٔ اتوماتیک', desc: 'تارا با گیربکس ۶ سرعتهٔ اتوماتیک عرضه شد و ایمنی ۵ ستاره‌اش مورد توجه قرار گرفت.' },
      { year: 'امروز', title: 'ملی با افتخار', desc: 'با داخلی‌سازی بالا، تارا نماد استقلال صنعتی ایران‌خودرو در یک دههٔ اخیر است.' },
    ],
    shape: {
      xFront: 922, rearWheelX: 210, frontWheelX: 770, roofY: 94,
      roofRearX: 345, roofFrontX: 590, cowlX: 678, hoodY: 202, deckY: 224,
      rearTopY: 248, style: 'sedan',
    },
  },
]

export function getCar(slug: string): Car | undefined {
  return cars.find((c) => c.slug === slug)
}

// ===== Rim & finish metadata =====
export const RIM_STYLES: { id: RimStyleId; name: string; note: string }[] = [
  { id: 'five', name: 'پنج‌پر کلاسیک', note: 'ساده و بی‌دردسر' },
  { id: 'sport', name: 'اسپرت شکاف‌دار', note: 'ظاهر اسپرت و جوان' },
  { id: 'multi', name: 'چندپر (۱۰ پر)', note: 'ظاهر لوکس و سنگین' },
  { id: 'mesh', name: 'توری', note: 'استایل مسابقه‌ای' },
  { id: 'turbine', name: 'توربین', note: 'طراحی بسته و مدرن' },
]

export const RIM_COLORS: { id: RimColorId; name: string; hex: string }[] = [
  { id: 'silver', name: 'نقره‌ای', hex: '#cdd3da' },
  { id: 'black', name: 'مشکی', hex: '#23262c' },
  { id: 'bronze', name: 'برنزی', hex: '#9c6b2f' },
  { id: 'red', name: 'قرمز', hex: '#c1222b' },
]

export const FINISHES: { id: Finish; name: string; note: string }[] = [
  { id: 'gloss', name: 'براق', note: 'رنگ کارخانه‌ای درخشان' },
  { id: 'metallic', name: 'متالیک', note: 'تزئینات اکلیلی' },
  { id: 'matte', name: 'مات', note: 'بدون بازتاب — استایل کاستوم' },
]

// ===== Real rim photos sold in the Iranian aftermarket (Studio) =====
export type StudioRimId = 'te37' | 'bbs' | 'vossen' | 'enkei' | 'classic5' | 'turbine'
export interface StudioRim {
  id: StudioRimId
  name: string
  note: string
  src: string
  price: number // تومان، دست کامل
}
export const STUDIO_RIMS: StudioRim[] = [
  { id: 'te37', name: 'ولک TE37 برنزی', note: 'شش‌پره ژاپنی، مسابقه‌ای', src: '/rims/te37.png', price: 48_000_000 },
  { id: 'bbs', name: 'BBS LM نقره‌ای', note: 'مشبک کلاسیک با لب پولیشی', src: '/rims/bbs.png', price: 62_000_000 },
  { id: 'vossen', name: 'ووسن مشکی براق', note: 'پنج‌پره دوشاخه اسپرت', src: '/rims/vossen.png', price: 56_000_000 },
  { id: 'enkei', name: 'انکی RPF1 نقره‌ای', note: 'سبک و مسابقه‌ای', src: '/rims/enkei.png', price: 39_000_000 },
  { id: 'classic5', name: 'کروم کلاسیک ۵پره', note: 'دیپ‌دیش کلاسیک آمریکایی', src: '/rims/classic5.png', price: 34_000_000 },
  { id: 'turbine', name: 'توربین مشکی مات', note: 'پره‌های چرخان مدرن', src: '/rims/turbine.png', price: 37_000_000 },
]

// the three factory paints shared by all cars (UI uses per-car paintPhotos)
export const ALL_PAINTS: CarColor[] = PAINT_DEFS.map((p) => ({ ...p }))

// ===== Listings (آگهی‌های فروش — به سبک سایت مرجع) =====
export type ListingTag = 'new' | 'featured' | 'drop' | 'lowkm' | '360'

export interface Seller {
  name: string
  type: 'pro' | 'private'
  rating?: number
  reviews?: number
  address: string
}

export interface Listing {
  id: string
  carSlug: string
  trimIndex: number
  city: string
  year: string
  km: number
  price: number
  oldPrice?: number
  colorName: string
  seller: Seller
  tags: ListingTag[]
}

const SELLERS: Record<string, Seller> = {
  pars: { name: 'گالری اتومبیل پارس', type: 'pro', rating: 4.8, reviews: 312, address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴۱۵' },
  modern: { name: 'نمایشگاه خودرو مدرن', type: 'pro', rating: 4.9, reviews: 401, address: 'تهران، بلوار میرداماد، مجتمع خودرویی مدرن' },
  naghsh: { name: 'اتوگالری نقش‌جهان', type: 'pro', rating: 4.6, reviews: 216, address: 'اصفهان، خیابان شیخ صدوق شمالی' },
  sahel: { name: 'گالری خودرو ساحل', type: 'pro', rating: 4.7, reviews: 289, address: 'مشهد، بلوار احمدآباد، نبش خیابان راهنمایی' },
  azarbayjan: { name: 'گالری آذربایجان', type: 'pro', rating: 4.3, reviews: 98, address: 'تبریز، خیابان امام خمینی، روبه‌روی مصلی' },
  eram: { name: 'نمایشگاه خودرو ارم', type: 'pro', rating: 4.4, reviews: 154, address: 'شیراز، بلوار مدرس، مجتمع نمایشگاهی ارم' },
  park: { name: 'اتو پارک کرج', type: 'pro', rating: 4.6, reviews: 203, address: 'کرج، بلوار ملاصدرا، نمایشگاه اتوپارک' },
  farmanieh: { name: 'اتوگالری فرمانیه', type: 'pro', rating: 4.5, reviews: 178, address: 'تهران، خیابان فرمانیه، پلاک ۸۹' },
  personal1: { name: 'آقای محمدی', type: 'private', address: 'اهواز، کیانپارس، خیابان ۱۴ غربی' },
  personal2: { name: 'خانم کریمی', type: 'private', address: 'قم، بلوار امین، کوچه ۱۲' },
}

export const listings: Listing[] = [
  { id: 'l1', carSlug: 'peugeot-207', trimIndex: 2, city: 'تهران', year: '۱۴۰۳', km: 4200, price: 845000000, colorName: 'سفید', seller: SELLERS.pars, tags: ['new', '360'] },
  { id: 'l2', carSlug: 'peugeot-207', trimIndex: 1, city: 'اصفهان', year: '۱۴۰۲', km: 18500, price: 895000000, colorName: 'مشکی', seller: SELLERS.naghsh, tags: ['new'] },
  { id: 'l3', carSlug: 'tara', trimIndex: 1, city: 'تهران', year: '۱۴۰۳', km: 3800, price: 985000000, oldPrice: 1045000000, colorName: 'خاکستری', seller: SELLERS.modern, tags: ['drop', '360'] },
  { id: 'l4', carSlug: 'tara', trimIndex: 2, city: 'مشهد', year: '۱۴۰۳', km: 6100, price: 945000000, colorName: 'سفید', seller: SELLERS.sahel, tags: ['featured', 'lowkm', '360'] },
  { id: 'l5', carSlug: 'dena-plus', trimIndex: 2, city: 'تهران', year: '۱۴۰۲', km: 9400, price: 1049000000, colorName: 'مشکی', seller: SELLERS.farmanieh, tags: ['lowkm'] },
  { id: 'l6', carSlug: 'dena-plus', trimIndex: 0, city: 'شیراز', year: '۱۴۰۲', km: 12300, price: 875000000, oldPrice: 915000000, colorName: 'سفید', seller: SELLERS.eram, tags: ['drop'] },
  { id: 'l7', carSlug: 'peugeot-405', trimIndex: 1, city: 'تبریز', year: '۱۴۰۱', km: 27800, price: 685000000, colorName: 'نقره‌ای', seller: SELLERS.azarbayjan, tags: ['new'] },
  { id: 'l8', carSlug: 'peugeot-405', trimIndex: 2, city: 'قم', year: '۱۴۰۰', km: 45200, price: 649000000, colorName: 'سفید', seller: SELLERS.personal2, tags: [] },
  { id: 'l9', carSlug: 'peugeot-207', trimIndex: 0, city: 'کرج', year: '۱۴۰۲', km: 15600, price: 790000000, oldPrice: 825000000, colorName: 'قرمز', seller: SELLERS.park, tags: ['drop'] },
  { id: 'l10', carSlug: 'tara', trimIndex: 0, city: 'تهران', year: '۱۴۰۲', km: 8900, price: 895000000, colorName: 'خاکستری', seller: SELLERS.pars, tags: ['lowkm', 'new'] },
  { id: 'l11', carSlug: 'dena-plus', trimIndex: 1, city: 'اصفهان', year: '۱۴۰۳', km: 5400, price: 985000000, colorName: 'سفید', seller: SELLERS.naghsh, tags: ['lowkm', '360'] },
  { id: 'l12', carSlug: 'peugeot-405', trimIndex: 0, city: 'اهواز', year: '۱۴۰۱', km: 38900, price: 615000000, colorName: 'نقره‌ای', seller: SELLERS.personal1, tags: [] },
  { id: 'l13', carSlug: 'peugeot-207', trimIndex: 2, city: 'مشهد', year: '۱۴۰۳', km: 1900, price: 839000000, colorName: 'مشکی', seller: SELLERS.sahel, tags: ['lowkm'] },
  { id: 'l14', carSlug: 'tara', trimIndex: 2, city: 'تهران', year: '۱۴۰۳', km: 12000, price: 939000000, colorName: 'مشکی', seller: SELLERS.modern, tags: ['new', '360'] },
]

// ===== Formatting helpers =====
export const faNum = (n: number) => n.toLocaleString('fa-IR')

export function priceFa(n: number): string {
  if (n >= 1_000_000_000) {
    const v = Math.round((n / 1e9) * 100) / 100
    return `${v.toLocaleString('fa-IR')} میلیارد تومان`
  }
  return `${faNum(Math.round(n / 1_000_000))} میلیون تومان`
}

export function listingCar(l: Listing): Car {
  return cars.find((c) => c.slug === l.carSlug)!
}

export function listingTrim(l: Listing) {
  return listingCar(l).trims[l.trimIndex]
}
