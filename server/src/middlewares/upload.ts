import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { MEDIA_ROOT } from '../config'

function sanitizeBaseName(originalname: string): string {
  const ext = path.extname(originalname)
  const base = path.basename(originalname, ext)
  const safe = base.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80)
  return `${safe || 'fichier'}${ext}`
}

function makeStorage(subdir: string) {
  const dir = path.join(MEDIA_ROOT, subdir)
  fs.mkdirSync(dir, { recursive: true })

  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => {
      const sanitized = sanitizeBaseName(file.originalname)
      const ext = path.extname(sanitized)
      const base = path.basename(sanitized, ext)
      const suffix = crypto.randomBytes(4).toString('hex')
      cb(null, `${base}_${suffix}${ext}`)
    },
  })
}

/** Chemin relatif (tel que stocké en base) pour un fichier reçu dans `subdir`. */
export function relativeMediaPath(subdir: string, filename: string): string {
  return `${subdir}/${filename}`
}

export const uploadCandidatureFile = multer({ storage: makeStorage('candidatures/dossiers') })
export const uploadLaureatePhoto = multer({ storage: makeStorage('laureats/photos') })
