import type { Metadata } from "next";
import Image from "next/image";
import { LandingLeadForm } from "@/components/mudanzas/LandingLeadForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { publicPageMetadata } from "@/lib/seo/page-metadata";
import { buildMudanzasPageJsonLd } from "@/lib/seo/structured-data";

const title = "Mudanzas y Transporte en Chile | Cotiza rápido";
const description =
  "Servicio profesional de mudanzas, fletes y transporte de carga en Santiago y todo Chile. Déjanos tus datos y te contactamos a la brevedad.";

export const metadata: Metadata = publicPageMetadata({
  title,
  description,
  path: "/mudanzas",
});

const HIGHLIGHTS = [
  {
    title: "Carga 100% protegida",
    description:
      "Embalaje cuidadoso, frazadas protectoras y camiones acondicionados para tus muebles.",
  },
  {
    title: "Puntualidad garantizada",
    description:
      "Confirmamos conductor, RUT y patente con anticipación y te avisamos cuando vamos en camino.",
  },
  {
    title: "Santiago y regiones",
    description:
      "Mudanzas residenciales, oficinas y transporte de carga dentro de Santiago y a todo Chile.",
  },
];

export default function MudanzasLandingPage() {
  return (
    <>
      <JsonLd data={buildMudanzasPageJsonLd()} />
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-900">
      {/* No-escape header: brand mark only, no outbound navigation */}
      <header className="border-b border-white/10 bg-ep3-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Transportes EP3"
              width={140}
              height={44}
              priority
              className="h-9 w-auto object-contain"
            />
          </div>
          <span className="rounded-full border border-ep3-yellow/40 bg-ep3-yellow/15 px-3 py-1 text-xs font-bold text-ep3-yellow">
            Atención rápida
          </span>
        </div>
      </header>

      {/* Main Hero + Direct Lead Form */}
      <main className="flex-1 bg-gradient-to-b from-ep3-navy via-ep3-navy to-slate-900 px-4 py-8 md:px-6 md:py-14">
        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column: clear value proposition */}
          <div className="text-white lg:col-span-6 lg:pt-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ep3-yellow">
              Mudanzas &amp; Transporte de Carga
            </div>
            <h1 className="mt-4 text-balance text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Tu mudanza segura, puntual y sin complicaciones.
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-slate-200 sm:text-lg">
              ¿Necesitas mudarte o trasladar carga? Déjanos tus datos en el
              formulario y nuestro equipo se pondrá en contacto contigo muy
              pronto con una atención personalizada.
            </p>

            <ul className="mt-8 space-y-4">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ep3-yellow text-xs font-black text-ep3-navy"
                  >
                    ✓
                  </span>
                  <div>
                    <p className="font-bold text-white">{item.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: focused conversion form */}
          <div className="lg:col-span-6">
            <LandingLeadForm />
          </div>
        </div>
      </main>

      {/* Minimal no-escape footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Transportes EP3 · Mudanzas y Logística en
        Santiago y todo Chile.
      </footer>
    </div>
    </>
  );
}
