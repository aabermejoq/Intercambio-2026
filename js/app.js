/* =========================================================================
   APLICACIÓN DE PARTICIPANTES
   Directorio · Cuestionario de 7 etapas · Expedientes · Ideas de regalo
   ========================================================================= */
(function () {
  "use strict";

  const S = window.Santa;
  const P = window.Preguntas;
  const CFG = S.CFG;
  const esc = S.esc;
  const $ = (sel, raiz) => (raiz || document).querySelector(sel);
  const $$ = (sel, raiz) => Array.from((raiz || document).querySelectorAll(sel));

  const CLAVE_BORRADOR = "santa.borrador";
  const CLAVE_BORRADOR_ORG = "santa.borrador.org";
  const CLAVE_BANDEJA = "santa.bandeja";
  const AVISO_PRIVACIDAD = "Este expediente será visible para todas las personas que participan en el intercambio. Comparte únicamente información que te sientas cómodo compartiendo.";
  const CLAVE_MIOS = "santa.mios";
  const MAX_IDEAS = 5;

  /* ------------------------------------------------------------------ */
  /* Perfil y utilidades de rutas                                        */
  /* ------------------------------------------------------------------ */
  function perfilVacio() {
    return {
      v: 2, id: S.idAleatorio(), nombre: "", apodo: "", avatar: "", emoji: "", frase: "", palabras: ["", "", ""], personalidad: [],
      intereses: [], interesesOtro: "", obsesiones: {}, favoritos: {}, estilos: [], coloresFav: [], coloresNo: [], deseos: {},
      ideas: [{ nombre: "", categoria: "", prioridad: "encantaria", enlace: "" }],
      tiposRegalo: [], formato: "", sorpresas: "", aromas: [], restricciones: [], restriccionesTexto: "",
      noRecibir: [], noRecibirTexto: "", yaTengo: "", ultimaPista: ""
    };
  }
  function leerRuta(obj, ruta) {
    return ruta.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function escribirRuta(obj, ruta, valor) {
    const partes = ruta.split(".");
    let o = obj;
    for (let i = 0; i < partes.length - 1; i++) {
      const k = partes[i];
      if (o[k] == null || typeof o[k] !== "object") o[k] = /^\d+$/.test(partes[i + 1]) ? [] : {};
      o = o[k];
    }
    o[partes[partes.length - 1]] = valor;
  }

  /* ------------------------------------------------------------------ */
  /* Estado                                                              */
  /* ------------------------------------------------------------------ */
  const estado = {
    perfil: null,
    paso: 0,
    clave: null, // llave de edición del expediente que se está llenando
    modoOrg: false, // el organizador llena o corrige el expediente de alguien más
    listoId: null,
    publicados: null, // lista del archivo publicado
    errorPublicado: null
  };
  const claveBorrador = () => (estado.modoOrg ? CLAVE_BORRADOR_ORG : CLAVE_BORRADOR);

  function misExpedientes() {
    return S.local.leer(CLAVE_MIOS, []);
  }
  function guardarMios(lista) {
    S.local.guardar(CLAVE_MIOS, lista);
  }

  /* ------------------------------------------------------------------ */
  /* Constructores de campos                                             */
  /* ------------------------------------------------------------------ */
  function valor(ruta) {
    const v = leerRuta(estado.perfil, ruta);
    return v == null ? "" : v;
  }
  function campoTexto(ruta, etiqueta, o) {
    o = o || {};
    const id = "c-" + ruta.replace(/\./g, "-");
    return `<div class="campo ${o.clase || ""}">
      <label for="${id}">${etiqueta}${o.opcional ? ' <span class="opcional">(opcional)</span>' : ""}</label>
      <input id="${id}" type="${o.tipo || "text"}" data-ruta="${ruta}" value="${esc(valor(ruta))}" maxlength="${o.max || 120}"
        ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""} ${o.inputmode ? `inputmode="${o.inputmode}"` : ""} autocomplete="off">
      ${o.ayuda ? `<small class="ayuda">${o.ayuda}</small>` : ""}
    </div>`;
  }
  function campoArea(ruta, etiqueta, o) {
    o = o || {};
    const id = "c-" + ruta.replace(/\./g, "-");
    return `<div class="campo ${o.clase || ""}">
      <label for="${id}">${etiqueta}${o.opcional ? ' <span class="opcional">(opcional)</span>' : ""}</label>
      <textarea id="${id}" data-ruta="${ruta}" rows="${o.filas || 2}" maxlength="${o.max || 280}" ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""}>${esc(valor(ruta))}</textarea>
    </div>`;
  }
  function chipsMulti(ruta, opciones, o) {
    o = o || {};
    const sel = new Set(valor(ruta) || []);
    return `<div class="chips ${o.clase || ""}" role="group" ${o.etiqueta ? `aria-label="${esc(o.etiqueta)}"` : ""}>
      ${opciones
        .map(
          (op) => `<button type="button" class="chip ${sel.has(op.id) ? "activo" : ""}" data-multi="${ruta}" data-valor="${op.id}" aria-pressed="${sel.has(op.id)}" ${o.max ? `data-max="${o.max}"` : ""} ${op.exclusivo ? "data-exclusivo" : ""}>
            ${o.swatch ? `<i class="chip-swatch" style="background:${op.hex}"></i>` : ""}<span>${esc(op.label)}</span></button>`
        )
        .join("")}
    </div>`;
  }
  function chipsUno(ruta, opciones, o) {
    o = o || {};
    const v = valor(ruta);
    return `<div class="chips chips-uno ${o.clase || ""}" role="radiogroup" ${o.etiqueta ? `aria-label="${esc(o.etiqueta)}"` : ""}>
      ${opciones
        .map((op) => `<button type="button" role="radio" class="chip ${v === op.id ? "activo" : ""}" data-uno="${ruta}" data-valor="${op.id}" aria-checked="${v === op.id}"><span>${esc(op.label)}</span></button>`)
        .join("")}
    </div>`;
  }
  function otroInteres() {
    const abierto = !!estado.perfil.interesesOtro;
    return `<div class="otro">
      <button type="button" class="chip chip-otro ${abierto ? "activo" : ""}" data-otro aria-expanded="${abierto}"><span>＋ Otro, quiero agregar algo</span></button>
      <div class="otro-campo" ${abierto ? "" : "hidden"}>
        ${campoTexto("interesesOtro", "¿Qué más te gusta?", { placeholder: "Ej. el K-pop, los gatos, el pádel…", max: 160 })}
      </div>
    </div>`;
  }
  function grupoIntereses(idGrupo) {
    const g = P.interesesGrupos.find((x) => x.id === idGrupo);
    return `<fieldset class="grupo-chips">
      <legend><span class="grupo-icono" aria-hidden="true">${g.icono}</span>${esc(g.titulo)}</legend>
      ${chipsMulti("intereses", g.opciones, { clase: "chips-etiqueta", etiqueta: g.titulo })}
    </fieldset>`;
  }

  /* ------------------------------------------------------------------ */
  /* Etapas y pasos                                                      */
  /* ------------------------------------------------------------------ */
  const ETAPAS = [
    { n: 1, titulo: "¿Quién eres?", tema: "ficha", sello: "Ficha de identificación" },
    { n: 2, titulo: "Tus gustos e intereses", tema: "inventario", sello: "Inventario de gustos" },
    { n: 3, titulo: "Tus favoritos", tema: "cuaderno", sello: "Notas de campo" },
    { n: 4, titulo: "Tu estilo", tema: "catalogo", sello: "Catálogo de estilo" },
    { n: 5, titulo: "¿Qué te gustaría recibir?", tema: "etiquetas", sello: "Lista de deseos" },
    { n: 6, titulo: "Las pistas definitivas", tema: "telegrama", sello: "Telegrama urgente" },
    { n: 7, titulo: "La última pista", tema: "carta", sello: "Carta sellada" }
  ];

  const PASOS = [
    {
      etapa: 1,
      titulo: "Primero, preséntate",
      intro: "Así te encontrarán en el directorio. Solo tu nombre, sin apellidos.",
      html: () => `
        <div class="ficha-foto" aria-hidden="true">${estado.perfil.avatar ? P.avatarSVG(estado.perfil.avatar) : "<span>?</span>"}</div>
        <div class="ficha-campos">
          ${campoTexto("nombre", "¿Cómo te llamas?", { placeholder: "Ej. Mariana", max: 40, ayuda: "Solo tu nombre (y, si hay dos personas con el mismo nombre, la inicial de tu apellido)." })}
          ${campoTexto("apodo", "¿Cómo te gusta que te digan?", { opcional: true, placeholder: "Ej. Mari", max: 30 })}
        </div>`,
      validar: () => {
        const p = estado.perfil;
        if (!String(p.nombre || "").trim() && !String(p.apodo || "").trim()) return "Escribe tu nombre o cómo te gusta que te digan.";
        return null;
      }
    },
    {
      etapa: 1,
      titulo: "Elige tu personaje navideño",
      intro: "Será tu foto en el directorio. Después, elige un emoji que te represente.",
      html: () => {
        const v = estado.perfil.avatar;
        return `<div class="avatares-rejilla" role="radiogroup" aria-label="Personaje navideño">
          ${P.avatares.map((a) => `<button type="button" role="radio" class="opcion-avatar ${v === a.id ? "activo" : ""}" data-uno="avatar" data-valor="${a.id}" aria-checked="${v === a.id}" aria-label="${esc(a.label)}">${P.avatarSVG(a.id)}<small>${esc(a.label)}</small></button>`).join("")}
        </div>
        <fieldset class="grupo-chips"><legend>Tu emoji</legend>
          <div class="chips chips-emoji" role="radiogroup" aria-label="Emoji">
            ${P.emojis.map((e) => `<button type="button" role="radio" class="chip chip-emoji ${estado.perfil.emoji === e ? "activo" : ""}" data-uno="emoji" data-valor="${e}" aria-checked="${estado.perfil.emoji === e}"><span>${e}</span></button>`).join("")}
          </div>
          ${campoTexto("emojiOtro", "¿Otro? Escríbelo aquí", { opcional: true, max: 8, placeholder: "🦖", clase: "campo-corto" })}
        </fieldset>`;
      }
    },
    {
      etapa: 1,
      titulo: "Preséntate en una frase",
      intro: "Es lo que verán en tu tarjeta del directorio.",
      html: () => `
        ${campoTexto("frase", "Una breve descripción de ti", { placeholder: "Ej. Fan del café, los gatos y las series de misterio", max: 90 })}
        <p class="etiqueta-campo">¿Qué tres palabras te describen mejor?</p>
        <div class="tres-campos">
          ${[0, 1, 2].map((i) => campoTexto("palabras." + i, `Palabra ${i + 1}`, { max: 24, placeholder: ["Ej. curiosa", "Ej. cafetero", "Ej. risueña"][i] })).join("")}
        </div>`
    },
    {
      etapa: 1,
      titulo: "¿Cómo describirías tu personalidad?",
      intro: "Elige lo que más se parezca a ti (las que quieras).",
      html: () => chipsMulti("personalidad", P.personalidad, { etiqueta: "Rasgos de personalidad" })
    },
    {
      etapa: 2,
      titulo: "¿Qué disfrutas?",
      intro: "Toca todo lo que te guste. Mientras más elijas, mejores pistas.",
      html: () => grupoIntereses("comida") + grupoIntereses("entretenimiento") + otroInteres()
    },
    {
      etapa: 2,
      titulo: "¿En qué se te va el tiempo libre?",
      intro: "Hobbies y cuidado personal.",
      html: () => grupoIntereses("hobbies") + grupoIntereses("cuidado") + otroInteres()
    },
    {
      etapa: 2,
      titulo: "Tus cosas, tu casa y tus planes",
      intro: "Lo último de esta etapa.",
      html: () => grupoIntereses("estilo-acc") + grupoIntereses("hogar") + grupoIntereses("cultura") + otroInteres()
    },
    {
      etapa: 3,
      titulo: "Tus favoritos",
      intro: "Lo que más ayuda a quien te va a regalar. Puedes dejar en blanco lo que no aplique.",
      html: () => `
        ${campoArea("favoritos.marcas", "¿Cuáles son tus marcas favoritas?", { placeholder: "Ej. de ropa, café, cosméticos, tenis…" })}
        ${campoArea("favoritos.productos", "¿Qué productos te encantan?", { placeholder: "Ej. un shampoo, unas galletas, una pluma…" })}
        ${campoTexto("favoritos.equipos", "¿Le vas a algún equipo?", { opcional: true, placeholder: "Ej. Pumas, Chivas, Diablos Rojos, Lakers…", max: 120 })}`
    },
    {
      etapa: 3,
      titulo: "Tu clóset y tu librero",
      intro: "Para acertar con ropa, accesorios o libros.",
      html: () => `
        ${campoArea("favoritos.prendas", "¿Qué prendas y accesorios te gusta usar?", { placeholder: "Ej. sudaderas, gorras, aretes pequeños, calcetines divertidos…" })}
        ${campoTexto("favoritos.tallas", "Tus tallas (solo si te gustaría recibir ropa)", { opcional: true, placeholder: "Ej. playera M, calcetín 25", max: 80 })}
        ${campoArea("favoritos.libros", "¿Qué libros tienes pendientes por leer?", { placeholder: "Títulos o autores que quieres leer" })}`
    },
    {
      etapa: 3,
      titulo: "Confiesa tus pequeñas obsesiones",
      intro: "Responde lo que se te ocurra; puedes saltarte las que quieras.",
      html: () => `
        ${campoArea("obsesiones.comprar", "¿Qué cosa te encanta comprar aunque no la necesites?", { placeholder: "Ej. libretas, tenis, velas…" })}
        ${campoArea("obsesiones.tienda", "¿Qué tienda podrías recorrer durante horas?", { placeholder: "Ej. una librería, el súper, un vivero…" })}
        ${campoArea("obsesiones.tema", "¿Qué tema te emociona demasiado?", { placeholder: "Ej. la Fórmula 1, el true crime, los dinosaurios…" })}`
    },
    {
      etapa: 3,
      titulo: "Unas cuantas más…",
      intro: "Ya casi terminas esta etapa.",
      html: () => `
        ${campoArea("obsesiones.recomiendas", "¿Qué producto recomiendas siempre?", { placeholder: "Eso que le recomiendas a todo mundo" })}
        ${campoArea("obsesiones.lujo", "¿Cuál es tu pequeño lujo?", { placeholder: "Ej. un buen café, una mascarilla, flores frescas…" })}
        ${campoArea("obsesiones.alegra", "¿Qué cosa te alegra un día complicado?", { placeholder: "Ej. unos tacos, una serie, un chocolate…" })}`
    },
    {
      etapa: 4,
      titulo: "¿Cuál es tu estilo?",
      intro: "Puedes elegir más de uno.",
      html: () => {
        const sel = new Set(estado.perfil.estilos);
        return `<div class="estilos-rejilla" role="group" aria-label="Estilos">
          ${P.estilos
            .map(
              (e) => `<button type="button" class="tarjeta-estilo ${sel.has(e.id) ? "activo" : ""}" data-multi="estilos" data-valor="${e.id}" aria-pressed="${sel.has(e.id)}">
                <span class="estilo-ilustracion">${e.svg}</span>
                <b>${esc(e.label)}</b><small>${esc(e.desc)}</small>
                <span class="marca-check" aria-hidden="true">✓</span>
              </button>`
            )
            .join("")}
        </div>`;
      }
    },
    {
      etapa: 4,
      titulo: "Hablemos de colores",
      intro: "Toca tus favoritos y los que prefieres evitar.",
      html: () => `
        <fieldset class="grupo-chips"><legend>Colores que me encantan</legend>${chipsMulti("coloresFav", P.colores, { swatch: true, clase: "chips-color", etiqueta: "Colores favoritos" })}</fieldset>
        <fieldset class="grupo-chips grupo-no"><legend>Colores que no me gustan</legend>${chipsMulti("coloresNo", P.colores, { swatch: true, clase: "chips-color chips-no", etiqueta: "Colores que no le gustan" })}</fieldset>`
    },
    {
      etapa: 5,
      titulo: "Pensemos en tu regalo",
      intro: "No necesitas tener nada concreto en mente; con una idea general basta.",
      html: () => `
        ${campoArea("deseos.tiempo", "¿Hay algo que llevas tiempo queriendo comprar?", { placeholder: "Ej. unos audífonos, un buen termo, un libro…" })}
        ${campoArea("deseos.util", "¿Qué objeto te sería especialmente útil?", { placeholder: "Ej. un organizador para mi escritorio" })}
        ${campoArea("deseos.nunca", "¿Qué cosa nunca te comprarías, pero te encantaría recibir?", { placeholder: "Ese gustito que te da pena comprarte" })}`
    },
    {
      etapa: 5,
      titulo: "Tu lista de deseos",
      intro: "Hasta cinco ideas. Es opcional: si no se te ocurre nada, sigue adelante.",
      html: () => {
        const ideas = estado.perfil.ideas.length ? estado.perfil.ideas : [];
        return `<ul class="ideas-editor">
          ${ideas
            .map(
              (it, i) => `<li class="idea-editor">
                <div class="idea-editor-cabeza"><span class="etiqueta-hoyo" aria-hidden="true"></span><b>Idea ${i + 1}</b>
                  <button type="button" class="btn-texto btn-quitar" data-quitar-idea="${i}" aria-label="Quitar la idea ${i + 1}">Quitar</button></div>
                ${campoTexto(`ideas.${i}.nombre`, "¿Qué te gustaría?", { placeholder: "Ej. una taza bonita para el café", max: 120 })}
                <div class="campo">
                  <label for="c-ideas-${i}-categoria">Categoría <span class="opcional">(opcional)</span></label>
                  <select id="c-ideas-${i}-categoria" data-ruta="ideas.${i}.categoria">
                    <option value="">Elige una categoría</option>
                    ${P.categoriasRegalo.map((c) => `<option value="${c.id}" ${it.categoria === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
                  </select>
                </div>
                <div class="campo"><span class="etiqueta-campo">¿Qué tanto lo quieres?</span>${chipsUno(`ideas.${i}.prioridad`, P.prioridades, { clase: "chips-prioridad", etiqueta: "Prioridad" })}</div>
                ${campoTexto(`ideas.${i}.enlace`, "Enlace de referencia", { opcional: true, tipo: "url", inputmode: "url", placeholder: "https://…", max: 400 })}
              </li>`
            )
            .join("")}
        </ul>
        ${ideas.length < MAX_IDEAS ? `<button type="button" class="btn btn-secundario btn-ancho" data-agregar-idea>＋ Agregar ${ideas.length ? "otra idea" : "una idea"}</button>` : `<p class="ayuda centrado">Llegaste al máximo de cinco ideas.</p>`}`;
      }
    },
    {
      etapa: 6,
      titulo: "¿Qué tipo de regalo prefieres?",
      intro: "Tres preguntas rápidas.",
      html: () => `
        <fieldset class="grupo-chips"><legend>Prefiero algo…</legend>${chipsMulti("tiposRegalo", P.tiposRegalo, { etiqueta: "Tipo de regalo" })}</fieldset>
        <fieldset class="grupo-chips"><legend>¿Prefieres un solo regalo o varios detalles pequeños?</legend>${chipsUno("formato", P.formato, { etiqueta: "Formato" })}</fieldset>
        <fieldset class="grupo-chips"><legend>¿Te gustan las sorpresas?</legend>${chipsUno("sorpresas", P.sorpresas, { etiqueta: "Sorpresas" })}</fieldset>`
    },
    {
      etapa: 6,
      titulo: "Aromas y cuidados",
      intro: "Esta información es opcional y solo sirve para orientar el regalo.",
      html: () => `
        <fieldset class="grupo-chips"><legend>¿Qué aromas te gustan?</legend>${chipsMulti("aromas", P.aromas.map((a) => (a.id === "sin-aroma" ? Object.assign({ exclusivo: true }, a) : a)), { etiqueta: "Aromas" })}</fieldset>
        <fieldset class="grupo-chips"><legend>¿Hay algo que no puedas consumir o utilizar? <span class="opcional">(opcional)</span></legend>${chipsMulti("restricciones", P.restricciones, { clase: "chips-no", etiqueta: "Restricciones" })}</fieldset>
        ${campoTexto("restriccionesTexto", "Alergias u otras restricciones", { opcional: true, placeholder: "Ej. alergia al látex, no como cerdo…", max: 160 })}`
    },
    {
      etapa: 6,
      titulo: "Lo que definitivamente NO",
      intro: "Para que nadie se equivoque.",
      html: () => `
        <fieldset class="grupo-chips"><legend>No me gustaría recibir…</legend>${chipsMulti("noRecibir", P.noRecibir, { clase: "chips-no", etiqueta: "No quiere recibir" })}</fieldset>
        ${campoArea("noRecibirTexto", "¿Algo más que definitivamente NO te gustaría recibir?", { placeholder: "Ej. nada de peluches ni gorras" })}
        ${campoArea("yaTengo", "¿Hay algo que ya tengas y no quieras repetir?", { placeholder: "Ej. ya tengo muchos termos y libretas" })}`
    },
    {
      etapa: 7,
      titulo: "La última pista",
      intro: "",
      html: () => `
        <div class="carta">
          <p class="carta-saludo">Querido amigo secreto:</p>
          <label for="c-ultimaPista" class="carta-pregunta">Si pudieras darle una pista a tu amigo secreto sin decirle exactamente qué quieres, ¿qué le dirías?</label>
          <textarea id="c-ultimaPista" class="letra-mano" data-ruta="ultimaPista" rows="5" maxlength="400" placeholder="Escribe aquí tu pista…">${esc(valor("ultimaPista"))}</textarea>
          <p class="carta-firma">Con cariño, <b>${esc(estado.perfil.apodo || estado.perfil.nombre || "yo")}</b></p>
          <p class="nota-seguridad aviso-visible">${esc(AVISO_PRIVACIDAD)}</p>
          <span class="sello-cera grande" aria-hidden="true">S</span>
        </div>`
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Borrador y guardado automático                                      */
  /* ------------------------------------------------------------------ */
  let tGuardado = null;
  function guardarBorrador() {
    const ok = S.local.guardar(claveBorrador(), {
      perfil: estado.perfil,
      paso: estado.paso,
      clave: estado.clave,
      edicion: !!estado.edicion,
      ajena: !!estado.edicionAjena,
      actualizado: new Date().toISOString()
    });
    const el = $("[data-guardado]");
    if (el) {
      el.textContent = ok ? "Avance guardado ✓" : "";
      clearTimeout(tGuardado);
      tGuardado = setTimeout(() => (el.textContent = ""), 1800);
    }
  }
  let tDebounce = null;
  function guardarPronto() {
    clearTimeout(tDebounce);
    tDebounce = setTimeout(guardarBorrador, 400);
  }

  /* ------------------------------------------------------------------ */
  /* Pintar cuestionario                                                 */
  /* ------------------------------------------------------------------ */
  function pintarPaso(direccion) {
    const paso = PASOS[estado.paso];
    const etapa = ETAPAS[paso.etapa - 1];
    const hoja = $("#hoja");
    const primeroDeEtapa = estado.paso === 0 || PASOS[estado.paso - 1].etapa !== paso.etapa;

    hoja.className = "hoja tema-" + etapa.tema + (direccion === "atras" ? " entrar-atras" : " entrar");
    hoja.innerHTML = `
      <div class="hoja-sello" aria-hidden="true">${esc(etapa.sello)}</div>
      ${primeroDeEtapa ? `<p class="hoja-etapa">Etapa ${etapa.n} · ${esc(etapa.titulo)}</p>` : `<p class="hoja-etapa">Etapa ${etapa.n}</p>`}
      <h2 class="hoja-titulo" tabindex="-1">${esc(paso.titulo)}</h2>
      ${paso.intro ? `<p class="hoja-intro">${esc(paso.intro)}</p>` : ""}
      <div class="hoja-cuerpo">${paso.html()}</div>
      <p class="mensaje" data-error role="alert"></p>`;

    // Progreso
    const pct = Math.round((estado.paso / PASOS.length) * 100);
    $("[data-progreso]").style.width = Math.max(4, pct) + "%";
    $(".progreso-barra").setAttribute("aria-valuenow", pct);
    $("[data-etapa-num]").textContent = `Etapa ${etapa.n} de ${ETAPAS.length}`;
    $("[data-etapa-nombre]").textContent = etapa.titulo;
    $("[data-etapas]").innerHTML = ETAPAS.map((e) => `<li class="${e.n < etapa.n ? "hecha" : e.n === etapa.n ? "actual" : ""}"><span>${e.n}</span></li>`).join("");

    const ultimo = estado.paso === PASOS.length - 1;
    $("[data-siguiente]").textContent = ultimo ? "Crear mi expediente ✦" : "Siguiente →";
    $("[data-siguiente]").classList.toggle("btn-final", ultimo);
    $("[data-atras]").textContent = estado.paso === 0 ? "← Inicio" : "← Atrás";

    window.scrollTo({ top: 0, behavior: "smooth" });
    const t = $(".hoja-titulo", hoja);
    if (t) t.focus({ preventScroll: true });
  }

  function siguiente() {
    const paso = PASOS[estado.paso];
    const error = paso.validar && paso.validar();
    if (error) {
      const m = $("[data-error]");
      m.textContent = error;
      const primerCampo = $("#hoja input");
      if (primerCampo) primerCampo.focus();
      return;
    }
    limpiarIdeas();
    guardarBorrador();
    if (estado.paso < PASOS.length - 1) {
      estado.paso++;
      guardarBorrador();
      pintarPaso("adelante");
    } else {
      finalizar();
    }
  }
  function atras() {
    if (estado.paso === 0) {
      guardarBorrador();
      if (estado.modoOrg) location.href = "admin.html";
      else location.hash = "#inicio";
      return;
    }
    estado.paso--;
    guardarBorrador();
    pintarPaso("atras");
  }

  function limpiarIdeas() {
    // Quita ideas vacías al salir de la lista de deseos (pero deja al menos una para editar).
    const p = estado.perfil;
    if (!Array.isArray(p.ideas)) p.ideas = [];
    if (PASOS[estado.paso].titulo === "Tu lista de deseos") {
      p.ideas = p.ideas.filter((i) => i && (String(i.nombre || "").trim() || String(i.enlace || "").trim()));
    }
  }

  /* Eventos del formulario (delegados) */
  function enlazarFormulario() {
    const hoja = $("#hoja");
    hoja.addEventListener("input", (e) => {
      const el = e.target;
      if (!el.dataset.ruta) return;
      const v = el.value;
      if (el.dataset.ruta === "emojiOtro") {
        const t = v.trim();
        let primero = "";
        if (t) {
          if (window.Intl && Intl.Segmenter) primero = [...new Intl.Segmenter("es", { granularity: "grapheme" }).segment(t)][0].segment;
          else primero = Array.from(t)[0];
        }
        estado.perfil.emoji = primero;
        $$('[data-uno="emoji"]').forEach((b) => {
          const on = b.dataset.valor === primero;
          b.classList.toggle("activo", on);
          b.setAttribute("aria-checked", String(on));
        });
        guardarPronto();
        return;
      }
      escribirRuta(estado.perfil, el.dataset.ruta, v);
      const m = $("[data-error]");
      if (m) m.textContent = "";
      guardarPronto();
    });
    hoja.addEventListener("change", (e) => {
      const el = e.target;
      if (el.tagName === "SELECT" && el.dataset.ruta) {
        escribirRuta(estado.perfil, el.dataset.ruta, el.value);
        guardarPronto();
      }
    });
    hoja.addEventListener("click", (e) => {
      const multi = e.target.closest("[data-multi]");
      if (multi) {
        const ruta = multi.dataset.multi;
        const v = multi.dataset.valor;
        let arr = Array.isArray(leerRuta(estado.perfil, ruta)) ? leerRuta(estado.perfil, ruta).slice() : [];
        const activo = arr.includes(v);
        const grupo = multi.closest(".chips, .estilos-rejilla");
        if (activo) arr = arr.filter((x) => x !== v);
        else {
          if (multi.hasAttribute("data-exclusivo")) arr = [];
          else {
            const excl = grupo ? $$("[data-exclusivo]", grupo).map((b) => b.dataset.valor) : [];
            arr = arr.filter((x) => !excl.includes(x));
          }
          arr.push(v);
        }
        // Un color no puede estar en favoritos y en "no me gustan" a la vez.
        if (!activo && (ruta === "coloresFav" || ruta === "coloresNo")) {
          const otra = ruta === "coloresFav" ? "coloresNo" : "coloresFav";
          estado.perfil[otra] = (estado.perfil[otra] || []).filter((x) => x !== v);
          $$(`[data-multi="${otra}"][data-valor="${v}"]`).forEach((b) => {
            b.classList.remove("activo");
            b.setAttribute("aria-pressed", "false");
          });
        }
        escribirRuta(estado.perfil, ruta, arr);
        if (grupo) {
          $$(`[data-multi="${ruta}"]`, grupo).forEach((b) => {
            const on = arr.includes(b.dataset.valor);
            b.classList.toggle("activo", on);
            b.setAttribute("aria-pressed", String(on));
          });
        }
        // Mismo interés repetido en otro grupo (ej. Plantas en Hobbies y Hogar) solo se actualiza a sí mismo.
        multi.classList.add("rebote");
        setTimeout(() => multi.classList.remove("rebote"), 260);
        guardarPronto();
        return;
      }
      const uno = e.target.closest("[data-uno]");
      if (uno) {
        const ruta = uno.dataset.uno;
        const actual = leerRuta(estado.perfil, ruta);
        const v = actual === uno.dataset.valor ? "" : uno.dataset.valor;
        escribirRuta(estado.perfil, ruta, v);
        $$(`[data-uno="${ruta}"]`, uno.parentElement).forEach((b) => {
          const on = b.dataset.valor === v;
          b.classList.toggle("activo", on);
          b.setAttribute("aria-checked", String(on));
        });
        if (ruta === "emoji") {
          const otro = $('[data-ruta="emojiOtro"]');
          if (otro) otro.value = "";
        }
        if (ruta === "avatar") {
          const foto = $(".ficha-foto");
          if (foto) foto.innerHTML = v ? P.avatarSVG(v) : "";
        }
        uno.classList.add("rebote");
        setTimeout(() => uno.classList.remove("rebote"), 260);
        guardarPronto();
        return;
      }
      const otro = e.target.closest("[data-otro]");
      if (otro) {
        const campo = otro.nextElementSibling;
        const abrir = campo.hidden;
        campo.hidden = !abrir;
        otro.classList.toggle("activo", abrir);
        otro.setAttribute("aria-expanded", String(abrir));
        if (abrir) $("input", campo).focus();
        return;
      }
      if (e.target.closest("[data-agregar-idea]")) {
        if (estado.perfil.ideas.length < MAX_IDEAS) {
          estado.perfil.ideas.push({ nombre: "", categoria: "", prioridad: "gustaria", enlace: "" });
          guardarBorrador();
          pintarPaso("igual");
          const inputs = $$('#hoja input[data-ruta$=".nombre"]');
          if (inputs.length) inputs[inputs.length - 1].focus();
        }
        return;
      }
      const quitar = e.target.closest("[data-quitar-idea]");
      if (quitar) {
        estado.perfil.ideas.splice(Number(quitar.dataset.quitarIdea), 1);
        guardarBorrador();
        pintarPaso("igual");
      }
    });
    hoja.addEventListener("submit", (e) => e.preventDefault());
    hoja.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
        siguiente();
      }
    });
    $("[data-siguiente]").addEventListener("click", siguiente);
    $("[data-atras]").addEventListener("click", atras);
  }


  /* ------------------------------------------------------------------ */
  /* Finalizar: aviso de privacidad + animación                          */
  /* ------------------------------------------------------------------ */
  function limpiarPerfil(p) {
    const x = JSON.parse(JSON.stringify(p));
    const t = (v) => String(v == null ? "" : v).trim();
    ["nombre", "apodo", "emoji", "frase", "interesesOtro", "restriccionesTexto", "noRecibirTexto", "yaTengo", "ultimaPista", "formato", "sorpresas", "avatar"].forEach((k) => (x[k] = t(x[k])));
    delete x.emojiOtro;
    delete x.edad;
    x.palabras = (x.palabras || []).map(t);
    ["obsesiones", "deseos", "favoritos"].forEach((g) => {
      x[g] = x[g] || {};
      Object.keys(x[g]).forEach((k) => (x[g][k] = t(x[g][k])));
    });
    x.ideas = (x.ideas || [])
      .map((i) => ({ nombre: t(i.nombre), categoria: t(i.categoria), prioridad: t(i.prioridad) || "gustaria", enlace: S.urlSegura(i.enlace) || "" }))
      .filter((i) => i.nombre);
    if (!x.nombre) x.nombre = x.apodo;
    if (!x.apodo) x.apodo = x.nombre.split(" ")[0];
    if (!x.avatar) x.avatar = "regalo";
    if (!x.emoji) x.emoji = "🎁";
    delete x.ejemplo;
    return x;
  }

  async function finalizar() {
    if (!estado.modoOrg) {
      const ok = await S.confirmar({ titulo: "Antes de guardar", mensaje: AVISO_PRIVACIDAD, aceptar: "Entendido, guardar", cancelar: "Revisar mis respuestas" });
      if (!ok) return;
    }
    mostrarVista("creando");
    const textos = ["Clasificando tus gustos…", "Consultando con los duendes…", "Revisando la lista de los buenos…", "Sellando tu expediente…"];
    let i = 0;
    const el = $("[data-creando-texto]");
    el.textContent = textos[0];
    const giro = setInterval(() => {
      i = (i + 1) % textos.length;
      el.textContent = textos[i];
    }, 700);
    const espera = new Promise((r) => setTimeout(r, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 2800));
    try {
      const perfil = limpiarPerfil(estado.perfil);
      const ahora = new Date().toISOString();
      perfil.creado = perfil.creado || ahora;
      perfil.actualizado = ahora;
      perfil.completado = true;
      if (estado.modoOrg) {
        const bandeja = S.local.leer(CLAVE_BANDEJA, []);
        bandeja.push({ perfil, clave: estado.clave || "" });
        S.local.guardar(CLAVE_BANDEJA, bandeja);
        S.local.borrar(CLAVE_BORRADOR_ORG);
        await espera;
        clearInterval(giro);
        $("[data-listo]").innerHTML = `
          <div class="listo-cabeza"><span class="sello-cera grande" aria-hidden="true">S</span>
          <h1 class="titulo-seccion">Guardado en tu oficina</h1>
          <p class="texto-guia">El expediente de <b>${esc(perfil.apodo)}</b> ya está en el panel del organizador. Regresa a esa pestaña y publica el archivo cuando termines.</p>
          <a href="admin.html" class="btn btn-primario">Ir a la oficina</a></div>`;
        mostrarVista("listo");
        return;
      }
      const clave = estado.clave || S.claveAleatoria();
      const paquete = await S.crearPaquete(perfil, estado.edicionAjena ? "" : clave);
      const lista = misExpedientes().filter((m) => m.id !== perfil.id);
      guardarMios([{ id: perfil.id, perfil, clave: estado.edicionAjena ? "" : clave, paquete, enviado: false, actualizado: ahora }, ...lista]);
      S.local.borrar(CLAVE_BORRADOR);
      await espera;
      clearInterval(giro);
      estado.listoId = perfil.id;
      if (location.hash === "#listo") mostrarListo();
      else location.hash = "#listo";
    } catch (err) {
      clearInterval(giro);
      console.error(err);
      el.textContent = "Ups, algo falló al guardar tu expediente. Tus respuestas siguen guardadas; intenta de nuevo.";
      setTimeout(() => (location.hash = "#crear"), 2500);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Pantalla final                                                      */
  /* ------------------------------------------------------------------ */
  function mensajeParaOrganizador(m) {
    return `🎅 Hola, ${CFG.nombreOrganizador || "organizador"}. Este es mi expediente para el directorio del intercambio (${m.perfil.apodo || m.perfil.nombre}).\n\n${m.paquete}`;
  }

  function mostrarListo() {
    const lista = misExpedientes();
    const m = lista.find((x) => x.id === estado.listoId) || lista[0];
    if (!m) {
      location.hash = "#inicio";
      return;
    }
    estado.listoId = m.id;
    const org = esc(CFG.nombreOrganizador || "el organizador");
    const puedeCompartir = typeof navigator.share === "function";
    const wa = (CFG.whatsappOrganizador || "").replace(/\D/g, "");
    $("[data-listo]").innerHTML = `
      <div class="listo-cabeza">
        <span class="listo-avatar">${P.avatarSVG(m.perfil.avatar)}<span class="tp-emoji" aria-hidden="true">${esc(m.perfil.emoji)}</span></span>
        <p class="antetitulo">Expediente sellado</p>
        <h1 class="titulo-seccion">¡Tu expediente está listo!</h1>
        <p class="texto-guia">Ya puedes verlo en el directorio desde este teléfono.</p>
      </div>

      <section class="paso-envio ${m.enviado ? "enviado" : ""}" aria-labelledby="titulo-envio">
        <span class="paso-envio-num" aria-hidden="true">${m.enviado ? "✓" : "!"}</span>
        <div>
          <h2 id="titulo-envio">${m.enviado ? "Listo, ya se lo enviaste" : "Último paso: envíaselo a " + org}</h2>
          <p>${m.enviado
            ? `${org} lo agregará al directorio para que todos lo vean. Si cambias tus respuestas, vuelve a enviárselo.`
            : `Para que aparezca en el directorio de todos, ${org} necesita recibirlo. Toca un botón y mándaselo.`}</p>
          <div class="botones-envio">
            ${wa ? `<a class="btn btn-primario" data-enviar="whatsapp" href="https://wa.me/${wa}?text=${encodeURIComponent(mensajeParaOrganizador(m))}" target="_blank" rel="noopener">Enviar por WhatsApp</a>` : ""}
            ${puedeCompartir ? `<button type="button" class="btn ${wa ? "btn-secundario" : "btn-primario"}" data-enviar="compartir">Compartir con ${org}</button>` : ""}
            <button type="button" class="btn ${wa || puedeCompartir ? "btn-secundario" : "btn-primario"}" data-enviar="copiar">Copiar mensaje</button>
            <button type="button" class="btn btn-secundario" data-enviar="archivo">Descargar archivo</button>
          </div>
        </div>
      </section>

      <section class="como-consultar">
        <h2>¿Y después del sorteo?</h2>
        <p>Cuando sepas a quién te tocó, entra a este mismo enlace, busca su nombre en el directorio y abre su expediente.</p>
        ${CFG.fechaIntercambio ? `<p class="fecha-intercambio">El intercambio es el <b>${esc(CFG.fechaIntercambio)}</b>.</p>` : ""}
      </section>

      <div class="listo-acciones">
        <a href="#p/${esc(m.id)}" class="btn btn-secundario">Ver cómo quedó</a>
        <button type="button" class="btn btn-secundario" data-editar="${esc(m.id)}">Editar mis respuestas</button>
        <a href="#inicio" class="btn btn-primario">Ir al directorio</a>
      </div>`;
    mostrarVista("listo");
  }

  function marcarEnviado(id) {
    const lista = misExpedientes();
    const m = lista.find((x) => x.id === id);
    if (m && !m.enviado) {
      m.enviado = true;
      guardarMios(lista);
      setTimeout(() => {
        if (location.hash === "#listo") mostrarListo();
      }, 1200);
    }
  }

  function enlazarListo() {
    $("[data-listo]").addEventListener("click", async (e) => {
      const m = misExpedientes().find((x) => x.id === estado.listoId);
      if (!m) return;
      const env = e.target.closest("[data-enviar]");
      if (env) {
        const tipo = env.dataset.enviar;
        const texto = mensajeParaOrganizador(m);
        const org = CFG.nombreOrganizador || "el organizador";
        if (tipo === "whatsapp") return marcarEnviado(m.id);
        if (tipo === "compartir") {
          try {
            await navigator.share({ title: "Mi expediente navideño", text: texto });
            marcarEnviado(m.id);
          } catch (err) {
            if (err && err.name !== "AbortError") S.aviso("No se pudo abrir el menú de compartir. Usa «Copiar mensaje».", "error");
          }
          return;
        }
        if (tipo === "copiar") {
          const ok = await S.copiarTexto(texto);
          S.aviso(ok ? "Mensaje copiado. Pégalo en un chat con " + org + "." : "No se pudo copiar. Usa «Descargar archivo».", ok ? "" : "error");
          if (ok) marcarEnviado(m.id);
          return;
        }
        if (tipo === "archivo") {
          const nombre = "expediente-" + S.sinAcentos(m.perfil.apodo || m.perfil.nombre || "participante").replace(/[^a-z0-9]+/g, "-") + ".txt";
          S.descargar(nombre, texto);
          S.aviso("Archivo descargado. Envíaselo a " + org + ".");
          marcarEnviado(m.id);
        }
        return;
      }
      const ed = e.target.closest("[data-editar]");
      if (ed) editarMio(ed.dataset.editar);
    });
  }

  function cargarEnCuestionario(perfil, opciones) {
    const base = perfilVacio();
    estado.perfil = Object.assign(base, JSON.parse(JSON.stringify(perfil)));
    delete estado.perfil.ejemplo;
    if (!estado.perfil.ideas || !estado.perfil.ideas.length) estado.perfil.ideas = [{ nombre: "", categoria: "", prioridad: "encantaria", enlace: "" }];
    while (estado.perfil.palabras.length < 3) estado.perfil.palabras.push("");
    estado.paso = 0;
    estado.clave = opciones.clave || null;
    estado.edicion = true;
    estado.edicionAjena = !!opciones.ajena;
    estado.modoOrg = false;
    guardarBorrador();
    location.hash = "#crear";
  }
  function editarMio(id) {
    const m = misExpedientes().find((x) => x.id === id);
    if (m) cargarEnCuestionario(m.perfil, { clave: m.clave });
  }

  /* ------------------------------------------------------------------ */
  /* Directorio                                                          */
  /* ------------------------------------------------------------------ */
  async function cargarDirectorio() {
    try {
      const pub = await S.leerPublicado();
      estado.publicados = pub.participantes;
      estado.errorPublicado = null;
    } catch (e) {
      estado.publicados = estado.publicados || [];
      estado.errorPublicado = e.message === "sin-archivo" || e.message === "archivo-invalido" ? "archivo" : "red";
    }
  }

  /** Lista combinada: lo publicado + los expedientes de este teléfono que aún no aparecen o tienen cambios. */
  function participantes() {
    const mapa = new Map();
    (estado.publicados || []).forEach((p) => mapa.set(p.id, { perfil: p, local: false }));
    misExpedientes().forEach((m) => {
      const pub = mapa.get(m.id);
      if (!pub || (m.perfil.actualizado || "") > (pub.perfil.actualizado || "")) mapa.set(m.id, { perfil: m.perfil, local: true, publicado: !!pub });
    });
    return [...mapa.values()].sort((a, b) => (a.perfil.apodo || a.perfil.nombre || "").localeCompare(b.perfil.apodo || b.perfil.nombre || "", "es"));
  }

  function pintarDirectorio() {
    const todos = participantes();
    const rejilla = $("#rejilla-personas");
    const msg = $("#mensaje-directorio");
    const reales = todos.filter((x) => !x.perfil.ejemplo).length;
    const esperados = CFG.participantesEsperados;
    $("[data-conteo]").textContent = todos.length && !reales
      ? "Todavía no hay expedientes publicados; estos son de ejemplo para que veas cómo funciona."
      : todos.length
      ? `${reales} ${reales === 1 ? "expediente listo" : "expedientes listos"}${esperados ? ` de ${esperados} participantes` : ""}. Toca a una persona para ver sus gustos.`
      : "Todavía no hay expedientes en el directorio.";
    rejilla.innerHTML = todos.length
      ? todos
          .map((x) =>
            window.VistaExpediente.tarjeta(x.perfil, {
              insignia: x.perfil.ejemplo ? "Ejemplo" : x.local ? (x.publicado ? "Tus cambios aún no se publican" : "Tú · aún no se publica") : ""
            })
          )
          .join("")
      : `<div class="vacio-directorio"><p>Sé la primera persona en crear su expediente.</p><a href="#crear" class="btn btn-primario">Crear mi expediente</a></div>`;
    msg.className = "mensaje" + (estado.errorPublicado ? " error" : "");
    msg.textContent = estado.errorPublicado === "red" ? "No pudimos cargar el directorio. Revisa tu conexión a internet y recarga la página." : estado.errorPublicado === "archivo" ? "El directorio todavía no está disponible. Intenta más tarde." : "";
    filtrarDirectorio();
  }

  function filtrarDirectorio() {
    const q = S.sinAcentos($("#buscar-persona").value.trim());
    let visibles = 0;
    $$("#rejilla-personas .tarjeta-persona").forEach((t) => {
      const ver = !q || t.dataset.nombre.includes(q);
      t.hidden = !ver;
      if (ver) visibles++;
    });
    const msg = $("#mensaje-directorio");
    if (q && !visibles) {
      msg.className = "mensaje";
      msg.textContent = "No encontramos a nadie con ese nombre. Revisa cómo se escribe o búscalo por su apodo. Si no aparece, quizá todavía no crea su expediente.";
    } else if (!estado.errorPublicado) msg.textContent = "";
  }

  /* ------------------------------------------------------------------ */
  /* Inicio                                                              */
  /* ------------------------------------------------------------------ */
  function pintarAvisos() {
    $("[data-presupuesto]").textContent = `$${CFG.presupuestoMin || 300} a $${CFG.presupuestoMax || 400} MXN`;
    const f = $("[data-fecha]");
    if (CFG.fechaIntercambio) {
      f.hidden = false;
      f.innerHTML = `Intercambio: <b>${esc(CFG.fechaIntercambio)}</b>`;
    }
    const borrador = S.local.leer(CLAVE_BORRADOR, null);
    const mios = misExpedientes();
    let html = "";
    if (borrador && borrador.perfil) {
      const et = PASOS[Math.min(borrador.paso || 0, PASOS.length - 1)].etapa;
      html += `<div class="aviso-papel">
        <p><b>${borrador.edicion ? "Estás editando un expediente." : "Tienes un expediente a medias."}</b> Vas en la etapa ${et} de 7.</p>
        <div class="aviso-botones">
          <a href="#crear" class="btn btn-primario btn-chico">Continuar</a>
          <button type="button" class="btn btn-secundario btn-chico" data-descartar-borrador>${borrador.edicion ? "Descartar cambios" : "Empezar de nuevo"}</button>
        </div></div>`;
    }
    mios.slice(0, 3).forEach((m) => {
      html += `<div class="aviso-papel aviso-verde">
        <span class="aviso-avatar">${P.avatarSVG(m.perfil.avatar)}</span>
        <p>Tu expediente: <b>${esc(m.perfil.apodo || m.perfil.nombre)}</b>${m.enviado ? "" : ` <span class="pendiente">· falta enviárselo a ${esc(CFG.nombreOrganizador || "el organizador")}</span>`}</p>
        <div class="aviso-botones">
          ${m.enviado ? "" : `<button type="button" class="btn btn-primario btn-chico" data-ver-listo="${esc(m.id)}">Enviar</button>`}
          <button type="button" class="btn btn-secundario btn-chico" data-editar-inicio="${esc(m.id)}">Editar mi expediente</button>
        </div></div>`;
    });
    $("#aviso-pendiente").innerHTML = html;
    $("[data-btn-crear]").hidden = mios.length > 0 && !borrador;
  }

  function enlazarInicio() {
    $("#vista-inicio").addEventListener("click", async (e) => {
      if (e.target.closest("[data-descartar-borrador]")) {
        const b = S.local.leer(CLAVE_BORRADOR, null);
        const ok = await S.confirmar({
          titulo: b && b.edicion ? "¿Descartar los cambios?" : "¿Empezar de nuevo?",
          mensaje: b && b.edicion ? "El expediente quedará como estaba antes de editarlo." : "Se borrarán las respuestas que llevas en este dispositivo.",
          aceptar: b && b.edicion ? "Sí, descartar" : "Sí, borrar",
          peligro: true
        });
        if (ok) {
          S.local.borrar(CLAVE_BORRADOR);
          S.aviso("Listo, se borró el avance.");
          pintarAvisos();
        }
        return;
      }
      const v = e.target.closest("[data-ver-listo]");
      if (v) {
        estado.listoId = v.dataset.verListo;
        if (location.hash === "#listo") mostrarListo();
        else location.hash = "#listo";
        return;
      }
      const ed = e.target.closest("[data-editar-inicio]");
      if (ed) editarMio(ed.dataset.editarInicio);
    });
    $("#buscar-persona").addEventListener("input", filtrarDirectorio);
  }

  function iniciarCuestionario(modoOrg) {
    estado.modoOrg = !!modoOrg;
    const b = S.local.leer(claveBorrador(), null);
    if (b && b.perfil) {
      estado.perfil = Object.assign(perfilVacio(), b.perfil);
      estado.paso = Math.min(Math.max(0, b.paso || 0), PASOS.length - 1);
      estado.clave = b.clave || null;
      estado.edicion = !!b.edicion;
      estado.edicionAjena = !!b.ajena;
    } else {
      estado.perfil = perfilVacio();
      estado.paso = 0;
      estado.clave = null;
      estado.edicion = false;
      estado.edicionAjena = false;
    }
    document.body.classList.toggle("modo-org", estado.modoOrg);
    mostrarVista("crear");
    pintarPaso("adelante");
  }

  /* ------------------------------------------------------------------ */
  /* Expediente de una persona                                           */
  /* ------------------------------------------------------------------ */
  let personaActual = null;
  async function pintarPersona(id) {
    if (estado.publicados === null) await cargarDirectorio();
    const x = participantes().find((y) => y.perfil.id === id);
    if (!x) {
      S.aviso("No encontramos ese expediente.", "error");
      location.hash = "#inicio";
      return;
    }
    personaActual = x.perfil;
    const cont = $("[data-expediente]");
    cont.innerHTML = window.VistaExpediente.render(x.perfil);
    window.VistaExpediente.montarIdeas(cont, x.perfil, x.perfil.id);
    mostrarVista("persona");
    document.title = `${x.perfil.apodo || x.perfil.nombre} · El Expediente Secreto de Santa`;
  }

  async function editarAjeno() {
    if (!personaActual) return;
    const mio = misExpedientes().find((m) => m.id === personaActual.id);
    if (mio) return editarMio(mio.id);
    const ok = await S.confirmar({
      titulo: "¿Es tu expediente?",
      mensaje: `Podrás corregir el expediente de ${personaActual.apodo || personaActual.nombre} desde este teléfono. Al terminar, envíaselo a ${CFG.nombreOrganizador || "el organizador"} para que revise y publique los cambios.`,
      aceptar: "Sí, es mío",
      cancelar: "No"
    });
    if (ok) cargarEnCuestionario(personaActual, { ajena: true });
  }

  /* ------------------------------------------------------------------ */
  /* Navegación entre vistas                                             */
  /* ------------------------------------------------------------------ */
  function mostrarVista(nombre) {
    $$(".vista").forEach((v) => (v.hidden = v.dataset.vista !== nombre));
    document.body.dataset.vista = nombre;
    if (nombre !== "crear") window.scrollTo(0, 0);
    if (nombre !== "persona") document.title = "El Expediente Secreto de Santa · Navidad 2026";
  }

  async function enrutar() {
    const ruta = (location.hash || "#inicio").replace("#", "");
    if (ruta === "crear") return iniciarCuestionario(false);
    if (ruta === "crear-org") return iniciarCuestionario(true);
    if (ruta === "listo") return mostrarListo();
    if (ruta.startsWith("p/")) return pintarPersona(decodeURIComponent(ruta.slice(2)));
    pintarAvisos();
    mostrarVista("inicio");
    if (estado.publicados === null) pintarDirectorio();
    await cargarDirectorio();
    pintarDirectorio();
  }

  function arrancar() {
    enlazarFormulario();
    enlazarListo();
    enlazarInicio();
    $("[data-imprimir]").addEventListener("click", () => window.print());
    $("[data-editar-ajeno]").addEventListener("click", editarAjeno);
    window.addEventListener("hashchange", enrutar);
    enrutar();
  }

  if (!window.crypto || !crypto.getRandomValues) {
    document.getElementById("app").innerHTML =
      '<div class="listo"><h1 class="titulo-seccion">Navegador no compatible</h1><p class="texto-guia">Abre este enlace en una versión reciente de Chrome, Safari, Firefox o Edge.</p></div>';
    return;
  }
  arrancar();
})();
