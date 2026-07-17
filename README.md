# Qavah Youth Leadership Challenge 2026

Site vitrine + plateforme de candidature + espace organisateur.

## Stack

- `frontend/` — React + TypeScript + Vite
- `server/` — Node.js + Express + TypeScript + Prisma, API REST sur PostgreSQL

## Démarrage (développement)

Deux terminaux séparés, à lancer en parallèle :

**Terminal 1 — API (port 8000)**
```powershell
cd server
npm install
npm run dev
```

**Terminal 2 — Frontend (port 5173)**
```powershell
cd frontend
npm install
npm run dev
```

Puis ouvrir http://localhost:5173 (site public) ou http://localhost:5173/organisateur/connexion (espace organisateur).

## Configuration

Copier `server/.env.example` en `server/.env` et renseigner `DATABASE_URL` (PostgreSQL) et `SESSION_SECRET`.

## Prisma

Le schéma (`server/prisma/schema.prisma`) reflète les tables existantes en base (`auth_user`, `qavahYouthApp_candidature`, `qavahYouthApp_contactmessage`). Après toute modification manuelle du schéma :
```powershell
cd server
npx prisma generate
```
