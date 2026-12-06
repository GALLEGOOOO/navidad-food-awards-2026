# Nadal Food Awards 2026

Aplicació web per a una competició gastronòmica familiar (Tapes, Canelons i Postres) amb sales compartides per enllaç, votació amb estrelles (mitges incloses), sincronització en directe i gala de revelació.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion
- Supabase (Postgres + RPC)
- Desplegament recomanat: Vercel

## Funcionalitats

- Crear sala i compartir enllaç únic (`/sala/:slug`)
- Entrada només amb el nom (sense comptes)
- Lobby amb participants connectats
- Votació plat a plat amb autodesat i recuperació en recarregar
- Panel d'amfitrió (avenç de categories, gala, reset, ull de detall)
- Resultats per categoria amb empats transparents
- Gala a pantalla completa amb revelació progressiva 3r → 2n → 1r

## Configuració local

1. Copia variables d'entorn:

```bash
cp .env.example .env
```

2. Omple:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

3. Instal·la i arrenca:

```bash
npm install
npm run dev
```

## Supabase

Projecte: `navidad-food-awards-2026` (`ejdhhktlwxvanbstwkkk`).

Migracions al historial de Supabase i notes a `supabase/migrations/`.

## Desplegament a Vercel

1. Importa el repo a Vercel.
2. Framework preset: Vite.
3. Afegeix `VITE_SUPABASE_URL` i `VITE_SUPABASE_ANON_KEY`.
4. Deploy. El fitxer `vercel.json` ja reescriu les rutes SPA.

## Flux del dia de la festa

1. L'amfitrió crea la sala i copia l'enllaç.
2. La família entra amb el nom.
3. L'amfitrió inicia la competició (Tapes).
4. Quan toqui, avança a Canelons i Postres.
5. Quan hagin votat (o forçant amb confirmació), inicia la gala.
6. Avança revelacions al ritme de la taula.
7. Consulta resultats complets; opcionalment l'ull per veure vots individuals.

## Scripts

- `npm run dev` — desenvolupament
- `npm run build` — build de producció
- `npm run preview` — previsualitzar build
- `npm run test:scoring` — prova d'empats/ranking
