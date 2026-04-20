# Gran Línea RPG - Multijugador

Juego pirata estilo Shakes & Fidget con multijugador asíncrono.

## Stack

- **Frontend**: React + Vite + Tailwind
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **Hosting**: Vercel (frontend) + Supabase (backend, ambos free tier)

## Features implementadas

- Registro/login con email
- Creación de personaje persistente
- Sistema de misiones con tiempo real (se siguen cumpliendo aunque cierres el navegador)
- Combate PvE automático
- **PvP asíncrono**: desafiás a otros jugadores reales, el combate se resuelve con sus stats
- **Ranking global** por nivel, XP, poder
- **Tripulaciones (gremios)**: crear, unirse, chat interno
- **Chat global** entre jugadores
- **Comercio**: ofrecer items a otros jugadores, aceptar/rechazar
- **Sistema de amigos**: solicitudes, lista, estado online
- **Torneos semanales**: inscripción, bracket, premios
- Mazmorras con 3 niveles de dificultad
- Inventario y tienda persistentes

## Setup paso a paso

### 1. Crear cuenta en Supabase

1. Andá a [supabase.com](https://supabase.com) y registrate (gratis)
2. Crea un nuevo proyecto. Anotá:
   - **Project URL**: algo como `https://xxxxx.supabase.co`
   - **anon/public key**: la clave larga que aparece en Settings > API

### 2. Crear las tablas

1. En Supabase, andá a **SQL Editor**
2. Abrí el archivo `supabase/schema.sql` de este proyecto
3. Copiá todo el contenido, pegalo en el editor y ejecutá
4. Esto crea todas las tablas, políticas de seguridad y funciones

### 3. Configurar el frontend

1. Cloná este proyecto
2. Instalá dependencias: `npm install`
3. Crea archivo `.env` en la raíz con:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
   ```
4. Corré local: `npm run dev`

### 4. Deploy a Vercel

1. Subí el código a GitHub
2. Andá a [vercel.com](https://vercel.com), conectá tu repo
3. En Environment Variables, agregá `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`
4. Deploy automático. Vercel te da una URL pública tipo `tu-juego.vercel.app`

## Costos

- Supabase free tier: 500 MB DB, 50k usuarios activos, 2 GB transferencia → alcanza para miles de jugadores iniciales
- Vercel free tier: 100 GB bandwidth → alcanza hasta que seas viral

Cuando crezca, podés upgradear Supabase a $25/mes (8 GB DB, 100 GB transferencia).
