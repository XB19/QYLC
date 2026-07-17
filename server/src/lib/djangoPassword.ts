import crypto from 'node:crypto'

/**
 * Vérifie un mot de passe contre un hash au format Django
 * (`pbkdf2_sha256$<iterations>$<salt>$<hash_base64>`), sans jamais
 * re-générer ni modifier le hash existant.
 */
export function verifyDjangoPassword(plainPassword: string, encoded: string): boolean {
  const parts = encoded.split('$')
  if (parts.length !== 4) return false

  const [algorithm, iterationsStr, salt, expectedHashB64] = parts
  if (algorithm !== 'pbkdf2_sha256') return false

  const iterations = parseInt(iterationsStr, 10)
  if (!Number.isFinite(iterations) || iterations <= 0) return false

  const derivedB64 = crypto.pbkdf2Sync(plainPassword, salt, iterations, 32, 'sha256').toString('base64')

  const expected = Buffer.from(expectedHashB64)
  const actual = Buffer.from(derivedB64)
  if (expected.length !== actual.length) return false

  return crypto.timingSafeEqual(expected, actual)
}
