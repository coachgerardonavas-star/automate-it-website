# Diagnóstico público — runbook operativo

## Flujo

`/diagnostico` o `/en/diagnostic` → `diagnostico-intake` → HubSpot (upsert del contacto, nota y
tarea de seguimiento) → Telegram → Make 5148358. Make conserva el contrato `fields.firstname`,
`email`, `phone`, `address`, `industry`, `message` y atiende los pasos posteriores configurados en
el escenario.

El formulario describe demanda y fricción. No decide el producto y no descalifica por cantidad
de empleados.

Campos de HubSpot que escribe el worker:

- `tipo_de_negocio`: lista fija de HubSpot. El formulario ofrece las 10 opciones con el mismo valor
  interno (ES y EN). Si el valor viene vacío o no coincide, la propiedad se omite y el contacto se
  crea igual.
- `descripcion`: detalle libre del negocio (`business_type_detail`) más el contexto.
- `company` (nombre del negocio, obligatorio: 400 si falta), `canal_de_origen` =
  «Formulario Diagnóstico», `canal` = «Formulario», `hs_whatsapp_phone_number` = teléfono.
- Si HubSpot rechaza el upsert con 400, se reintenta una vez solo con las propiedades básicas para no
  perder el lead.

Tarea de seguimiento (`POST /crm/v3/objects/tasks`, asociada al contacto, tipo 204): «Tony escribe por
WhatsApp en 24 horas y Gerardo llama en 2 días», vence en 24 horas, asignada a Gerardo Navas
(owner `90555644`; se puede cambiar con la variable opcional `HUBSPOT_TASK_OWNER_ID`, que no va en
`wrangler.toml`). Si falla, el contacto queda guardado y solo se registra el código de estado. El
cuerpo de la tarea no lleva texto libre. Requiere el scope `crm.objects.contacts.write`, el mismo
del upsert y de las notas.

## Ruta de privacidad

`regulated = Sí/Yes/No estoy seguro/Not sure` conserva nombre, email y datos estructurados
necesarios para no perder el lead, pero omite `business_type`, `business_type_detail` y `context`
de las propiedades libres (`tipo_de_negocio`, `descripcion`), no manda texto libre a Telegram y no
llama a Make/Retell. La tarea de seguimiento sí se crea, sin texto libre. La alerta indica
conversación manual. No pedir PHI ni datos sensibles hasta confirmar requisitos y BAA aplicables.

## Verificación segura

```bash
npm test                    # desde workers/diagnostico-intake; requiere `npm ci` en la raíz del repo
npx wrangler deploy --dry-run
curl https://diagnostico-intake.coachgerardonavas.workers.dev/health
```

`npm test` empaqueta el worker con esbuild y simula `fetch`: no llama a HubSpot, Telegram, Make ni
al worker publicado. Estas verificaciones no crean contactos, tareas ni llamadas. No hacer POST de
prueba en producción salvo que Make/Retell estén explícitamente aislados en modo de prueba sin
costo y se use un contacto autorizado.

## Despliegue

```bash
npx wrangler deploy
```

Secretos requeridos: `HUBSPOT_TOKEN` y `MAKE_LEAD_WEBHOOK_URL`. Telegram usa
`TELEGRAM_BOT_TOKEN`; el chat ID y orígenes permitidos viven en `wrangler.toml`. Nunca registrar
el payload completo: los logs de recuperación solo deben incluir email, nombres de campos y la
bandera de riesgo regulado; el fallo de la tarea y el reintento del contacto registran solo códigos
de estado y nombres de propiedades.
