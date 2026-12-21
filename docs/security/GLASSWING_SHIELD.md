# Glasswing Shield
## Protocolo obligatorio de construcción segura — Automate IT LLC

**Versión interna:** 1.0 · **Última actualización:** 2 de octubre de 2026 · **Vigente desde:** 2 de octubre de 2026 · **Responsable:** Gerardo Navas, CEO.
**Estado:** adoptado por instrucción expresa del CEO. Reúne los 40 controles propuestos como baseline y las 20 sugerencias adicionales de la conversación. Su adopción no prueba su implementación en proyectos existentes.

> **REGLA OBLIGATORIA — APLICAR SIN SOLICITUD EXPLÍCITA.**
> Toda app, plataforma, SaaS, portal, dashboard, API o website de Automate IT con acceso externo debe aplicar Glasswing Shield desde el diseño y durante cada cambio. Ningún builder, desarrollador o agente puede omitirlo por rapidez, coste, presión de entrega o falta de una mención del CEO. Antes de exponer una función, deben existir controles aplicables implementados y pruebas verificables. Un control desconocido, fallido o sin evidencia no cuenta como aprobado. Ningún riesgo CRITICAL/HIGH abierto permite producción. Está prohibido desactivar controles o alterar pruebas para conseguir un resultado verde.

La aplicación es automática; la implementación depende de la superficie real. Un website estático público no necesita cuentas ni RLS si carece de autenticación y base de datos. La ausencia de esa superficie permite registrar **NO APLICA con motivo verificable**; no permite eliminar el control de la matriz. Tener una función pero no disponer de acceso para verificarla significa **BLOQUEADO/NO VERIFICADO**, nunca NO APLICA.

## Índice

1. Alcance, autoridad y aplicación automática.
2. Controles GS-01 a GS-60.
3. Secure Build Gate y evidencia.
4. Regla para agentes y proyectos.
5. Fuentes y límites.

## 1. Alcance, autoridad y aplicación automática

Glasswing Shield es un estándar de construcción. El documento anterior «Protocolo Glasswing Handoff v1» regula auditorías de solo lectura y permanece separado; no se modifica ni se convierte una auditoría en autorización para escribir o desplegar.

Aplicar el protocolo a proyectos nuevos y a las superficies afectadas por cambios en proyectos existentes. Registrar brechas anteriores y priorizarlas por riesgo, sin afirmar que todo el sistema cumple por haber corregido una función.

El builder debe preparar código, configuración, pruebas y evidencia dentro del alcance autorizado sin pedir al CEO que haga trabajo técnico ejecutable por el agente. Preguntar solo por información imprescindible, acceso o una decisión que no pueda resolver. La aplicación del protocolo no requiere aprobación adicional. No concede permisos nuevos sobre producción ni sustituye las instrucciones de la sesión.

No autorizar dispensas CRITICAL/HIGH en esta versión. Para otros riesgos, cualquier excepción debe identificar control, motivo, impacto, compensación, responsable, aprobación expresa del CEO y fecha de vencimiento. Un agente no puede aprobar su propia excepción. Una clasificación de severidad debe incluir la vía de ataque y el impacto, no solo una etiqueta del escáner.

## 2. Controles obligatorios

### GS-01 — Aislamiento entre organizaciones
Derivar o validar la organización en una frontera confiable. Comprobar membresía y pertenencia de cada recurso, incluso con UUID válido conocido. Probar Org A → Org B. Un identificador enviado por cliente es un selector no confiable; no aporta autoridad.

### GS-02 — RLS estricta
Usar Row Level Security para datos por usuario/organización cuando el stack lo permita; políticas explícitas por operación y roles mínimos. Evaluar FORCE RLS según roles y arquitectura. Probar acceso directo a DB/API, incluidos roles que eluden RLS. Sin RLS disponible, implementar aislamiento equivalente verificable; jamás desactivarla para resolver errores.

### GS-03 — Autenticación robusta
Usar un proveedor probado; validar identidad y credenciales en servidor mediante el método adecuado del proveedor. Aplicar expiración y MFA/passkeys según riesgo, obligatorio para administración sensible cuando esté disponible. La recuperación de cuenta no puede debilitar los factores. No crear criptografía ni autenticación casera.

### GS-04 — Autorización en servidor
Para cada operación comprobar usuario, membresía activa, organización, rol/capacidad, recurso y acción. Aplicar también a jobs, exportaciones y accesos directos. Separar document.read y document.download cuando el producto lo requiera; ver un documento entrega contenido al cliente y no garantiza impedir su copia.

### GS-05 — Menor privilegio
Dar a personas, procesos, agentes, DB, Storage, cuentas de servicio, CI y tokens solo el alcance indispensable. Evitar credenciales administrativas compartidas. Revisar tanto los permisos nominales como el acceso efectivo.

### GS-06 — Protección de secretos
Mantener secretos en backend/gestores de secretos, con acceso mínimo, rotación y escaneo. No incluirlos en Git, bundles, logs, prompts ni exports. Distinguir claves públicas diseñadas por el proveedor de secretos privilegiados. Los agentes no reciben plaintext, TOTP, cookies o tokens sensibles; usar intermediación segura cuando exista.

### GS-07 — Almacenamiento privado
Guardar documentos y datos privados en almacenamiento privado, con autorización antes de cada entrega. Usar URLs firmadas de duración corta solo cuando sean necesarias; documentar TTL y alcance. Una URL firmada es una credencial portadora durante su vigencia; evitar filtrarla a logs, referers o cachés compartidas.

### GS-08 — Validación de entradas
Validar en servidor tipos, longitud, formato, enumeraciones, estructura, IDs, relaciones y reglas de negocio con schemas y límites. Usar consultas parametrizadas, codificación de salida por contexto y sanitización cuando se admita HTML. Evitar SQL, comandos de shell o markup ejecutable construido con entradas externas.

### GS-09 — Uploads seguros
Autorizar antes de cargar. Limitar tipos, extensiones y tamaño; comprobar contenido real con firma y parser cuando corresponda. Generar ID, nombre seguro y path en servidor, almacenar privado y compensar fallos. MIME y extensión declarados no prueban seguridad; una cabecera PDF tampoco demuestra que el archivo sea válido o inocuo.

### GS-10 — Límites y antiabuso
Limitar login, registro, recuperación, APIs, uploads, IA, mensajes y operaciones costosas. Aplicar cuotas por cuenta/organización y señales de origen sin depender solo de IP. Usar contadores distribuidos con múltiples instancias; definir presupuestos, concurrencia y comportamiento seguro si falla el limitador.

### GS-11 — CORS restringido
Permitir únicamente orígenes, métodos y headers necesarios en APIs privadas; no usar wildcard con credenciales ni reflejar Origin sin validación. Documentar excepciones de APIs realmente públicas. CORS controla lectura desde navegadores: no sustituye autenticación, autorización ni CSRF y no detiene clientes directos.

### GS-12 — Headers y transporte seguros
Usar HTTPS/TLS, HSTS adecuado, CSP, nosniff, Referrer-Policy y Permissions-Policy. Preferir nonce/hash y evitar unsafe-inline/unsafe-eval sin justificación. Evaluar COOP/CORP según integración; verificar los headers en respuestas reales, incluidas rutas de error. No imponer includeSubDomains/preload sin revisar los subdominios.

### GS-13 — Protección contra framing
Aplicar CSP frame-ancestors y X-Frame-Options compatible cuando proceda. Permitir solo orígenes de embedding autorizados si el producto lo necesita. Probar las páginas sensibles y no confundir frame-ancestors con frame-src.

### GS-14 — Webhooks autenticados
Verificar firma del proveedor o HMAC sobre los bytes requeridos, antes de procesar. Usar secreto específico, comparación segura, ventana temporal cuando el protocolo la soporte, schema, deduplicación e idempotencia. Conocer la URL no autentica al remitente.

### GS-15 — Protección frente a repetición
Aplicar timestamps, nonces o IDs de eventos y expiración según la operación. Registrar el consumo de forma atómica. Un reintento legítimo debe poder recuperar el resultado anterior sin repetir efectos; distinguir repetición maliciosa de retry autorizado.

### GS-16 — Idempotencia
Definir claves y alcance por organización/operación para pagos, webhooks, mensajes y creaciones repetibles. Vincular la clave al contenido y rechazar reutilización con payload distinto. Probar reintentos, fallos intermedios y concurrencia.

### GS-17 — Condiciones de carrera
Usar restricciones únicas, transacciones, locks u operaciones atómicas según necesidad. Probar peticiones simultáneas sobre recursos sensibles. Un check seguido de write independiente no garantiza exclusión ni integridad.

### GS-18 — Transacciones y compensación
Mantener atomicidad dentro de DB y compensación/reconciliación entre Storage, DB, colas y proveedores. Probar fallos en cada paso; registrar y reintentar limpieza pendiente. No afirmar atomicidad entre sistemas independientes sin un mecanismo que la respalde.

### GS-19 — Protección SSRF
Cuando el servidor acceda a URLs externas, limitar protocolos/destinos, tiempo, tamaño y redirects. Bloquear loopback, redes privadas/reservadas y metadata IPv4/IPv6; revisar resolución DNS y destino efectivo para evitar rebinding. Preferir allowlist y restricciones de salida de red cuando sean viables.

### GS-20 — Claves API propias
Generar claves con aleatoriedad criptográfica, mostrarlas una sola vez y almacenar un hash seguro para verificarlas. Definir scopes, revocación, rotación y expiración según uso. Para claves de terceros que deban recuperarse para invocar servicios, usar cifrado/secret manager; un hash no permite recuperarlas.

### GS-21 — Tokens y enlaces sensibles
Usar tokens firmados con validación estricta de algoritmo, emisor, audiencia y tiempo, o tokens opacos de alta entropía verificados en servidor. Definir alcance, vencimiento, revocación y uso único cuando corresponda. No incluir datos privados innecesarios ni asumir que una firma cifra el contenido.

### GS-22 — Auditoría sin edición histórica
Registrar accesos y cambios críticos con actor, organización, acción, recurso, resultado y hora confiable. Restringir modificación/eliminación según riesgo y retención; considerar destino separado contra manipulación administrativa. Un trigger no protege contra todos los administradores ni constituye evidencia inviolable por sí solo.

### GS-23 — Logs sin datos sensibles
Redactar secretos, tokens, cookies, contraseñas, documentos y PII innecesaria. Controlar acceso y retención; evitar que entradas externas alteren la estructura del log. Conservar suficiente contexto seguro para investigar y correlacionar.

### GS-24 — Monitoreo operativo
Observar errores, disponibilidad, jobs, Storage, integraciones y fallos de autenticación. Definir responsables, umbrales y canal de alerta. Probar que las alertas llegan; un dashboard sin respuesta operativa no basta.

### GS-25 — Backups y restauración
Definir frecuencia, retención, cifrado, acceso, RPO/RTO y procedimiento de recuperación. Probar restauración en un entorno aislado y registrar fecha/resultado. Incluir archivos y configuración necesarios; no asumir que un backup de DB incluye Storage.

### GS-26 — Dependencias seguras
Usar lockfile e instalación reproducible, inventario y escaneo actualizado. Eliminar paquetes innecesarios y resolver riesgos CRITICAL/HIGH antes de producción. Si un hallazgo no aplica, documentar versión, ruta, motivo y evidencia; no ocultarlo ni reducir arbitrariamente su severidad.

### GS-27 — Cadena de suministro y CI/CD
Fijar herramientas y Actions a versiones/SHAs confiables, permisos mínimos y artefactos identificables. Proteger secretos y separar build/test/deploy. No exponer credenciales a cambios no confiables; usar identidades de despliegue controladas y no acceso personal irrestricto del builder.

### GS-28 — Secure Build Gate
Bloquear la entrega externa hasta aprobar los controles y pruebas aplicables del apartado 3 para la revisión exacta que se entregará. No omitir checks fallidos, sustituirlos por mocks que no verifican el riesgo ni desplegar con CRITICAL/HIGH abierto. Ahorrar CI remoto ejecutando primero verificaciones locales; no rebajar la seguridad por falta de minutos.

### GS-29 — Entornos separados
Separar producción y pruebas en datos, DB, Storage, credenciales, webhooks y configuración. Usar datos sintéticos o anonimizados. Evitar tráfico real, correos reales o pagos reales en pruebas sin autorización y controles específicos.

### GS-30 — Producción bajo control
Separar construcción, revisión y despliegue según riesgo. Proteger ramas, permisos y entorno de producción donde las herramientas lo permitan. No dar al builder acceso irrestricto; respetar la autorización vigente del CEO y cualquier gate independiente del proyecto.

### GS-31 — Bloqueo de emergencia
Preparar mecanismos para desactivar funciones, integraciones y operaciones sensibles, y revocar accesos. Definir quién puede activarlos y comprobar su efecto. Mantener una vía segura de recuperación sin reconstruir toda la app.

### GS-32 — Proxies e IP
Confiar solo en proxies definidos y headers documentados por la infraestructura. No aceptar X-Forwarded-For arbitrario como identidad del cliente. Probar spoofing y no usar IP como sustituto de identidad o permisos.

### GS-33 — Límites de solicitudes
Limitar body, archivos y tamaño descomprimido, profundidad JSON, consultas, paginación, tiempo y concurrencia. Aplicar límites antes de procesamiento costoso cuando sea posible. Cubrir GraphQL, archivos comprimidos y parsers si existen.

### GS-34 — Integridad de contenido
Usar SHA-256 u otro hash seguro cuando se requiera identidad exacta del archivo/dato. Comparar los bytes procesados y almacenados y registrar el hash en evidencia protegida. Un hash sin una referencia confiable no demuestra autoría ni impide alteraciones.

### GS-35 — Inmutabilidad de versiones finales
Proteger documentos firmados, versiones definitivas y evidencia mediante permisos, constraints y mecanismos adecuados al riesgo. Crear versiones nuevas en lugar de sobrescribir. Definir relación con retención/eliminación autorizada y no prometer inmutabilidad absoluta sin respaldarla.

### GS-36 — Agentes con privilegios mínimos
Dar solo herramientas y scopes necesarios; validar argumentos y resultados en una frontera independiente del modelo. Separar desarrollo y producción. Mantener secretos fuera del contexto y requerir el control autorizado para acciones sensibles.

### GS-37 — Inyección de instrucciones/comandos
Tratar webs, archivos, emails y contenido de terceros como datos no confiables. No permitir que redefinan permisos ni políticas del agente. Aplicar controles técnicos a herramientas, destinos y comandos: un prompt defensivo por sí solo no protege frente a exfiltración o ejecución indebida.

### GS-38 — Configuración segura por defecto
Denegar ante configuración ausente; almacenamiento privado, capacidades explícitas y orígenes autorizados. Declarar por separado las rutas deliberadamente públicas y los datos que pueden mostrar. No introducir acceso implícito por fallback.

### GS-39 — Rechazo ante duda de autorización
Rechazar cuando no pueda determinarse identidad, pertenencia, firma o permiso con seguridad. Diseñar la respuesta de fallo sin exponer detalles internos. No convertir fallos del proveedor de auth en acceso permitido.

### GS-40 — Pruebas adversariales
Probar anónimo, usuario sin permiso, otra organización, ID conocido ajeno, tokens manipulados/expirados, replay, uploads inválidos, requests enormes y accesos directos. Cubrir endpoints sin pasar por la UI y acceso real a Storage/DB cuando existan.

### GS-41 — CSRF
Si el navegador aporta cookies automáticamente, usar defensas CSRF adecuadas al framework: tokens y/o validación estricta de Origin según arquitectura, con SameSite como capa adicional. Cookies Secure/HttpOnly cuando proceda; evitar cambios de estado vía GET. CORS y SameSite por sí solos no prueban protección completa.

### GS-42 — Ataques a cuentas
Limitar credential stuffing, fuerza bruta y recuperación abusiva; evitar enumeración por mensajes y tiempos cuando sea viable. Aplicar respuestas progresivas que no permitan bloquear masivamente a víctimas. Probar recuperación, cambios de factores y credenciales comprometidas.

### GS-43 — Sesiones formales
Definir duración absoluta/inactividad, renovación, rotación, revocación y cierre de todas las sesiones. Prevenir fixation; invalidar o reevaluar sesiones tras cambios sensibles según política. Documentar límites reales del proveedor y la latencia de revocación de tokens autónomos.

### GS-44 — Autenticación reciente
Exigir autenticación reciente y factor adicional según riesgo para cambios de email, contraseña/MFA, roles, billing, exportaciones y borrado de organización. Aplicar el requisito en servidor y no solo con un modal de UI.

### GS-45 — BOLA/IDOR
Mantener pruebas explícitas por endpoint que acepte IDs, incluyendo objetos anidados y exportaciones. Verificar usuario + acción + recurso + organización; también objetos de una misma organización con permisos distintos. IDs impredecibles no sustituyen autorización.

### GS-46 — Asignación masiva
Usar allowlist de campos modificables y schemas distintos por operación/rol. Derivar campos privilegiados en servidor; rechazar o ignorar de forma documentada extras no permitidos. No pasar objetos completos del cliente a DB/ORM.

### GS-47 — Restricciones en DB
Aplicar NOT NULL, CHECK, UNIQUE y FOREIGN KEY; preservar relaciones entre organizaciones con claves compuestas u otro control equivalente. Usar triggers mínimos cuando sean necesarios. Probar que no se pueden crear referencias cruzadas ni estados inválidos mediante acceso directo.

### GS-48 — Protección en el borde
Evaluar WAF, protección DDoS y bots según exposición, tráfico y coste. Configurar y verificar reglas para rutas sensibles cuando el riesgo lo requiera. Estos controles no sustituyen validación, autorización ni límites de aplicación.

### GS-49 — Alertas de seguridad
Separar eventos de seguridad de errores normales. Alertar sobre firmas inválidas, abuso, intentos entre organizaciones, cambios administrativos y secretos detectados, con umbrales útiles y responsable. Probar el recorrido evento → alerta → respuesta.

### GS-50 — Clasificación de datos
Clasificar datos como públicos, internos, confidenciales o altamente sensibles. Vincular cada categoría a acceso, almacenamiento, cifrado, retención y eliminación. Minimizar recopilación; no enviar datos sensibles a terceros/IA sin un uso y permisos definidos.

### GS-51 — Retención y eliminación
Definir plazos y borrado de datos activos, réplicas, caches, exports y backups, incluido cierre de cliente. Documentar obligaciones que limiten el borrado y su tratamiento. Probar la eliminación y evitar prometer borrado instantáneo de todas las copias cuando no sea cierto.

### GS-52 — Gestión de claves de cifrado
Preferir mecanismos probados/KMS. Si hay cifrado propio, usar algoritmos adecuados y autenticados, claves fuera de la DB que contiene ciphertext, versionado, rotación y recuperación controlada. Probar recuperación sin exponer la clave maestra al agente.

### GS-53 — Dominios y cuentas de infraestructura
Proteger registrador, DNS, hosting y cuentas administrativas con MFA, roles mínimos, bloqueo de dominio y recuperación segura. Revisar DNS/subdominios y accesos obsoletos. Mantener HTTPS y evitar toma de subdominios abandonados.

### GS-54 — Respuesta a incidentes
Definir contacto, clasificación, contención, revocación, preservación de evidencia, recuperación y comunicaciones. Registrar quién decide y qué accesos necesita. Validar obligaciones de aviso según caso y jurisdicción; el protocolo no inventa plazos legales universales.

### GS-55 — Revisión de accesos
Definir periodicidad y responsable para admins, miembros, servicios, tokens y accesos temporales. Revocar privilegios innecesarios o vencidos y registrar resultado. No depender de que el propietario recuerde revisarlos.

### GS-56 — Pruebas de regresión de seguridad
Para cada vulnerabilidad corregida crear una prueba permanente que reproduzca el fallo y demuestre la corrección. Verificar que detecta la versión vulnerable en un entorno seguro cuando sea viable. Si una automatización es imposible, documentar una verificación repetible y el motivo; no declarar cierre sin evidencia.

### GS-57 — Modelo de amenazas
Antes de funciones de alto riesgo describir activo → atacante → vía → impacto → control → prueba. Incluir pagos, firma, archivos privados, admin, IA con herramientas e integraciones. Actualizar el modelo cuando cambien datos, fronteras o permisos.

### GS-58 — Inventario de componentes
Mantener dependencias directas/transitivas y versiones, idealmente SBOM por artefacto entregado. Conservar lockfile e identidad del build. Permitir identificar qué despliegues están afectados por una vulnerabilidad nueva.

### GS-59 — Malware y cuarentena
Para uploads de terceros evaluar escaneo y cuarentena según tipo, sensibilidad y redistribución. Si un archivo exige escaneo, impedir exposición hasta resultado aprobado; errores/desconocidos mantienen cuarentena. Validar formato no equivale a detectar malware; no enviar archivos privados a escáneres públicos sin autorización.

### GS-60 — Criterios de aceptación de seguridad
Incluir controles aplicables y pruebas en la definición de terminado de cada función. Un upload terminado exige auth, permiso, organización, límites, validación, almacenamiento seguro, compensación, auditoría y pruebas pertinentes. Funcionamiento normal y una UI pulida no constituyen aprobación de seguridad.

## 3. Secure Build Gate y evidencia

Antes de entregar acceso externo, ejecutar para el stack y superficies presentes:

1. Instalación reproducible desde lockfile, lint, typecheck y build.
2. Pruebas funcionales relevantes y de aceptación de seguridad.
3. Autenticación, sesiones, CSRF, autorización/BOLA y separación entre organizaciones.
4. RLS/capacidades, constraints, inmutabilidad y migraciones desde cero cuando haya DB.
5. Storage real, acceso directo, expiración y uploads/fallos parciales cuando existan.
6. Secret scanning (Gitleaks o equivalente) y escaneo de dependencias.
7. HTTPS, CORS, CSP/headers y límites en respuestas/configuración reales.
8. APIs, firmas de webhooks, idempotencia, replay y concurrencia pertinentes.
9. Pruebas adversariales según el modelo de amenazas; regresiones permanentes.
10. Configuración del entorno, monitoreo/alertas, recuperación y controles operativos aplicables.

**Eficiencia:** verificar primero localmente. No disparar GitHub Actions si está prohibido o no tiene presupuesto. Un gate local puede aportar evidencia de código; no verifica por sí solo DNS, permisos de cuentas ni configuración real de producción. Registrar esos checks como pendientes hasta verificarlos. Cuando el proyecto exija CI remoto o revisión independiente, conservar ese gate; no reemplazarlo unilateralmente por pruebas locales.

**Matriz obligatoria:**

| Control | Aplica y motivo | Estado | Evidencia | Revisión/entorno | Responsable/pendiente |
|---|---|---|---|---|---|
| GS-XX | Sí / No + motivo verificable | Estado explícito | Test, ruta, comando o configuración | Commit/build, fecha y entorno | Acción concreta |

Estados permitidos: PENDIENTE · IMPLEMENTADO NO VERIFICADO · VERIFICADO LOCALMENTE · VERIFICADO EN EL ENTORNO OBJETIVO · BLOQUEADO · NO APLICA JUSTIFICADO. Nunca convertir mocks, una prueba sintética o una afirmación de otro agente en evidencia de proveedores/configuración reales.

Conservar la evidencia vinculada al commit/artefacto exacto. Reejecutar los checks afectados después de cambios; ampliar solo si hay riesgo o fallos nuevos. **Gate aprobado** significa todos los requisitos de la entrega satisfechos, sin bloqueadores ni riesgos CRITICAL/HIGH abiertos. **No verificado no significa seguro.**

## 4. Regla para agentes y proyectos

Al iniciar construcción o modificación relevante:

- Leer este estándar, instrucciones del proyecto y estado actual; elegir controles aplicables sin esperar que el CEO diga «aplica Glasswing».
- Crear/actualizar el modelo de amenazas, matriz y pruebas; implementar los controles junto con la función.
- En repositorios accesibles y autorizados, incluir la versión del estándar en `docs/security/GLASSWING_SHIELD.md`, el registro en `docs/security/CONTROL_MATRIX.md` y una regla en el archivo de instrucciones de agentes que la herramienta realmente lea. Preservar instrucciones existentes. No editar repositorios fuera de alcance.
- Preparar un gate bloqueante ejecutable según el stack y la política de CI. Una instrucción escrita no es un bloqueo técnico: distinguir ambos.
- Incorporar versión y pendientes de seguridad a cada handoff. No declarar terminado ni desplegado lo que no esté verificado.

Regla portable para instrucciones de proyecto:

> **GLASSWING SHIELD OBLIGATORIO:** antes de construir o modificar cualquier superficie con acceso externo, leer `docs/security/GLASSWING_SHIELD.md` y aplicar sus controles desde el diseño sin solicitud del usuario. Mantener matriz y evidencia. No entregar a producción con controles aplicables fallidos/no verificados o riesgos CRITICAL/HIGH abiertos. No desactivar seguridad para pasar pruebas. Ejecutar trabajo autorizado hasta resolverlo; pedir intervención solo ante bloqueos reales. Respetar permisos y gates de despliegue del proyecto.

La skill personal Glasswing Shield facilita aplicación automática en ChatGPT/Codex cuando esté disponible y sea seleccionada como relevante. No configura por sí sola otros productos, Claude Code, repositorios existentes ni sesiones que no carguen la skill. Esos entornos necesitan su propio archivo de instrucciones/gate. Ningún documento o skill garantiza que todo agente la lea, ni elimina el riesgo residual.

## 5. Fuentes, trazabilidad y límites

**Fuente de adopción:** instrucción expresa de Gerardo Navas en esta conversación (2 de octubre de 2026), incluyendo las veinte sugerencias previas. El Manual Maestro 7.2 ya incluía un baseline de construcción; no se verificó que cada uno de los sesenta controles estuviera formalizado previamente. Esta versión formaliza su adopción actual.

**Fuentes históricas leídas:** «Protocolo Glasswing Handoff v1.md», 24 de agosto de 2026, de auditoría; y `MANUAL_MAESTRO.md` versión 7.2, 11 de septiembre de 2026, sección 10.1, que ya exigía controles de construcción y un Secure Build Gate. Esta versión amplía y formaliza esos requisitos con el nombre Glasswing Shield y los sesenta controles, sin afirmar implementación previa de todos. El Manual Maestro gobierna la obligación; `Glasswing_Shield.md` en ADN es el documento propietario de los controles completos. La skill incorpora una copia versionada para su ejecución; actualizarla cuando cambie el protocolo propietario.

**Referencias técnicas primarias consultadas:**

- OWASP ASVS y su índice de guías: https://cheatsheetseries.owasp.org/IndexASVS.html
- Gestión de sesiones: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- Manejo de archivos ASVS 5.0: https://github.com/OWASP/ASVS/blob/master/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.json

Este es un estándar interno con requisitos propios, no una certificación OWASP ni una garantía de invulnerabilidad. Consultar documentación primaria vigente del stack al implementar; no afirmar cumplimiento legal o de una certificación sin evidencia específica.

