import path from 'node:path'

export const PORT = Number(process.env.PORT || 8000)
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'
export const MEDIA_ROOT = path.join(__dirname, '..', 'media')
