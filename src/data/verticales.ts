/**
 * Páginas por industria — contenido para búsquedas de intención comercial.
 *
 * Los 25 artículos del blog responden preguntas que la gente hace *antes* de
 * querer contratar ("cuánto me cuesta una llamada perdida"). Estas páginas son
 * lo contrario: hablan con quien ya tiene el problema identificado y está
 * buscando a quién pagarle.
 *
 * Las dos primeras industrias no son un capricho: `Perfil_de_Cliente_Ideal.md`
 * §1-bis y el Manual Maestro §2.1 fijan HVAC y plomería / home services con
 * dispatch como el vertical inicial de aprendizaje de Operación Pulso.
 * Restaurantes, limpieza y techos se añadieron el 21-dic-2026 para búsquedas
 * locales sin marca en Orlando, Kissimmee y Osceola.
 *
 * **Regla al añadir una industria:** el contenido tiene que ser realmente
 * distinto, no esta misma página con los sustantivos cambiados. Un conjunto de
 * páginas casi idénticas es una señal de baja calidad para un buscador y, peor,
 * no le sirve a quien la lee. Si no sabes lo suficiente de esa industria para
 * escribir fricciones que su dueño reconozca, no publiques la página.
 *
 * Solo en español: el blog y las páginas nuevas están congelados en inglés
 * desde el 20-sep-2026 (ver `CLAUDE.md`, reglas de i18n).
 */

export interface Vertical {
  slug: string;
  /** H1 de la página. */
  titulo: string;
  /** `<title>` para el buscador. Máximo 60 caracteres. */
  seoTitle: string;
  descripcion: string;
  /** Nombre del servicio para el schema. */
  servicio: string;
  intro: string;
  /** Fricciones concretas. Observables, sin cifras que no podamos respaldar. */
  fricciones: Array<{ titulo: string; cuerpo: string }>;
  /** Qué se construye. Mecanismos, no promesas de resultado. */
  mecanismos: Array<{ titulo: string; cuerpo: string }>;
  /** Lo que no hacemos. Va en la página a propósito. */
  limites: string;
  cierre: string;
}

export const verticales: Vertical[] = [
  {
    slug: "hvac-orlando",
    titulo: "Automatización para empresas de HVAC en Orlando",
    seoTitle: "Automatización para empresas de HVAC en Orlando",
    descripcion:
      "Para dueños de empresas de aire acondicionado en Central Florida: dónde se traba el trabajo entre la llamada y el técnico. Diagnóstico sin costo.",
    servicio: "Mejora operativa para empresas de HVAC",
    intro:
      "En verano el teléfono no para. Una casa sin aire en Orlando en agosto no es una incomodidad, es una emergencia, y quien contesta primero se queda con el trabajo. El problema casi nunca es que falten técnicos: es que la información entre la llamada, la agenda y la camioneta viaja a mano.",
    fricciones: [
      {
        titulo: "La llamada que entra mientras estás en un techo",
        cuerpo:
          "El dueño o el despachador contesta cuando puede. Las que no se contestan rara vez vuelven a llamar: llaman al siguiente de la lista. En temporada alta eso pasa todos los días y no queda registrado en ningún lado, así que a fin de mes nadie sabe cuántos trabajos se fueron por ahí.",
      },
      {
        titulo: "El técnico que llega sin saber a qué va",
        cuerpo:
          "Marca, modelo, si ya estuvo alguien antes, qué se le hizo la vez pasada, si el equipo está en garantía. Cuando eso vive en la cabeza del despachador o en un mensaje suelto, el técnico llega, diagnostica desde cero y a veces vuelve una segunda vez por una pieza que se sabía desde la llamada.",
      },
      {
        titulo: "El estimado que se manda y nadie vuelve a tocar",
        cuerpo:
          "Un cambio de sistema completo no se aprueba el mismo día. Se manda el número, el cliente lo piensa, pide otro presupuesto, y el seguimiento depende de que alguien se acuerde. Los estimados grandes son los que más margen dejan y los que más fácil se enfrían.",
      },
      {
        titulo: "El papeleo de rebates y financiamiento",
        cuerpo:
          "Los programas de incentivos tienen pasos, plazos y documentos. Cuando un paso depende de que alguien recuerde perseguirlo, se atasca ahí — y el cliente cree que el atasco es tuyo.",
      },
      {
        titulo: "Los contratos de mantenimiento que nadie renueva",
        cuerpo:
          "Son el ingreso más predecible que tiene una empresa de HVAC y el primero que se cae, porque renovarlos exige acordarse del cliente doce meses después de haberlo atendido.",
      },
    ],
    mecanismos: [
      {
        titulo: "Que ninguna llamada ni mensaje quede sin registrar",
        cuerpo:
          "Todo lo que entra — teléfono, WhatsApp, formulario de la web — llega al mismo lugar, con la hora y el origen. Primero para que se le pueda dar seguimiento; después para que al mes puedas ver cuántas hubo de verdad.",
      },
      {
        titulo: "Que el técnico reciba el contexto antes de llegar",
        cuerpo:
          "El historial del equipo y del cliente disponible en el teléfono, en el momento en que le asignan el trabajo. No un manual de veinte páginas: las tres o cuatro cosas que cambian lo que va a hacer al llegar.",
      },
      {
        titulo: "Que el estimado enviado tenga seguimiento propio",
        cuerpo:
          "Recordatorios automáticos en los puntos que importan, con el estado visible de cada estimado abierto. Quién lo mandó, cuándo, y cuánto lleva sin respuesta.",
      },
      {
        titulo: "Que un trámite detenido avise antes de vencerse",
        cuerpo:
          "El caso que lleva demasiados días parado en un paso se señala solo, en vez de descubrirse cuando ya se pasó el plazo.",
      },
      {
        titulo: "Que las renovaciones salgan sin que nadie se acuerde",
        cuerpo:
          "El aviso de renovación del contrato de mantenimiento se dispara con la fecha, no con la memoria de una persona.",
      },
    ],
    limites:
      "No vendemos software de despacho ni te pedimos que cambies el que ya usas. Si ServiceTitan, Housecall Pro o lo que tengas hace bien su trabajo, lo dejamos y conectamos lo que le falta. Tampoco prometemos que vas a cerrar más ventas: podemos hacer que ningún estimado se quede sin seguimiento, pero quién firma lo decide el cliente.",
    cierre:
      "El diagnóstico dura una sesión y no tiene costo. Salimos con el mapa de cómo entra y se entrega el trabajo hoy, cuáles son los puntos donde se traba, cuál conviene arreglar primero y qué número debería moverse si funciona. Ese mapa te lo llevas aunque no contrates nada.",
  },
  {
    slug: "plomeria-orlando",
    titulo: "Automatización para empresas de plomería en Orlando",
    seoTitle: "Automatización para plomeros en Orlando",
    descripcion:
      "Para dueños de empresas de plomería en Central Florida: dónde se pierde trabajo entre la emergencia, el estimado y el cobro. Diagnóstico sin costo.",
    servicio: "Mejora operativa para empresas de plomería",
    intro:
      "La plomería se vende por urgencia. Cuando revienta una tubería a las diez de la noche, el cliente llama a tres números y contrata al primero que contesta — no al mejor ni al más barato. Todo lo que retrase esa primera respuesta es trabajo que se va a otro lado, y casi nunca sabes cuánto fue.",
    fricciones: [
      {
        titulo: "La emergencia fuera de horario",
        cuerpo:
          "Publicar servicio 24/7 y que después el número de noche sea el mismo de la oficina es la contradicción más común del oficio. El cliente llama, no contesta nadie, y llama al siguiente. Esa llamada no aparece en ningún reporte.",
      },
      {
        titulo: "Estimado y despacho mezclados en la misma llamada",
        cuerpo:
          "Un destape y un cambio de calentador no son el mismo trabajo ni requieren la misma información, pero entran por el mismo teléfono y se apuntan igual. El que cotiza termina preguntando cosas que ya se habían preguntado.",
      },
      {
        titulo: "La pieza que no iba en la camioneta",
        cuerpo:
          "El segundo viaje por una pieza que se podía anticipar desde la llamada se come el margen del trabajo completo y le enseña al cliente que hay que esperar.",
      },
      {
        titulo: "El trabajo terminado que se factura tarde",
        cuerpo:
          "Se hace el trabajo el martes, la factura sale el viernes o la semana siguiente, y el cobro se corre otras dos semanas. El dinero existe, solo que llega tarde — y mientras tanto pagas nómina y material.",
      },
      {
        titulo: "La documentación del daño por agua",
        cuerpo:
          "Cuando hay reclamo de seguro de por medio, las fotos y el registro de lo que se encontró deciden si se paga o se discute. Si dependen de que alguien las suba a mano después, a veces llegan tarde o no llegan.",
      },
    ],
    mecanismos: [
      {
        titulo: "Que la llamada de emergencia tenga una ruta real",
        cuerpo:
          "Que lo que entra fuera de horario se enrute a alguien o quede capturado con la urgencia marcada, en vez de morirse en un buzón. Si prometes 24/7, que el camino exista.",
      },
      {
        titulo: "Separar lo que se despacha de lo que se cotiza",
        cuerpo:
          "Dos entradas distintas que piden la información que cada una necesita, y que terminan en el mismo lugar. El que atiende deja de preguntar dos veces.",
      },
      {
        titulo: "Que la información del trabajo llegue completa al técnico",
        cuerpo:
          "Lo que se supo en la llamada viaja hasta la camioneta: tipo de equipo, qué se vio, qué se intentó antes. Menos viajes de vuelta por algo que ya se sabía.",
      },
      {
        titulo: "Que la factura salga del trabajo terminado, no de la memoria",
        cuerpo:
          "Cerrar el trabajo dispara la factura. Y lo que se facturó y no se ha cobrado queda visible en un solo lugar, sin reconstruirlo cada semana.",
      },
      {
        titulo: "Captura de evidencia en el momento",
        cuerpo:
          "Las fotos y las notas se suben desde el trabajo y quedan ligadas al expediente del cliente, no a un rollo de fotos en un teléfono.",
      },
    ],
    limites:
      "No contestamos tus llamadas por ti ni reemplazamos a tu gente. Construimos el camino para que lo que entra no se pierda y llegue completo a quien tiene que actuar. Tampoco prometemos cobros más rápidos por sí solos: podemos hacer que la factura salga el mismo día, pero cuándo paga el cliente depende de él.",
    cierre:
      "El diagnóstico dura una sesión y no tiene costo. Salimos con el mapa de cómo entra y se entrega el trabajo hoy, cuáles son los puntos donde se traba, cuál conviene arreglar primero y qué número debería moverse si funciona. Ese mapa te lo llevas aunque no contrates nada.",
  },
  {
    slug: "restaurantes-orlando",
    titulo: "Automatización para restaurantes en Orlando y Kissimmee",
    seoTitle: "Automatización para restaurantes en Orlando",
    descripcion:
      "Para dueños de restaurantes, cafés y panaderías en Orlando, Kissimmee y Osceola: dónde se pierde el cliente que ya vino. Diagnóstico sin costo.",
    servicio: "Mejora operativa para restaurantes, cafés y panaderías",
    intro:
      "En un restaurante el trabajo no espera a que termines de cerrar la caja. Entran pedidos, reservas, mensajes de WhatsApp y clientes que ya vinieron y nadie volvió a contactar. El problema casi nunca es la receta: es que la información del salón, la cocina y el dueño viaja a mano, y el que ya te compró se va sin dejar rastro.",
    fricciones: [
      {
        titulo: "El cliente que paga y se va sin que sepas quién es",
        cuerpo:
          "En hora pico el POS cobra y el ticket se va. Si nadie anota quién volvió, a fin de mes no sabes quién es habitual, quién dejó de venir ni a quién conviene invitar otra vez. Esa lista, cuando existe, vive en la memoria del dueño o de quien está en caja.",
      },
      {
        titulo: "La reserva o el pedido que entra por WhatsApp y se enfría",
        cuerpo:
          "Un mensaje a las 7 de la noche compite con el salón lleno. Si nadie confirma, el cliente reserva en otro lado. Al día siguiente nadie sabe cuántos mensajes quedaron sin respuesta porque no hay un solo lugar donde mirarlos.",
      },
      {
        titulo: "La tarjeta de sellos que se pierde o se olvida",
        cuerpo:
          "Muchos cafés y panaderías premian la vuelta con cartón. El cliente la deja en el carro, el sello se moja y el premio depende de que alguien se acuerde. El dueño paga el descuento y no se queda con el dato de quién regresó.",
      },
      {
        titulo: "El cierre de caja que no dice qué se vendió de verdad",
        cuerpo:
          "Al final del turno hay números, pero no siempre hay claridad: qué plato se acabó, qué se tiró, qué mesa se quejó. Si eso no queda escrito, al día siguiente se decide por intuición.",
      },
      {
        titulo: "El dueño como único punto de coordinación",
        cuerpo:
          "Cuando falta alguien, el dueño cubre caja, cocina y mensajes. El negocio sigue, pero cada decisión pasa por una persona que ya no da abasto. Eso no se arregla pidiendo más horas: se arregla viendo dónde se traba el flujo.",
      },
    ],
    mecanismos: [
      {
        titulo: "Que cada visita deje un rastro útil para el dueño",
        cuerpo:
          "Saber quién vuelve, cada cuánto y qué se le ofreció. Smart Tap de Automate IT es una pieza para restaurantes, cafés y panaderías; no es todo lo que hacemos. El diagnóstico mira también reservas, pedidos, caja y seguimiento.",
      },
      {
        titulo: "Que el mensaje de WhatsApp no dependa de un hueco en el servicio",
        cuerpo:
          "Lo que entra por WhatsApp, teléfono o formulario llega al mismo lugar, con hora y origen, para que se pueda confirmar o responder aunque el salón esté lleno.",
      },
      {
        titulo: "Que el premio por volver no viva en un cartón",
        cuerpo:
          "Si el negocio quiere un programa de lealtad, el registro tiene que quedar en el sistema, no en un sello que el cliente puede perder. El dueño ve quién avanza y decide cómo vender más y mejor.",
      },
      {
        titulo: "Que el cierre deje tres datos, no una intuición",
        cuerpo:
          "Qué se vendió, qué faltó y qué hay que revisar mañana. Un tablero simple basta cuando responde esas preguntas sin abrir cinco aplicaciones.",
      },
      {
        titulo: "Que una ausencia no detenga el servicio",
        cuerpo:
          "Las notas de alérgenos, mesas habituales y pedidos especiales tienen que estar donde el equipo las encuentra, no solo en la cabeza de quien abrió el local.",
      },
    ],
    limites:
      "No somos el POS ni reemplazamos a tu equipo de salón o cocina. Tampoco prometemos mesas llenas: podemos hacer que el cliente que ya vino no se pierda y que un mensaje no se quede sin dueño, pero quién vuelve a sentarse lo decide esa persona. Automate IT es mucho más que Smart Tap; Smart Tap es el producto con tarifa publicada para negocios con clientes que regresan.",
    cierre:
      "El diagnóstico dura una sesión y no tiene costo. Un especialista de Automate IT revisa cómo entra el trabajo en tu restaurante, café o panadería en Orlando, Kissimmee u Osceola, dónde se traba y qué conviene mirar primero. Ese mapa te lo llevas aunque no contrates nada.",
  },
  {
    slug: "limpieza-orlando",
    titulo: "Automatización para empresas de limpieza en Orlando y Kissimmee",
    seoTitle: "Automatización para empresas de limpieza en Orlando",
    descripcion:
      "Para dueños de empresas de limpieza en Orlando, Kissimmee y Osceola: cotizaciones, rutas y cobro que hoy dependen de un mensaje. Diagnóstico sin costo.",
    servicio: "Mejora operativa para empresas de limpieza",
    intro:
      "Una empresa de limpieza vende confianza y puntualidad. El cliente entrega llaves, códigos y horarios, y espera que el equipo llegue sabiendo qué hay que hacer. Cuando la cotización, la ruta y el cobro viven en chats distintos, el dueño pasa el día reenviando lo que ya se había dicho.",
    fricciones: [
      {
        titulo: "La cotización que se arma a partir de un audio",
        cuerpo:
          "El prospecto manda fotos, un audio y “más o menos el tamaño”. Quien cotiza pregunta otra vez lo mismo porque el primer mensaje no quedó en un expediente. Mientras tanto, otra empresa ya mandó número.",
      },
      {
        titulo: "La ruta del día que se arma la noche anterior",
        cuerpo:
          "Casas, oficinas y locales no piden lo mismo ni duran lo mismo. Si el orden del día depende de que alguien recuerde llaves, alarmas y mascotas, un olvido se convierte en un viaje de vuelta o en un cliente molesto.",
      },
      {
        titulo: "El servicio recurrente que nadie confirma",
        cuerpo:
          "La limpieza semanal o quincenal es el ingreso más estable y el más fácil de dar por sentado. Si el cliente cambia el día por WhatsApp y eso no llega a la ruta, el equipo llega a una casa vacía.",
      },
      {
        titulo: "El trabajo hecho que se factura cuando hay tiempo",
        cuerpo:
          "El equipo termina, manda una foto al grupo y el cobro espera a que el dueño tenga un rato. El dinero existe, pero llega tarde, y reconstruir qué se hizo esa semana toma otra hora.",
      },
      {
        titulo: "Las notas de acceso que viven en un teléfono",
        cuerpo:
          "Código de la alarma, dónde está el detergente, qué no se toca. Si esa información está solo en el chat de quien fue la última vez, el reemplazo llega a ciegas.",
      },
    ],
    mecanismos: [
      {
        titulo: "Que la cotización pida lo que hace falta desde el primer mensaje",
        cuerpo:
          "Tipo de inmueble, frecuencia, acceso y fotos en un solo formulario o flujo. Quien cotiza deja de reconstruir el pedido a partir de audios sueltos.",
      },
      {
        titulo: "Que la ruta del día salga de la agenda, no de la memoria",
        cuerpo:
          "Cada servicio lleva dirección, horario, notas de acceso y duración estimada. El equipo ve el día completo antes de salir.",
      },
      {
        titulo: "Que un cambio de día avise a quien arma la ruta",
        cuerpo:
          "Si el cliente mueve la visita, el cambio queda registrado y visible. Nadie se entera el mismo día porque el mensaje se quedó en un chat personal.",
      },
      {
        titulo: "Que terminar el trabajo dispare el cobro",
        cuerpo:
          "El cierre del servicio deja constancia y abre la factura. Lo cobrado y lo pendiente se ven en un solo lugar.",
      },
      {
        titulo: "Que las notas de acceso viajen con el trabajo",
        cuerpo:
          "Códigos, restricciones y preferencias quedan ligados al cliente, no al teléfono de una persona. Un reemplazo puede entrar sabiendo qué hacer.",
      },
    ],
    limites:
      "No limpiamos por ti ni sustituimos a tu equipo. Tampoco prometemos más contratos por sí solos: podemos hacer que una cotización, una ruta o un cobro dejen de depender de un mensaje perdido, pero firmar el servicio lo decide el cliente.",
    cierre:
      "El diagnóstico dura una sesión y no tiene costo. Un especialista de Automate IT revisa cómo entran las cotizaciones, cómo se arma la ruta y dónde se atrasa el cobro en tu empresa de limpieza en Orlando, Kissimmee u Osceola. Ese mapa te lo llevas aunque no contrates nada.",
  },
  {
    slug: "techos-orlando",
    titulo: "Automatización para empresas de techos en Orlando y Kissimmee",
    seoTitle: "Automatización para empresas de techos en Orlando",
    descripcion:
      "Para dueños de empresas de techos en Orlando, Kissimmee y Osceola: estimados, fotos de obra y seguimiento después de la tormenta. Diagnóstico sin costo.",
    servicio: "Mejora operativa para empresas de techos",
    intro:
      "El techo se vende cuando hay daño, cuando hay inspección o cuando el seguro pide pruebas. En Orlando y Kissimmee una tormenta llena el teléfono en horas. Quien documenta, cotiza y da seguimiento con orden se queda con el trabajo; quien lo deja en fotos sueltas y en la memoria del estimador pierde el expediente a mitad de camino.",
    fricciones: [
      {
        titulo: "La llamada de tormenta que entra cuando todos están en un techo",
        cuerpo:
          "Después de un temporal el teléfono no para. Si nadie registra quién llamó, de qué dirección y qué tan urgente es, al día siguiente hay una lista incompleta y clientes que ya contrataron a otro.",
      },
      {
        titulo: "El estimado que sale sin las fotos del daño",
        cuerpo:
          "El seguro y el dueño de la casa piden evidencia. Si las fotos están en el rollo del teléfono del técnico y el estimado está en otro lado, armar el expediente se vuelve un trabajo aparte, y a veces llega tarde.",
      },
      {
        titulo: "El seguimiento del estimado grande",
        cuerpo:
          "Un cambio de techo no se aprueba el mismo día. El cliente pide otro número, habla con el seguro y espera. Si nadie tiene a la vista qué estimado lleva días sin respuesta, el trabajo se enfría.",
      },
      {
        titulo: "El material que se pide cuando el crew ya está arriba",
        cuerpo:
          "Medidas, color y accesorios tienen que estar cerrados antes de subir. Un dato que se quedó en la inspección obliga a bajar, esperar o improvisar, y el margen se va en ese viaje.",
      },
      {
        titulo: "El cierre de obra que no deja expediente",
        cuerpo:
          "Fotos del antes y el después, garantía y lo que se le dijo al cliente. Si eso no queda ligado al trabajo, una reclamación meses después se discute de memoria.",
      },
    ],
    mecanismos: [
      {
        titulo: "Que cada llamada de daño quede registrada con dirección y urgencia",
        cuerpo:
          "Teléfono, WhatsApp y formulario caen en el mismo lugar. Primero para devolver la llamada; después para ver cuántas entraron de verdad después de la tormenta.",
      },
      {
        titulo: "Que las fotos viajen con el estimado",
        cuerpo:
          "La evidencia se sube desde la inspección y queda ligada al expediente. El estimador no tiene que pedir el rollo de fotos por mensaje.",
      },
      {
        titulo: "Que el estimado enviado tenga dueño y fecha",
        cuerpo:
          "Quién lo mandó, cuándo y cuánto lleva sin respuesta. El seguimiento deja de depender de que alguien se acuerde el viernes.",
      },
      {
        titulo: "Que el pedido de material salga de la inspección cerrada",
        cuerpo:
          "Medidas y especificaciones quedan en el trabajo antes de que el crew salga. Menos viajes de vuelta por un dato que ya se había visto.",
      },
      {
        titulo: "Que el cierre deje el expediente completo",
        cuerpo:
          "Fotos finales, garantía y notas quedan con el cliente. Si hay una pregunta después, se responde con el registro, no reconstruyendo la obra.",
      },
    ],
    limites:
      "No sustituimos a tu estimador ni a tu crew, y no tramitamos el seguro por ti. Tampoco prometemos más techos vendidos: podemos hacer que una llamada, un estimado o un expediente no se pierdan, pero firmar el trabajo lo decide el cliente.",
    cierre:
      "El diagnóstico dura una sesión y no tiene costo. Un especialista de Automate IT revisa cómo entran las llamadas, cómo se arma el estimado y dónde se pierde el seguimiento en tu empresa de techos en Orlando, Kissimmee u Osceola. Ese mapa te lo llevas aunque no contrates nada.",
  },
];

export function getVertical(slug: string): Vertical | undefined {
  return verticales.find((v) => v.slug === slug);
}
