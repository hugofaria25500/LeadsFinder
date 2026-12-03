/**
 * Shrinks a picture (pasted or chosen) to at most 640px and re-encodes it as JPEG, so the data URL stays small
 * (roughly 40-100 KB) and the backend limit is never reached. Re-encoding also drops anything that is not pixels.
 */
export async function shrinkImage(file: Blob, maxSide = 640): Promise<string> {
  const bitmap = await createImageBitmap(file) // throws if the file is not an image
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
