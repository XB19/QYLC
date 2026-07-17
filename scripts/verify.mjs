// Batterie de vérification post-migration (utilise la clé anon = comportement
// exact du navigateur, puis le compte organisateur réel).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createClient } from '../frontend/node_modules/@supabase/supabase-js/dist/index.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const env = Object.fromEntries(
  readFileSync(path.join(HERE, '.env'), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()])
)

const ANON_KEY = readFileSync(path.join(HERE, '..', 'frontend', '.env'), 'utf8')
  .match(/VITE_SUPABASE_ANON_KEY=(.+)/)[1].trim()

const anon = createClient(env.SUPABASE_URL, ANON_KEY)
const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY)

let failures = 0
function check(label, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} - ${label}${extra ? ` (${extra})` : ''}`)
  if (!ok) failures++
}

// 1. RLS : lecture publique des candidatures -> vide (PII protégées)
{
  const { data } = await anon.from('candidatures').select('*')
  check('RLS: anon ne peut PAS lire les candidatures', (data ?? []).length === 0)
}

// 2. RLS : lecture publique des messages -> vide
{
  const { data } = await anon.from('contact_messages').select('*')
  check('RLS: anon ne peut PAS lire les messages', (data ?? []).length === 0)
}

// 3. Trigger anti-triche : insertion publique avec status forcé -> neutralisé
{
  const { error } = await anon.from('candidatures').insert({
    full_name: '__VERIF__', age: 18, gender: 'M', phone: '90000000',
    email: 'verif@test.com', city: 'Lomé', zone: 'urbaine', compassion_center: '',
    project_title: '__VERIF_TRICHE__', axis: 'digital', participation_type: 'individuel',
    team_members: '', problem_statement: 'x', proposed_solution: 'x',
    beneficiaries_count: 1, video_link: 'https://youtube.com/x', accepts_rules: true,
    status: 'laureat', rank: 1, edition: 99, // tentative de triche
  })
  check('Insertion publique acceptée', !error, error?.message)

  const { data } = await admin.from('candidatures').select('status, rank, edition')
    .eq('project_title', '__VERIF_TRICHE__').single()
  check('Trigger: status forcé à "recue" malgré la triche', data?.status === 'recue')
  check('Trigger: rank forcé à null malgré la triche', data?.rank === null)
  check('Trigger: edition forcée à 4 malgré la triche', data?.edition === 4)
}

// 4. RPC publiques : palmarès
{
  const { data, error } = await anon.rpc('get_laureate_editions')
  check('RPC get_laureate_editions (anon)', !error && Array.isArray(data), JSON.stringify(data))
  const { data: d2, error: e2 } = await anon.rpc('get_laureates', { p_edition: 4 })
  const winnersJson = JSON.stringify(d2 ?? {})
  check('RPC get_laureates (anon)', !e2 && d2?.winners?.length === 4)
  check('get_laureates ne contient NI email NI téléphone', !winnersJson.includes('@') && !winnersJson.includes('phone'))
}

// 5. RPC staff refusées pour anon
{
  const { error } = await anon.rpc('get_dashboard_stats')
  check('RPC dashboard refusée pour anon', !!error)
}

// 6. Connexion organisateur réel + dashboard + review + mark-read
{
  const { data: auth, error } = await anon.auth.signInWithPassword({
    email: env.ORGANIZER_EMAIL, password: env.ORGANIZER_PASSWORD,
  })
  check('Connexion organisateur', !error && !!auth?.user, error?.message)

  const { data: profile } = await anon.from('profiles').select('is_staff').eq('id', auth.user.id).single()
  check('Profil is_staff lisible par soi-même', profile?.is_staff === true)

  const { data: dash, error: dashErr } = await anon.rpc('get_dashboard_stats')
  check('Dashboard staff', !dashErr && typeof dash?.stats?.total === 'number',
    dashErr?.message ?? `total=${dash?.stats?.total}`)

  const { data: list } = await anon.from('candidatures')
    .select('id, project_title', { count: 'exact' }).limit(3)
  check('Staff peut lister les candidatures', (list ?? []).length > 0)

  const { data: verifRow } = await anon.from('candidatures').select('id')
    .eq('project_title', '__VERIF_TRICHE__').single()
  const { data: reviewed, error: revErr } = await anon.rpc('review_candidature', {
    p_id: verifRow.id, p_status: 'laureat', p_rank: 1, p_photo: null,
  })
  check('review_candidature (staff)', !revErr && reviewed?.status === 'laureat', revErr?.message)

  const { data: pal } = await anon.rpc('get_laureates', { p_edition: 4 })
  const digitalWinner = pal?.winners?.find((w) => w.axis_slug === 'digital')?.winner
  check('Palmarès reflète le nouveau lauréat', digitalWinner?.project_title === '__VERIF_TRICHE__')

  await anon.from('contact_messages').insert({
    full_name: '__VERIF__', email: 'v@t.com', subject: '__VERIF_MSG__', message: 'test',
  })
  const { data: msg } = await anon.from('contact_messages').select('id, is_read')
    .eq('subject', '__VERIF_MSG__').single()
  check('Message créé non-lu', msg?.is_read === false)
  const { data: marked, error: markErr } = await anon.rpc('mark_message_read', { p_id: msg.id })
  check('mark_message_read', !markErr && marked?.is_read === true, markErr?.message)

  await anon.auth.signOut()
}

// 7. Storage : PDF migré lisible par staff (URL signée), pas par anon
{
  const { data: anonSigned, error: anonErr } = await anon.storage
    .from('candidatures-dossiers')
    .createSignedUrl('Note_de_service_portait_le_planning_de_passage_pour_la_soutenance__Lj5hFwv.pdf', 60)
  check('Anon ne peut PAS signer une URL de dossier', !!anonErr || !anonSigned?.signedUrl)

  const { data: adminSigned } = await admin.storage
    .from('candidatures-dossiers')
    .createSignedUrl('Note_de_service_portait_le_planning_de_passage_pour_la_soutenance__Lj5hFwv.pdf', 60)
  if (adminSigned?.signedUrl) {
    const resp = await fetch(adminSigned.signedUrl)
    check('PDF migré téléchargeable (URL signée)', resp.ok, `${resp.status}, ${resp.headers.get('content-length')} bytes`)
  } else {
    check('PDF migré téléchargeable (URL signée)', false, 'pas d\'URL signée')
  }
}

// Nettoyage des données de vérification
await admin.from('candidatures').delete().eq('project_title', '__VERIF_TRICHE__')
await admin.from('contact_messages').delete().eq('subject', '__VERIF_MSG__')
console.log('\nNettoyage effectué.')
console.log(failures === 0 ? '\n=== TOUT EST OK ===' : `\n=== ${failures} ÉCHEC(S) ===`)
process.exit(failures === 0 ? 0 : 1)
