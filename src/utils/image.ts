/**
 * Reads an image file, scales it down and re-encodes it so it doesn't bloat
 * on-device storage (a raw phone photo can be 5–10 MB as base64).
 */
export async function compressImage(file: File, maxDim = 1800, quality = 0.85): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.')

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Could not read that image.'))
    reader.readAsDataURL(file)
  })

  // SVG/GIF: keep as-is (canvas would flatten or lose animation).
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return dataUrl

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Could not open that image.'))
    el.src = dataUrl
  })

  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(1, Math.round(img.naturalWidth * scale))
  const h = Math.max(1, Math.round(img.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)

  const out = canvas.toDataURL('image/jpeg', quality)
  // If re-encoding somehow made it bigger (tiny PNGs), keep the original.
  return out.length < dataUrl.length ? out : dataUrl
}
