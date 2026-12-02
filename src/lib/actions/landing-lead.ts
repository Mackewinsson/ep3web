"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { upsertClientByContact } from "@/lib/clients";
import {
  LANDING_SERVICE_LABELS,
  notifyLandingLeadSubmitted,
  type LandingServiceType,
} from "@/lib/email/landing-lead";
import { notifyAdmins } from "@/lib/notifications";

const landingLeadSchema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre completo").max(200),
  phone: z
    .string()
    .trim()
    .min(8, "Ingresa un teléfono válido")
    .max(40),
  email: z.string().trim().email("Ingresa un correo electrónico válido").max(200),
  serviceType: z.enum(["mudanza", "flete", "oficina"]),
  origin: z.string().trim().max(200).optional().default(""),
  destination: z.string().trim().max(200).optional().default(""),
  preferredDate: z.string().trim().max(40).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type SubmitLandingLeadState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<
    Record<"name" | "phone" | "email" | "serviceType", string>
  >;
};

function formatLeadNote(input: {
  serviceType: LandingServiceType;
  origin: string;
  destination: string;
  preferredDate: string;
  notes: string;
}) {
  const parts = [
    `Lead desde landing /mudanzas — Servicio: ${LANDING_SERVICE_LABELS[input.serviceType]}`,
    input.origin ? `Origen: ${input.origin}` : null,
    input.destination ? `Destino: ${input.destination}` : null,
    input.preferredDate ? `Fecha tentativa: ${input.preferredDate}` : null,
    input.notes ? `Comentarios: ${input.notes}` : null,
  ].filter(Boolean);
  return parts.join(" · ");
}

export async function submitLandingLead(
  payload: unknown,
): Promise<SubmitLandingLeadState> {
  const parsed = landingLeadSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: SubmitLandingLeadState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === "name" ||
          key === "phone" ||
          key === "email" ||
          key === "serviceType") &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: "Revisa los campos marcados e inténtalo de nuevo.",
      fieldErrors,
    };
  }

  const data = parsed.data;
  const leadNote = formatLeadNote(data);

  const clientId = await upsertClientByContact({
    name: data.name,
    phone: data.phone,
    email: data.email,
    notes: leadNote,
  });

  // Ensure returning contacts also carry the latest landing lead note
  const [existing] = await db
    .select({ notes: clients.notes })
    .from(clients)
    .where(eq(clients.id, clientId))
    .limit(1);

  if (existing && existing.notes !== leadNote) {
    const mergedNotes = existing.notes
      ? `${leadNote}\n\n${existing.notes}`
      : leadNote;
    await db
      .update(clients)
      .set({ notes: mergedNotes, updatedAt: new Date() })
      .where(eq(clients.id, clientId));
  }

  const serviceLabel = LANDING_SERVICE_LABELS[data.serviceType];
  const routeSummary =
    data.origin || data.destination
      ? `${data.origin || "Por definir"} → ${data.destination || "Por definir"}`
      : null;

  await notifyAdmins({
    type: "new_lead",
    title: "Nuevo lead web",
    body: [data.name, serviceLabel, routeSummary, data.phone]
      .filter(Boolean)
      .join(" · "),
    href: `/panel/clientes/${clientId}`,
  });

  await notifyLandingLeadSubmitted({
    clientId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    serviceType: data.serviceType,
    origin: data.origin,
    destination: data.destination,
    preferredDate: data.preferredDate,
    notes: data.notes,
  });

  revalidatePath("/panel/clientes");
  revalidatePath(`/panel/clientes/${clientId}`);
  revalidatePath("/panel", "layout");

  return { ok: true };
}
