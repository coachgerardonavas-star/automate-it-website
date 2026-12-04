/** Public diagnostic intake: HubSpot, Telegram and Make scenario 5148358. */
import { matchBusinessType, norm } from "./business-type";

export interface Env {
  HUBSPOT_TOKEN: string; TELEGRAM_BOT_TOKEN?: string; TELEGRAM_CHAT_ID?: string;
  ALLOWED_ORIGINS: string; MAKE_LEAD_WEBHOOK_URL?: string; HUBSPOT_TASK_OWNER_ID?: string;
  RATE_LIMITER?: { limit: (opts: { key: string }) => Promise<{ success: boolean }> };
}
interface Payload {
  name?: string; email?: string; phone?: string; business_name?: string; public_url?: string;
  role?: string; business_type?: string; business_type_detail?: string; weekly_demand?: string; entry_channels?: string[];
  friction?: string; frequency?: string; desired_outcome?: string; key_person_dependency?: string;
  urgency?: string; regulated?: string; context?: string; lang?: string;
}
const HUBSPOT_API = "https://api.hubapi.com";
const ASSOC_NOTE_TO_CONTACT = 202;
const ASSOC_TASK_TO_CONTACT = 204;
const DEFAULT_TASK_OWNER_ID = "90555644";

/** Trimmed string or "" for any non-string input, so odd payloads never throw. */
function str(v: unknown): string { return typeof v === "string" ? v.trim() : ""; }
/** Free detail of the business: the new detail field, or the old free-text business_type when it is not a HubSpot option. */
function businessDetail(p: Payload): string {
  return str(p.business_type_detail) || (matchBusinessType(str(p.business_type)) ? "" : str(p.business_type));
}

/** Yes and unsure both take the privacy-safe manual route. */
function isRegulatedRisk(p: Payload): boolean {
  return ["si", "yes", "no estoy seguro", "not sure"].includes(norm(p.regulated));
}
function urgencyLabel(v?: string): string {
  const map: Record<string, string> = {
    "esta semana": "Esta semana", "this week": "Esta semana", "este mes": "Este mes",
    "this month": "Este mes", "proximo mes": "El próximo mes", "next month": "El próximo mes",
    "solo estoy explorando": "Solo estoy explorando", "just exploring": "Solo estoy explorando",
  };
  return map[norm(v)] || v || "—";
}
function leadStatus(p: Payload): string {
  const u = norm(p.urgency), f = norm(p.frequency);
  const frequent = ["varias veces al dia", "todos los dias", "several times a day", "every day"].includes(f);
  if (["esta semana", "this week"].includes(u) && frequent) return "CALIENTE";
  if (["esta semana", "this week", "este mes", "this month"].includes(u)) return "TIBIO";
  if (["solo estoy explorando", "just exploring"].includes(u)) return "FRIO";
  return "SIN_CLASIFICAR";
}
function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS.split(",").map((o) => o.trim());
  return { "Access-Control-Allow-Origin": origin && allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400" };
}
function json(body: unknown, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors } });
}
class HubSpotError extends Error { constructor(public status: number, message: string) { super(message); } }
async function hubspot(env: Env, path: string, method: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(`${HUBSPOT_API}${path}`, { method, headers: {
    Authorization: `Bearer ${env.HUBSPOT_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new HubSpotError(res.status, `HubSpot ${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) as Record<string, unknown> : {};
}
async function upsertContact(env: Env, p: Payload): Promise<string> {
  const props: Record<string, string> = { email: String(p.email), lifecyclestage: "lead", hs_lead_status: leadStatus(p), company: str(p.business_name).slice(0, 200), canal_de_origen: "Formulario Diagnóstico", canal: "Formulario" };
  const parts = (p.name || "").trim().split(/\s+/).filter(Boolean);
  if (parts[0]) props.firstname = parts[0];
  if (parts.length > 1) props.lastname = parts.slice(1).join(" ");
  if (p.phone) { props.phone = p.phone; props.hs_whatsapp_phone_number = p.phone; }
  if (p.public_url) props.website = p.public_url;
  // business_type and context are user-authored text, so regulated/unsure leads never send them to HubSpot.
  const businessType = matchBusinessType(str(p.business_type));
  if (!isRegulatedRisk(p) && businessType) props.tipo_de_negocio = businessType;
  if (p.urgency) props.urgencia = urgencyLabel(p.urgency);
  if (!isRegulatedRisk(p)) {
    const detail = businessDetail(p), context = str(p.context);
    const description = [detail ? `Qué vende o servicio: ${detail}`.slice(0, 32480) : "", context ? `Contexto: ${context}`.slice(0, 32480) : ""].filter(Boolean);
    if (description.length) props.descripcion = description.join("\n\n");
  }
  if (p.lang) props.idioma_conversacion = p.lang === "en" ? "Inglés" : "Español";
  const path = "/crm/v3/objects/contacts/batch/upsert";
  let out: Record<string, unknown>;
  try { out = await hubspot(env, path, "POST", { inputs: [{ idProperty: "email", id: String(p.email), properties: props }] }); }
  catch (e) {
    if (!(e instanceof HubSpotError) || e.status !== 400) throw e;
    const core = Object.fromEntries(Object.entries(props).filter(([k]) => ["email", "lifecyclestage", "hs_lead_status", "firstname", "lastname", "phone", "website", "company"].includes(k)));
    console.error("[diagnostico-intake] contact retry", { status: e.status, properties: Object.keys(core) });
    out = await hubspot(env, path, "POST", { inputs: [{ idProperty: "email", id: String(p.email), properties: core }] });
  }
  const id = (out.results as Array<{ id: string }> | undefined)?.[0]?.id;
  if (!id) throw new Error("HubSpot upsert returned no contact id");
  return id;
}
function esc(v?: string): string {
  return (typeof v === "string" ? v : "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}
function list(v?: string[]): string { return Array.isArray(v) && v.length ? v.map(esc).join(", ") : "—"; }
function buildNote(p: Payload): string {
  const risk = isRegulatedRisk(p);
  return [
    risk ? "🟡 <b>RUTA MANUAL — privacidad/regulación afirmada o incierta.</b> No disparar automatizaciones ni pedir datos sensibles hasta confirmar requisitos y BAA aplicables." : "<b>Diagnóstico operativo público</b>",
    `Negocio: ${esc(p.business_name) || "—"}`, `Website/perfil: ${esc(p.public_url) || "—"}`,
    `Rol: ${esc(p.role) || "—"}`, `Demanda semanal: ${esc(p.weekly_demand) || "—"}`,
    `Canales: ${list(p.entry_channels)}`, `Fricción: ${esc(p.friction) || "—"}`,
    `Frecuencia: ${esc(p.frequency) || "—"}`, `Resultado deseado: ${esc(p.desired_outcome) || "—"}`,
    `Dependencia de persona clave: ${esc(p.key_person_dependency) || "—"}`,
    `Urgencia: ${esc(p.urgency) || "—"}`, `Regulado: ${esc(p.regulated) || "—"}`,
    risk ? "Tipo de negocio y contexto: (omitidos por privacidad; obtener en conversación manual segura)" : `Tipo de negocio: ${esc(p.business_type) || "—"}`,
    risk ? "" : `Detalle del negocio: ${esc(businessDetail(p)) || "—"}`,
    risk ? "" : `Contexto: ${esc(p.context) || "—"}`,
  ].filter(Boolean).join("<br>");
}
async function createTask(env: Env, contactId: string, p: Payload): Promise<void> {
  const business = str(p.business_name).slice(0, 100);
  const body = ["Siguiente paso:", "1) Tony escribe por WhatsApp en las próximas 24 horas.", "2) Gerardo llama en 2 días para dar el resultado del diagnóstico.", `WhatsApp: ${esc(p.phone)}`, `Idioma: ${p.lang === "en" ? "Inglés" : "Español"}`, `Urgencia: ${esc(urgencyLabel(p.urgency))}`].join("<br>");
  await hubspot(env, "/crm/v3/objects/tasks", "POST", { properties: {
    hs_task_subject: `Diagnóstico nuevo — ${business}: WhatsApp en 24 h y llamada en 2 días`, hs_task_body: body,
    hs_task_status: "NOT_STARTED", hs_task_type: "TODO", hs_task_priority: leadStatus(p) === "CALIENTE" ? "HIGH" : "MEDIUM",
    hs_timestamp: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), hubspot_owner_id: env.HUBSPOT_TASK_OWNER_ID || DEFAULT_TASK_OWNER_ID,
  }, associations: [{ to: { id: contactId }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: ASSOC_TASK_TO_CONTACT }] }] });
}
async function createNote(env: Env, contactId: string, p: Payload): Promise<void> {
  await hubspot(env, "/crm/v3/objects/notes", "POST", { properties: {
    hs_note_body: buildNote(p), hs_timestamp: new Date().toISOString() }, associations: [{ to: { id: contactId },
    types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: ASSOC_NOTE_TO_CONTACT }] }] });
}
function notifyTelegram(env: Env, p: Payload): Promise<unknown> | null {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return null;
  const risk = isRegulatedRisk(p);
  const detail = risk ? "🟡 RUTA MANUAL por privacidad/regulación. Texto libre omitido; no disparar automatizaciones."
    : [`Demanda: ${p.weekly_demand || "—"} · ${p.frequency || "—"}`, `Detalle: ${(businessDetail(p) || "—").slice(0, 300)}`, `Fricción: ${p.friction || "—"}`,
       `Resultado: ${p.desired_outcome || "—"}`, `Contexto: ${(p.context || "—").slice(0, 400)}`].join("\n");
  const text = `🩺 <b>Diagnóstico nuevo</b>\n${esc(p.name) || "sin nombre"} · ${esc(p.email)}\n${esc(p.business_name) || "sin negocio"} · ${esc(p.urgency) || "—"}\n\n${esc(detail)}`;
  return fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: "HTML" })
  }).catch(e => console.error("[diagnostico-intake] Telegram error", e));
}
/** Preserve the exact six-field contract consumed by Make scenario 5148358. */
function notifyMakeLeadFlow(env: Env, p: Payload): Promise<unknown> | null {
  if (!env.MAKE_LEAD_WEBHOOK_URL) { console.warn("[diagnostico-intake] MAKE_LEAD_WEBHOOK_URL sin configurar"); return null; }
  if (isRegulatedRisk(p)) return null;
  const message = [`Negocio: ${p.business_name || "—"}`, `Rol: ${p.role || "—"}`,
    `Demanda semanal: ${p.weekly_demand || "—"}`, `Canales: ${Array.isArray(p.entry_channels) ? p.entry_channels.join(", ") : "—"}`,
    `Fricción: ${p.friction || "—"}`, `Frecuencia: ${p.frequency || "—"}`,
    `Resultado deseado: ${p.desired_outcome || "—"}`, `Dependencia clave: ${p.key_person_dependency || "—"}`,
    `Urgencia: ${p.urgency || "—"}`, `Contexto: ${p.context || "—"}`].join("\n");
  return fetch(env.MAKE_LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { firstname: (p.name || "").trim().split(/\s+/)[0] || "", email: p.email,
      phone: p.phone || "", address: p.public_url || "", industry: p.business_type || "", message } })
  }).catch(e => console.error("[diagnostico-intake] Make webhook error", e));
}

export default { async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const origin = request.headers.get("Origin"), cors = corsHeaders(origin, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (new URL(request.url).pathname.replace(/\/+$/, "") === "/health") return json({ ok: true, service: "diagnostico-intake" }, 200, cors);
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);
  const allowed = env.ALLOWED_ORIGINS.split(",").map(o => o.trim());
  if (origin && !allowed.includes(origin)) return json({ error: "Origin not allowed" }, 403, cors);
  const ip = request.headers.get("CF-Connecting-IP");
  if (env.RATE_LIMITER && ip && !(await env.RATE_LIMITER.limit({ key: ip })).success)
    return json({ error: "Demasiados intentos. Espera un momento." }, 429, cors);
  if (!env.HUBSPOT_TOKEN) return json({ error: "Server not configured" }, 500, cors);
  let p: Payload;
  try { p = await request.json() as Payload; } catch { return json({ error: "Invalid JSON" }, 400, cors); }
  if (!p.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email)) return json({ error: "Email inválido" }, 400, cors);
  if (typeof p.phone !== "string" || !/^[+\d\s().\-]+$/.test(p.phone) || (p.phone.match(/\d/g)?.length ?? 0) < 7)
    return json({ error: p.lang === "en" ? "We need your WhatsApp number to contact you within 24 hours." : "Necesitamos tu WhatsApp para escribirte en menos de 24 horas." }, 400, cors);
  if (typeof p.business_name !== "string" || !p.business_name.trim()) return json({ error: p.lang === "en" ? "We need your business name." : "Necesitamos el nombre de tu negocio." }, 400, cors);
  if (p.entry_channels !== undefined && !Array.isArray(p.entry_channels)) return json({ error: "entry_channels debe ser una lista" }, 400, cors);
  try {
    const contactId = await upsertContact(env, p); await createNote(env, contactId, p);
    try { await createTask(env, contactId, p); } catch (e) { console.error("[diagnostico-intake] task failed", { status: e instanceof HubSpotError ? e.status : 0 }); }
    for (const task of [notifyTelegram(env, p), notifyMakeLeadFlow(env, p)]) if (task) ctx.waitUntil(task);
    const manual = isRegulatedRisk(p);
    return json({ ok: true, outOfScope: manual, reason: manual ? "regulated" : null }, 200, cors);
  } catch (e) {
    console.error("[diagnostico-intake] failed", e);
    console.error("[diagnostico-intake] recuperable", JSON.stringify({ email: p.email,
      campos: Object.keys(p).filter(k => (p as Record<string, unknown>)[k]), regulatedRisk: isRegulatedRisk(p) }));
    return json({ error: "No pudimos guardar tus respuestas" }, 502, cors);
  }
} };
