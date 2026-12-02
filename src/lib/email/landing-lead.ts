/**
 * Landing page lead email notices.
 * - Lead receives a branded thank-you email letting them know we will contact them soon.
 * - Admin receives an operations alert with the lead's contact details and 1-click links.
 * Uses Resend via deliverEmail with EP3 branding (#001F54 navy, #FFCC00 yellow, #c4863a kraft).
 */

import { deliverEmail, escapeHtml, type EmailDeliveryResult } from "./deliver";
import { getAdminNotificationEmail } from "./new-quote";

export type LandingServiceType = "mudanza" | "flete" | "oficina";

export const LANDING_SERVICE_LABELS: Record<LandingServiceType, string> = {
  mudanza: "Mudanza hogar",
  flete: "Flete / Transporte de carga",
  oficina: "Mudanza oficina / empresa",
};

export type LandingLeadEmailPayload = {
  clientId: string;
  name: string;
  email: string;
  phone: string;
  serviceType: LandingServiceType;
  origin?: string | null;
  destination?: string | null;
  preferredDate?: string | null;
  notes?: string | null;
  siteUrl?: string;
};

export const LANDING_LEAD_CLIENT_SUBJECT =
  "¡Gracias por contactarnos! — Transportes EP3";

const BRAND_NAVY = "#001F54";
const BRAND_YELLOW = "#FFCC00";
const BRAND_KRAFT = "#c4863a";

function cleanWhatsAppDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("569") && digits.length === 11) return digits;
  if (digits.startsWith("9") && digits.length === 9) return `56${digits}`;
  if (digits.length >= 8) return digits;
  return null;
}

function renderLandingLeadClientHtml(payload: LandingLeadEmailPayload): string {
  const serviceLabel = LANDING_SERVICE_LABELS[payload.serviceType];
  const hasRoute = Boolean(payload.origin?.trim() || payload.destination?.trim());
  const routeRow = hasRoute
    ? `<tr>
        <td style="padding: 6px 0; font-size: 14px; color: #64748B; width: 120px; vertical-align: top;">Trayecto</td>
        <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: ${BRAND_NAVY};">
          ${escapeHtml(payload.origin?.trim() || "Por definir")} &rarr; ${escapeHtml(payload.destination?.trim() || "Por definir")}
        </td>
      </tr>`
    : "";
  const dateRow = payload.preferredDate?.trim()
    ? `<tr>
        <td style="padding: 6px 0; font-size: 14px; color: #64748B; width: 120px; vertical-align: top;">Fecha tentativa</td>
        <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: ${BRAND_NAVY};">${escapeHtml(payload.preferredDate.trim())}</td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(LANDING_LEAD_CLIENT_SUBJECT)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F1F5F9; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(0, 31, 84, 0.08);">
          <tr>
            <td style="height: 6px; background-color: ${BRAND_YELLOW}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color: ${BRAND_NAVY}; padding: 32px 32px 28px; text-align: left;">
              <div style="font-size: 24px; font-weight: 900; letter-spacing: 1.5px; color: #FFFFFF; text-transform: uppercase;">
                TRANSPORTES <span style="color: ${BRAND_YELLOW};">EP3</span>
              </div>
              <div style="font-size: 13px; color: #94A3B8; letter-spacing: 0.5px; margin-top: 4px; font-weight: 500;">
                MUDANZAS &amp; TRANSPORTE DE CARGA
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px;">
              <div style="display: inline-block; background-color: #FEF3C7; color: ${BRAND_KRAFT}; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; padding: 6px 12px; border-radius: 999px; margin-bottom: 16px;">
                Solicitud recibida
              </div>
              <h1 style="margin: 0 0 12px; font-size: 22px; color: ${BRAND_NAVY}; font-weight: 800;">
                ¡Gracias por contactarnos, ${escapeHtml(payload.name)}!
              </h1>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #475569;">
                Recibimos tus datos correctamente. Un asesor de <strong>Transportes EP3</strong> revisará tu solicitud y <strong>se pondrá en contacto contigo muy pronto</strong> para ayudarte con tu traslado.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; margin: 20px 0 24px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 14px; color: #64748B; width: 120px; vertical-align: top;">Servicio</td>
                        <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: ${BRAND_NAVY};">${escapeHtml(serviceLabel)}</td>
                      </tr>
                      ${routeRow}
                      ${dateRow}
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <a href="https://wa.me/56997406693?text=Hola%20Transportes%20EP3,%20acabo%20de%20dejar%20mis%20datos%20para%20una%20cotizaci%C3%B3n"
                       style="display: inline-block; background-color: #25D366; color: #FFFFFF; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 8px; box-shadow: 0 2px 6px rgba(37, 211, 102, 0.3);">
                      💬 Escribir por WhatsApp
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top: 14px;">
                    <span style="font-size: 13px; color: #64748B;">¿Prefieres llamar?</span>
                    <a href="tel:+56997406693" style="font-size: 13px; color: ${BRAND_NAVY}; font-weight: 700; text-decoration: underline; margin-left: 4px;">+56 9 9740 6693</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 24px 32px; text-align: center;">
              <div style="font-size: 13px; font-weight: 700; color: ${BRAND_NAVY};">
                Transportes EP3 — Mudanzas Profesionales
              </div>
              <div style="font-size: 12px; color: #64748B; margin-top: 4px;">
                Santiago, Chile · <a href="https://www.transportesep3.cl" style="color: ${BRAND_NAVY}; text-decoration: underline;">www.transportesep3.cl</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderLandingLeadAdminHtml(payload: LandingLeadEmailPayload): string {
  const serviceLabel = LANDING_SERVICE_LABELS[payload.serviceType];
  const siteUrl =
    payload.siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.transportesep3.cl";
  const clientLink = `${siteUrl}/panel/clientes/${payload.clientId}`;
  const waDigits = cleanWhatsAppDigits(payload.phone);

  const routeText =
    payload.origin?.trim() || payload.destination?.trim()
      ? `${payload.origin?.trim() || "Por definir"} → ${payload.destination?.trim() || "Por definir"}`
      : "No especificado";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nuevo lead desde landing</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F1F5F9; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(0, 31, 84, 0.08);">
          <tr>
            <td style="height: 6px; background-color: ${BRAND_YELLOW}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color: ${BRAND_NAVY}; padding: 28px 32px;">
              <div style="font-size: 12px; font-weight: 800; letter-spacing: 1.5px; color: ${BRAND_YELLOW}; text-transform: uppercase;">
                PANEL DE OPERACIONES
              </div>
              <div style="font-size: 22px; font-weight: 900; color: #FFFFFF; margin-top: 4px;">
                🔔 Nuevo Lead Web (/mudanzas)
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.5; color: #475569;">
                Una persona dejó sus datos en la landing page de mudanzas y transporte:
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B; width: 120px;">Nombre</td>
                        <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: ${BRAND_NAVY};">${escapeHtml(payload.name)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Teléfono</td>
                        <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: ${BRAND_NAVY};">
                          <a href="tel:${escapeHtml(payload.phone)}" style="color: ${BRAND_NAVY}; text-decoration: underline;">${escapeHtml(payload.phone)}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Correo</td>
                        <td style="padding: 6px 0; font-size: 14px; color: ${BRAND_NAVY};">
                          <a href="mailto:${escapeHtml(payload.email)}" style="color: ${BRAND_NAVY}; text-decoration: underline;">${escapeHtml(payload.email)}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Servicio</td>
                        <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: ${BRAND_NAVY};">${escapeHtml(serviceLabel)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Trayecto</td>
                        <td style="padding: 6px 0; font-size: 14px; color: #1E293B;">${escapeHtml(routeText)}</td>
                      </tr>
                      ${
                        payload.preferredDate?.trim()
                          ? `<tr>
                              <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Fecha tentativa</td>
                              <td style="padding: 6px 0; font-size: 14px; color: #1E293B;">${escapeHtml(payload.preferredDate.trim())}</td>
                            </tr>`
                          : ""
                      }
                      ${
                        payload.notes?.trim()
                          ? `<tr>
                              <td style="padding: 6px 0; font-size: 13px; color: #64748B; vertical-align: top;">Comentarios</td>
                              <td style="padding: 6px 0; font-size: 14px; color: #1E293B;">${escapeHtml(payload.notes.trim())}</td>
                            </tr>`
                          : ""
                      }
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding-bottom: 12px;">
                    <a href="${escapeHtml(clientLink)}"
                       style="display: inline-block; background-color: ${BRAND_NAVY}; color: #FFFFFF; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 8px;">
                      Ver Lead en el Panel →
                    </a>
                  </td>
                </tr>
                ${
                  waDigits
                    ? `<tr>
                        <td align="center">
                          <a href="https://wa.me/${waDigits}?text=${encodeURIComponent(`Hola ${payload.name}, te escribimos de Transportes EP3 por tu solicitud de ${serviceLabel}.`)}"
                             style="display: inline-block; background-color: #25D366; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 8px;">
                            💬 Contactar por WhatsApp
                          </a>
                        </td>
                      </tr>`
                    : ""
                }
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildLandingLeadClientEmail(payload: LandingLeadEmailPayload) {
  const serviceLabel = LANDING_SERVICE_LABELS[payload.serviceType];
  const routeLine =
    payload.origin?.trim() || payload.destination?.trim()
      ? `Trayecto: ${payload.origin?.trim() || "Por definir"} → ${payload.destination?.trim() || "Por definir"}`
      : null;
  const dateLine = payload.preferredDate?.trim()
    ? `Fecha tentativa: ${payload.preferredDate.trim()}`
    : null;

  const text = [
    `¡Gracias por contactarnos, ${payload.name}!`,
    "",
    "Recibimos tu solicitud en Transportes EP3. Nuestro equipo la revisará y se pondrá en contacto contigo pronto.",
    "",
    `Servicio: ${serviceLabel}`,
    routeLine,
    dateLine,
    "",
    "Si necesitas atención inmediata, escríbenos por WhatsApp o llámanos al +56 9 9740 6693.",
    "— Equipo de Transportes EP3",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return {
    to: payload.email.trim(),
    subject: LANDING_LEAD_CLIENT_SUBJECT,
    text,
    html: renderLandingLeadClientHtml(payload),
  };
}

export function buildLandingLeadAdminEmail(
  payload: LandingLeadEmailPayload,
  adminRecipient: string,
) {
  const serviceLabel = LANDING_SERVICE_LABELS[payload.serviceType];
  const siteUrl =
    payload.siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.transportesep3.cl";
  const clientLink = `${siteUrl}/panel/clientes/${payload.clientId}`;

  const text = [
    "🔔 Nuevo lead recibido desde la landing (/mudanzas):",
    "",
    `• Nombre: ${payload.name}`,
    `• Teléfono: ${payload.phone}`,
    `• Correo: ${payload.email}`,
    `• Servicio: ${serviceLabel}`,
    payload.origin?.trim() ? `• Origen: ${payload.origin.trim()}` : null,
    payload.destination?.trim()
      ? `• Destino: ${payload.destination.trim()}`
      : null,
    payload.preferredDate?.trim()
      ? `• Fecha tentativa: ${payload.preferredDate.trim()}`
      : null,
    payload.notes?.trim() ? `• Comentarios: ${payload.notes.trim()}` : null,
    "",
    `Ver en el panel: ${clientLink}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return {
    to: adminRecipient.trim(),
    subject: `🔔 Nuevo lead: ${payload.name} (${serviceLabel})`,
    text,
    html: renderLandingLeadAdminHtml(payload),
  };
}

export async function notifyLandingLeadSubmitted(
  payload: LandingLeadEmailPayload,
): Promise<{
  clientResult: EmailDeliveryResult;
  adminResult: EmailDeliveryResult | null;
}> {
  const clientResult = await deliverEmail(buildLandingLeadClientEmail(payload));
  const adminEmail = getAdminNotificationEmail();

  if (!adminEmail) {
    return { clientResult, adminResult: null };
  }

  const adminResult = await deliverEmail(
    buildLandingLeadAdminEmail(payload, adminEmail),
  );
  return { clientResult, adminResult };
}
