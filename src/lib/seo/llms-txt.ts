import { SITE_NAME, absoluteUrl, getSiteUrl } from "@/lib/site";

export function buildLlmsTxtBody(): string {
  const site = getSiteUrl();

  return `# ${SITE_NAME}

> Servicio de mudanzas, fletes y transporte de carga en Santiago y todo Chile. Atención 24/7.

## Descripción

${SITE_NAME} ofrece mudanzas residenciales y de oficina, fletes express en la Región Metropolitana, transporte de carga interurbano y entregas de paquetes para e-commerce.

## Páginas principales

- ${site}/ — Inicio: servicios, paquetes y cotización.
- ${absoluteUrl("/cotizar")} — Cotizador en línea (inventario, acceso, contacto).
- ${absoluteUrl("/mudanzas")} — Landing de mudanzas y transporte (formulario de contacto).

## Servicios

- Mudanzas para hogar y oficina (Santiago y regiones).
- Fletes express el mismo día en Región Metropolitana.
- Transporte de carga y rutas a todo Chile.
- Entregas de paquetes, Flex y ventas web.

## Áreas de servicio

- Región Metropolitana de Santiago.
- Cobertura nacional en rutas interurbanas coordinadas.

## Contacto

- Teléfono: +56 9 9740 6693
- Cotizaciones: ${absoluteUrl("/cotizar")}
- Correo comercial: cotizaciones@transportesep3.cl
`;
}