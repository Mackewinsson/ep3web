import type { Metadata } from "next";
import { QuoteWizard } from "@/components/cotizar/QuoteWizard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getMovingCatalogForWizard } from "@/lib/moving-catalog-db";
import { catalogDtoToMovingCatalog } from "@/lib/moving-catalog";
import { publicPageMetadata } from "@/lib/seo/page-metadata";
import { buildCotizarPageJsonLd } from "@/lib/seo/structured-data";

export const dynamic = "force-dynamic";

const title = "Cotizar mudanza";
const description =
  "Cotiza tu mudanza en Santiago y Chile: direcciones, inventario, acceso y contacto. Respuesta por correo.";

export const metadata: Metadata = publicPageMetadata({
  title,
  description,
  path: "/cotizar",
});

export default async function CotizarPage() {
  const { catalog, pricing } = await getMovingCatalogForWizard();

  return (
  <>
      <JsonLd data={buildCotizarPageJsonLd()} />
    <div className="min-w-0">
      <div className="mb-5 text-center sm:mb-8">
        <h1 className="text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Cotiza tu mudanza
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
          Completa los pasos y te contactamos con tu cotización por correo.
        </p>
      </div>
      <QuoteWizard
        catalog={catalogDtoToMovingCatalog(catalog)}
        pricing={pricing}
      />
    </div>
  </>
  );
}
