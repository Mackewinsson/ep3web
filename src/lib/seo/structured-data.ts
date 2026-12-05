import { getReviewsData } from "@/lib/reviews";
import { getSocialLinks } from "@/lib/social-links";
import { SITE_NAME, absoluteUrl, getSiteUrl } from "@/lib/site";

const MAIN_SERVICES = [
  {
    name: "Mudanzas para hogar y oficina",
    description:
      "Traslados completos dentro de Santiago y hacia regiones, con equipo capacitado para muebles, electrodomésticos y cajas frágiles.",
  },
  {
    name: "Fletes express el mismo día",
    description:
      "Servicio rápido para envíos urgentes dentro de la Región Metropolitana, con confirmación y seguimiento por WhatsApp.",
  },
  {
    name: "Transporte de carga a todo Chile",
    description:
      "Rutas interurbanas para mercadería, pallets y carga consolidada con tiempos de entrega claros.",
  },
  {
    name: "Entregas de paquetes y e-commerce",
    description:
      "Retiro y entrega de paquetes con seguimiento para ventas web, Flex y envíos puntuales.",
  },
] as const;

function organizationId(): string {
  return `${getSiteUrl()}/#organization`;
}

function websiteId(): string {
  return `${getSiteUrl()}/#website`;
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  const sameAs = getSocialLinks().map((link) => link.href);
  const reviews = getReviewsData();

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": organizationId(),
    name: SITE_NAME,
    url: getSiteUrl(),
    logo: absoluteUrl("/logo.png"),
    image: absoluteUrl("/logo.png"),
    telephone: "+56997406693",
    email: "cotizaciones@transportesep3.cl",
    areaServed: [
      { "@type": "AdministrativeArea", name: "Región Metropolitana de Santiago" },
      { "@type": "Country", name: "Chile" },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  if (reviews) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(reviews.rating),
      reviewCount: reviews.totalReviews,
      bestRating: "5",
      worstRating: "1",
    };
  }

  return data;
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(),
    url: getSiteUrl(),
    name: SITE_NAME,
    inLanguage: "es-CL",
    publisher: { "@id": organizationId() },
  };
}

export function buildMainServicesJsonLd(): Record<string, unknown>[] {
  return MAIN_SERVICES.map((service) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    provider: { "@id": organizationId() },
    areaServed: { "@type": "Country", name: "Chile" },
    url: absoluteUrl("/cotizar"),
  }));
}

export function buildHomePageJsonLd(): Record<string, unknown>[] {
  return [
    buildOrganizationJsonLd(),
    buildWebSiteJsonLd(),
    ...buildMainServicesJsonLd(),
  ];
}

export function buildMudanzasPageJsonLd(): Record<string, unknown>[] {
  return [
    buildOrganizationJsonLd(),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Mudanzas y transporte en Chile",
      url: absoluteUrl("/mudanzas"),
      description:
        "Servicio profesional de mudanzas, fletes y transporte de carga en Santiago y todo Chile.",
      isPartOf: { "@id": websiteId() },
      about: { "@id": organizationId() },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Mudanzas y transporte de carga",
      description:
        "Mudanzas residenciales, oficinas y transporte de carga dentro de Santiago y a todo Chile.",
      provider: { "@id": organizationId() },
      areaServed: { "@type": "Country", name: "Chile" },
      url: absoluteUrl("/mudanzas"),
    },
  ];
}

export function buildCotizarPageJsonLd(): Record<string, unknown>[] {
  return [
    buildOrganizationJsonLd(),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Cotizar mudanza",
      url: absoluteUrl("/cotizar"),
      description:
        "Cotiza tu mudanza en Santiago y Chile: direcciones, inventario, acceso y contacto.",
      isPartOf: { "@id": websiteId() },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Cotización de mudanza en línea",
      description:
        "Wizard de cotización con inventario, acceso y datos de contacto; respuesta por correo.",
      provider: { "@id": organizationId() },
      areaServed: { "@type": "Country", name: "Chile" },
      url: absoluteUrl("/cotizar"),
    },
  ];
}