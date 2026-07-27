@AGENTS.md

# Cafetería Stock Control

Web app mobile-first, offline-first, para que el dueño controle el stock de su cafetería por unidades (packs, cajones), con alertas de bajo stock vía n8n y reportes en PDF.

## Commands

- `pnpm dev` — Servidor de desarrollo
- `pnpm build` — Build de producción
- `pnpm lint` — Linter
- `pnpm drizzle-kit push` — Aplicar esquema a Supabase
- `pnpm exec playwright test` — Tests E2E (incluye flujo offline→online)

## Tech Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Dexie.js (IndexedDB, offline-first) + Supabase/Postgres + Drizzle + iron-session + @react-pdf/renderer + service worker escrito a mano (`public/sw.js`, sin next-pwa — incompatible con el pipeline de build de Vercel para Next 16)

## Architecture

### Directory Structure
- `src/app/` — Páginas (App Router) y API routes
- `src/components/stock/` — UI de pestañas, checklist, diálogos de alta
- `src/lib/db/` — Esquema y cliente remoto (Drizzle) + esquema y cliente local (Dexie)
- `src/lib/sync/` — Motor de sincronización offline→online
- `src/lib/notify/` — Llamada al webhook de n8n
- `src/lib/pdf/` — Definición del documento del reporte

### Data Flow
Toda lectura de UI viene de Dexie (`useLiveQuery`) — nunca directamente de la red. Toda escritura: (1) se aplica en Dexie de inmediato, (2) se encola en `pending_sync`, (3) el `syncEngine` la envía a `/api/sync` cuando hay conexión, (4) la respuesta del servidor sobreescribe el espejo local.

### Key Patterns
- **Local-first siempre.** Ninguna interacción de usuario debe esperar una respuesta de red para reflejarse en la UI.
- **Last-write-wins** para resolver conflictos de sync — válido porque hay un único usuario/dispositivo. No implementar merge complejo salvo que se pida explícitamente.
- **El webhook de n8n y el PDF requieren red.** Deshabilitar sus botones (con mensaje claro) cuando `navigator.onLine === false`.
- **La contraseña nunca vive en texto plano.** Solo su hash bcrypt en `APP_PASSWORD_HASH`.

## Code Organization Rules

1. **Un componente por archivo.** Máx 300 líneas.
2. **Path alias:** usar `@/` para imports de `src/`.
3. **Sin barrel exports.** Importar directo del archivo fuente.
4. **Toda mutación de stock pasa por `lib/sync/engine.ts`.** Ningún componente escribe directo a Postgres ni hace `fetch` de mutación sin pasar por la cola local primero.
5. **Server Components por defecto.** `"use client"` solo donde hay interactividad (steppers, checkboxes, diálogos).

## Design System

### Colors
- Background `#FAF6F0` · Surface `#FFFFFF` · Primary `#8B5E3C` · Secondary `#8FBF9F` · Text `#3B2A20` · Muted `#E4D9CC` · Bajo stock `#D9734E`

### Typography
- Headings: Inter, 600, 1.25–1.5rem
- Body: Inter, 400, 0.95–1rem

### Style
- Border radius: 12px en tarjetas/diálogos, full en badges
- Sombra sutil, sin animaciones decorativas
- Ancho máximo de contenido: 480px centrado (herramienta de móvil)
- Targets táctiles mínimo 44×44px

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Connection string de Supabase/Postgres |
| `APP_PASSWORD_HASH` | Hash bcrypt de la contraseña de acceso |
| `SESSION_SECRET` | Secreto para firmar la cookie de sesión |
| `N8N_LOW_STOCK_WEBHOOK_URL` | Webhook de n8n para alertas de bajo stock |

## Reglas No Negociables

1. Toda escritura pasa primero por Dexie (IndexedDB) — nunca bloquear la UI esperando la red.
2. Conflictos se resuelven por last-write-wins usando `created_at` — no construir un sistema de merge más sofisticado sin que se pida.
3. El webhook a n8n y la generación de PDF solo se ejecutan con conexión — deshabilitar la acción y mostrar el estado pendiente en offline.
4. Nunca commitear archivos `.env*`.
5. Un componente por archivo, máximo 300 líneas.
6. Mobile-first: todo target táctil mínimo 44×44px.
7. La contraseña nunca se guarda ni se compara en texto plano — solo su hash bcrypt.
