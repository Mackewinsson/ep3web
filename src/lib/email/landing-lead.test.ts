import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLandingLeadAdminEmail,
  buildLandingLeadClientEmail,
} from "./landing-lead";

describe("landing-lead emails", () => {
  const payload = {
    clientId: "client-123",
    name: "María González",
    email: "maria@example.com",
    phone: "+56 9 8765 4321",
    serviceType: "mudanza" as const,
    origin: "Providencia",
    destination: "Ñuñoa",
    preferredDate: "2026-12-15",
    notes: "Departamento 2 dormitorios",
  };

  it("builds a branded thank-you email for the lead", () => {
    const email = buildLandingLeadClientEmail(payload);
    assert.equal(email.to, "maria@example.com");
    assert.match(email.subject, /Gracias/i);
    assert.match(email.text, /María González/);
    assert.match(email.text, /pronto/i);
    assert.match(email.text, /\+56 9 9740 6693/);
    assert.match(email.html, /<!DOCTYPE html>/i);
    assert.match(email.html, /#001F54/);
    assert.match(email.html, /#FFCC00/);
    assert.match(email.html, /wa\.me\/56997406693/);
    assert.match(email.html, /Providencia/);
    assert.match(email.html, /Ñuñoa/);
  });

  it("builds an admin alert email with lead details and panel link", () => {
    const email = buildLandingLeadAdminEmail(
      payload,
      "transportesep3@gmail.com",
    );
    assert.equal(email.to, "transportesep3@gmail.com");
    assert.match(email.subject, /Nuevo lead: María González/);
    assert.match(email.text, /\+56 9 8765 4321/);
    assert.match(email.text, /maria@example\.com/);
    assert.match(email.text, /\/panel\/clientes\/client-123/);
    assert.match(email.html, /\/panel\/clientes\/client-123/);
    assert.match(email.html, /wa\.me\/56987654321/);
  });
});
