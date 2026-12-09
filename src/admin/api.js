// Llamadas al servidor del panel (/api/?a=...)
let csrf = ''
let onExpired = () => {}
export const setExpiredHandler = (fn) => { onExpired = fn }

export async function api(action, body, query) {
  const url = `/api/?a=${action}${query ? `&${new URLSearchParams(query)}` : ''}`
  const post = body !== undefined
  const form = body instanceof FormData
  let res
  let json
  try {
    res = await fetch(url, {
      method: post ? 'POST' : 'GET',
      headers: post ? { 'X-CSRF-Token': csrf, ...(form ? {} : { 'Content-Type': 'application/json' }) } : {},
      body: post ? (form ? body : JSON.stringify(body)) : undefined,
    })
    json = await res.json()
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.')
  }
  if (!res.ok) {
    if (json.code === 'unauthenticated') onExpired()
    throw new Error(json.error || 'Algo salió mal.')
  }
  if (json.data?.csrf) csrf = json.data.csrf
  return json.data
}

// Las fotos del celular pesan mucho: se achican antes de subirlas.
async function shrink(file) {
  try {
    const img = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/webp', 0.86))
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

export async function upload(file, folder = 'productos') {
  const data = new FormData()
  data.append('file', await shrink(file), file.name)
  data.append('folder', folder)
  return api('media_upload', data)
}

export const imageSrc = (u) => (u && !/^(https?:|data:|\/)/.test(u) ? `/${u}` : u)
