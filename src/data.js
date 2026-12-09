// Datos de la página: primero los del panel (/api/?a=public); si no hay servidor, los que vienen en el proyecto.
import catalog from './data/catalog.json'
import content from './data/content.json'

const abs = (u) => (u && !/^(https?:|data:|\/)/.test(u) ? `/${u}` : u)

export async function loadData() {
  try {
    const res = await fetch('/api/?a=public', { signal: AbortSignal.timeout(4000) })
    const live = await res.json()
    if (!res.ok || !Array.isArray(live.products) || !Array.isArray(live.categories)) return
    // Se actualizan los mismos objetos que importa App.jsx, antes de cargarlo.
    catalog.categories = live.categories.map((c, i) => ({ ...c, active: true, sort_order: i }))
    catalog.products = live.products.map((p, i) => ({
      id: p.id, category: p.c, name: p.n, brand: p.b ?? null, detail: p.d ?? null,
      price: p.price ?? null, price_max: p.price_max ?? null, stock: p.s ?? null,
      image_url: abs(p.img) ?? null, image_alt: p.alt ?? null, gallery: (p.gallery ?? []).map(abs),
      active: true, sort_order: i,
    }))
    for (const key of Object.keys(content)) if (live.content?.[key]) content[key] = live.content[key]
  } catch {
    /* sin servidor PHP: se muestran los datos del proyecto */
  }
}
