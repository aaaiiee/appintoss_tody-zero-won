export async function compressImage(file: File, maxBytes = 3 * 1024 * 1024): Promise<File> {
  if (file.size <= maxBytes) return file;
  const img = await createImageBitmap(file);
  const ratio = img.height / img.width;
  const w = Math.min(img.width, 1024);
  const h = Math.round(w * ratio);
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
  return new File([blob], file.name, { type: 'image/jpeg' });
}
