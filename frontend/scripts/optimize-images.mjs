// Compresse et convertit les images sources (backend/static/images) en WebP
// dans frontend/public/images. Cible : réduire des JPG de plusieurs Mo à
// quelques centaines de Ko sans changer les dimensions perçues (les images
// sont déjà redimensionnées à leur largeur d'affichage max ~1600px).
import sharp from 'sharp'
import { readdirSync, mkdirSync, statSync } from 'node:fs'
import { join, extname, basename } from 'node:path'

const SRC_DIR = join(import.meta.dirname, '../../backend/static/images')
const OUT_DIR = join(import.meta.dirname, '../public/images')

mkdirSync(OUT_DIR, { recursive: true })

const files = readdirSync(SRC_DIR)

for (const file of files) {
  const ext = extname(file).toLowerCase()
  const name = basename(file, extname(file))
  const srcPath = join(SRC_DIR, file)
  const sizeBefore = statSync(srcPath).size

  if (ext === '.png') {
    // Le logo doit rester net (transparence) : copie directe, déjà léger.
    await sharp(srcPath).toFile(join(OUT_DIR, file))
    console.log(`${file}: ${(sizeBefore / 1024).toFixed(0)} Ko (copié tel quel)`)
    continue
  }

  const outPath = join(OUT_DIR, `${name}.webp`)
  await sharp(srcPath)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(outPath)

  const sizeAfter = statSync(outPath).size
  console.log(
    `${file}: ${(sizeBefore / 1024 / 1024).toFixed(2)} Mo -> ${name}.webp: ${(sizeAfter / 1024).toFixed(0)} Ko`
  )
}
