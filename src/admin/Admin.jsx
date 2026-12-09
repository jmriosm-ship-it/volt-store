import { useCallback, useEffect, useRef, useState } from 'react'
import { api, upload, imageSrc, setExpiredHandler } from './api.js'

const money = (n) => (n || n === 0 ? `$${Number(n).toLocaleString('es-CO')}` : 'Consultar')
const digits = (v) => v.replace(/\D/g, '')
const toInt = (v) => (v === '' || v === null || v === undefined ? null : Number(v))
const codeOf = (name) =>
  name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20)

const Bolt = () => (
  <svg viewBox="0 0 24 24" className="bolt" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
)
const Thumb = ({ src }) => (src ? <img src={imageSrc(src)} alt="" loading="lazy" /> : <Bolt />)

const Field = ({ label, hint, area, ...props }) => (
  <label className="fld">
    <span>{label}</span>
    {area ? <textarea rows={3} {...props} /> : <input {...props} />}
    {hint && <small>{hint}</small>}
  </label>
)
const Switch = ({ label, checked, onChange }) => (
  <label className="sw">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <i />
    {label}
  </label>
)

// Ejecuta una acción mostrando "guardando" y el mensaje de error o de éxito.
function useRun(toast) {
  const [busy, setBusy] = useState(false)
  const run = async (fn, ok) => {
    setBusy(true)
    try {
      await fn()
      if (ok) toast(ok)
    } catch (e) {
      toast(e.message, true)
    } finally {
      setBusy(false)
    }
  }
  return [busy, run]
}

/* ---------- Entrar ---------- */
function Access({ onEnter, toast }) {
  const [mode, setMode] = useState('loading')
  const [hint, setHint] = useState('')
  const [f, setF] = useState({ email: '', password: '', key: '' })
  const [busy, run] = useRun(toast)
  const check = useCallback(() => {
    api('status')
      .then((s) => { setHint(s.key_hint); setMode(s.needs_setup ? 'setup' : 'login') })
      .catch(() => setMode('offline'))
  }, [])
  useEffect(check, [check])
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })

  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      if (mode === 'recover') {
        await api('recover', f)
        setF({ ...f, password: '', key: '' })
        setMode('login')
        toast('Contraseña cambiada. Ya puedes entrar.')
        return
      }
      onEnter(await api(mode, f))
    })
  }
  const forgot = () => run(async () => {
    const r = await api('recover_start', {})
    setHint(r.key_hint)
    setF({ ...f, password: '', key: '' })
    setMode('recover')
  })

  return (
    <main className="access">
      <form className="access-card" onSubmit={submit}>
        <img src="/img/logo-volt-192.png" alt="" width="72" height="72" />
        <h1>{mode === 'setup' ? 'Crea tu cuenta' : mode === 'recover' ? 'Nueva contraseña' : 'Panel VOLT'}</h1>
        {mode === 'loading' && <p>Cargando…</p>}
        {mode === 'offline' && (
          <>
            <p>El servidor del panel no responde. En tu computador, revisa que PHP esté instalado y reinicia <code>npm run dev</code>.</p>
            <button type="button" className="btn" onClick={() => { setMode('loading'); check() }}>Reintentar</button>
          </>
        )}
        {(mode === 'setup' || mode === 'recover') && (
          <>
            <p>
              Abre el archivo <code>{mode === 'setup' ? 'clave-instalacion.txt' : 'clave-recuperacion.txt'}</code> de la carpeta {hint} y copia aquí la clave.
            </p>
            <Field label="Clave" required autoComplete="off" {...bind('key')} />
          </>
        )}
        {['login', 'setup', 'recover'].includes(mode) && (
          <>
            <Field label="Correo" type="email" required autoComplete="username" {...bind('email')} />
            <Field label={mode === 'recover' ? 'Contraseña nueva' : 'Contraseña'} type="password" required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              hint={mode === 'login' ? '' : 'Mínimo 10 caracteres, con letras y números.'} {...bind('password')} />
            <button className="btn" disabled={busy}>
              {busy ? 'Un momento…' : mode === 'setup' ? 'Crear cuenta' : mode === 'recover' ? 'Cambiar contraseña' : 'Entrar'}
            </button>
            {mode === 'login' && <button type="button" className="link" onClick={forgot}>Olvidé mi contraseña</button>}
            {mode === 'recover' && <button type="button" className="link" onClick={() => setMode('login')}>Volver</button>}
          </>
        )}
      </form>
    </main>
  )
}

/* ---------- Productos ---------- */
const emptyProduct = (category_id) => ({
  name: '', category_id, brand: '', detail: '', price: '', price_max: '', stock: '', active: true, featured: false, photos: [],
})
const toForm = (p) => ({
  ...p,
  brand: p.brand ?? '', detail: p.detail ?? '', price: p.price ?? '', price_max: p.price_max ?? '', stock: p.stock ?? '',
  photos: [p.image_url, ...(p.gallery ?? [])].filter(Boolean),
})
const MAX_PHOTOS = 4

function ProductEditor({ initial, cats, onClose, onSaved, toast }) {
  const [f, setF] = useState(() => toForm(initial))
  const [busy, run] = useRun(toast)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const bind = (k) => ({ value: f[k], onChange: (e) => set(k, e.target.value) })
  const num = (k) => ({ value: f[k], inputMode: 'numeric', onChange: (e) => set(k, digits(e.target.value)) })
  // Los productos nuevos todavía no traen foto en "photos"
  const photos = f.photos ?? []

  const addPhotos = (files) => run(async () => {
    for (const file of [...files].slice(0, MAX_PHOTOS - photos.length)) {
      const m = await upload(file)
      setF((x) => ({ ...x, photos: [...x.photos, m.url] }))
    }
  })
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const { photos: list, version, ...rest } = f
      await api('product_save', {
        version,
        product: {
          ...rest,
          price: toInt(f.price),
          price_max: toInt(f.price_max),
          // si el precio ya no alcanza para la promoción guardada, se quita
          promo_price: f.promo_price && toInt(f.price) > f.promo_price ? f.promo_price : null,
          stock: toInt(f.stock),
          image_url: list[0] ?? null,
          gallery: list.slice(1),
        },
      })
      await onSaved()
      onClose()
    }, 'Guardado. Ya se ve en la página.')
  }
  const remove = () => {
    if (!window.confirm(`¿Eliminar "${initial.name}"? No se puede deshacer.`)) return
    run(async () => {
      await api('products_delete', { ids: [initial.id] })
      await onSaved()
      onClose()
    }, 'Producto eliminado.')
  }

  return (
    <form className="editor" onSubmit={save}>
      <h2>{initial.id ? `Editar ${initial.name}` : 'Nuevo producto'}</h2>
      <div className="slots">
        {photos.map((url, i) => (
          <div className="slot full" key={url}>
            <img src={imageSrc(url)} alt={`Foto ${i + 1}`} />
            <button type="button" aria-label={`Quitar foto ${i + 1}`} onClick={() => set('photos', photos.filter((u) => u !== url))}>×</button>
            {i > 0 && (
              <button type="button" className="first" onClick={() => set('photos', [url, ...photos.filter((u) => u !== url)])}>Principal</button>
            )}
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <label className="slot add">
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy}
              onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }} />
            <b>{busy ? '…' : '+'}</b>
            {busy ? 'Un momento' : `Subir foto ${photos.length + 1}`}
          </label>
        )}
      </div>
      <p className="note">La foto 2 aparece al pasar el mouse por encima.</p>
      <Field label="Nombre" required maxLength={120} {...bind('name')} />
      <div className="two">
        <label className="fld">
          <span>Categoría</span>
          <select required {...bind('category_id')}>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <Field label="Marca" maxLength={60} {...bind('brand')} />
      </div>
      <div className="two">
        <Field label="Precio" placeholder="Consultar" hint={f.price ? money(f.price) : 'Vacío = consultar'} {...num('price')} />
        <Field label="Precio hasta" placeholder="Opcional" hint={f.price_max ? money(f.price_max) : ''} {...num('price_max')} />
      </div>
      <Field label="Unidades" placeholder="Opcional" {...num('stock')} />
      <Field label="Descripción" area maxLength={2000} {...bind('detail')} />
      <Switch label="Visible en la página" checked={f.active} onChange={(v) => set('active', v)} />
      <Switch label="Destacado (sale de primero)" checked={f.featured} onChange={(v) => set('featured', v)} />
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
        {initial.id && <button type="button" className="link danger" onClick={remove} disabled={busy}>Eliminar</button>}
      </div>
    </form>
  )
}

const PAGE = 30

function Products({ toast }) {
  const [data, setData] = useState(null)
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [editing, setEditing] = useState(null)
  const load = useCallback(async () => {
    const [products, cats] = await Promise.all([api('products'), api('categories')])
    setData({ products, cats })
  }, [])
  useEffect(() => { load().catch((e) => toast(e.message, true)) }, [load, toast])
  if (!data) return <p className="loading">Cargando productos…</p>

  const { products, cats } = data
  const names = Object.fromEntries(cats.map((c) => [c.id, c.name]))
  const s = q.trim().toLowerCase()
  const list = products.filter((p) => (!cat || p.category_id === cat) && (!s || `${p.name} ${p.brand ?? ''}`.toLowerCase().includes(s)))

  return (
    <div className={`split ${editing ? 'open' : ''}`}>
      <section className="list">
        <header className="head">
          <div><h1>Productos</h1><p>{products.length} productos en {cats.length} categorías</p></div>
          <button className="btn" disabled={!cats.length} onClick={() => setEditing(emptyProduct(cat || cats[0].id))}>+ Nuevo</button>
        </header>
        <input className="search" type="search" placeholder="Buscar producto…" aria-label="Buscar producto" value={q}
          onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} />
        <div className="chips">
          {[{ id: '', name: 'Todos' }, ...cats].map((c) => (
            <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => { setCat(c.id); setShown(PAGE) }}>{c.name}</button>
          ))}
        </div>
        {!list.length && <p className="loading">No hay productos aquí todavía.</p>}
        <div className="cards">
          {list.slice(0, shown).map((p) => (
            <button key={p.id} className={`pcard ${editing?.id === p.id ? 'on' : ''} ${p.active ? '' : 'off'}`} onClick={() => setEditing(p)}>
              <span className="pic"><Thumb src={p.image_url} /></span>
              <span className="body">
                <b>{p.name}</b>
                <small>{names[p.category_id]}{p.active ? '' : ' · Oculto'}</small>
                <strong>{money(p.price)}</strong>
              </span>
            </button>
          ))}
        </div>
        {shown < list.length && <button className="btn ghost more" onClick={() => setShown(shown + PAGE)}>Ver más ({list.length - shown})</button>}
      </section>
      {editing ? (
        <ProductEditor key={editing.id ?? 'new'} initial={editing} cats={cats} toast={toast} onSaved={load} onClose={() => setEditing(null)} />
      ) : (
        <aside className="editor idle"><Bolt /><p>Toca un producto para editarlo<br />o crea uno nuevo.</p></aside>
      )}
    </div>
  )
}

/* ---------- Categorías ---------- */
function CategoryEditor({ initial, cats, onClose, onSaved, toast }) {
  const [f, setF] = useState(initial)
  const [busy, run] = useRun(toast)
  const bind = (k) => ({ value: f[k] ?? '', onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const body = { name: f.name, singular: f.singular || f.name, active: f.active }
      if (initial.id) body.id = initial.id
      else {
        let code = codeOf(f.name)
        if (code.length < 2) code = `cat-${code || 'x'}`
        const used = new Set([...cats.map((c) => c.code), 'all'])
        let free = code
        for (let n = 2; used.has(free); n++) free = `${code}-${n}`
        body.code = free
      }
      await api('category_save', body)
      await onSaved()
      onClose()
    }, 'Categoría guardada.')
  }
  const remove = () => {
    if (!window.confirm(`¿Eliminar la categoría "${initial.name}"?`)) return
    run(async () => {
      await api('category_delete', { id: initial.id })
      await onSaved()
      onClose()
    }, 'Categoría eliminada.')
  }
  return (
    <form className="editor" onSubmit={save}>
      <h2>{initial.id ? `Editar ${initial.name}` : 'Nueva categoría'}</h2>
      <Field label="Nombre" required maxLength={40} placeholder="Por ejemplo: Parlantes" {...bind('name')} />
      <Field label="Nombre en singular" maxLength={40} placeholder="Por ejemplo: Parlante" {...bind('singular')} />
      <Switch label="Visible en la página" checked={f.active} onChange={(v) => setF({ ...f, active: v })} />
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
        {initial.id && <button type="button" className="link danger" onClick={remove} disabled={busy}>Eliminar</button>}
      </div>
    </form>
  )
}

function Categories({ toast }) {
  const [data, setData] = useState(null)
  const [editing, setEditing] = useState(null)
  const [busy, run] = useRun(toast)
  const load = useCallback(async () => {
    const [cats, products] = await Promise.all([api('categories'), api('products')])
    const count = {}
    products.forEach((p) => { count[p.category_id] = (count[p.category_id] || 0) + 1 })
    setData({ cats, count })
  }, [])
  useEffect(() => { load().catch((e) => toast(e.message, true)) }, [load, toast])
  if (!data) return <p className="loading">Cargando categorías…</p>
  const { cats, count } = data
  const move = (i, step) => run(async () => {
    const ids = cats.map((c) => c.id)
    ;[ids[i], ids[i + step]] = [ids[i + step], ids[i]]
    await api('categories_reorder', { ids })
    await load()
  })
  return (
    <div className={`split ${editing ? 'open' : ''}`}>
      <section className="list">
        <header className="head">
          <div><h1>Categorías</h1><p>El orden de aquí es el orden de la página</p></div>
          <button className="btn" onClick={() => setEditing({ name: '', singular: '', active: true })}>+ Nueva</button>
        </header>
        {cats.map((c, i) => (
          <div key={c.id} className={`line ${editing?.id === c.id ? 'on' : ''}`}>
            <button className="main" onClick={() => setEditing(c)}>
              <b>{c.name}</b>
              <small>{count[c.id] || 0} productos{c.active ? '' : ' · Oculta'}</small>
            </button>
            <button aria-label={`Subir ${c.name}`} disabled={busy || i === 0} onClick={() => move(i, -1)}>↑</button>
            <button aria-label={`Bajar ${c.name}`} disabled={busy || i === cats.length - 1} onClick={() => move(i, 1)}>↓</button>
          </div>
        ))}
      </section>
      {editing ? (
        <CategoryEditor key={editing.id ?? 'new'} initial={editing} cats={cats} toast={toast} onSaved={load} onClose={() => setEditing(null)} />
      ) : (
        <aside className="editor idle"><Bolt /><p>Toca una categoría para cambiarla<br />o crea una nueva.</p></aside>
      )}
    </div>
  )
}

/* ---------- Fotos ---------- */
function Photos({ toast }) {
  const [list, setList] = useState(null)
  const [busy, run] = useRun(toast)
  const load = useCallback(async () => setList((await api('media')).filter((m) => m.source === 'upload')), [])
  useEffect(() => { load().catch((e) => toast(e.message, true)) }, [load, toast])
  if (!list) return <p className="loading">Cargando fotos…</p>
  const add = (files) => run(async () => {
    for (const file of files) await upload(file)
    await load()
  }, 'Fotos subidas.')
  const remove = (m) => {
    if (!window.confirm('¿Eliminar esta foto? No se puede deshacer.')) return
    run(async () => { await api('media_delete', { id: m.id }); await load() }, 'Foto eliminada.')
  }
  return (
    <section className="page">
      <header className="head">
        <div><h1>Fotos</h1><p>Las fotos que has subido. Las que usa un producto no se pueden borrar.</p></div>
        <label className="btn">
          {busy ? 'Subiendo…' : '+ Subir fotos'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={busy}
            onChange={(e) => { add([...e.target.files]); e.target.value = '' }} />
        </label>
      </header>
      {!list.length && <p className="loading">Todavía no has subido fotos.</p>}
      <div className="gallery">
        {list.map((m) => (
          <figure key={m.id}>
            <img src={imageSrc(m.url)} alt={m.alt || m.filename} loading="lazy" />
            <button aria-label={`Eliminar ${m.filename}`} onClick={() => remove(m)}>×</button>
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ---------- Textos ---------- */
// [sección, ruta dentro de la sección, etiqueta, ¿texto largo?]
const TEXTS = [
  ['Datos de la tienda', [
    ['general', 'whatsapp', 'Número de WhatsApp (con 57 adelante, sin espacios)'],
    ['general', 'whatsappDisplay', 'WhatsApp como se muestra'],
    ['general', 'whatsappMessage', 'Mensaje que llega por WhatsApp', true],
    ['general', 'address', 'Dirección'],
    ['general', 'hours', 'Horario'],
    ['general', 'email', 'Correo de contacto'],
    ['general', 'mapUrl', 'Enlace de Google Maps'],
    ['general', 'socials.0.url', 'Enlace de Instagram'],
    ['general', 'socials.1.url', 'Enlace de TikTok'],
  ]],
  ['Portada', [
    ['hero', 'badge', 'Aviso destacado'],
    ['hero', 'subtitle', 'Texto de la portada', true],
    ['hero', 'primary.label', 'Texto del botón principal'],
  ]],
  ['iPhone a crédito', [
    ['iphone', 'primary.label', 'Texto del botón'],
    ['iphone', 'primary.message', 'Mensaje de WhatsApp del botón', true],
  ]],
  ['Servicio técnico', [
    ['servicio', 'text', 'Texto', true],
    ['servicio', 'button.label', 'Texto del botón'],
  ]],
  ['Pie de página', [
    ['footer', 'text', 'Descripción', true],
    ['footer', 'slogan', 'Frase de la marca'],
  ]],
]
const read = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)
const write = (obj, path, value) => {
  const keys = path.split('.')
  const last = keys.pop()
  const copy = structuredClone(obj)
  const target = keys.reduce((o, k) => o?.[k], copy)
  if (target) target[last] = value
  return copy
}

function Texts({ toast }) {
  const [drafts, setDrafts] = useState(null)
  const [changed, setChanged] = useState([])
  const [busy, run] = useRun(toast)
  const load = useCallback(async () => {
    setDrafts(Object.fromEntries((await api('drafts')).map((d) => [d.key, d])))
    setChanged([])
  }, [])
  useEffect(() => { load().catch((e) => toast(e.message, true)) }, [load, toast])
  if (!drafts) return <p className="loading">Cargando textos…</p>
  const edit = (key, path, value) => {
    setDrafts({ ...drafts, [key]: { ...drafts[key], data: write(drafts[key].data, path, value) } })
    if (!changed.includes(key)) setChanged([...changed, key])
  }
  const publish = (e) => {
    e.preventDefault()
    run(async () => {
      const versions = {}
      for (const key of changed) {
        const r = await api('save_draft', { key, data: drafts[key].data, expected_version: drafts[key].version })
        versions[key] = r.version
      }
      setDrafts((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, { ...v, version: versions[k] ?? v.version }])))
      await api('publish', { keys: changed })
      await load()
    }, 'Publicado. Ya se ve en la página.')
  }
  return (
    <form className="page narrow" onSubmit={publish}>
      <header className="head">
        <div><h1>Textos</h1><p>Lo que dice la página</p></div>
        <button className="btn" disabled={busy || !changed.length}>{busy ? 'Publicando…' : 'Publicar cambios'}</button>
      </header>
      {TEXTS.map(([title, fields]) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {fields.map(([key, path, label, area]) => {
            const value = read(drafts[key]?.data, path)
            if (value === undefined) return null
            return <Field key={key + path} label={label} area={area} value={value} onChange={(e) => edit(key, path, e.target.value)} />
          })}
        </fieldset>
      ))}
    </form>
  )
}

/* ---------- Ajustes ---------- */
function Settings({ user, onLogout, toast }) {
  const [f, setF] = useState({ current: '', password: '' })
  const [busy, run] = useRun(toast)
  const bind = (k) => ({ type: 'password', required: true, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const change = (e) => {
    e.preventDefault()
    run(async () => {
      await api('change_password', f)
      setF({ current: '', password: '' })
    }, 'Contraseña cambiada.')
  }
  const backup = () => run(async () => {
    const blob = new Blob([JSON.stringify(await api('export'), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `copia-volt-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  })
  return (
    <section className="page narrow">
      <header className="head"><div><h1>Ajustes</h1><p>{user.email}</p></div></header>
      <form onSubmit={change}>
        <fieldset>
          <legend>Cambiar contraseña</legend>
          <Field label="Contraseña actual" autoComplete="current-password" {...bind('current')} />
          <Field label="Contraseña nueva" autoComplete="new-password" hint="Mínimo 10 caracteres, con letras y números." {...bind('password')} />
          <button className="btn" disabled={busy}>Cambiar</button>
        </fieldset>
      </form>
      <fieldset>
        <legend>Copia de seguridad</legend>
        <p className="note">Guarda en tu computador los productos, categorías y textos.</p>
        <button className="btn ghost" onClick={backup} disabled={busy}>Descargar copia</button>
      </fieldset>
      <button className="btn ghost" onClick={onLogout}>Cerrar sesión</button>
    </section>
  )
}

/* ---------- Panel ---------- */
const TABS = [['productos', 'Productos', Products], ['categorias', 'Categorías', Categories], ['fotos', 'Fotos', Photos], ['textos', 'Textos', Texts], ['ajustes', 'Ajustes', Settings]]

export default function Admin() {
  const [user, setUser] = useState(undefined)
  const [tab, setTab] = useState(() => window.location.hash.slice(1) || 'productos')
  const [msg, setMsg] = useState(null)
  const timer = useRef(0)
  const toast = useCallback((text, bad) => {
    clearTimeout(timer.current)
    setMsg({ text, bad })
    timer.current = setTimeout(() => setMsg(null), bad ? 7000 : 3000)
  }, [])

  useEffect(() => {
    setExpiredHandler(() => setUser(null))
    api('me').then(setUser).catch(() => setUser(null))
  }, [])
  const go = (id) => { window.location.hash = id; setTab(id) }
  const logout = () => api('logout', {}).catch(() => {}).finally(() => setUser(null))
  const Page = (TABS.find(([id]) => id === tab) ?? TABS[0])[2]

  return (
    <>
      {user === null && <Access onEnter={setUser} toast={toast} />}
      {user && (
        <>
          <nav className="top">
            <img src="/img/logo-volt-96.png" alt="VOLT" width="42" height="42" />
            <div className="tabs">
              {TABS.map(([id, label]) => (
                <button key={id} className={tab === id ? 'on' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>{label}</button>
              ))}
            </div>
            <a href="/" target="_blank" rel="noreferrer">Ver mi página ↗</a>
          </nav>
          <Page toast={toast} user={user} onLogout={logout} />
        </>
      )}
      {msg && <div className={`toast ${msg.bad ? 'bad' : ''}`} role="status">{msg.text}</div>}
    </>
  )
}
