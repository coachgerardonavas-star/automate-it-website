# Glasswing Shield — matriz de alcance

Mejoras SEO de contenido público sobre `main` con Astro 7.5.4: metadatos de About, enlaces internos, página `/soluciones-a-medida/` y artículo `/blog/negocio-automatizado/`. Las dependencias (`package.json` y lockfile) quedan como en `main`. No se modifican autenticación, cobros, secretos, datos, herramientas de agentes, permisos, APIs ni políticas de borde. El sitio público sigue siendo estático, sin cuentas ni base de datos en estas páginas. El alcance no acredita una auditoría histórica de portal o worker.

| Control | Aplicabilidad | Evidencia y estado |
|---|---|---|
| GS-01 — Aislamiento entre organizaciones | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-02 — RLS estricta | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-03 — Autenticación robusta | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-04 — Autorización en servidor | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-05 — Menor privilegio | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-06 — Protección de secretos | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-07 — Almacenamiento privado | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-08 — Validación de entradas | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-09 — Uploads seguros | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-10 — Límites y antiabuso | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-11 — CORS restringido | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-12 — Headers y transporte seguros | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-13 — Protección contra framing | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-14 — Webhooks autenticados | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-15 — Protección frente a repetición | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-16 — Idempotencia | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-17 — Condiciones de carrera | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-18 — Transacciones y compensación | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-19 — Protección SSRF | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-20 — Claves API propias | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-21 — Tokens y enlaces sensibles | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-22 — Auditoría sin edición histórica | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-23 — Logs sin datos sensibles | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-24 — Monitoreo operativo | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-25 — Backups y restauración | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-26 — Dependencias seguras | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-27 — Cadena de suministro y CI/CD | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-28 — Secure Build Gate | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-29 — Entornos separados | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-30 — Producción bajo control | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-31 — Bloqueo de emergencia | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-32 — Proxies e IP | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-33 — Límites de solicitudes | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-34 — Integridad de contenido | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-35 — Inmutabilidad de versiones finales | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-36 — Agentes con privilegios mínimos | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-37 — Inyección de instrucciones/comandos | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-38 — Configuración segura por defecto | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-39 — Rechazo ante duda de autorización | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-40 — Pruebas adversariales | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-41 — CSRF | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-42 — Ataques a cuentas | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-43 — Sesiones formales | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-44 — Autenticación reciente | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-45 — BOLA/IDOR | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-46 — Asignación masiva | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-47 — Restricciones en DB | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-48 — Protección en el borde | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-49 — Alertas de seguridad | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-50 — Clasificación de datos | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-51 — Retención y eliminación | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-52 — Gestión de claves de cifrado | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-53 — Dominios y cuentas de infraestructura | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-54 — Respuesta a incidentes | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-55 — Revisión de accesos | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-56 — Pruebas de regresión de seguridad | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-57 — Modelo de amenazas | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-58 — Inventario de componentes | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |
| GS-59 — Malware y cuarentena | Fuera del diff | Sin cambio de superficie; no verificado en esta intervención |
| GS-60 — Criterios de aceptación de seguridad | Aplicable | Revisión del diff; build local y CI obligatoria antes de publicar. No se afirma control completo. |

