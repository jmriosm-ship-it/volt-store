import { useId } from 'react'

/* Dibujos de referencia para los productos que aún no tienen foto */
const SHADES = [['#d8c9b4', '#8f7f68'], ['#6f86d8', '#2c3b78'], ['#4a4a55', '#17171d'], ['#9cc7b4', '#3f6e5d'], ['#c8b6ec', '#6d589c'], ['#e8899a', '#8f3a4d']]
const WHITE = ['#ffffff', '#c9c9d2']
const DARK = ['#4a4a55', '#17171d']
const BOLT = 'M15 0 3 14h7l-2 10L21 9h-8l2-9Z'
const Bolt = ({ x, y, s = 2, fill = '#ffd400' }) => <path d={BOLT} fill={fill} transform={`translate(${x} ${y}) scale(${s})`} />

const kindOf = (p) => {
  const n = p.name
  if (p.category === 'vid') return 'glass'
  if (p.category === 'for') return 'case'
  if (p.category === 'sw') return 'watch'
  if (p.category === 'car') return /^Cable/.test(n) ? 'cable' : /Inal/.test(n) ? 'pad' : /Completo/.test(n) ? 'charger-full' : 'charger'
  if (p.category === 'aud') return /Airpods Max/.test(n) ? 'headset' : /Airpods|Buds/.test(n) ? 'buds' : 'wired'
  if (/Pulso/.test(n)) return 'band'
  if (/Power Bank/.test(n)) return 'bank'
  if (/Protector Airpods/.test(n)) return 'buds'
  if (/Cámara/.test(n)) return 'camera'
  if (/Mouse|Teclado/.test(n)) return 'mouse'
  if (/Luz|Panel|Proyector/.test(n)) return 'lamp'
  return 'box'
}

const cable = (stroke) => (
  <>
    <path d="M60 205c-45 25-20 80 40 66s110-20 82 14" fill="none" stroke={stroke} strokeWidth="11" strokeLinecap="round" />
    <rect x="46" y="172" width="28" height="38" rx="8" fill={stroke} />
    <rect x="52" y="156" width="16" height="18" rx="5" fill="#9b9ba6" />
  </>
)

const SHAPES = {
  charger: (g) => (
    <>
      <rect x="90" y="30" width="16" height="48" rx="6" fill="#b8b8c2" />
      <rect x="134" y="30" width="16" height="48" rx="6" fill="#b8b8c2" />
      <rect x="55" y="68" width="130" height="165" rx="30" fill={g} />
      <rect x="96" y="196" width="48" height="16" rx="8" fill="#26262e" />
      <Bolt x={96} y={104} fill="#16130a" />
    </>
  ),
  'charger-full': (g) => (
    <>
      <rect x="112" y="18" width="14" height="40" rx="5" fill="#b8b8c2" />
      <rect x="150" y="18" width="14" height="40" rx="5" fill="#b8b8c2" />
      <rect x="85" y="50" width="108" height="130" rx="24" fill={g} />
      <Bolt x={115} y={82} fill="#16130a" />
      {cable('#f4f4f6')}
    </>
  ),
  cable: () => (
    <>
      <path d="M70 80C20 130 70 175 130 150s95 10 50 60-110 20-85 65" fill="none" stroke="#f4f4f6" strokeWidth="13" strokeLinecap="round" />
      <rect x="55" y="40" width="32" height="48" rx="10" fill="#e4e4ea" />
      <rect x="62" y="20" width="18" height="22" rx="6" fill="#9b9ba6" />
      <rect x="80" y="252" width="32" height="40" rx="10" fill="#e4e4ea" />
    </>
  ),
  pad: (g) => (
    <>
      <circle cx="120" cy="130" r="92" fill={g} />
      <circle cx="120" cy="130" r="62" fill="none" stroke="#00000033" strokeWidth="6" />
      <Bolt x={96} y={106} fill="#16130a" />
      <path d="M120 222c0 40 50 20 70 60" fill="none" stroke="#f4f4f6" strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  buds: (g) => (
    <>
      <g fill={g}>
        <circle cx="72" cy="55" r="27" /><rect x="62" y="62" width="21" height="66" rx="10" />
        <circle cx="168" cy="55" r="27" /><rect x="157" y="62" width="21" height="66" rx="10" />
        <rect x="38" y="140" width="164" height="136" rx="52" />
      </g>
      <circle cx="68" cy="50" r="9" fill="#26262e" /><circle cx="172" cy="50" r="9" fill="#26262e" />
      <path d="M42 192h156" stroke="#00000033" strokeWidth="4" />
      <circle cx="120" cy="222" r="6" fill="#ffd400" />
    </>
  ),
  headset: (g) => (
    <>
      <path d="M50 170C40 20 200 20 190 170" fill="none" stroke={g} strokeWidth="18" strokeLinecap="round" />
      <rect x="22" y="140" width="66" height="112" rx="32" fill={g} />
      <rect x="152" y="140" width="66" height="112" rx="32" fill={g} />
      <rect x="74" y="154" width="18" height="84" rx="9" fill="#26262e" />
      <rect x="148" y="154" width="18" height="84" rx="9" fill="#26262e" />
    </>
  ),
  wired: () => (
    <>
      <path d="M70 70c-6 90 50 60 50 130m50-130c6 90-50 60-50 130v62" fill="none" stroke="#f4f4f6" strokeWidth="7" strokeLinecap="round" />
      <circle cx="70" cy="55" r="27" fill="#f4f4f6" /><circle cx="170" cy="55" r="27" fill="#f4f4f6" />
      <circle cx="70" cy="55" r="12" fill="#26262e" /><circle cx="170" cy="55" r="12" fill="#26262e" />
      <rect x="111" y="252" width="18" height="40" rx="7" fill="#b8b8c2" />
    </>
  ),
  watch: (g) => (
    <>
      <path d="M82 20h76l10 66H72Zm-10 194h96l-10 66H82Z" fill={g} />
      <rect x="45" y="68" width="150" height="164" rx="44" fill="#0b0b0f" stroke="#c9c9d2" strokeWidth="7" />
      <rect x="196" y="112" width="12" height="38" rx="6" fill="#c9c9d2" />
      <Bolt x={101} y={90} s={1.6} />
      <text x="120" y="190" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="800" fontFamily="Sora,sans-serif">10:10</text>
    </>
  ),
  band: (g) => (
    <>
      <path d="M85 15h70l8 270H77Z" fill={g} />
      {[185, 208, 231, 254].map((y) => <circle key={y} cx="120" cy={y} r="6" fill="#00000055" />)}
      <rect x="76" y="108" width="88" height="22" rx="8" fill="#00000033" />
      <rect x="92" y="34" width="56" height="42" rx="12" fill="none" stroke="#c9c9d2" strokeWidth="9" />
    </>
  ),
  glass: () => (
    <>
      <rect x="52" y="18" width="136" height="264" rx="30" fill="#ffffff30" stroke="#16161b" strokeWidth="7" />
      <rect x="92" y="30" width="56" height="15" rx="7" fill="#16161b" />
      <path d="M66 190 170 60M66 232 188 82" stroke="#ffffffaa" strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  case: (g) => (
    <>
      <rect x="52" y="14" width="136" height="272" rx="34" fill={g} stroke="#00000033" strokeWidth="5" />
      <rect x="64" y="28" width="66" height="70" rx="20" fill="#0b0b0f55" />
      <circle cx="85" cy="49" r="13" fill="#0b0b0f" /><circle cx="85" cy="78" r="13" fill="#0b0b0f" /><circle cx="112" cy="63" r="13" fill="#0b0b0f" />
      <Bolt x={96} y={135} fill="#ffffffaa" />
    </>
  ),
  bank: (g) => (
    <>
      <rect x="55" y="20" width="130" height="260" rx="28" fill={g} />
      <Bolt x={96} y={95} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={90 + i * 20} cy="235" r="5" fill={i < 3 ? '#ffd400' : '#ffffff33'} />)}
    </>
  ),
  camera: (g) => (
    <>
      <rect x="55" y="225" width="130" height="38" rx="14" fill={g} />
      <rect x="105" y="180" width="30" height="55" fill={g} />
      <circle cx="120" cy="115" r="86" fill={g} />
      <circle cx="120" cy="115" r="52" fill="#0b0b0f" /><circle cx="120" cy="115" r="24" fill="#1d2740" />
      <circle cx="107" cy="101" r="8" fill="#9fb4e8" /><circle cx="170" cy="70" r="6" fill="#ffd400" />
    </>
  ),
  mouse: (g) => (
    <>
      <rect x="55" y="35" width="130" height="230" rx="65" fill={g} />
      <path d="M120 35v85M57 120h126" stroke="#00000044" strokeWidth="4" />
      <rect x="111" y="62" width="18" height="40" rx="9" fill="#ffd400" />
    </>
  ),
  lamp: (g) => (
    <>
      <rect x="112" y="190" width="16" height="70" fill="#b8b8c2" />
      <rect x="70" y="255" width="100" height="22" rx="11" fill="#b8b8c2" />
      <rect x="35" y="40" width="170" height="160" rx="24" fill={g} />
      <rect x="50" y="55" width="140" height="130" rx="14" fill="#fff7c2" />
      <Bolt x={96} y={96} />
    </>
  ),
  box: (g) => (
    <>
      <path d="m120 30 90 45v140l-90 50-90-50V75Z" fill={g} />
      <path d="m30 75 90 48 90-48M120 123v142" stroke="#00000044" strokeWidth="5" fill="none" />
      <Bolt x={50} y={140} s={1.8} />
    </>
  ),
}

export default function Thing({ p, className }) {
  const grad = useId()
  const kind = kindOf(p)
  const shade = SHADES[[...p.name].reduce((s, c) => s + c.charCodeAt(0), 0) % SHADES.length]
  const [a, b] = ['charger', 'charger-full', 'buds', 'pad'].includes(kind) ? WHITE
    : ['headset', 'mouse', 'camera', 'bank'].includes(kind) ? DARK : shade
  return (
    <svg className={className} viewBox="0 0 240 300" role="img" aria-label={`Imagen ilustrativa de ${p.name}`}>
      <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      {SHAPES[kind](`url(#${grad})`)}
    </svg>
  )
}
