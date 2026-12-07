// Стискає та зменшує зображення в папці assets/ (оригінали копіюються в assets/_originals/).
// Запуск (один раз, з кореня проєкту):
//   npm i -D sharp
//   node optimize-images.mjs
import { readdir, mkdir, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS = 'assets';
const BACKUP = path.join(ASSETS, '_originals');

// Максимальна ширина (px) і якість для кожної групи файлів
const RULES = [
  { match: /^hero_bg\./,  maxWidth: 1000, quality: 72 }, // головне фото
  { match: /^foto_\d+\./, maxWidth: 1600, quality: 74 }, // фото для Fancybox
  { match: /^logo/,       maxWidth: 160,  quality: 85 }, // логотип
  { match: /./,           maxWidth: 800,  quality: 72 }, // картки турів
];

await mkdir(BACKUP, { recursive: true });

for (const name of await readdir(ASSETS)) {
  if (!/\.(webp|jpe?g|png)$/i.test(name)) continue;

  const file = path.join(ASSETS, name);
  const backup = path.join(BACKUP, name);
  const rule = RULES.find((r) => r.match.test(name));

  // Беремо оригінал з бекапу, щоб повторний запуск не псував якість
  try { await stat(backup); } catch { await copyFile(file, backup); }

  const before = (await stat(backup)).size;
  const buf = await sharp(backup)
    .rotate()
    .resize({ width: rule.maxWidth, withoutEnlargement: true })
    .webp({ quality: rule.quality, effort: 5 })
    .toBuffer();

  // Не замінюємо файл, якщо новий виявився більшим
  if (buf.length < before) {
    await sharp(buf).toFile(file.replace(/\.(jpe?g|png)$/i, '.webp'));
    console.log(`${name}: ${(before / 1024).toFixed(1)} KB -> ${(buf.length / 1024).toFixed(1)} KB`);
  } else {
    console.log(`${name}: без змін (${(before / 1024).toFixed(1)} KB)`);
  }
}