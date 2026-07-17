# Qavah Youth Leadership Challenge 2026

Site vitrine + plateforme de candidature + espace organisateur.

## Stack

- `frontend/` — React + TypeScript + Vite
- Base de données & backend : **Supabase** (PostgreSQL hébergé, Auth, Storage) — aucun serveur à maintenir soi-même.
- `scripts/supabase-schema.sql` — schéma complet de la base (tables, sécurité RLS, trigger anti-triche, fonctions RPC, buckets). C'est la source de vérité de l'infrastructure : le ré-exécuter dans le SQL Editor de Supabase reconstruit toute la configuration.
- `scripts/verify.mjs` — batterie de vérification de la sécurité et des fonctionnalités (à relancer après toute modification du schéma).

## Démarrage (développement)

Un seul terminal :

```powershell
cd frontend
npm install
npm run dev
```

Puis ouvrir http://localhost:5173 (site public) ou http://localhost:5173/organisateur/connexion (espace organisateur — connexion par email).

## Configuration

`frontend/.env` (non commité) doit contenir :

```
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<clé anon publique>
```

La clé `anon` est publique par conception : toute la sécurité est appliquée côté base (Row Level Security). La clé `service_role` ne doit JAMAIS apparaître dans `frontend/`.

## Sécurité (appliquée par PostgreSQL, pas par le frontend)

- Les candidatures et messages sont **illisibles publiquement** (RLS) — seul un compte marqué `is_staff` dans la table `profiles` y accède.
- Un trigger force `status='recue'`, `rank=null`, `edition=4` à toute insertion publique — impossible de se déclarer lauréat soi-même.
- Le palmarès public (`get_laureates`) n'expose jamais email/téléphone des candidats.
- Les dossiers PDF sont dans un bucket privé (lecture staff via URL signée) ; les photos de lauréats dans un bucket public en lecture seule.
