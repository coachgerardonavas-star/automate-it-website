import assert from "node:assert/strict";
import { BUSINESS_TYPE_OPTIONS, matchBusinessType } from "../src/business-type.ts";
const canonical = ["Salón / Spa", "Clínica dental", "Firma legal / Notaría", "Inmobiliaria", "Servicios del hogar", "Terapeuta / Psicólogo", "SLP / Clínica de salud", "Consultor / Freelancer", "Restaurante / Comida", "Otro"];
assert.deepEqual([...BUSINESS_TYPE_OPTIONS], canonical);
for (const option of canonical) assert.equal(matchBusinessType(option), option);
for (const input of ["  SALON / SPA  ", "clínica dental", "firma legal / notaria"]) assert.ok(matchBusinessType(input));
for (const input of ["Food truck", "psicologo", "", undefined]) assert.equal(matchBusinessType(input), undefined);
console.log("diagnostico-intake business type matching: OK");
