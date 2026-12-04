# Portfolio Admin

Panel de administración privado para gestionar el contenido de mi [portfolio](https://portfolio-5uca.vercel.app) sin tocar código: proyectos, casos de infraestructura, tecnologías, certificados, experiencia y perfil.

Los cambios se publican al instante: al guardar, el panel avisa al portfolio para que regenere sus páginas.

## Funcionalidades

- **Inicio de sesión** con Supabase Auth; solo los usuarios registrados como administradores pueden entrar.
- **CRUD completo** de las 6 secciones del portfolio, con validación de formularios.
- **Subida de archivos** (imágenes, videos y PDF) directamente a Supabase Storage, y limpieza automática de los archivos que se reemplazan o eliminan.
- **Ordenar elementos** para decidir en qué orden aparecen en el portfolio.
- **Actualización instantánea** del portfolio mediante revalidación bajo demanda (ISR) protegida con una clave secreta.
- **Dashboard** con resumen del contenido publicado.
- **Notas y tareas** privadas: lista de tareas con fechas límite y notas de colores que se pueden fijar (actualizaciones optimistas con `useOptimistic`).
- **Bandeja de mensajes**: el formulario de contacto del portfolio guarda cada mensaje (además de enviarlo por correo); se leen, responden y eliminan desde el panel, con contador de no leídos. La tabla solo admite inserciones públicas con validación y límite anti-spam.
- **Estadísticas de visitas** sin cookies ni datos personales: visitas y visitantes únicos por día, páginas más vistas, de dónde llegan, países y dispositivos. Los cálculos los hace PostgreSQL con una función (`page_view_stats`) y el panel solo recibe el resumen.
- **Gestor de archivos**: espacio usado en Storage, qué archivos usa cada sección del portfolio y limpieza segura de los que sobran (el servidor vuelve a verificar antes de borrar).
- **Confirmaciones propias** antes de guardar, eliminar, salir sin guardar o cerrar sesión.
- **Interfaz responsive** con animaciones (respetan la preferencia de "reducir movimiento" del sistema).

## Tecnologías

- [Next.js 15](https://nextjs.org) (App Router, Server Components, Server Actions, Middleware)
- TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Supabase](https://supabase.com): PostgreSQL, Auth y Storage
- [Motion](https://motion.dev) para animaciones
- [Lucide](https://lucide.dev) para iconos
- Desplegado en [Vercel](https://vercel.com)

## Seguridad

- **Row Level Security** en todas las tablas: lectura pública, escritura solo para administradores (`public.is_admin()`).
- El registro público está desactivado; las cuentas se crean manualmente.
- Cada Server Action vuelve a comprobar en el servidor que el usuario es administrador.
- El middleware protege todas las rutas excepto `/login`.
- El panel solo usa la clave pública de Supabase; nunca la clave de servicio.

## Arquitectura

```
Panel (este repo) ──► Supabase (base de datos + archivos) ◄── Portfolio público
        │                                                           ▲
        └──────────── POST /api/revalidate (clave secreta) ─────────┘
```

## Ejecutar en local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea un archivo `.env.local` con estas variables:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   NEXT_PUBLIC_PORTFOLIO_URL=...
   REVALIDATE_SECRET=...
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   El panel se abre en [http://localhost:3001](http://localhost:3001).

## Estructura

```
app/
  login/          Inicio de sesión
  (panel)/        Páginas protegidas: dashboard y una carpeta por sección
  api/keep-alive  Tarea diaria que mantiene activo Supabase
components/       Barra lateral, formularios, listas y animaciones
lib/              Clientes de Supabase, validación, subidas y utilidades
supabase/         Scripts SQL de configuración
```

---

Hecho por [Jhony Soca Diaz](https://www.linkedin.com/in/jhony-soca-diaz/) · [GitHub](https://github.com/JhonySoca)
