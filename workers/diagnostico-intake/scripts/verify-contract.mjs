import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const worker = readFileSync(resolve(here, "../src/index.ts"), "utf8");
const form = readFileSync(resolve(here, "../../../src/components/DiagnosticoForm.astro"), "utf8");

const fields = [
  "name", "email", "phone", "business_name", "public_url", "role", "business_type",
  "weekly_demand", "entry_channels", "friction", "frequency", "desired_outcome",
  "key_person_dependency", "urgency", "regulated", "context", "business_type_detail",
];
for (const field of fields) {
  assert.match(form, new RegExp(`name=["']${field}["']`), `form missing ${field}`);
  assert.match(worker, new RegExp(`\\b${field}\\?`), `worker Payload missing ${field}`);
}
assert.match(form, /entry_channels:entry,lang:/, "form must send entry_channels[] and lang");
assert.match(worker, /lang\?: string/, "worker Payload missing lang");

assert.match(worker, /typeof p\.phone !== "string"[\s\S]*?p\.phone\.match\(/, "worker must validate a required phone number");
assert.match(worker, /p\.phone\.match\(\/\\d\/g\)\?\.length \?\? 0\) < 7/, "worker must require at least seven digits");

const makeBody = worker.match(/body: JSON\.stringify\(\{ fields: \{([\s\S]*?)\} \}\)/)?.[1] || "";
const makeKeys = [...`{${makeBody}}`.matchAll(/(?:\{|,)\s*(firstname|email|phone|address|industry|message)(?=\s*:|\s*[,}])/g)].map(m => m[1]);
assert.deepEqual(makeKeys, ["firstname", "email", "phone", "address", "industry", "message"],
  "Make 5148358 contract changed");
assert.match(makeBody, /\bindustry:\s*p\.business_type\s*\|\|\s*""\s*,/,
  "Make industry must retain the raw business type");
assert.match(worker, /const businessType = matchBusinessType\(str\(p\.business_type\)\);[\s\S]*?if \(!isRegulatedRisk\(p\) && businessType\) props\.tipo_de_negocio = businessType;/, "HubSpot type must be canonical and omitted when invalid or regulated");
assert.match(worker, /if \(!isRegulatedRisk\(p\)\)[\s\S]*?props\.descripcion = description\.join\("\\n\\n"\);/, "HubSpot free detail and context must be omitted for regulated leads");

assert.doesNotMatch(worker, /team_size|30_plus|MEMBER_BY_PAIN|\bpain\?/, "legacy qualification remains");
assert.match(worker, /if \(isRegulatedRisk\(p\)\) return null;/, "regulated leads must not call Make");
assert.match(worker, /\["si", "yes", "no estoy seguro", "not sure"\]/,
  "yes and unsure must use the manual privacy route");

assert.match(form, /name="business_name" required aria-required="true"/);
assert.match(form, /name="business_type_detail"/);
const values = [...form.matchAll(/\["([^"]+)", "[^"]+"\]/g)].map(m => m[1]);
const source = readFileSync(resolve(here, "../src/business-type.ts"), "utf8");
const canonical = [...source.matchAll(/^  "([^"]+)",?$/gm)].map(m => m[1]).slice(0, 10);
assert.deepEqual(values, canonical, "form Spanish option values must match BUSINESS_TYPE_OPTIONS for both locales");
assert.match(form, /es \? value : label/, "form must render English labels while preserving canonical values");

console.log("diagnostico-intake contract and privacy guards: OK");
