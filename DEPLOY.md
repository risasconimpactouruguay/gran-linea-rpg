# Guía rápida de despliegue — Gran Línea RPG

## Paso 1: Supabase (5 min)

1. Entrá a https://supabase.com y creá cuenta gratis.
2. Crea nuevo proyecto. Anotá la **contraseña de base de datos** (la vas a usar si querés hacer backup).
3. Una vez creado, andá a **Settings → API**. Copiá:
   - `Project URL` (ej: `https://abcdefg.supabase.co`)
   - `anon public` key (empieza con `eyJ...`)
4. Andá a **SQL Editor** → **New query**.
5. Abrí `supabase/schema.sql`, copiá todo el contenido, pegalo en el editor y presioná **Run**.
6. Listo. La base de datos está configurada con todas las tablas, políticas de seguridad y funciones.

## Paso 2: Correr local (3 min)

```bash
cd gran-linea-mp
npm install
cp .env.example .env
# Editá .env y pegá tu URL y anon key de Supabase
npm run dev
```

Abrí http://localhost:5173 y creá tu cuenta.

## Paso 3: Subir a GitHub

```bash
git init
git add .
git commit -m "Gran Línea RPG multijugador"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/gran-linea-rpg.git
git push -u origin main
```

## Paso 4: Deploy a Vercel (2 min)

1. Andá a https://vercel.com y conectá con GitHub.
2. **Add New Project** → seleccioná tu repo.
3. Framework: **Vite** (se detecta solo).
4. En **Environment Variables** agregá:
   - `VITE_SUPABASE_URL` → tu URL
   - `VITE_SUPABASE_ANON_KEY` → tu anon key
5. **Deploy**.
6. En 1-2 minutos tenés tu URL pública tipo `gran-linea-rpg.vercel.app`.

## Probar el multijugador

- Abrí la URL en dos navegadores distintos (o uno en incógnito).
- Creá dos cuentas con dos personajes.
- Desde una cuenta, andá a **PvP** y atacá al otro. El combate se resuelve en el servidor con stats reales.
- Probá el chat global desde ambas ventanas: los mensajes aparecen en tiempo real.
- Mandá solicitud de amistad y aceptala desde la otra cuenta.

## Costos reales

- Supabase free: 500 MB DB, 2 GB egress, 50K usuarios activos/mes. Alcanza para **miles de jugadores** al principio.
- Vercel free: 100 GB bandwidth. Alcanza hasta varios miles de jugadores diarios.
- Cuando crezca: Supabase Pro son USD 25/mes, Vercel Pro USD 20/mes.

## Próximos pasos sugeridos

- Agregar avatares (Supabase Storage)
- Notificaciones push (Web Push API)
- Sistema de rangos/títulos por logros
- Más frutas del diablo con efectos únicos
- Raids de tripulación (requiere 5+ miembros online)
- Bandera de tripulación personalizable
