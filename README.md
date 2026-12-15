# Recipe Cost Lab

Sitio estático bilingüe con una calculadora gratuita de costos de recetas. El proyecto vive en una carpeta independiente de las plantillas Excel y no las modifica.

## Ejecutar

Requiere Node.js 22 o superior.

```powershell
npm install
npm run dev
```

Abre `http://localhost:4321/en/recipe-cost-calculator/` o `http://localhost:4321/es/calculadora-costos-recetas/`.

```powershell
npm test
npm run check
npm run build
npm run preview
```

El build estático queda en `dist/`. Las pruebas cubren el ejemplo de la planilla, conversión kg/g y L/ml, consumo de varios envases, datos incompletos, valores inválidos, margen frente a recargo y redondeo hacia arriba al centavo.

## Configurar antes de publicar

1. Define `SITE_URL` con el origen público definitivo, por ejemplo `https://tudominio.com`, y vuelve a ejecutar el build. Se usa para canonical, `hreflang`, Open Graph, `sitemap.xml` y `robots.txt`. En Vercel, si `SITE_URL` no está definido, se toma `VERCEL_PROJECT_PRODUCTION_URL` cuando las variables de sistema están expuestas. El valor `https://example.com` es solo para compilación local.
2. Revisa `src/config/products.ts`. El enlace público de la plantilla en español apunta al producto conocido de Gumroad. El enlace individual de la plantilla en inglés aún no está confirmado; su botón lleva a la tienda hasta que se configure la URL real. Los precios mostrados son USD 5.49 y USD 3.99, respectivamente.
3. Comprueba que los enlaces de Gumroad y los precios publicados sigan vigentes. La web no procesa pagos.

## Desplegar en Cloudflare Pages

El sitio es HTML estático con una isla React para la calculadora. No usa backend, base de datos, autenticación ni API de pago.

- Conecta un repositorio que contenga esta carpeta.
- Directorio raíz del proyecto: esta carpeta.
- Comando de build: `npm run build`.
- Directorio de salida: `dist`.
- Variable de entorno: `SITE_URL=https://tu-dominio-publico`.

Cloudflare documenta ese comando y salida para Astro en [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/). Su [plan Free de Pages](https://developers.cloudflare.com/pages/platform/limits/) indica 500 builds por mes y hasta 20.000 archivos por sitio; los sitios puramente estáticos tienen [solicitudes gratuitas ilimitadas](https://developers.cloudflare.com/pages/functions/routing/). Los [términos de autoservicio](https://www.cloudflare.com/terms/) se aplican también al plan gratuito. Antes de contratar o publicar, revisa las condiciones vigentes para el uso comercial concreto de tu cuenta. La venta se realiza en Gumroad, fuera de esta web.

También puede publicarse en otro alojamiento estático que sirva `dist/` y admita redirecciones. La ruta raíz tiene una página HTML que dirige a la versión inglesa; Cloudflare Pages aplica `public/_redirects` y Vercel aplica `vercel.json`.

## Mantener

- Textos y SEO bilingüe: `src/content/site.ts` y `src/components/Landing.astro`.
- Lógica de costos y conversión: `src/lib/costing.ts`.
- Pruebas: `src/lib/costing.test.ts`.
- Interfaz de la calculadora: `src/components/Calculator.tsx`.
- Productos, precios y enlaces: `src/config/products.ts`.
- Estilos: `src/styles/global.css`.

La moneda elegida modifica solo la presentación; nunca se consulta un tipo de cambio. Todas las cifras deben ingresarse en la misma moneda. No se guarda el cálculo en el navegador ni en un servidor. La calculadora web trabaja con una receta a la vez; el catálogo reutilizable, recetario, ventas históricas, exportación y dashboard pertenecen a las plantillas de pago.
