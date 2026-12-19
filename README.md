# Web del catálogo ByGadeba

Web estática (HTML, CSS y JavaScript, sin servidor ni base de datos). Se puede publicar gratis en Vercel, Netlify, GitHub Pages o Cloudflare Pages.

## Estructura

```
bygadeba-web/
├── wrangler.jsonc          Configuración para Cloudflare
└── public/                 TODO lo que se publica
├── index.html              Página principal: carga el catálogo y arranca la web
├── 404.html                Página para direcciones que no existen
├── codigo/
│   ├── app.js              Funcionamiento: filtros, carrito, fechas, modo edición
│   ├── estilos.css         Diseño y versión móvil
│   └── fuentes.css         Tipografía Playfair Display
├── fuentes/                Archivos de la tipografía (alojados en la web, sin Google Fonts)
├── datos/
│   └── catalogo.json       TODO el contenido: textos, piezas, precios, estados, legal
├── imagenes/
│   ├── logo.png
│   ├── piezas/             Una foto por pieza (+ "-puesto" si tiene foto puesta)
│   └── instagram/          Publicaciones de la sección de Instagram
├── favicon.png             Icono de la pestaña
├── apple-touch-icon.png    Icono al guardar la web en el móvil
├── og-image.jpg            Imagen que sale al compartir el enlace
├── vercel.json             Configuración para Vercel
├── netlify.toml            Configuración para Netlify (si usas Netlify)
├── robots.txt
└── package.json            Solo para verla en tu ordenador (npm run dev)
```

## Publicar en Cloudflare (actual)

La web está en **https://bygadeba.com** (Cloudflare; www.bygadeba.com redirige ahí). Cada commit en la rama `main` se publica solo. La configuración está en `wrangler.jsonc` (carpeta `public/`).

## Publicar en Vercel

**Opción fácil (sin GitHub):**

1. Entra en vercel.com y crea una cuenta gratuita.
2. Instala la herramienta: `npm i -g vercel` (necesitas Node.js).
3. Dentro de la carpeta `bygadeba-web`, ejecuta `vercel` y responde a las preguntas (todo por defecto). Para la versión definitiva: `vercel --prod`.

**Opción recomendada (con GitHub, se actualiza sola):**

1. Crea un repositorio en GitHub y sube esta carpeta.
2. En vercel.com → *Add New → Project* → elige el repositorio.
3. *Framework Preset*: **Other**. No hace falta comando de build ni carpeta de salida.
4. *Deploy*. Cada vez que cambies un archivo en GitHub, Vercel publica la nueva versión en un minuto.

Tu web quedará en una dirección tipo `bygadeba.vercel.app`. Si más adelante compras un dominio, se añade en *Settings → Domains*.

## Publicar en Netlify

Arrastra la carpeta `bygadeba-web` a app.netlify.com/drop. Listo.

## Verla en tu ordenador

```
npm run dev
```

y abre http://localhost:3000. Abrir `public/index.html` con doble clic **no funciona**, porque el navegador no deja leer `datos/catalogo.json` sin un servidor.

## Cambiar el catálogo

Todo el contenido está en `public/datos/catalogo.json`. Hay dos formas de cambiarlo:

**A. Con el modo edición (sin tocar código)**

1. Abre tu web añadiendo `?editar` al final: `https://bygadeba.vercel.app/?editar`
2. Pulsa **Editar**: cambia piezas, precios, estados, textos, añade o elimina piezas.
3. Pulsa **Descargar catalogo.json**.
4. Sustituye `public/datos/catalogo.json` por el archivo descargado (en GitHub: abre el archivo → lápiz o *Upload files*) y Vercel publica los cambios.

El botón Editar solo aparece con `?editar`, pero no es una contraseña: aunque alguien lo abra, sus cambios solo se descargan en su ordenador y no afectan a la web.

Las fotos nuevas que subas desde el modo edición quedan guardadas dentro del propio `catalogo.json`. Funciona, pero si añades muchas, el archivo pesa más: es mejor guardar la foto en `public/imagenes/piezas/` y poner su ruta en el campo `img`.

**B. Editando el archivo a mano**

Cada pieza tiene esta forma:

```json
{
  "id": "p01",
  "name": "MARRAKECH",
  "sub": "gota roja",
  "desc": "Descripción con materiales…",
  "tags": ["largos", "fiesta", "invitada"],
  "metal": "b",
  "price": 8,
  "status": "ok",
  "img": "imagenes/piezas/marrakech.webp",
  "img2": "imagenes/piezas/marrakech-puesto.webp"
}
```

| Campo | Valores |
| --- | --- |
| `tags` | tipo: `largos` `aros` `cortos` `collares` `pulseras` `conjuntos` · ocasión: `diario` `fiesta` `verano` `invitada` |
| `metal` | `b` dorado o plateado · `d` solo dorado · `p` solo plateado |
| `price` | número en euros; si lo quitas, la pieza sale sin precio |
| `status` | `ok` disponible · `nostock` sin stock · `sold` vendida · `off` oculta |
| `img`, `img2` | ruta de la foto dentro de `imagenes/` (nombres en minúscula, sin espacios ni tildes) |

## Cosas a tener en cuenta

- **Enlace corto:** is.gd/bygadeba apunta a la web de Claude y no se puede cambiar. Cuando tengas la dirección de Vercel, crea un enlace corto nuevo o pon directamente la de Vercel en la bio.
- **Actualización semanal:** la tarea que añade las fotos nuevas de Drive cada lunes actualiza la web de Claude, no esta copia.
- **Instagram:** la sección muestra una foto fija de tus publicaciones (`imagenes/instagram/`). Para actualizarla, sustituye esas imágenes.
- **Privacidad:** la web no usa cookies ni analítica. La tipografía va alojada en la propia web para no enviar datos de las visitas a Google. Si activas *Vercel Analytics*, añade una línea en la sección de Privacidad.
