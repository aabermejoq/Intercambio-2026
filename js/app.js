/* =========================================================================
   APLICACIÓN DE PARTICIPANTES
   Directorio · Cuestionario de 5 etapas · Expedientes · Ideas de regalo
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
  
  /* ------------------------------------------------------------------ */
  /* Perfil y utilidades de rutas                                        */
  /* ------------------------------------------------------------------ */
  function perfilVacio() {
    return {
      v: 2, id: S.idAleatorio(), nombre: "", apodo: "", avatar: "", emoji: "", frase: "", palabras: ["", "", ""], personalidad: [],
      intereses: [], interesesOtro: "", obsesiones: {}, favoritos: {}, estilos: [], coloresFav: [], coloresNo: [], deseos: {},
      modo: "", ideas: [], notaRegalo: "",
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
            ${o.swatch ? `<i class="chip-swatch" style="background:${op.hex}"></i>` : ""}${op.icono ? `<span class="chip-icono" aria-hidden="true">${op.icono}</span>` : ""}<span>${esc(op.label)}</span></button>`
        )
        .join("")}
    </div>`;
  }
  function chipsUno(ruta, opciones, o) {
    o = o || {};
    const v = valor(ruta);
    return `<div class="chips chips-uno ${o.clase || ""}" role="radiogroup" ${o.etiqueta ? `aria-label="${esc(o.etiqueta)}"` : ""}>
      ${opciones
        .map((op) => `<button type="button" role="radio" class="chip ${v === op.id ? "activo" : ""}" data-uno="${ruta}" data-valor="${op.id}" aria-checked="${v === op.id}">${op.icono ? `<span class="chip-icono" aria-hidden="true">${op.icono}</span>` : ""}<span>${esc(op.label)}</span></button>`)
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
  /*
   * Dos caminos:
   *  - "lista":  de una a tres opciones de regalo (lo más rápido).
   *  - "gustos": sus gustos y preferencias para que quien regale decida.
   *  - "ambos":  sus opciones y además sus gustos.
   */
  const MODOS = {
    lista: ["bienvenida", "quien", "opciones"],
    gustos: ["bienvenida", "quien", "gustos", "favoritos", "no"],
    ambos: ["bienvenida", "quien", "opciones", "gustos", "favoritos", "no"]
  };
  const pasosActivos = () => (MODOS[estado.perfil && estado.perfil.modo] || ["bienvenida"]).map((id) => PASOS[id]);

  function asegurarOpciones() {
    const p = estado.perfil;
    if (!Array.isArray(p.ideas)) p.ideas = [];
    if (!p.ideas.length) p.ideas.push({ nombre: "", enlace: "" });
  }

  const PASOS = {
    bienvenida: {
      id: "bienvenida",
      nombre: "Bienvenida",
      tema: "carta",
      sello: "Polo Norte",
      titulo: "¡Feliz Navidad! 🎄",
      sinSiguiente: true,
      html: () => {
        const m = estado.perfil.modo;
        return `
        <div class="bienvenida">
          <p class="bienvenida-texto">Este año queremos que todos reciban algo que de verdad les guste. Así funciona nuestro intercambio:</p>
          <ol class="pasos-intercambio">
            <li><span>1</span><div><b>Llenas tu expediente</b> aquí. Toma de 1 a 3 minutos.</div></li>
            <li><span>2</span><div><b>Hacemos el sorteo</b> con papelitos, como siempre.</div></li>
            <li><span>3</span><div><b>Quien te toque te busca</b> en el directorio y elige tu regalo de $${CFG.presupuestoMin || 300} a $${CFG.presupuestoMax || 400}.</div></li>
          </ol>
          <h3 class="bienvenida-pregunta">¿Cómo quieres ayudar a tu amigo secreto?</h3>
          <div class="opciones-modo">
            <button type="button" class="tarjeta-modo ${m === "lista" || m === "ambos" ? "activo" : ""}" data-modo="lista">
              <span class="modo-icono" aria-hidden="true">🎁</span>
              <b>Ya sé qué quiero</b>
              <small>Escribe una, dos o tres opciones de regalo. Es lo más rápido: 1 minuto.</small>
            </button>
            <button type="button" class="tarjeta-modo ${m === "gustos" ? "activo" : ""}" data-modo="gustos">
              <span class="modo-icono" aria-hidden="true">✨</span>
              <b>Prefiero que me sorprendan</b>
              <small>Toca tus gustos (sin escribir nada) y quien te regale elegirá por ti. Unos 2 minutos.</small>
            </button>
          </div>
        </div>`;
      }
    },
    quien: {
      id: "quien",
      nombre: "Quién eres",
      tema: "ficha",
      sello: "Ficha de identificación",
      titulo: "Preséntate",
      intro: "Así te encontrarán en el directorio. Solo tu nombre, sin apellidos.",
      html: () => {
        const v = estado.perfil.avatar;
        return `
        ${campoTexto("nombre", "¿Cómo te llamas?", { placeholder: "Ej. Mariana", max: 40, ayuda: "Si hay alguien con tu mismo nombre, agrega la inicial de tu apellido." })}
        ${campoTexto("apodo", "¿Cómo te gusta que te digan?", { opcional: true, placeholder: "Ej. Mari", max: 30 })}
        <fieldset class="grupo-chips"><legend>Elige tu personaje navideño</legend>
          <div class="avatares-rejilla" role="radiogroup" aria-label="Personaje navideño">
            ${P.avatares.map((a) => `<button type="button" role="radio" class="opcion-avatar ${v === a.id ? "activo" : ""}" data-uno="avatar" data-valor="${a.id}" aria-checked="${v === a.id}" aria-label="${esc(a.label)}">${P.avatarSVG(a.id)}<small>${esc(a.label)}</small></button>`).join("")}
          </div>
        </fieldset>
        <fieldset class="grupo-chips"><legend>Y un emoji que te represente</legend>
          <div class="chips chips-emoji" role="radiogroup" aria-label="Emoji">
            ${P.emojis.map((e) => `<button type="button" role="radio" class="chip chip-emoji ${estado.perfil.emoji === e ? "activo" : ""}" data-uno="emoji" data-valor="${e}" aria-checked="${estado.perfil.emoji === e}"><span>${e}</span></button>`).join("")}
          </div>
        </fieldset>`;
      },
      validar: () => {
        const p = estado.perfil;
        if (!String(p.nombre || "").trim() && !String(p.apodo || "").trim()) return "Escribe tu nombre o cómo te gusta que te digan.";
        return null;
      }
    },
    opciones: {
      id: "opciones",
      nombre: "Tus opciones",
      tema: "etiquetas",
      sello: "Lista de deseos",
      titulo: "Tus opciones de regalo",
      intro: `Escribe una, dos o tres cosas que te gustaría recibir, de $${CFG.presupuestoMin || 300} a $${CFG.presupuestoMax || 400}. Si pones varias, quien te regale elegirá una.`,
      html: () => {
        asegurarOpciones();
        const ambos = estado.perfil.modo === "ambos";
        return `
        <ol class="ideas-editor">
          ${estado.perfil.ideas
            .map(
              (_, i) => `<li class="idea-editor">
                <div class="idea-editor-cabeza"><span class="etiqueta-hoyo" aria-hidden="true"></span><b>Opción ${i + 1}</b>${i === 0 && estado.perfil.ideas.length > 1 ? '<small class="opcional">la que más te gustaría</small>' : ""}
                  ${i > 0 ? `<button type="button" class="btn-texto btn-quitar" data-quitar-idea="${i}" aria-label="Quitar la opción ${i + 1}">Quitar</button>` : ""}</div>
                ${campoTexto(`ideas.${i}.nombre`, "¿Qué te gustaría?", { placeholder: ["Ej. unos audífonos inalámbricos", "Ej. un termo para el café", "Ej. un libro de cocina mexicana"][i], max: 120 })}
                ${campoTexto(`ideas.${i}.enlace`, "Enlace de referencia", { opcional: true, tipo: "url", inputmode: "url", placeholder: "https://…", max: 400 })}
              </li>`
            )
            .join("")}
        </ol>
        ${estado.perfil.ideas.length < 3 ? `<button type="button" class="btn btn-secundario btn-ancho" data-agregar-idea>＋ Agregar ${estado.perfil.ideas.length === 1 ? "otra opción (opcional)" : "una tercera opción (opcional)"}</button>` : ""}
        ${campoTexto("notaRegalo", "¿Algún detalle que ayude?", { opcional: true, placeholder: "Ej. talla M, de preferencia en color verde, lo venden en…", max: 160 })}
        <div class="caja-gustos ${ambos ? "activo" : ""}">
          ${ambos
            ? `<p><b>✓ También vas a contar tus gustos.</b> Así tu amigo secreto tendrá más pistas.</p><button type="button" class="btn-texto" data-modo-cambio="lista">Mejor solo mis opciones</button>`
            : `<p><b>¿Quieres darle más pistas?</b> Si te late, cuéntale también tus gustos (2 minutos más). Es opcional.</p><button type="button" class="btn btn-secundario btn-chico" data-modo-cambio="ambos">Sí, agregar mis gustos</button>`}
        </div>`;
      },
      validar: () => (estado.perfil.ideas.some((i) => i && String(i.nombre || "").trim()) ? null : "Escribe por lo menos una opción de regalo.")
    },
    gustos: {
      id: "gustos",
      nombre: "Tus gustos",
      tema: "inventario",
      sello: "Inventario de gustos",
      titulo: "¿Qué te gusta?",
      intro: "Toca todo lo que te guste. Mientras más elijas, mejores pistas.",
      html: () => P.interesesGrupos.map((g) => grupoIntereses(g.id)).join("")
    },
    favoritos: {
      id: "favoritos",
      nombre: "Tus favoritos",
      tema: "cuaderno",
      sello: "Notas de campo",
      titulo: "Tus favoritos",
      intro: "Toca lo que aplique y sigue.",
      html: () => {
        const ints = estado.perfil.intereses || [];
        return `
        <fieldset class="grupo-chips"><legend>Prefiero un regalo…</legend>${chipsMulti("tiposRegalo", P.tiposRegalo, { etiqueta: "Tipo de regalo" })}</fieldset>
        <fieldset class="grupo-chips"><legend>Mi estilo es…</legend>${chipsMulti("estilos", P.estilos, { clase: "chips-compactas", etiqueta: "Estilo" })}</fieldset>
        <fieldset class="grupo-chips"><legend>Me gusta usar…</legend>${chipsMulti("favoritos.prendas", P.prendas, { clase: "chips-compactas", etiqueta: "Prendas y accesorios" })}</fieldset>
        ${ints.includes("deportes") ? campoTexto("favoritos.equipos", "¿A qué equipo le vas? ⚽", { opcional: true, placeholder: "Ej. Pumas, Diablos Rojos, Real Madrid…", max: 80 }) : ""}
        ${ints.includes("lectura") ? `<fieldset class="grupo-chips"><legend>Me gustan los libros de…</legend>${chipsMulti("favoritos.libros", P.generosLibro, { clase: "chips-compactas", etiqueta: "Géneros de libros" })}</fieldset>` : ""}`;
      }
    },
    no: {
      id: "no",
      nombre: "Lo que no",
      tema: "telegrama",
      sello: "Telegrama urgente",
      titulo: "Lo que definitivamente NO",
      intro: "Para que nadie se equivoque. Si no aplica, solo toca «Guardar».",
      html: () => `
        <fieldset class="grupo-chips"><legend>No puedo consumir o usar…</legend>${chipsMulti("restricciones", P.restricciones, { clase: "chips-no", etiqueta: "Restricciones" })}</fieldset>
        <fieldset class="grupo-chips"><legend>No me gustaría recibir…</legend>${chipsMulti("noRecibir", P.noRecibir, { clase: "chips-no", etiqueta: "No quiere recibir" })}</fieldset>`
    }
  };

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
    const pasos = pasosActivos();
    estado.paso = Math.min(estado.paso, pasos.length - 1);
    const paso = pasos[estado.paso];
    const hoja = $("#hoja");
    const total = MODOS[estado.perfil.modo] ? pasos.length - 1 : 0;
    const ultimo = estado.paso === pasos.length - 1 && !paso.sinSiguiente;

    hoja.className = "hoja tema-" + paso.tema + (direccion === "atras" ? " entrar-atras" : " entrar");
    hoja.innerHTML = `
      <div class="hoja-sello" aria-hidden="true">${esc(paso.sello)}</div>
      <p class="hoja-etapa">${estado.paso === 0 ? "Intercambio navideño 2026" : `Paso ${estado.paso} de ${total}`}</p>
      <h2 class="hoja-titulo" tabindex="-1">${esc(paso.titulo)}</h2>
      ${paso.intro ? `<p class="hoja-intro">${esc(paso.intro)}</p>` : ""}
      <div class="hoja-cuerpo">${paso.html()}</div>
      ${ultimo && !estado.modoOrg ? `<p class="nota-seguridad aviso-visible">${esc(AVISO_PRIVACIDAD)}</p>` : ""}
      <p class="mensaje" data-error role="alert"></p>`;

    // Progreso
    const pct = total ? Math.round((estado.paso / (total + 1)) * 100) : 0;
    $("[data-progreso]").style.width = Math.max(4, pct) + "%";
    $(".progreso-barra").setAttribute("aria-valuenow", pct);
    $("[data-etapa-num]").textContent = estado.paso === 0 ? "Bienvenida" : `Paso ${estado.paso} de ${total}`;
    $("[data-etapa-nombre]").textContent = estado.paso === 0 ? "¡Hola! 👋" : paso.nombre;
    $("[data-etapas]").innerHTML = total
      ? pasos.slice(1).map((x, i) => `<li class="${i + 1 < estado.paso ? "hecha" : i + 1 === estado.paso ? "actual" : ""}"><span>${i + 1}</span></li>`).join("")
      : "";

    $("[data-siguiente]").hidden = !!paso.sinSiguiente;
    $("[data-siguiente]").textContent = ultimo ? "Guardar mi expediente 🎄" : "Siguiente →";
    $("[data-siguiente]").classList.toggle("btn-final", ultimo);
    $("[data-atras]").textContent = estado.paso === 0 ? "← Inicio" : "← Atrás";

    window.scrollTo({ top: 0, behavior: "smooth" });
    const t = $(".hoja-titulo", hoja);
    if (t) t.focus({ preventScroll: true });
  }

  function siguiente() {
    const pasos = pasosActivos();
    const paso = pasos[estado.paso];
    const error = paso.validar && paso.validar();
    if (error) {
      const m = $("[data-error]");
      m.textContent = error;
      const primerCampo = $("#hoja input");
      if (primerCampo) primerCampo.focus();
      return;
    }
    guardarBorrador();
    if (estado.paso < pasos.length - 1) {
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
        if (estado.perfil.ideas.length < 3) {
          estado.perfil.ideas.push({ nombre: "", enlace: "" });
          guardarBorrador();
          pintarPaso("igual");
          const campos = $$('#hoja input[data-ruta$=".nombre"]');
          if (campos.length) campos[campos.length - 1].focus();
        }
        return;
      }
      const quitar = e.target.closest("[data-quitar-idea]");
      if (quitar) {
        estado.perfil.ideas.splice(Number(quitar.dataset.quitarIdea), 1);
        guardarBorrador();
        pintarPaso("igual");
        return;
      }
      const modo = e.target.closest("[data-modo]");
      if (modo) {
        const actual = estado.perfil.modo;
        // Si ya tenía "ambos" y vuelve a elegir "Ya sé qué quiero", se conserva.
        estado.perfil.modo = modo.dataset.modo === "lista" && actual === "ambos" ? "ambos" : modo.dataset.modo;
        estado.paso = 1;
        guardarBorrador();
        pintarPaso("adelante");
        return;
      }
      const cambio = e.target.closest("[data-modo-cambio]");
      if (cambio) {
        estado.perfil.modo = cambio.dataset.modoCambio;
        guardarBorrador();
        pintarPaso("igual");
        if (cambio.dataset.modoCambio === "ambos") S.aviso("¡Va! Después de tus opciones te preguntaremos tus gustos.");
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
      Object.keys(x[g]).forEach((k) => (x[g][k] = Array.isArray(x[g][k]) ? x[g][k] : t(x[g][k])));
    });
    const prioridades = ["encantaria", "gustaria", "gustaria"];
    x.ideas = x.modo === "gustos" ? [] : (x.ideas || [])
      .map((i) => ({ nombre: t(i.nombre), enlace: S.urlSegura(i.enlace) || "" }))
      .filter((i) => i.nombre)
      .map((i, n) => Object.assign(i, { prioridad: prioridades[n] || "gustaria" }));
    x.notaRegalo = x.modo === "gustos" ? "" : t(x.notaRegalo);
    if (!(x.intereses || []).includes("deportes")) delete x.favoritos.equipos;
    if (!(x.intereses || []).includes("lectura")) delete x.favoritos.libros;
    if (x.modo === "lista") {
      // Si eligió solo dar opciones, no se guardan gustos a medias.
      ["intereses", "estilos", "tiposRegalo", "restricciones", "noRecibir"].forEach((k) => (x[k] = []));
      ["interesesOtro", "noRecibirTexto", "ultimaPista"].forEach((k) => (x[k] = ""));
      x.favoritos = {};
    }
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
    return `Hola, ${CFG.nombreOrganizador || ""}. Este es mi expediente para el directorio del intercambio navideño (${m.perfil.apodo || m.perfil.nombre}).\n\n${m.paquete}\n`;
  }
  function enlaceCorreo(m) {
    const correo = CFG.correoOrganizador || "";
    const asunto = "Mi expediente navideño - " + (m.perfil.apodo || m.perfil.nombre);
    const completo = `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensajeParaOrganizador(m))}`;
    // Algunos programas de correo no aceptan enlaces muy largos: en ese caso el mensaje se pega (ya va copiado).
    if (completo.length <= 1900) return { url: completo, largo: false };
    const breve = "Hola. Este es mi expediente para el intercambio navideño.\n\n(Pega aquí el mensaje que se copió al tocar el botón: Ctrl + V, o mantén presionado y elige Pegar)\n";
    return { url: `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(breve)}`, largo: true };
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
    $("[data-listo]").innerHTML = `
      <div class="listo-cabeza">
        <span class="listo-avatar">${P.avatarSVG(m.perfil.avatar)}<span class="tp-emoji" aria-hidden="true">${esc(m.perfil.emoji)}</span></span>
        <p class="antetitulo">Expediente sellado</p>
        <h1 class="titulo-seccion">¡Feliz Navidad, ${esc(m.perfil.apodo || m.perfil.nombre)}! 🎄</h1>
        <p class="texto-guia">Tu expediente está listo y ya aparece en el directorio de este teléfono. Gracias por ayudar a que tu amigo secreto acierte.</p>
      </div>

      <section class="paso-envio ${m.enviado ? "enviado" : ""}" aria-labelledby="titulo-envio">
        <span class="paso-envio-num" aria-hidden="true">${m.enviado ? "✓" : "!"}</span>
        <div>
          <h2 id="titulo-envio">${m.enviado ? "Listo, ya lo enviaste" : "Último paso: envíalo por correo"}</h2>
          <p>${m.enviado
            ? `${org} lo agregará al directorio para que todos lo vean. Si cambias tus respuestas, vuelve a enviarlo.`
            : `Para que aparezca en el directorio de todos, envíalo a <b class="correo-destino">${esc(CFG.correoOrganizador || "")}</b>. Al tocar el botón se abrirá tu correo con el mensaje listo; solo presiona «Enviar».`}</p>
          <div class="botones-envio">
            ${CFG.correoOrganizador ? `<a class="btn btn-primario" data-enviar="correo" href="${esc(enlaceCorreo(m).url)}">✉ Enviar por correo</a>` : ""}
            <button type="button" class="btn btn-secundario" data-enviar="copiar">Copiar mensaje</button>
            <button type="button" class="btn btn-secundario" data-enviar="archivo">Descargar como archivo</button>
          </div>
          <p class="ayuda-envio">¿No se abrió tu correo? Toca «Copiar mensaje», abre tu correo, pégalo en un mensaje nuevo para <b>${esc(CFG.correoOrganizador || "")}</b> y envíalo. También puedes descargarlo como archivo y adjuntarlo.</p>
        </div>
      </section>

      <section class="como-consultar">
        <h2>¿Y después del sorteo?</h2>
        <p>Cuando sepas a quién te tocó, entra a este mismo enlace, busca su nombre en el directorio y abre su expediente.</p>
      </section>

      <p class="despedida">Que pases unas fiestas llenas de alegría y un muy feliz 2027. ✨</p>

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
        if (tipo === "correo") {
          // Se copia el mensaje por si el programa de correo no lo recibe completo.
          S.copiarTexto(texto);
          if (enlaceCorreo(m).largo) S.aviso("Mensaje copiado. Pégalo en el correo que se abrió y envíalo.");
          marcarEnviado(m.id);
          return; // el enlace abre el correo
        }
        if (tipo === "copiar") {
          const ok = await S.copiarTexto(texto);
          S.aviso(ok ? "Mensaje copiado. Pégalo en un correo para " + (CFG.correoOrganizador || org) + "." : "No se pudo copiar. Usa «Descargar como archivo».", ok ? "" : "error");
          if (ok) marcarEnviado(m.id);
          return;
        }
        if (tipo === "archivo") {
          const nombre = "expediente-" + S.sinAcentos(m.perfil.apodo || m.perfil.nombre || "participante").replace(/[^a-z0-9]+/g, "-") + ".txt";
          S.descargar(nombre, texto);
          S.aviso("Archivo descargado. Adjúntalo en un correo para " + (CFG.correoOrganizador || org) + ".");
          marcarEnviado(m.id);
        }
        return;
      }
      const ed = e.target.closest("[data-editar]");
      if (ed) editarMio(ed.dataset.editar);
    });
  }

  /** Expedientes anteriores sin "modo": se deduce de lo que contienen. */
  function modoDe(p) {
    if (p.modo && MODOS[p.modo]) return p.modo;
    const tieneIdeas = (p.ideas || []).some((i) => i && i.nombre);
    const tieneGustos = (p.intereses || []).length || Object.values(p.favoritos || {}).some(Boolean);
    return tieneIdeas && tieneGustos ? "ambos" : tieneIdeas ? "lista" : "gustos";
  }

  function cargarEnCuestionario(perfil, opciones) {
    const base = perfilVacio();
    estado.perfil = Object.assign(base, JSON.parse(JSON.stringify(perfil)));
    delete estado.perfil.ejemplo;
    estado.perfil.modo = modoDe(estado.perfil);
    estado.paso = 1;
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
    const desfile = $("[data-desfile]");
    if (desfile && !desfile.childElementCount) {
      desfile.innerHTML = ["reno", "santa", "muneco", "duende", "pinguino", "galleta", "oso", "estrella"].map((id, n) => `<span style="--n:${n}">${P.avatarSVG(id)}</span>`).join("");
    }
    $("[data-presupuesto]").textContent = `$${CFG.presupuestoMin || 300} a $${CFG.presupuestoMax || 400} MXN`;
    const borrador = S.local.leer(CLAVE_BORRADOR, null);
    const mios = misExpedientes();
    let html = "";
    if (borrador && borrador.perfil) {
      const total = MODOS[borrador.perfil.modo] ? MODOS[borrador.perfil.modo].length - 1 : 0;
      const et = Math.min(borrador.paso || 0, total);
      html += `<div class="aviso-papel">
        <p><b>${borrador.edicion ? "Estás editando un expediente." : "Tienes un expediente a medias."}</b> ${et ? `Vas en el paso ${et} de ${total}.` : ""}</p>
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
      if (b.edicion || b.perfil.modo) estado.perfil.modo = b.perfil.modo || modoDe(b.perfil);
      estado.paso = Math.max(0, b.paso || 0);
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
