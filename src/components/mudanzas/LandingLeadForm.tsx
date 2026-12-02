"use client";

import { useId, useRef, useState, useTransition } from "react";
import { submitLandingLead } from "@/lib/actions/landing-lead";
import type { LandingServiceType } from "@/lib/email/landing-lead";

type FieldName = "name" | "phone" | "email";
type FieldErrors = Partial<Record<FieldName, string>>;

const SERVICE_OPTIONS: {
  value: LandingServiceType;
  label: string;
  hint: string;
}[] = [
  {
    value: "mudanza",
    label: "Mudanza hogar",
    hint: "Casa o departamento",
  },
  {
    value: "flete",
    label: "Flete / Transporte",
    hint: "Carga o muebles puntuales",
  },
  {
    value: "oficina",
    label: "Oficina / Empresa",
    hint: "Traslado corporativo",
  },
];

function validateField(field: FieldName, value: string): string | undefined {
  const trimmed = value.trim();
  if (field === "name") {
    if (trimmed.length < 2) return "Ingresa tu nombre completo.";
  }
  if (field === "phone") {
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length < 8) return "Ingresa un teléfono o WhatsApp válido.";
  }
  if (field === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Ingresa un correo electrónico válido.";
    }
  }
  return undefined;
}

export function LandingLeadForm() {
  const formTitleId = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] =
    useState<LandingServiceType>("mudanza");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function handleBlur(field: FieldName, value: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  }

  function handleChange(
    field: FieldName,
    value: string,
    setter: (v: string) => void,
  ) {
    setter(value);
    if (errors[field]) {
      const err = validateField(field, value);
      if (!err) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    }
    if (serverError) setServerError(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const nextErrors: FieldErrors = {};
    const nameErr = validateField("name", name);
    const phoneErr = validateField("phone", phone);
    const emailErr = validateField("email", email);

    if (nameErr) nextErrors.name = nameErr;
    if (phoneErr) nextErrors.phone = phoneErr;
    if (emailErr) nextErrors.email = emailErr;

    if (Object.keys(nextErrors).length > 0) {
      setTouched({ name: true, phone: true, email: true });
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.phone) phoneRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      return;
    }

    startTransition(async () => {
      const res = await submitLandingLead({
        name,
        phone,
        email,
        serviceType,
        origin,
        destination,
        preferredDate,
        notes,
      });

      if (!res.ok) {
        if (res.fieldErrors) {
          setErrors((prev) => ({
            ...prev,
            name: res.fieldErrors?.name ?? prev.name,
            phone: res.fieldErrors?.phone ?? prev.phone,
            email: res.fieldErrors?.email ?? prev.email,
          }));
        }
        setServerError(
          res.error ?? "No pudimos enviar tu solicitud. Inténtalo nuevamente.",
        );
        return;
      }

      if (typeof window !== "undefined") {
        const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void })
          .fbq;
        if (typeof fbq === "function") {
          fbq("track", "Lead");
        }
      }

      setSubmittedName(name.trim());
    });
  }

  if (submittedName) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-xl sm:p-8"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <h2 className="text-2xl font-extrabold text-ep3-navy">
          ¡Gracias, {submittedName}!
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Recibimos tus datos correctamente y te enviamos un correo de
          confirmación. Un coordinador de <strong>Transportes EP3</strong> se
          pondrá en contacto contigo a la brevedad.
        </p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Revisa tu bandeja de entrada (o carpeta de spam) para ver el correo de
          confirmación con tu resumen.
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmittedName(null);
            setName("");
            setPhone("");
            setEmail("");
            setOrigin("");
            setDestination("");
            setPreferredDate("");
            setNotes("");
            setErrors({});
            setTouched({});
          }}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl border border-ep3-navy/20 px-5 py-2.5 text-sm font-semibold text-ep3-navy transition hover:bg-ep3-navy/5"
        >
          Enviar otra solicitud
        </button>
      </div>
    );
  }

  const inputBase =
    "mt-1.5 block w-full min-h-12 rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition focus:outline-2 focus:outline-offset-2 focus:outline-ep3-navy";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={formTitleId}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
    >
      <div className="mb-6">
        <span className="inline-block rounded-full bg-ep3-yellow/25 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ep3-navy">
          Respuesta rápida
        </span>
        <h2
          id={formTitleId}
          className="mt-2 text-2xl font-extrabold tracking-tight text-ep3-navy"
        >
          Solicita tu cotización
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Completa tus datos y te contactamos pronto sin compromiso.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          aria-live="polite"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {serverError}
        </div>
      ) : null}

      <div className="space-y-5">
        {/* Service Type Radio Cards */}
        <fieldset>
          <legend className="text-sm font-bold text-ep3-navy">
            ¿Qué servicio necesitas? <span aria-hidden="true">*</span>
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SERVICE_OPTIONS.map((opt) => {
              const checked = serviceType === opt.value;
              const radioId = `service-${opt.value}`;
              return (
                <label
                  key={opt.value}
                  htmlFor={radioId}
                  className={`flex min-h-12 cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                    checked
                      ? "border-ep3-navy bg-ep3-navy/5 ring-1 ring-ep3-navy"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    id={radioId}
                    type="radio"
                    name="serviceType"
                    value={opt.value}
                    checked={checked}
                    onChange={() => setServiceType(opt.value)}
                    className="mt-1 h-4 w-4 accent-ep3-navy"
                  />
                  <span className="flex flex-col">
                    <span className="text-sm font-bold text-ep3-navy">
                      {opt.label}
                    </span>
                    <span className="text-xs text-slate-500">{opt.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Name */}
        <div>
          <label
            htmlFor="lead-name"
            className="block text-sm font-bold text-ep3-navy"
          >
            Nombre completo <span aria-hidden="true">*</span>
          </label>
          <input
            ref={nameRef}
            id="lead-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Ej. Carolina Pérez"
            value={name}
            onChange={(e) => handleChange("name", e.target.value, setName)}
            onBlur={(e) => handleBlur("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "lead-name-error" : undefined}
            className={`${inputBase} ${
              touched.name && errors.name
                ? "border-red-500 bg-red-50/40"
                : "border-slate-300"
            }`}
          />
          {errors.name ? (
            <p
              id="lead-name-error"
              className="mt-1.5 text-sm font-medium text-red-700"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        {/* Phone & Email */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-phone"
              className="block text-sm font-bold text-ep3-navy"
            >
              Teléfono / WhatsApp <span aria-hidden="true">*</span>
            </label>
            <input
              ref={phoneRef}
              id="lead-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="+56 9 1234 5678"
              value={phone}
              onChange={(e) => handleChange("phone", e.target.value, setPhone)}
              onBlur={(e) => handleBlur("phone", e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "lead-phone-error" : undefined}
              className={`${inputBase} ${
                touched.phone && errors.phone
                  ? "border-red-500 bg-red-50/40"
                  : "border-slate-300"
              }`}
            />
            {errors.phone ? (
              <p
                id="lead-phone-error"
                className="mt-1.5 text-sm font-medium text-red-700"
              >
                {errors.phone}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="lead-email"
              className="block text-sm font-bold text-ep3-navy"
            >
              Correo electrónico <span aria-hidden="true">*</span>
            </label>
            <input
              ref={emailRef}
              id="lead-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="tu@correo.cl"
              value={email}
              onChange={(e) => handleChange("email", e.target.value, setEmail)}
              onBlur={(e) => handleBlur("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "lead-email-error" : undefined}
              className={`${inputBase} ${
                touched.email && errors.email
                  ? "border-red-500 bg-red-50/40"
                  : "border-slate-300"
              }`}
            />
            {errors.email ? (
              <p
                id="lead-email-error"
                className="mt-1.5 text-sm font-medium text-red-700"
              >
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        {/* Origin & Destination (optional for low friction) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-origin"
              className="block text-sm font-bold text-ep3-navy"
            >
              Origen <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="lead-origin"
              name="origin"
              type="text"
              enterKeyHint="next"
              placeholder="Comuna o dirección de salida"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className={`${inputBase} border-slate-300`}
            />
          </div>

          <div>
            <label
              htmlFor="lead-destination"
              className="block text-sm font-bold text-ep3-navy"
            >
              Destino <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="lead-destination"
              name="destination"
              type="text"
              enterKeyHint="next"
              placeholder="Comuna o ciudad de llegada"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className={`${inputBase} border-slate-300`}
            />
          </div>
        </div>

        {/* Preferred Date & Notes */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-date"
              className="block text-sm font-bold text-ep3-navy"
            >
              Fecha tentativa{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="lead-date"
              name="preferredDate"
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className={`${inputBase} border-slate-300`}
            />
          </div>

          <div>
            <label
              htmlFor="lead-notes"
              className="block text-sm font-bold text-ep3-navy"
            >
              Detalles{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="lead-notes"
              name="notes"
              type="text"
              enterKeyHint="done"
              placeholder="Ej. Depto 2D, muebles grandes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${inputBase} border-slate-300`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 flex min-h-14 w-full items-center justify-center rounded-xl bg-ep3-yellow px-6 py-3.5 text-base font-extrabold text-ep3-navy shadow-md transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ep3-navy disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Enviando solicitud..." : "Solicitar cotización gratis"}
        </button>

        <p className="text-center text-xs text-slate-500">
          Tus datos están protegidos. Te responderemos por correo y teléfono.
        </p>
      </div>
    </form>
  );
}
