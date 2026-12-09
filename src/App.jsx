import { useEffect, useMemo, useRef, useState, useId } from 'react'
import catalog from './data/catalog.json'
import content from './data/content.json'
import FICHAS from './data/fichas.json'
import Thing from './Drawings.jsx'
import Policies from './Policies.jsx'

const { general, hero, iphone, servicio, beneficios, footer } = content
const money = (n) => '$' + Number(n).toLocaleString('es-CO')
const wa = (msg) =>
  `https://wa.me/${general.whatsapp}?text=${encodeURIComponent(msg || general.whatsappMessage)}`

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (el.classList.add('in'), io.disconnect()),
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}
const Reveal = ({ as: Tag = 'div', className = '', ...p }) => (
  <Tag ref={useReveal()} className={`reveal ${className}`} {...p} />
)

const Svg = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const IconSearch = () => <Svg d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>} />
const IconBag = () => <Svg d={<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>} />
const IconWa = () => <Svg d={<><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6L3 21Z" /><path d="M9 10c.5 2.5 2.5 4.5 5 5l1.2-1.2-2-1-.8.8a4 4 0 0 1-1.8-1.8l.8-.8-1-2L9 10Z" /></>} />

const CAT_ICON = {
  cel: <Svg d={<><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>} size={24} />,
  car: <Svg d={<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />} size={24} />,
  aud: <Svg d={<><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>} size={24} />,
  sw: <Svg d={<><rect x="7" y="7" width="10" height="10" rx="3" /><path d="m9 7 .7-4h4.6l.7 4M9 17l.7 4h4.6l.7-4M12 10v2l1.5 1" /></>} size={24} />,
  vid: <Svg d={<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />} size={24} />,
  for: <Svg d={<><path d="m4 8 8-4 8 4v8l-8 4-8-4V8Z" /><path d="m4 8 8 4 8-4M12 12v8" /></>} size={24} />,
  acc: <Svg d={<><path d="M9 4v5M15 4v5" /><path d="M7 9h10v3a5 5 0 0 1-10 0V9Z" /><path d="M12 17v4" /></>} size={24} />,
}
const CATS = catalog.categories.filter((c) => c.active).sort((a, b) => a.sort_order - b.sort_order)
const COUNTS = {}
catalog.products.forEach((p) => { if (p.active) COUNTS[p.category] = (COUNTS[p.category] || 0) + 1 })

const MIN_FORRO = Math.min(
  ...catalog.products.filter((p) => p.category === 'for' && p.active && p.price).map((p) => p.price),
)
const ANN = [
  hero.badge,
  'Atención directa por WhatsApp',
  ...(Number.isFinite(MIN_FORRO) ? [`Forros para iPhone desde ${money(MIN_FORRO)}`] : []),
  'Servicio técnico confiable en Convención',
  footer.slogan.replace(' ⚡', ''),
]

function Nav({ page, count, onBag, onSearch, q, setQ, onPickCat }) {
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false)
  const [sub, setSub] = useState(false) // categorías desplegadas en el menú del celular
  useEffect(() => {
    if (!mega) return
    const k = (e) => e.key === 'Escape' && setMega(false)
    const c = (e) => !e.target.closest('header.nav') && setMega(false)
    window.addEventListener('keydown', k)
    window.addEventListener('mousedown', c)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('mousedown', c) }
  }, [mega])
  const pick = (code) => { setMega(false); setSub(false); setOpen(false); onPickCat(code) }
  const [sOpen, setSOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const sRef = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (count === 0) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 600)
    return () => clearTimeout(t)
  }, [count])
  const toggleSearch = () => {
    if (window.innerWidth <= 1024) return onSearch()
    if (!sOpen) setTimeout(() => sRef.current?.focus(), 60)
    setSOpen(!sOpen)
  }
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const links = content.header.nav.filter((l) => l.href !== '#productos')
  const [active, setActive] = useState('#inicio')
  useEffect(() => {
    if (page) return setActive('#catalogo')
    const els = links.map((l) => document.querySelector(l.href)).filter(Boolean)
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [page])
  return (
    <>
    <div className="strip" role="region" aria-label="Anuncios">
      <div className="strip-track">
        {[...ANN, ...ANN].map((t, i) => <span key={i} aria-hidden={i >= ANN.length ? 'true' : undefined}>{t}</span>)}
      </div>
    </div>
    <header className={`nav ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`} onMouseLeave={() => setMega(false)}>
      <div className="wrap">
        <a href="#inicio" className="brand" aria-label={general.name}>
          <img src="/img/logo-volt-96.png" width="40" height="40" alt="" />
          <span>VOLT<small>STORE CO</small></span>
        </a>
        <ul onClick={() => setOpen(false)}>
          {links.map((l) => {
            const isCat = l.href === '#catalogo'
            return (
              <li key={l.href} onMouseEnter={() => setMega(isCat && window.innerWidth > 1024)}>
                <a href={l.href} className={`${active === l.href ? 'on' : ''} ${isCat && mega ? 'hot' : ''}`}
                  aria-haspopup={isCat ? 'true' : undefined} aria-expanded={isCat ? (open ? sub : mega) : undefined}
                  onClick={isCat ? (e) => {
                    e.preventDefault()
                    if (window.innerWidth > 1024) setMega(!mega)
                    else { e.stopPropagation(); setSub(!sub) }
                  } : undefined}>
                  {l.label}{isCat && <span className="caret" aria-hidden="true" />}
                </a>
                {isCat && (
                  <div className={`m-sub ${sub ? 'open' : ''}`} inert={!sub}>
                    <div>
                      <button onClick={() => pick('all')}>Ver todo el catálogo</button>
                      {CATS.map((c) => (
                        <button key={c.code} onClick={() => pick(c.code)}>{c.name}<small>{COUNTS[c.code] || 0}</small></button>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <div className="tools">
          <div className={`sbox ${sOpen ? 'open' : ''}`}>
            <input ref={sRef} type="search" placeholder="Buscar producto…" value={q} tabIndex={sOpen ? 0 : -1}
              aria-label="Buscar producto" onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setSOpen(false)}
              onBlur={() => !q && setSOpen(false)} />
          </div>
          <button className="ibtn search" aria-label="Buscar producto" aria-expanded={sOpen} onClick={toggleSearch}><IconSearch /></button>
          <button className={`ibtn bag ${bump ? 'bump' : ''}`} aria-label={`Bolsa, ${count} productos`} onClick={onBag}>
            <IconBag />{count > 0 && <span key={count} className="count">{count}</span>}
          </button>
          <a className="btn btn-volt" href={wa()} target="_blank" rel="noreferrer">WhatsApp</a>
          <button className="burger" aria-label="Menú" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        </div>
      </div>
      <div className={`mega ${mega ? 'open' : ''}`} aria-hidden={!mega}>
        <div className="wrap">
          <div className="m-top">
            <span>Explora por categoría</span>
            <button className="m-link" tabIndex={mega ? 0 : -1} onClick={() => pick('all')}>Ver todo el catálogo →</button>
          </div>
          <div className="mega-grid">
            {CATS.map((c, i) => (
              <button key={c.code} className="m-tile" style={{ '--i': i }} tabIndex={mega ? 0 : -1} onClick={() => pick(c.code)}>
                <span className="m-ico">{CAT_ICON[c.code] || CAT_ICON.car}</span>
                <b>{c.name}</b>
                <small>{COUNTS[c.code] || 0} productos</small>
              </button>
            ))}
          </div>
          <a className="m-feat" href="#iphone" tabIndex={mega ? 0 : -1} onClick={() => setMega(false)}>
            <span><b>iPhone a crédito y de contado</b><small>Asesoría personalizada y modelos según disponibilidad</small></span>
            <em>Ver modelos →</em>
          </a>
        </div>
      </div>
    </header>
    </>
  )
}

/* Resorte con velocidad (estilo Apple): el objetivo cambia y el movimiento sigue continuo, sin saltos */
function useTilt(stageRef, glowRef) {
  const s = useRef({ tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, raf: 0, last: 0 })
  useEffect(() => () => cancelAnimationFrame(s.current.raf), [])
  const loop = (t) => {
    const st = s.current
    const dt = Math.min((t - st.last) / 1000, 0.032) || 0.016
    st.last = t
    const k = 120, c = 14.9
    st.vx += (k * (st.tx - st.x) - c * st.vx) * dt
    st.vy += (k * (st.ty - st.y) - c * st.vy) * dt
    st.x += st.vx * dt
    st.y += st.vy * dt
    if (stageRef.current) stageRef.current.style.transform = `perspective(900px) rotateX(${-st.y * 18}deg) rotateY(${st.x * 24}deg)`
    if (glowRef.current) glowRef.current.style.transform = `translate(${st.x * 80}px, ${st.y * 48}px)`
    const rest = Math.abs(st.tx - st.x) < 0.0005 && Math.abs(st.ty - st.y) < 0.0005 && Math.abs(st.vx) < 0.002 && Math.abs(st.vy) < 0.002
    st.raf = rest ? 0 : requestAnimationFrame(loop)
  }
  return (x, y) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const st = s.current
    st.tx = x
    st.ty = y
    if (!st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(loop) }
  }
}

const HERO_WORDS = footer.slogan.replace(/\s*⚡/, '').trim().split(' ')
const HERO_LAST = HERO_WORDS.pop()

function Hero() {
  const stage = useRef(null)
  const glow = useRef(null)
  const tilt = useTilt(stage, glow)
  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    tilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => tilt(0, 0)
  return (
    <section id="inicio" className="hero" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="wm" aria-hidden="true">
        <div className="stage" ref={stage} />
      </div>
      <div className="wrap hero-c">
        <span className="cap rise" style={{ '--d': 0 }}>VOLT STORE CO · Convención</span>
        <h1 aria-label={`${HERO_WORDS.join(' ')} ${HERO_LAST}`}>
          {HERO_WORDS.map((w, i) => (
            <span className="w" key={i} aria-hidden="true"><span style={{ '--d': i + 1 }}>{w}&nbsp;</span></span>
          ))}
          <span className="w hl" aria-hidden="true"><span style={{ '--d': HERO_WORDS.length + 1 }}>{HERO_LAST}.</span></span>
        </h1>
        <p className="lead rise" style={{ '--d': 6 }}>{hero.subtitle}</p>
        <div className="cta rise" style={{ '--d': 7 }}>
          <a className="btn btn-volt" href={wa()} target="_blank" rel="noreferrer">{hero.primary.label}</a>
          <a className="lnk" href="#catalogo">Ver catálogo <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const words = CATS.map((c) => c.name).concat(['Servicio técnico', 'iPhone a crédito'])
  const loop = (list) => [...list, ...list, ...list, ...list]
  const back = [...words.slice(4), ...words.slice(0, 4)]
  return (
    <div className="marquee" aria-hidden="true">
      {[['tape-back', back], ['tape-front', words]].map(([cls, list]) => (
        <div className={`tape ${cls}`} key={cls}>
          <div>{loop(list).map((w, i) => <span key={i}>{w}</span>)}</div>
        </div>
      ))}
    </div>
  )
}

/* Destacados "corte relámpago": tres fotos separadas por rayos, como el logo */
const WATCH = catalog.products.find((p) => p.active && p.name === 'S10 Max')

const Photo = ({ src, w, h, box, label }) => (
  <svg viewBox={box} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
    <image href={src} width={w} height={h} />
  </svg>
)

function Featured({ onAdd, onAll, onForros }) {
  return (
    <section id="destacados" className="zap">
      <Reveal className="zap-stage">
        <article className="pan p1">
          <Photo src="/img/products.webp" w="542" h="712" box="60 0 480 712" label="Celulares nuevos en la tienda" />
          <div className="tx">
            <h3>Celulares</h3>
            <p>A crédito o de contado</p>
            <a className="btn btn-volt" target="_blank" rel="noreferrer"
              href={wa('Hola, quiero cotizar un celular. ¿Qué modelos tienen?')}>Cotizar</a>
          </div>
        </article>
        <article className="pan p2">
          <Photo src="/img/cases.webp" w="900" h="1151" box="0 0 900 1151" label="Forros para iPhone" />
          <div className="tx">
            <h3>Forros</h3>
            <p>Desde {money(MIN_FORRO)}</p>
            <button className="btn btn-volt" onClick={onForros}>Ver forros</button>
          </div>
        </article>
        <article className="pan p3">
          <Photo src="/img/local.webp" w="2000" h="1500" box="1270 700 420 800" label="Vitrina de relojes y celulares" />
          <div className="tx">
            <h3>Smartwatch</h3>
            <p>{WATCH ? `${WATCH.name} · ${money(WATCH.price)}` : 'Modelos disponibles'}</p>
            {WATCH && <button className="btn btn-volt" onClick={() => onAdd(WATCH)}>Agregar</button>}
          </div>
        </article>
        <svg className="bolts" viewBox="0 0 1440 850" preserveAspectRatio="none" aria-hidden="true">
          <path d="M563 0 473 440h55L443 850" />
          <path d="M1043 0 943 440h55L913 850" />
        </svg>
        <div className="zap-top">
          <p className="kicker">Destacados</p>
          <h2>Pura <b>energía</b></h2>
        </div>
      </Reveal>
      <button className="btn btn-ghost more" onClick={onAll}>Ver todo el catálogo →</button>
    </section>
  )
}

/* Mosaico de categorías: foto donde hay una buena, bloque de color en las demás */
const CAT_PHOTO = {
  cel: ['/img/products.webp', 542, 712, '40 0 500 712'],
  for: ['/img/cases.webp', 900, 1151, '0 300 900 800'],
  acc: ['/img/store.webp', 512, 727, '100 240 340 240'],
}

function Categories({ onPick }) {
  return (
    <section id="categorias" className="cats">
      <div className="wrap">
        <Reveal className="cats-head">
          <div>
            <p className="kicker">Categorías</p>
            <h2>Todo en <b>un solo lugar</b></h2>
          </div>
          <button className="btn btn-ghost" onClick={() => onPick('all')}>Ver todo el catálogo →</button>
        </Reveal>
        {/* El mosaico está dibujado para las 7 categorías originales; si cambian, cuadrícula pareja */}
        <Reveal className={`bento ${CATS.map((c) => c.code).sort().join() === 'acc,aud,car,cel,for,sw,vid' ? '' : 'free'}`}>
          {CATS.map((c) => {
            const photo = CAT_PHOTO[c.code]
            return (
              <button className={`bt bt-${c.code} ${photo ? 'bt-photo' : ''}`} key={c.code} onClick={() => onPick(c.code)}>
                {photo
                  ? <Photo src={photo[0]} w={photo[1]} h={photo[2]} box={photo[3]} label="" />
                  : <span className="bt-ico">{CAT_ICON[c.code] || CAT_ICON.car}</span>}
                <span className="bt-tx"><b>{c.name}</b><small>{COUNTS[c.code] || 0} productos</small></span>
              </button>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}

/* Apartado de cada categoría: portada cortada por el rayo + productos */
const PAGE = 24
// Direcciones propias: #/categoria/cel y #/producto/<id>
const routeFromHash = () => window.location.hash.match(/^#\/((?:categoria|producto)\/[\w-]+|politicas(?:\/[\w-]+)?)/)?.[1] || null

// Fotos: src/fotos/<nombre-del-celular>/1.jpg, 2.jpg… (ver COMO-PONER-FOTOS.md)
const FOTOS = import.meta.glob('./fotos/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' })
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const photosOf = (p) => {
  const dir = `./fotos/${slug(p.name)}/`
  const own = Object.keys(FOTOS).filter((k) => k.startsWith(dir)).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })).map((k) => FOTOS[k])
  // Lo que se sube desde el panel manda sobre las carpetas del proyecto
  const saved = [p.image_url, ...(Array.isArray(p.gallery) ? p.gallery.map((g) => g?.url ?? g) : [])].filter(Boolean)
  if (saved.length) return saved
  return own.length ? own : FICHAS[slug(p.name)]?.images ?? []
}

// [foto, ancho, alto, recorte]
const BANNER = {
  all: ['/img/local.webp', 2000, 1500, '0 480 2000 800'],
  cel: ['/img/products.webp', 542, 712, '0 250 542 380'],
  car: ['/img/local.webp', 2000, 1500, '200 920 1000 420'],
  aud: ['/img/local.webp', 2000, 1500, '700 900 1000 420'],
  sw: ['/img/local.webp', 2000, 1500, '1150 850 750 420'],
  vid: ['/img/store.webp', 512, 727, '0 200 512 300'],
  for: ['/img/cases.webp', 900, 1151, '0 380 900 520'],
  acc: ['/img/store.webp', 512, 727, '40 230 440 260'],
}
const PREFIX = /^(iPhone|Galaxy|Redmi Note|Redmi|Moto Edge|Moto|Poco|Vidrio iPhone|Forro iPhone|Vidrio|Forro)\s+/

// Mientras no haya foto del producto, el nombre del modelo en grande ocupa su lugar
/* Dibujo de referencia para los celulares que aún no tienen foto */
const SHADES = [['#d8c9b4', '#8f7f68'], ['#6f86d8', '#2c3b78'], ['#4a4a55', '#17171d'], ['#9cc7b4', '#3f6e5d'], ['#c8b6ec', '#6d589c'], ['#e7e7ec', '#9b9ba6']]
function Lens({ x, y }) {
  return (
    <>
      <circle cx={x} cy={y} r="21" fill="#0b0b0f" stroke="#ffffff66" strokeWidth="3" />
      <circle cx={x} cy={y} r="10" fill="#1d2740" />
      <circle cx={x - 4} cy={y - 5} r="3" fill="#9fb4e8" />
    </>
  )
}
function Drawn({ p, className = 'ph-dev' }) {
  const grad = useId()
  const [a, b] = SHADES[[...p.name].reduce((s, c) => s + c.charCodeAt(0), 0) % SHADES.length]
  const triple = /Pro|Ultra/.test(p.name)
  return (
    <svg className={className} viewBox="0 0 210 432" role="img" aria-label={`Imagen ilustrativa de ${p.name}`}>
      <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      <rect x="2" y="2" width="206" height="428" rx="40" fill={`url(#${grad})`} stroke="#ffffff88" strokeWidth="3" />
      <rect x="16" y="16" width={triple ? 112 : 58} height={triple ? 112 : 108} rx="30" fill="#ffffff22" stroke="#ffffff44" />
      <Lens x={triple ? 48 : 45} y={46} />
      <Lens x={triple ? 48 : 45} y={96} />
      {triple && <Lens x={95} y={71} />}
      <path d="M118 190 82 238h22l-8 38 38-52h-24l8-34Z" fill="#ffffff55" />
    </svg>
  )
}

/* Frente dibujado: se ve al pasar el mouse mientras no haya segunda foto */
function Front({ p, className = 'ph-dev ph-alt' }) {
  const grad = useId()
  return (
    <svg className={className} viewBox="0 0 210 432" aria-hidden="true">
      <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#33333f" /><stop offset=".55" stopColor="#14141a" /><stop offset="1" stopColor="#4a3d00" /></linearGradient>
      <rect x="2" y="2" width="206" height="428" rx="40" fill="#0b0b0f" stroke="#ffffff88" strokeWidth="3" />
      <rect x="11" y="11" width="188" height="410" rx="32" fill={`url(#${grad})`} />
      <rect x="72" y="23" width="66" height="19" rx="10" fill="#0b0b0f" />
      <path d="M128 118 62 232h40l-20 82 70-120h-42l18-76Z" fill="#ffd400" />
      <text x="105" y="368" textAnchor="middle" fill="#fff" fontSize="19" fontWeight="700" fontFamily="Sora,sans-serif">{p.name}</text>
    </svg>
  )
}

// Fotos de EJEMPLO (Pexels) para el efecto del mouse. La foto 2 propia de cada equipo las reemplaza.
const EXAMPLES = Array.from({ length: 8 }, (_, i) => `/img/ejemplos/${i + 1}.webp`)
const PHONE_IDS = catalog.products.filter((p) => p.category === 'cel').map((p) => p.id)

// Al pasar el mouse en los demás productos: fotos reales de la tienda
const IN_STORE = {
  car: ['/img/local.webp', 2000, 1500, '350 860 520 614'],
  aud: ['/img/local.webp', 2000, 1500, '880 860 520 614'],
  sw: ['/img/local.webp', 2000, 1500, '1220 860 520 614'],
  vid: ['/img/store.webp', 512, 727, '40 150 440 520'],
  for: ['/img/cases.webp', 900, 1151, '150 200 600 710'],
  acc: ['/img/store.webp', 512, 727, '60 180 400 470'],
}

/* Tarjeta grande: corte de rayo amarillo con el producto inclinado */
function BigCard({ p, onAdd }) {
  const phone = p.category === 'cel'
  const info = CATS.find((c) => c.code === p.category)
  const [photo, own] = photosOf(p)
  const second = own || (phone ? EXAMPLES[PHONE_IDS.indexOf(p.id) % EXAMPLES.length] : null)
  const store = !second && IN_STORE[p.category]
  const short = phone ? p.name.replace(PREFIX, '') : info?.singular || ''
  return (
    <article className="card pc phc">
      <div className="ph-top">
        <span className={`ph-word ${short.length > 3 ? 'long' : ''}`} aria-hidden="true">{short}</span>
        {photo ? <img className="ph-dev" src={photo} alt={p.image_alt || p.name} loading="lazy" />
          : phone ? <Drawn p={p} /> : <Thing p={p} className="ph-dev obj" />}
        {second && <img className="ph-full" src={second} alt="" loading="lazy" />}
        {!photo && <small>Imagen ilustrativa</small>}
        {store && <div className="ph-full"><Photo src={store[0]} w={store[1]} h={store[2]} box={store[3]} label="" /></div>}
        {!own && <small className="alt">{phone ? 'Foto de referencia' : 'En nuestra tienda'}</small>}
      </div>
      <div className="pc-body">
        <h3><a className="stretch" href={`#/producto/${p.id}`}>{p.name}</a></h3>
        <p>{phone ? 'Crédito o contado' : p.detail}</p>
        {p.price ? <div className="price">{money(p.price)}{p.price_max ? <small> – {money(p.price_max)}</small> : null}</div> : null}
        <div className="acts">
          <a className="add" target="_blank" rel="noreferrer" href={wa(`Hola, quiero comprar: ${p.name}. ¿Lo tienen disponible?`)}>Comprar</a>
          <button className="askwa" aria-label={`Agregar ${p.name} al carrito`} onClick={() => onAdd(p)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" /></svg>
          </button>
        </div>
      </div>
    </article>
  )
}

function CategoryPage({ cat, q, setQ, onAdd, onPick, searchRef }) {
  const info = CATS.find((c) => c.code === cat)
  const name = info ? info.name : 'Catálogo'
  const [brand, setBrand] = useState('')
  const [shown, setShown] = useState(PAGE)
  const all = useMemo(
    () => catalog.products.filter((p) => p.active && (!info || p.category === cat)).sort((a, b) => a.sort_order - b.sort_order),
    [cat, info],
  )
  const brands = info ? [...new Set(all.map((p) => p.brand).filter(Boolean))] : []
  const s = q.trim().toLowerCase()
  const list = all
    .filter((p) => !brand || p.brand === brand)
    .filter((p) => !s || `${p.name} ${p.brand ?? ''} ${p.detail ?? ''}`.toLowerCase().includes(s))
  const [src, w, h, box] = BANNER[cat] || BANNER.all
  const choose = (b) => { setBrand(b); setShown(PAGE) }
  return (
    <section className="cp">
      <header className="cp-hero">
        <div className="wrap">
          <p className="crumbs"><a href="#inicio">Inicio</a> › <a href="#/categoria/all">Catálogo</a>{info && <> › {name}</>}</p>
          <h1>{name}</h1>
          <p>{all.length} {cat === 'cel' ? 'modelos · A crédito o de contado' : 'productos disponibles'}</p>
        </div>
        <Photo src={src} w={w} h={h} box={box} label="" />
      </header>
      <div className="wrap">
        <div className="cp-tools">
          <div className="tabs">
            {!info && <button className="on">Todo</button>}
            {!info && CATS.map((c) => <button key={c.code} onClick={() => onPick(c.code)}>{c.name}</button>)}
            {brands.length > 1 && ['', ...brands].map((b) => (
              <button key={b} className={brand === b ? 'on' : ''} aria-pressed={brand === b} onClick={() => choose(b)}>{b || 'Todos'}</button>
            ))}
          </div>
          <input ref={searchRef} className="search" type="search" placeholder={`Buscar en ${name.toLowerCase()}…`} value={q}
            onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} aria-label="Buscar producto" />
        </div>
        {list.length === 0 && <p className="empty">No encontramos productos. Escríbenos y lo conseguimos.</p>}
        <div className="grid phones">
          {list.slice(0, shown).map((p) => <BigCard key={p.id} p={p} onAdd={onAdd} />)}
        </div>
        {(cat === 'cel' || !info) && (
          <small className="ip-credit still">
            Imagen del iPhone 17: <a href="https://commons.wikimedia.org/wiki/File:IPhone_17_Pro.png" target="_blank" rel="noreferrer">Eugen Prostakov</a>,{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
          </small>
        )}
        {shown < list.length && (
          <button className="btn btn-ghost more" onClick={() => setShown(shown + PAGE)}>Ver más ({list.length - shown})</button>
        )}
      </div>
    </section>
  )
}

/* Página de cada producto: el equipo gigante en el centro y la tira de fotos debajo */
const SHIP = [
  ['store', 'Recoge en la tienda', general.address],
  ['truck', 'Envíos', 'A toda Colombia, 3 a 5 días hábiles ($20.000 a $30.000)'],
  ['shield', 'Garantía', 'Nuevos 1 año, usados 6 meses, accesorios 3 meses'],
  ['card', 'Pago', 'Efectivo, transferencia, Nequi o crédito'],
]
const SHIP_ICON = {
  store: <path d="M4 10v10h16V10M3 10l2-6h14l2 6ZM10 20v-6h4v6" />,
  truck: <><path d="M2 6h12v10H2zM14 9h4l4 4v3h-8" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
  card: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h4" /></>,
}
const SLOTS = 4

function Choice({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div>
        {options.map((o) => (
          <button key={o} type="button" className={value === o ? 'on' : ''} aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
    </fieldset>
  )
}

/* "Más opciones": carrusel 3D, el del centro grande y en amarillo */
function Flow({ items, kicker }) {
  const n = items.length
  const [at, setAt] = useState(Math.min(1, n - 1))
  const [hold, setHold] = useState(false)
  const down = useRef(null)
  const dragged = useRef(false)
  const move = (step) => setAt((i) => (i + step + n) % n)
  useEffect(() => {
    if (hold || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setAt((i) => (i + 1) % n), 3500)
    return () => clearInterval(t)
  }, [hold, n, at])
  return (
    <div className="flow" onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => { setHold(false); down.current = null }}
      onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="flow-stage"
        onPointerDown={(e) => { down.current = e.clientX; dragged.current = false }}
        onPointerUp={(e) => {
          const dx = down.current === null ? 0 : e.clientX - down.current
          down.current = null
          if (Math.abs(dx) > 40) { dragged.current = true; move(dx < 0 ? 1 : -1) }
        }}>
        {items.map((x, i) => {
          let d = (i - at + n) % n
          if (d > n / 2) d -= n
          const far = Math.abs(d)
          const photo = photosOf(x)[0]
          return (
            <a key={x.id} href={`#/producto/${x.id}`} draggable="false" className={`flow-card ${d === 0 ? 'on' : ''}`}
              tabIndex={d === 0 ? 0 : -1} aria-hidden={far > 2}
              style={{
                transform: `translateX(calc(-50% + ${Math.sign(d) * [0, 62, 108, 140][Math.min(far, 3)]}%)) perspective(1100px) rotateY(${Math.sign(d) * -24}deg) scale(${[1, 0.85, 0.7, 0.6][Math.min(far, 3)]})`,
                zIndex: 10 - far, opacity: far > 2 ? 0 : 1, pointerEvents: far > 2 ? 'none' : 'auto',
                filter: `brightness(${[1, 0.8, 0.5, 0.4][Math.min(far, 3)]})`,
              }}
              onClick={(e) => {
                const swiped = dragged.current
                dragged.current = false
                if (swiped || d !== 0) e.preventDefault()
                if (!swiped && d !== 0) setAt(i)
              }}>
              <svg viewBox="0 0 24 24" preserveAspectRatio="none" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
              <small>{x.brand || kicker}</small>
              {photo
                ? <img src={photo} alt="" draggable="false" loading="lazy" />
                : x.category === 'cel'
                ? <Drawn p={x} className="flow-dev" />
                : <Thing p={x} className="flow-dev" />}
              <span className="flow-name">{x.name}</span>
              <span className="flow-sub">{x.category === 'cel' ? (photo ? 'Crédito o contado' : 'Crédito o contado · Imagen ilustrativa') : `${x.price ? money(x.price) : x.detail}${photo ? '' : ' · Imagen ilustrativa'}`}</span>
            </a>
          )
        })}
      </div>
      {n > 1 && (
        <>
          <button className="flow-arrow prev" aria-label="Anterior" onClick={() => move(-1)}>‹</button>
          <button className="flow-arrow next" aria-label="Siguiente" onClick={() => move(1)}>›</button>
          <div className="flow-dots">
            {items.map((x, i) => <button key={x.id} className={i === at ? 'on' : ''} aria-label={`Ver ${x.name}`} onClick={() => setAt(i)} />)}
          </div>
        </>
      )}
    </div>
  )
}

function ProductPage({ id, onAdd }) {
  const p = byId[id]
  const ficha = (p && FICHAS[slug(p.name)]) || {}
  const photos = p ? photosOf(p) : []
  const [shot, setShot] = useState(0)
  const [color, setColor] = useState(ficha.colors?.[0][0])
  const [gb, setGb] = useState(ficha.storage?.[0])
  const [pay, setPay] = useState('A crédito')
  if (!p) return <section className="pp"><p className="empty">No encontramos ese equipo. <a href="#/categoria/all">Ver catálogo</a></p></section>
  const phone = p.category === 'cel'
  const info = CATS.find((c) => c.code === p.category)
  const price = p.price ? money(p.price) + (p.price_max ? ` – ${money(p.price_max)}` : '') : ''
  const choice = phone ? [gb, color, pay.toLowerCase()].filter(Boolean).join(', ') : ''
  const message = `Hola, quiero comprar: ${p.name}${choice ? ` (${choice})` : ''}${price ? `, ${price}` : ''}. ¿Lo tienen disponible?`
  const others = catalog.products.filter((x) => x.active && x.category === p.category && x.id !== p.id)
  const related = [...others.filter((x) => x.brand === p.brand), ...others.filter((x) => x.brand !== p.brand)].slice(0, 7)
  const word = p.name.split(' ')[0]
  const views = photos.map((src) => ({ key: src, src }))
  if (phone && photos.length < 2 && (!photos.length || ficha.images?.includes(photos[0]))) {
    if (!photos.length) views.push({ key: 'atras', Art: Drawn })
    views.push({ key: 'frente', Art: Front })
  }
  if (!phone && !photos.length) views.push({ key: 'dibujo', Art: Thing })
  const view = views[shot]
  return (
    <section className="pp">
      <div className="wrap">
        <p className="crumbs"><a href="#inicio">Inicio</a> › <a href={`#/categoria/${p.category}`}>{info?.name}</a> › {p.name}</p>
        <div className="pp-stage">
          <span className="pp-word" aria-hidden="true">{word}</span>
          <div className="pp-title">
            <p className="kicker">{p.brand || info?.singular}</p>
            <h1>{p.name}</h1>
            <p>{phone ? 'Estrena a crédito o de contado.' : p.detail}</p>
          </div>
          <div className="pp-view">
            <div className="pp-main">
              {view?.src && <img key={view.key} src={view.src} alt={p.name} />}
              {view?.Art && <view.Art key={view.key} p={p} className="pp-dev" />}
              {!view && (
                <div className="pp-nophoto">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
                  <span>Foto próximamente</span>
                </div>
              )}
            </div>
            {view?.Art && <small className="pp-note">Imagen ilustrativa</small>}
            <div className="pp-thumbs">
              {views.map((v, i) => (
                <button key={v.key} className={i === shot ? 'on' : ''} aria-label={`Ver imagen ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)}>
                  {v.src ? <img src={v.src} alt="" /> : <v.Art p={p} className="pp-mini" />}
                </button>
              ))}
              {Array.from({ length: Math.max(0, SLOTS - views.length) }, (_, i) => (
                <span key={i} aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg></span>
              ))}
            </div>
          </div>
          <div className="pp-opts">
            {ficha.colors && (
              <fieldset>
                <legend>Color: {color}</legend>
                <div className="pp-colors">
                  {ficha.colors.map(([name, hex]) => (
                    <button key={name} type="button" className={color === name ? 'on' : ''} style={{ background: hex }}
                      aria-label={name} aria-pressed={color === name} onClick={() => setColor(name)} />
                  ))}
                </div>
              </fieldset>
            )}
            {ficha.storage && <Choice label="Almacenamiento" options={ficha.storage} value={gb} onChange={setGb} />}
            {phone ? (
              <Choice label="Forma de pago" options={['A crédito', 'De contado']} value={pay} onChange={setPay} />
            ) : (
              <div className="pp-price">
                <span>Precio</span>
                <b>{price || 'A consultar'}</b>
              </div>
            )}
          </div>
          <div className="pp-buy">
            <a className="btn btn-volt" target="_blank" rel="noreferrer" href={wa(message)}>Comprar</a>
            <button className="btn btn-ghost" onClick={() => onAdd(p, choice)}>Agregar al carrito</button>
            <small>{phone ? 'Colores y capacidades según disponibilidad' : 'Sujeto a disponibilidad'}</small>
          </div>
        </div>
        {ficha.credit && (
          <small className="ip-credit">
            Imagen: <a href="https://commons.wikimedia.org/wiki/File:IPhone_17_Pro.png" target="_blank" rel="noreferrer">Eugen Prostakov</a>,{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
          </small>
        )}
        <div className="pp-about">
          <h2>Todo lo que <b>trae</b></h2>
          <p>{ficha.description || `${p.detail && !phone ? p.detail + '. ' : ''}Escríbenos y te contamos todo sobre ${p.name} y su disponibilidad.`}</p>
          {ficha.specs && <ul>{ficha.specs.map(([big, small]) => <li key={small}><b>{big}</b>{small}</li>)}</ul>}
        </div>
      </div>
      <div className="pp-more">
        <h2>Más <b>opciones</b></h2>
        <Flow items={related} kicker={info?.singular} />
      </div>
      <div className="pp-ship">
        <div className="wrap">
          <h2>Información de envíos</h2>
          <ul>
            {SHIP.map(([icon, title, text]) => (
              <li key={title}><Svg d={SHIP_ICON[icon]} size={36} /><b>{title}</b><span>{icon === 'card' && !phone ? 'Coordínalo por WhatsApp' : text}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* iPhone 17 reales (Eugen Prostakov, Wikimedia Commons, CC BY 4.0: el crédito es obligatorio) */
const PHONES = [
  ['left', 'iphone-azul', 'iPhone 17 Pro Max azul'],
  ['right', 'iphone-lila', 'iPhone 17 lila'],
  ['mid', 'iphone-naranja', 'iPhone 17 Pro naranja'],
]

function IPhone() {
  return (
    <section id="iphone" className="ip">
      <p className="kicker ip-kicker">{iphone.kicker} a crédito y de contado</p>
      <h2 className="ip-word">iPhone</h2>
      <Reveal className="ip-stage">
        {PHONES.map(([pos, file, alt]) => (
          <img key={file} className={`ph ph-${pos}`} src={`/img/${file}.webp`} width="500" height="1030" alt={alt} loading="lazy" />
        ))}
      </Reveal>
      <p className="ip-claim">Estrena <b>hoy mismo.</b></p>
      <div className="ip-side">
        <p>Atención personalizada y modelos según disponibilidad.</p>
        <a className="btn btn-volt" target="_blank" rel="noreferrer" href={wa(iphone.primary.message)}>{iphone.primary.label}</a>
      </div>
      <small className="ip-credit">
        Imágenes: <a href="https://commons.wikimedia.org/wiki/File:IPhone_17_Pro.png" target="_blank" rel="noreferrer">Eugen Prostakov</a>,{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
      </small>
    </section>
  )
}

/* Servicio técnico: la foto del taller cortada por el rayo del logo */
const SERV_ICON = {
  '🔍': <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></>,
  '📱': <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="m9 7 3 4-2 2 4 5" /></>,
  '🔋': <><rect x="3" y="7" width="16" height="10" rx="2.5" /><path d="M22 10.5v3M12 9l-3 3.5h4L10 16" /></>,
  '🔌': <path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v5" />,
  '💻': <><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 20h20M10 9l-2 2 2 2M14 9l2 2-2 2" /></>,
  '🛠️': <path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5L15 12l-3-3 2.5-2.5Z" />,
  apple: <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 5h4" /></>,
  '⭐': <path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7L12 3Z" />,
}

function Service() {
  return (
    <section id="servicio" className="sv">
      <div className="sv-photo">
        <img src="/img/taller-hd.webp" width="1500" height="2000" alt="Taller de servicio técnico de VOLT STORE CO" loading="lazy" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M99.5 0 83.5 52h10L78.5 100" />
        </svg>
      </div>
      <Reveal className="sv-body">
        <p className="kicker">{servicio.kicker}</p>
        <h2>Lo dejamos <b>como nuevo</b></h2>
        <p className="sv-text">{servicio.text}</p>
        <ul>
          {servicio.items.map((it) => (
            <li key={it.title} style={{ '--i': servicio.items.indexOf(it) }}>
              <Svg d={SERV_ICON[it.icon] || SERV_ICON['🛠️']} size={30} />
              <span>{it.title}{it.soon && <em>{it.soonLabel}</em>}</span>
            </li>
          ))}
        </ul>
        <a className="btn btn-volt" target="_blank" rel="noreferrer" href={wa(servicio.button.message)}>{servicio.button.label}</a>
      </Reveal>
    </section>
  )
}

/* Por qué elegirnos: el equipo en el centro y las razones alrededor, sobre el rayo */
const WHY_ICON = {
  '🤝': <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 11l2 2 4-4" /></>,
  '✨': <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  '📲': <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 5h4M10 14h4M12 11v6" /></>,
  '🛠️': SERV_ICON['🛠️'],
  '📍': <><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  '💬': <><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6L3 21Z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></>,
}

function Why() {
  return (
    <section id="beneficios" className="why">
      <div className="wrap">
        <p className="kicker">{beneficios.kicker}</p>
        <h2>Aquí te atendemos <b>de verdad</b></h2>
        <Reveal className="why-stage">
          <svg className="why-bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
          <img src="/img/team.webp" width="550" height="712" alt="El equipo de VOLT STORE CO en la tienda" loading="lazy" />
          <ul>
            {beneficios.items.map((it, i) => (
              <li key={it.title} style={{ '--i': i }}>
                <Svg d={WHY_ICON[it.icon] || WHY_ICON['✨']} size={32} />
                <div><h3>{it.title}</h3><p>{it.text}</p></div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* Ubicación: foto del local y mapa unidos por un rayo.
   Cuando haya enlace exacto del local va en general.mapUrl (botón "Cómo llegar"). */
const PLACE = encodeURIComponent(general.address)
const MAP_EMBED = `https://maps.google.com/maps?q=${PLACE}&z=15&hl=es&output=embed`
const MAP_LINK = general.mapUrl || `https://www.google.com/maps/search/?api=1&query=${PLACE}`

function Location() {
  const insta = general.socials.find((s) => s.network === 'instagram')
  return (
    <section id="contacto" className="loc">
      <div className="wrap">
        <p className="kicker">Ubicación</p>
        <h2>Estamos en <b>Convención</b></h2>
        <Reveal className="loc-stage">
          <img src="/img/local.webp" width="2000" height="1500" alt="El local de VOLT STORE CO" loading="lazy" />
          <iframe title="Mapa de Convención, Norte de Santander" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <svg viewBox="0 0 24 24" preserveAspectRatio="none" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
        </Reveal>
        <div className="loc-bar">
          <p><Svg d={WHY_ICON['📍']} size={28} /><span><b>Dirección</b>{general.address}</span></p>
          {general.hours && <p><Svg d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} size={28} /><span><b>Horario</b>{general.hours}</span></p>}
          <a href={wa()} target="_blank" rel="noreferrer"><Svg d={WHY_ICON['💬']} size={28} /><span><b>WhatsApp</b>{general.whatsappDisplay}</span></a>
          {insta && (
            <a href={insta.url} target="_blank" rel="noreferrer">
              <Svg d={<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>} size={28} />
              <span><b>Síguenos</b>@voltstoreco</span>
            </a>
          )}
          <a className="btn btn-volt" href={MAP_LINK} target="_blank" rel="noreferrer">Cómo llegar</a>
        </div>
      </div>
    </section>
  )
}

/* Pie de página: el logo con luz sobre una línea de corriente */
const SOC_ICON = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>,
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 3 2.5 4.5 5 4.8" />,
}

function Footer() {
  return (
    <footer className="ft">
      <img className="ft-logo" src="/img/logo-volt-192.png" width="124" height="124" alt="" loading="lazy" />
      <p className="ft-name"><b>VOLT</b> STORE CO</p>
      <p className="ft-text">{footer.text}</p>
      <nav aria-label={footer.linksTitle}>
        {footer.links.map((l) => (
          <a key={l.href} href={l.href === '#productos' ? '#catalogo' : l.href}>{l.label}</a>
        ))}
        <a href="#/politicas">Políticas y garantía</a>
      </nav>
      <div className="ft-soc">
        {general.socials.map((s) => (
          <a key={s.network} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}>
            <Svg d={SOC_ICON[s.network]} size={22} />
          </a>
        ))}
        <a href={wa()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><IconWa /></a>
      </div>
      <div className="wrap ft-base">
        <span>© {new Date().getFullYear()} {footer.copyright}</span>
        <span>{[general.whatsappDisplay, general.email, 'Convención, N. de Santander'].filter(Boolean).join(' · ')}</span>
      </div>
    </footer>
  )
}

const byId = Object.fromEntries(catalog.products.map((p) => [p.id, p]))

function Bag({ open, onClose, cart, setQty }) {
  const items = Object.entries(cart).map(([key, qty]) => ({ key, p: byId[key.split('|')[0]], opt: key.split('|')[1], qty })).filter((i) => i.p)
  const total = items.reduce((s, i) => s + (i.p.price || 0) * i.qty, 0)
  const unpriced = items.some((i) => !i.p.price)
  const msg = items.length
    ? `Hola, quiero pedir:\n${items.map((i) => `- ${i.qty} x ${i.p.name}${i.opt ? ` [${i.opt}]` : ''}${i.p.price ? ` (${money(i.p.price)})` : ''}`).join('\n')}\n${total ? `Total aproximado: ${money(total)}\n` : ''}¿Lo tienen disponible?`
    : ''
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-hidden={!open} aria-label="Bolsa">
        <div className="d-head">
          <h3>Tu bolsa</h3>
          <button className="ibtn" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>
        {items.length === 0 ? (
          <p className="empty">Aún no agregas productos.</p>
        ) : (
          <ul className="d-list">
            {items.map(({ key, p, opt, qty }) => (
              <li key={key}>
                <div>
                  <b>{p.name}</b>
                  {opt && <small>{opt}</small>}
                  <small>{p.price ? money(p.price * qty) : 'Precio por confirmar'}</small>
                </div>
                <div className="qty">
                  <button aria-label="Quitar uno" onClick={() => setQty(key, qty - 1)}>−</button>
                  <span>{qty}</span>
                  <button aria-label="Agregar uno" onClick={() => setQty(key, qty + 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <div className="d-foot">
            <div className="d-total"><span>Total aproximado</span><b>{total ? money(total) : '—'}</b></div>
            {unpriced && <small>Algunos precios se confirman por WhatsApp.</small>}
            <a className="btn btn-volt" target="_blank" rel="noreferrer" href={wa(msg)}>Pedir por WhatsApp</a>
          </div>
        )}
      </aside>
    </>
  )
}

export default function App() {
  const [q, setQ] = useState('')
  const [route, setRoute] = useState(routeFromHash)
  const [kind, key] = route ? route.split('/') : []
  const searchRef = useRef(null)
  useEffect(() => {
    const onHash = () => { setRoute(routeFromHash()); if (!routeFromHash()) setQ('') }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const prevRoute = useRef(route)
  useEffect(() => {
    const before = prevRoute.current
    prevRoute.current = route
    if (route) window.scrollTo({ top: 0, behavior: 'instant' })
    else if (before) {
      // de vuelta al inicio: bajar a la sección pedida, o a las categorías
      const id = window.location.hash.slice(1) || 'categorias'
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
  }, [route])
  const openCat = (code) => { window.location.hash = `/categoria/${code}` }
  const pickCat = (code) => {
    setQ('')
    openCat(code)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const search = (v) => { setQ(v); if (v && routeFromHash() !== 'categoria/all') openCat('all') }
  const [bagOpen, setBagOpen] = useState(false)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('volt-bag')) || {} } catch { return {} }
  })
  useEffect(() => { localStorage.setItem('volt-bag', JSON.stringify(cart)) }, [cart])
  const setQty = (id, qty) =>
    setCart((c) => {
      const n = { ...c }
      if (qty <= 0) delete n[id]
      else n[id] = qty
      return n
    })
  const add = (p, opt) => { const key = opt ? `${p.id}|${opt}` : p.id; setQty(key, (cart[key] || 0) + 1); setBagOpen(true) }
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const goSearch = () => {
    if (kind !== 'categoria') openCat('all')
    setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 300)
  }
  return (
    <>
      <div className="bg" aria-hidden="true"><i /></div>
      <Nav page={route} count={count} onBag={() => setBagOpen(true)} onSearch={goSearch} q={q} setQ={search} onPickCat={pickCat} />
      <Bag open={bagOpen} onClose={() => setBagOpen(false)} cart={cart} setQty={setQty} />
      <main>
        {kind === 'politicas' ? (
          <Policies key={key} section={key} general={general} />
        ) : kind === 'producto' ? (
          <ProductPage key={key} id={key} onAdd={add} />
        ) : kind === 'categoria' ? (
          <CategoryPage key={key} cat={key} q={q} setQ={setQ} onAdd={add} onPick={pickCat} searchRef={searchRef} />
        ) : (
          <>
            <Hero />
            <Marquee />
            <div id="catalogo">
              <Categories onPick={pickCat} />
              <Featured onAdd={add} onAll={() => pickCat('all')} onForros={() => pickCat('for')} />
            </div>
            <IPhone />
            <Service />
            {beneficios?.items && <Why />}
            <Location />
          </>
        )}
      </main>
      <Footer />
      <a className="wa-float" href={wa()} target="_blank" rel="noreferrer" aria-label="WhatsApp">💬</a>
    </>
  )
}
