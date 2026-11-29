import sharp from 'sharp';
export async function validateImage(input, mime) {
  try {
    const image = sharp(input, { failOn: 'warning', limitInputPixels: 25000000, animated: true });
    const metadata = await image.metadata();
    const types = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
    if (!types[metadata.format] || (mime && types[metadata.format] !== mime)) throw new Error('Image format mismatch');
    await image.raw().toBuffer();
    return types[metadata.format];
  } catch {
    throw Object.assign(new Error('Изображение повреждено, слишком большое или имеет неподдерживаемый формат.'), {
      status: 415,
    });
  }
}
