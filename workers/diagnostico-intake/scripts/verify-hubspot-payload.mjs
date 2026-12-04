// Behavior test for the HubSpot payload. Bundles the worker with esbuild and runs it with a stubbed fetch:
// no network, no HubSpot, no Telegram, no Make.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const workerDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const esbuild = join(workerDir, "../../node_modules/.bin/esbuild");
const outDir = mkdtempSync(join(tmpdir(), "diag-worker-"));
const outFile = join(outDir, "worker.mjs");
const build = spawnSync(esbuild, [join(workerDir, "src/index.ts"), "--bundle", "--platform=neutral", "--format=esm", `--outfile=${outFile}`], { encoding: "utf8" });
if (build.status !== 0) { rmSync(outDir, { recursive: true, force: true }); throw new Error(build.stderr || "esbuild failed (run npm ci at the repo root)"); }

const realFetch = globalThis.fetch;
const realError = console.error, realWarn = console.warn;
try {
  const { default: worker } = await import(pathToFileURL(outFile).href);
  const base = {
    name: "Ada Example", email: "ada@example.com", phone: "+1 212 555 0100", business_name: "Acme & Sons",
    business_type: "Salón / Spa", business_type_detail: "Hair styling", context: "Missed calls",
    urgency: "Esta semana", frequency: "Todos los días", lang: "es", regulated: "No",
  };

  /** Runs the worker once. opts.failTask: HTTP status for the tasks call; opts.rejectFirstUpsert / rejectAllUpserts: 400 on the first / every upsert. */
  async function call(payload, opts = {}) {
    const calls = [], logs = [];
    console.error = (...args) => logs.push(args); console.warn = () => {};
    globalThis.fetch = async (url, init = {}) => {
      const target = String(url);
      calls.push({ url: target, body: init.body ? JSON.parse(init.body) : {} });
      const upserts = calls.filter(c => c.url.includes("/batch/upsert")).length;
      if (opts.failTask && target.includes("/tasks")) return new Response("secret detail ada@example.com", { status: opts.failTask });
      if ((opts.rejectFirstUpsert || opts.rejectAllUpserts) && target.includes("/batch/upsert") && (opts.rejectAllUpserts || upserts === 1)) return new Response("bad property", { status: 400 });
      const reply = target.includes("/batch/upsert") ? { results: [{ id: "101" }] } : { id: "1" };
      return new Response(JSON.stringify(reply), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    const env = { HUBSPOT_TOKEN: "test", ALLOWED_ORIGINS: "https://example.com", ...(opts.env || {}) };
    const request = new Request("https://worker.example/", { method: "POST",
      headers: { Origin: "https://example.com", "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const pending = [];
    try {
      const response = await worker.fetch(request, env, { waitUntil: p => pending.push(p) });
      await Promise.all(pending);
      return { response, calls, logs };
    } finally { console.error = realError; console.warn = realWarn; globalThis.fetch = realFetch; }
  }
  const upsertProps = calls => calls.find(c => c.url.includes("/batch/upsert"))?.body.inputs[0].properties;
  const taskCall = calls => calls.find(c => c.url.endsWith("/crm/v3/objects/tasks"));

  // 1. Valid lead: company, channels, WhatsApp phone, canonical type and description.
  let r = await call(base);
  assert.equal(r.response.status, 200);
  let props = upsertProps(r.calls);
  assert.equal(props.company, "Acme & Sons");
  assert.equal(props.canal_de_origen, "Formulario Diagnóstico");
  assert.equal(props.canal, "Formulario");
  assert.equal(props.phone, base.phone);
  assert.equal(props.hs_whatsapp_phone_number, base.phone);
  assert.equal(props.tipo_de_negocio, "Salón / Spa");
  assert.equal(props.descripcion, "Qué vende o servicio: Hair styling\n\nContexto: Missed calls");

  // 2. English form: canonical Spanish value, English language flag.
  r = await call({ ...base, lang: "en", business_type: "Clínica dental" });
  assert.equal(r.response.status, 200);
  assert.equal(upsertProps(r.calls).tipo_de_negocio, "Clínica dental");
  assert.equal(upsertProps(r.calls).idioma_conversacion, "Inglés");

  // 3. Invalid or empty type never fails: property omitted, old free text kept in descripcion.
  for (const business_type of ["Food truck", "", undefined, { x: 1 }]) {
    r = await call({ ...base, business_type, business_type_detail: undefined, context: "ctx" });
    assert.equal(r.response.status, 200, `type ${JSON.stringify(business_type)}`);
    props = upsertProps(r.calls);
    assert.equal("tipo_de_negocio" in props, false);
    assert.equal(props.descripcion, typeof business_type === "string" && business_type ? `Qué vende o servicio: ${business_type}\n\nContexto: ctx` : "Contexto: ctx");
  }
  r = await call({ ...base, business_type_detail: 42, context: ["x"] });
  assert.equal(r.response.status, 200);
  assert.equal("descripcion" in upsertProps(r.calls), false);

  // 4. Regulated or unsure: no free text, no tipo_de_negocio, no Make; company, channels and the task remain.
  for (const regulated of ["Sí", "Yes", "No estoy seguro", "Not sure"]) {
    r = await call({ ...base, regulated }, { env: { MAKE_LEAD_WEBHOOK_URL: "https://make.example/hook" } });
    assert.equal(r.response.status, 200);
    props = upsertProps(r.calls);
    assert.equal(props.company, "Acme & Sons");
    assert.equal(props.canal, "Formulario");
    assert.equal("tipo_de_negocio" in props, false);
    assert.equal("descripcion" in props, false);
    assert.equal(r.calls.some(c => c.url.includes("make.example")), false);
    assert.doesNotMatch(taskCall(r.calls).body.properties.hs_task_body, /Hair styling|Missed calls/);
  }

  // 5. Business name is required: clear 400 in both languages and nothing sent to HubSpot.
  for (const [business_name, lang, message] of [
    ["", "es", "Necesitamos el nombre de tu negocio."], ["   ", "en", "We need your business name."],
    [undefined, "es", "Necesitamos el nombre de tu negocio."], [4, "en", "We need your business name."],
  ]) {
    r = await call({ ...base, business_name, lang });
    assert.equal(r.response.status, 400);
    assert.equal((await r.response.json()).error, message);
    assert.equal(r.calls.length, 0);
  }

  // 6. Task: endpoint, association to the contact, owner, due in 24 h, plain-text subject.
  r = await call(base);
  const task = taskCall(r.calls);
  assert.equal(task.body.associations[0].to.id, "101");
  assert.deepEqual(task.body.associations[0].types, [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 204 }]);
  assert.deepEqual({ ...task.body.properties, hs_timestamp: undefined, hs_task_body: undefined }, {
    hs_task_subject: "Diagnóstico nuevo — Acme & Sons: WhatsApp en 24 h y llamada en 2 días",
    hs_task_status: "NOT_STARTED", hs_task_type: "TODO", hs_task_priority: "HIGH", hubspot_owner_id: "90555644",
    hs_timestamp: undefined, hs_task_body: undefined });
  assert.ok(Math.abs(Date.parse(task.body.properties.hs_timestamp) - (Date.now() + 24 * 3600 * 1000)) < 5 * 60 * 1000);
  assert.match(task.body.properties.hs_task_body, /Tony escribe por WhatsApp en las próximas 24 horas[\s\S]*Gerardo llama en 2 días/);
  assert.equal(r.calls.map(c => c.url.split("/").pop()).join(","), "upsert,notes,tasks");
  r = await call({ ...base, urgency: "Este mes" });
  assert.equal(taskCall(r.calls).body.properties.hs_task_priority, "MEDIUM");
  r = await call(base, { env: { HUBSPOT_TASK_OWNER_ID: "123" } });
  assert.equal(taskCall(r.calls).body.properties.hubspot_owner_id, "123");

  // 7. A failing task keeps the contact and logs no personal data.
  r = await call(base, { failTask: 403 });
  assert.equal(r.response.status, 200);
  assert.ok(r.calls.some(c => c.url.includes("/notes")));
  assert.deepEqual(r.logs, [["[diagnostico-intake] task failed", { status: 403 }]]);

  // 8. A 400 on the upsert retries once with core properties only.
  r = await call(base, { rejectFirstUpsert: true });
  assert.equal(r.response.status, 200);
  const upserts = r.calls.filter(c => c.url.includes("/batch/upsert"));
  assert.equal(upserts.length, 2);
  assert.deepEqual(Object.keys(upserts[1].body.inputs[0].properties).sort(),
    ["company", "email", "firstname", "hs_lead_status", "lastname", "lifecyclestage", "phone"]);
  assert.equal(JSON.stringify(r.logs).includes("ada@example.com"), false);

  // 8b. If the retry is rejected too, the lead is reported as failed (502) and no note or task is attempted.
  r = await call(base, { rejectAllUpserts: true });
  assert.equal(r.response.status, 502);
  assert.equal(r.calls.filter(c => c.url.includes("/batch/upsert")).length, 2);
  assert.equal(r.calls.some(c => c.url.includes("/notes") || c.url.includes("/tasks")), false);

  // 9. Email and phone validation unchanged.
  for (const bad of [{ ...base, email: "bad" }, { ...base, phone: "12" }]) {
    r = await call(bad);
    assert.equal(r.response.status, 400);
    assert.equal(r.calls.length, 0);
  }

  // 10. Make 5148358 body keeps exactly its six fields.
  r = await call(base, { env: { MAKE_LEAD_WEBHOOK_URL: "https://make.example/hook" } });
  const make = r.calls.find(c => c.url.includes("make.example"));
  assert.deepEqual(Object.keys(make.body.fields), ["firstname", "email", "phone", "address", "industry", "message"]);
  assert.equal(make.body.fields.industry, "Salón / Spa");

  console.log("diagnostico-intake HubSpot payload behavior: OK");
} finally {
  console.error = realError; console.warn = realWarn; globalThis.fetch = realFetch;
  rmSync(outDir, { recursive: true, force: true });
}
