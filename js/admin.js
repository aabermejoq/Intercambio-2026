/* =========================================================================
   PANEL DEL ORGANIZADOR
   - Los expedientes recibidos se guardan en ESTE navegador, protegidos con la contraseña del organizador.
   - "Publicar" genera datos/participantes.json, que el organizador sube a GitHub
     para que el directorio se vea igual en todos los teléfonos.
   ========================================================================= */
(function () {
  "use strict";

  const S = window.Santa;
  const P = window.Preguntas;
  const CFG = S.CFG;
  const esc = S.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const raiz = document.getElementById("admin");

  const CLAVE_BOVEDA = "santa.admin.boveda";
  const ITER_ADMIN = 250000;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  let llave = null; // CryptoKey AES de la bóveda (solo en memoria)
  let sal = null;
  let datos = null; // { participantes: [{perfil, clave, recibido}], pendientes: [...], ultimaGeneracion }
  let estadoPublicado = {}; // id -> "ok" | "pendiente" | "cambios" | "desconocido"
  let filtro = "";

  /* ------------------------------ Bóveda ------------------------------ */
  async function llaveDeContrasena(contrasena, salBytes) {
    const base = await crypto.subtle.importKey("raw", enc.encode(contrasena), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salBytes, iterations: ITER_ADMIN }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function guardarBoveda() {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, llave, enc.encode(JSON.stringify(datos)));
    const ok = S.local.guardar(CLAVE_BOVEDA, { v: 1, sal: S.aB64(sal), iv: S.aB64(iv), datos: S.aB64(ct) });
    if (!ok) S.aviso("No se pudo guardar en este navegador (¿espacio lleno o modo privado?). Exporta un respaldo.", "error");
  }
  async function abrirBoveda(contrasena) {
    const b = S.local.leer(CLAVE_BOVEDA, null);
    sal = S.deB64(b.sal);
    const k = await llaveDeContrasena(contrasena, sal);
    const plano = await crypto.subtle.decrypt({ name: "AES-GCM", iv: S.deB64(b.iv) }, k, S.deB64(b.datos));
    llave = k;
    datos = JSON.parse(dec.decode(plano));
    datos.participantes = datos.participantes || [];
    datos.pendientes = datos.pendientes || [];
  }
  async function crearBoveda(contrasena) {
    sal = crypto.getRandomValues(new Uint8Array(16));
    llave = await llaveDeContrasena(contrasena, sal);
    datos = { participantes: [], pendientes: [], ultimaGeneracion: null };
    await guardarBoveda();
  }

  /* ------------------------------ Acceso ------------------------------ */
  function pantallaAcceso() {
    const existe = !!S.local.leer(CLAVE_BOVEDA, null);
    raiz.innerHTML = `
      <div class="admin-acceso">
        <div class="consultar-tarjeta">
          <span class="sello-cera grande" aria-hidden="true">S</span>
          <p class="antetitulo" style="margin-top:12px">Acceso restringido</p>
          <h1 class="titulo-seccion">${existe ? "Oficina del organizador" : "Crea tu contraseña de organizador"}</h1>
          <p class="texto-guia">${existe ? "Escribe tu contraseña para abrir los expedientes guardados en este dispositivo." : "Se guardará solo en este navegador. Con ella se cifran los expedientes que recibas aquí."}</p>
          <form id="form-acceso" novalidate>
            <div class="campo-admin">
              <label for="clave1" class="solo-lectores">Contraseña</label>
              <input id="clave1" type="password" autocomplete="${existe ? "current-password" : "new-password"}" placeholder="Contraseña" minlength="6" required>
            </div>
            ${existe ? "" : `<div class="campo-admin"><label for="clave2" class="solo-lectores">Repite la contraseña</label><input id="clave2" type="password" autocomplete="new-password" placeholder="Repite la contraseña"></div>`}
            <button class="btn btn-primario btn-ancho" type="submit">${existe ? "Entrar" : "Crear contraseña y entrar"}</button>
            <p class="mensaje error" id="msg-acceso" role="alert"></p>
          </form>
          ${existe ? `<button type="button" class="btn-texto" id="olvide">Olvidé mi contraseña</button>` : ""}
          <p class="nota-seguridad" style="text-align:left">Esta contraseña solo evita que alguien que use este dispositivo entre a tu oficina. No es una seguridad de servidor: la aplicación no tiene servidor.</p>
        </div>
      </div>`;
    $("#clave1").focus();
    $("#form-acceso").addEventListener("submit", async (e) => {
      e.preventDefault();
      const c1 = $("#clave1").value;
      const msg = $("#msg-acceso");
      const btn = e.target.querySelector("button[type=submit]");
      if (!existe) {
        if (c1.length < 6) return (msg.textContent = "Usa por lo menos 6 caracteres.");
        if (c1 !== $("#clave2").value) return (msg.textContent = "Las contraseñas no coinciden.");
      }
      btn.disabled = true;
      btn.textContent = "Abriendo…";
      try {
        if (existe) await abrirBoveda(c1);
        else await crearBoveda(c1);
        panel();
        await procesarBandeja();
        revisarPublicado();
      } catch (err) {
        msg.textContent = "Contraseña incorrecta.";
        btn.disabled = false;
        btn.textContent = "Entrar";
      }
    });
    const olv = $("#olvide");
    if (olv)
      olv.addEventListener("click", async () => {
        const ok = await S.confirmar({
          titulo: "¿Borrar la oficina de este dispositivo?",
          mensaje: "Sin la contraseña no hay forma de recuperar los expedientes guardados aquí. Se borrarán y podrás crear una contraseña nueva. Después podrás importar un respaldo o pedir los expedientes otra vez.",
          aceptar: "Sí, borrar todo",
          peligro: true
        });
        if (ok) {
          S.local.borrar(CLAVE_BOVEDA);
          pantallaAcceso();
        }
      });
  }

  /* ------------------------------ Utilidades ------------------------------ */
  function completitud(p) {
    const has = (v) => (Array.isArray(v) ? v.filter((x) => x && String(x).trim()).length > 0 : v && String(v).trim());
    const o = p.obsesiones || {};
    const d = p.deseos || {};
    const f = p.favoritos || {};
    const checks = [
      has(p.nombre) || has(p.apodo), has(p.frase) || has(p.palabras), has(p.personalidad), has(p.intereses),
      has(Object.values(f)), has(Object.values(o)), has(p.estilos), has(p.coloresFav) || has(p.coloresNo),
      has(Object.values(d)) || has((p.ideas || []).map((i) => i.nombre)), has(p.tiposRegalo) || has(p.formato) || has(p.sorpresas),
      has(p.aromas) || has(p.restricciones) || has(p.restriccionesTexto) || has(p.noRecibir) || has(p.noRecibirTexto), has(p.ultimaPista)
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }
  const nombreDe = (p) => (p.apodo && p.nombre && p.apodo !== p.nombre ? `${p.nombre} (${p.apodo})` : p.nombre || p.apodo || "Sin nombre");
  function fechaArchivo() {
    const d = new Date();
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`;
  }
  const buscar = (id) => datos.participantes.find((x) => x.perfil.id === id);

  /**
   * Agrega o actualiza expedientes.
   * - Nuevo: se agrega.
   * - Ya existe y trae la misma llave de edición (o viene de esta oficina): se actualiza si es más reciente.
   * - Ya existe pero sin llave o con otra llave: queda en "Cambios por revisar".
   */
  async function integrar(lista, confiable) {
    const r = { nuevos: 0, actualizados: 0, iguales: 0, rechazados: 0, revisar: 0 };
    for (const x of lista) {
      const perfil = x && x.perfil;
      if (!perfil || typeof perfil !== "object" || !perfil.id || !(perfil.nombre || perfil.apodo)) {
        r.rechazados++;
        continue;
      }
      const clave = x.clave || "";
      const previo = buscar(perfil.id);
      const ahora = new Date().toISOString();
      if (!previo) {
        datos.participantes.push({ perfil, clave, recibido: x.recibido || ahora });
        r.nuevos++;
        continue;
      }
      const masNuevo = (perfil.actualizado || "") > (previo.perfil.actualizado || "");
      const autorizado = confiable || (!!clave && (!previo.clave || clave === previo.clave));
      if (!masNuevo) {
        r.iguales++;
      } else if (autorizado) {
        previo.perfil = perfil;
        if (!previo.clave && clave) previo.clave = clave;
        previo.recibido = ahora;
        r.actualizados++;
      } else {
        datos.pendientes = datos.pendientes.filter((y) => y.perfil.id !== perfil.id);
        datos.pendientes.push({ perfil, clave, recibido: ahora });
        r.revisar++;
      }
    }
    await guardarBoveda();
    return r;
  }
  function textoResumen(r, errores) {
    const partes = [];
    if (r.nuevos) partes.push(`${r.nuevos} nuevo${r.nuevos === 1 ? "" : "s"}`);
    if (r.actualizados) partes.push(`${r.actualizados} actualizado${r.actualizados === 1 ? "" : "s"}`);
    if (r.iguales) partes.push(`${r.iguales} sin cambios`);
    if (r.revisar) partes.push(`${r.revisar} por revisar (ver «Cambios por revisar»)`);
    if (r.rechazados || errores) partes.push(`${(r.rechazados || 0) + (errores || 0)} con error`);
    return partes.length ? "Resultado: " + partes.join(", ") + "." : "No se encontró ningún expediente en ese texto.";
  }

  /** Expedientes que el organizador creó o corrigió en la app desde este mismo navegador. */
  async function procesarBandeja() {
    if (!datos) return;
    const bandeja = S.local.leer("santa.bandeja", []);
    if (!bandeja.length) return;
    S.local.borrar("santa.bandeja");
    const lista = bandeja.map((b) => ({ perfil: b.perfil, clave: (buscar(b.perfil.id) || {}).clave || b.clave || "" }));
    const r = await integrar(lista, true);
    S.aviso(textoResumen(r));
    pintarTodo();
    revisarPublicado();
  }

  /* ------------------------------ Estado de publicación ------------------------------ */
  async function revisarPublicado() {
    const estadoEl = $("#estado-publicado");
    if (estadoEl) estadoEl.textContent = "Revisando el directorio publicado…";
    let pub;
    try {
      pub = await S.leerPublicado();
    } catch (e) {
      estadoPublicado = {};
      datos.participantes.forEach((x) => (estadoPublicado[x.perfil.id] = "desconocido"));
      if (estadoEl) estadoEl.textContent = "No se pudo leer el directorio publicado (¿sin conexión o abriste el archivo directamente en la computadora?).";
      pintarTodo();
      return;
    }
    const porId = new Map(pub.participantes.map((p) => [p.id, p]));
    estadoPublicado = {};
    for (const x of datos.participantes) {
      const p = porId.get(x.perfil.id);
      estadoPublicado[x.perfil.id] = !p ? "pendiente" : (p.actualizado || "") >= (x.perfil.actualizado || "") ? "ok" : "cambios";
    }
    const ajenos = pub.participantes.filter((p) => !buscar(p.id)).length;
    if (estadoEl)
      estadoEl.textContent = `El directorio publicado tiene ${pub.participantes.length} expediente${pub.participantes.length === 1 ? "" : "s"}${pub.actualizado ? " (generado el " + S.fechaLegible(pub.actualizado) + ")" : ""}.${ajenos ? ` ${ajenos} no están en esta oficina (por ejemplo, los de ejemplo); desaparecerán cuando publiques.` : ""}`;
    pintarTodo();
  }

  /* ------------------------------ Panel principal ------------------------------ */
  function panel() {
    raiz.innerHTML = `
      <div class="admin-cabeza">
        <div>
          <p class="antetitulo">Departamento de Regalos · Solo personal autorizado</p>
          <h1 class="titulo-seccion">Oficina del organizador</h1>
        </div>
        <button type="button" class="btn btn-secundario btn-chico" id="cerrar">Cerrar la oficina</button>
      </div>

      <div class="admin-stats" id="stats"></div>

      <section class="admin-panel">
        <h2>1. Recibir expedientes</h2>
        <p>Copia el texto de cada correo que recibas y pégalo aquí (puedes pegar varios correos juntos). Si te mandaron un archivo adjunto .txt, usa «Cargar archivos».</p>
        <label for="paquetes" class="solo-lectores">Mensajes con expedientes</label>
        <textarea id="paquetes" placeholder="Hola… EXPSANTA3.… .FIN"></textarea>
        <div class="admin-acciones">
          <button type="button" class="btn btn-primario btn-chico" id="agregar">Agregar expedientes</button>
          <label class="btn btn-secundario btn-chico" for="archivos-paquete">Cargar archivos (.txt)</label>
          <input id="archivos-paquete" type="file" accept=".txt,text/plain" multiple hidden>
        </div>
        <p class="mensaje" id="msg-paquetes" role="status"></p>
      </section>

      <section class="admin-panel" id="panel-revisar" hidden></section>

      <section class="admin-panel">
        <h2>2. Participantes</h2>
        <div class="admin-acciones" style="margin-bottom:12px">
          <button type="button" class="btn btn-secundario btn-chico" id="nuevo">＋ Llenar un expediente por alguien</button>
        </div>
        <label for="buscar" class="solo-lectores">Buscar por nombre</label>
        <input id="buscar" class="buscador" type="search" placeholder="Buscar por nombre…" value="${esc(filtro)}">
        <div class="tabla-envoltura" id="tabla"></div>
      </section>

      <section class="admin-panel">
        <h2>3. Publicar el directorio</h2>
        <p>Para que todos vean los expedientes nuevos o corregidos, descarga el archivo y súbelo a tu repositorio de GitHub en la carpeta <b>datos</b>, reemplazando el anterior.</p>
        <div class="admin-acciones">
          <button type="button" class="btn btn-primario btn-chico" id="generar">Descargar participantes.json</button>
          ${CFG.repositorioGithub ? `<a class="btn btn-secundario btn-chico" target="_blank" rel="noopener" href="https://github.com/${esc(CFG.repositorioGithub)}/upload/main/datos">Abrir la carpeta de subida en GitHub ↗</a>` : ""}
          <button type="button" class="btn btn-secundario btn-chico" id="revisar">Volver a revisar lo publicado</button>
        </div>
        <ol class="pasos-publicar">
          <li>Toca <b>«Descargar participantes.json»</b>.</li>
          <li>En GitHub, entra a tu repositorio → carpeta <b>datos</b> → <b>Add file</b> → <b>Upload files</b>.</li>
          <li>Arrastra el archivo <b>participantes.json</b> (debe llamarse exactamente así) y presiona <b>Commit changes</b>.</li>
          <li>Espera de 1 a 3 minutos y toca <b>«Volver a revisar lo publicado»</b>: todos deben decir «Publicado».</li>
        </ol>
        <p class="mensaje" id="estado-publicado" role="status"></p>
      </section>

      <section class="admin-panel">
        <h2>4. Respaldo y exportación</h2>
        <p>Exporta un respaldo después de cada sesión. Guárdalo en un lugar privado: incluye las llaves de edición y no debe subirse a GitHub.</p>
        <div class="admin-acciones">
          <button type="button" class="btn btn-secundario btn-chico" id="respaldo">Exportar respaldo</button>
          <button type="button" class="btn btn-secundario btn-chico" id="csv">Exportar a Excel (CSV)</button>
          <label class="btn btn-secundario btn-chico" for="archivo-respaldo">Importar respaldo</label>
          <input id="archivo-respaldo" type="file" accept=".json,application/json" hidden>
        </div>
        <p class="mensaje" id="msg-respaldo" role="status"></p>
      </section>

      <section class="admin-panel">
        <h2>5. Ajustes</h2>
        <div class="admin-acciones">
          <button type="button" class="btn btn-secundario btn-chico" id="borrar-todo">Borrar todos los datos de este dispositivo</button>
        </div>
        <p class="nota-seguridad">El número de participantes y los demás textos se cambian en <b>js/config.js</b>.</p>
      </section>`;
    pintarTodo();
    enlazar();
  }

  function pintarTodo() {
    pintarStats();
    pintarRevisar();
    pintarTabla();
  }

  function pintarStats() {
    const el = $("#stats");
    if (!el) return;
    const total = datos.participantes.length;
    const completos = datos.participantes.filter((x) => x.perfil.completado).length;
    const publicados = datos.participantes.filter((x) => estadoPublicado[x.perfil.id] === "ok").length;
    const pendientes = datos.participantes.filter((x) => ["pendiente", "cambios"].includes(estadoPublicado[x.perfil.id])).length;
    const esperados = CFG.participantesEsperados;
    el.innerHTML = `
      <div class="stat"><b>${completos}${esperados ? `<small style="font-size:18px"> de ${esperados}</small>` : ""}</b><span>Perfiles completados</span></div>
      <div class="stat"><b>${publicados}</b><span>Publicados</span></div>
      <div class="stat ${pendientes ? "alerta" : ""}"><b>${pendientes}</b><span>Pendientes de publicar</span></div>
      <div class="stat ${datos.pendientes.length ? "alerta" : ""}"><b>${datos.pendientes.length}</b><span>Cambios por revisar</span></div>
      ${esperados && esperados > total ? `<div class="stat"><b>${esperados - total}</b><span>Faltan por recibir</span></div>` : ""}`;
  }

  function pintarRevisar() {
    const el = $("#panel-revisar");
    if (!el) return;
    el.hidden = !datos.pendientes.length;
    if (!datos.pendientes.length) return (el.innerHTML = "");
    el.innerHTML = `<h2>Cambios por revisar</h2>
      <p>Alguien mandó cambios a un expediente desde otro teléfono. Revísalos y acéptalos solo si vienen de la persona correcta.</p>
      <div class="tabla-envoltura"><table class="tabla"><tbody>${datos.pendientes
        .map(
          (x) => `<tr><td><b>${esc(nombreDe(x.perfil))}</b><br><small>Recibido ${esc(S.fechaLegible(x.recibido))}</small></td>
          <td><div class="acciones-fila">
            <button type="button" class="btn btn-secundario" data-ver-pend="${esc(x.perfil.id)}">Ver cambios</button>
            <button type="button" class="btn btn-primario" data-aceptar="${esc(x.perfil.id)}">Aceptar</button>
            <button type="button" class="btn btn-secundario" data-descartar="${esc(x.perfil.id)}">Descartar</button>
          </div></td></tr>`
        )
        .join("")}</tbody></table></div>`;
  }

  function pintarTabla() {
    const el = $("#tabla");
    if (!el) return;
    if (!datos.participantes.length) {
      el.innerHTML = `<p class="vacio">Todavía no hay expedientes. Cuando lleguen los correos, pega su texto en la sección 1.</p>`;
      return;
    }
    const f = S.sinAcentos(filtro);
    const nombres = {};
    datos.participantes.forEach((x) => {
      const n = S.sinAcentos(x.perfil.nombre || x.perfil.apodo).trim();
      nombres[n] = (nombres[n] || 0) + 1;
    });
    const filas = datos.participantes
      .filter((x) => !f || S.sinAcentos(nombreDe(x.perfil)).includes(f))
      .sort((a, b) => nombreDe(a.perfil).localeCompare(nombreDe(b.perfil), "es"));
    if (!filas.length) {
      el.innerHTML = `<p class="vacio">Nadie coincide con «${esc(filtro)}».</p>`;
      return;
    }
    const etiqueta = {
      ok: '<span class="estado estado-ok">Publicado</span>',
      pendiente: '<span class="estado estado-pendiente">Sin publicar</span>',
      cambios: '<span class="estado estado-pendiente">Cambios sin publicar</span>',
      desconocido: '<span class="estado estado-desconocido">Sin revisar</span>'
    };
    el.innerHTML = `<table class="tabla">
      <thead><tr><th></th><th>Participante</th><th>Avance</th><th>Recibido</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${filas
        .map((x) => {
          const dup = nombres[S.sinAcentos(x.perfil.nombre || x.perfil.apodo).trim()] > 1;
          return `<tr>
          <td><span class="aviso-avatar">${P.avatarSVG(x.perfil.avatar)}</span></td>
          <td><b>${esc(nombreDe(x.perfil))}</b> ${esc(x.perfil.emoji || "")}${dup ? ' <span class="estado estado-pendiente" title="Hay otro expediente con el mismo nombre">¿Duplicado?</span>' : ""}</td>
          <td>${completitud(x.perfil)}%</td>
          <td>${esc(S.fechaLegible(x.recibido))}</td>
          <td>${etiqueta[estadoPublicado[x.perfil.id] || "desconocido"]}</td>
          <td><div class="acciones-fila">
            <button type="button" class="btn btn-secundario" data-ver="${esc(x.perfil.id)}">Ver</button>
            <button type="button" class="btn btn-secundario" data-editar="${esc(x.perfil.id)}">Editar</button>
            <button type="button" class="btn btn-secundario" data-eliminar="${esc(x.perfil.id)}" style="color:var(--cereza);border-color:var(--cereza)">Eliminar</button>
          </div></td></tr>`;
        })
        .join("")}</tbody></table>`;
  }

  function verPerfil(perfil) {
    const fondo = document.createElement("div");
    fondo.className = "modal-fondo";
    fondo.innerHTML = `<div class="modal modal-ancho" role="dialog" aria-modal="true" aria-label="Expediente de ${esc(nombreDe(perfil))}">
      <div style="display:flex;justify-content:flex-end;margin-bottom:6px"><button type="button" class="btn btn-secundario btn-chico" data-cerrar>Cerrar ✕</button></div>
      ${window.VistaExpediente.render(perfil, { sinSugerencias: true })}
    </div>`;
    document.body.appendChild(fondo);
    const cerrar = () => {
      fondo.remove();
      document.removeEventListener("keydown", tecla);
    };
    const tecla = (e) => e.key === "Escape" && cerrar();
    document.addEventListener("keydown", tecla);
    fondo.addEventListener("click", (e) => {
      if (e.target === fondo || e.target.closest("[data-cerrar]")) cerrar();
    });
    $("[data-cerrar]", fondo).focus();
  }

  /** Abre el cuestionario de la app (en otra pestaña) para llenar o corregir un expediente. */
  function abrirEditor(x) {
    S.local.guardar("santa.borrador.org", x ? { perfil: x.perfil, paso: 1, clave: x.clave || "", edicion: true } : null);
    if (!x) S.local.borrar("santa.borrador.org");
    window.open("./#crear-org", "_blank");
    S.aviso("Se abrió el cuestionario en otra pestaña. Al terminar, el expediente aparecerá aquí.");
  }

  /* ------------------------------ Exportaciones ------------------------------ */
  function csv() {
    const L = (arr, g) => (arr || []).map((id) => P.etiqueta(g, id)).join("; ");
    const F = (v, g) => (Array.isArray(v) ? L(v, g) : v || "");
    const o = (x) => x.perfil.obsesiones || {};
    const fv = (x) => x.perfil.favoritos || {};
    const d = (x) => x.perfil.deseos || {};
    const cols = [
      ["Nombre", (x) => x.perfil.nombre], ["Apodo", (x) => x.perfil.apodo], ["Emoji", (x) => x.perfil.emoji], ["Descripción", (x) => x.perfil.frase],
      ["Tres palabras", (x) => (x.perfil.palabras || []).filter(Boolean).join(", ")], ["Personalidad", (x) => L(x.perfil.personalidad, "personalidad")],
      ["Intereses", (x) => L(x.perfil.intereses, "interes")], ["Otros intereses", (x) => x.perfil.interesesOtro],
      ["Modo", (x) => ({ lista: "Opciones de regalo", gustos: "Gustos", ambos: "Opciones y gustos" })[x.perfil.modo] || ""],
      ["Opción 1", (x) => ((x.perfil.ideas || [])[0] || {}).nombre], ["Opción 2", (x) => ((x.perfil.ideas || [])[1] || {}).nombre], ["Opción 3", (x) => ((x.perfil.ideas || [])[2] || {}).nombre],
      ["Detalle de las opciones", (x) => x.perfil.notaRegalo],
      ["Equipo", (x) => F(fv(x).equipos, "equipo")],
      ["Prendas y accesorios", (x) => F(fv(x).prendas, "prenda")], ["Libros", (x) => F(fv(x).libros, "libro")],
      ["Compra aunque no lo necesite", (x) => o(x).comprar], ["Tienda favorita", (x) => o(x).tienda], ["Tema que le emociona", (x) => o(x).tema],
      ["Producto que recomienda", (x) => o(x).recomiendas], ["Pequeño lujo", (x) => o(x).lujo], ["Le alegra el día", (x) => o(x).alegra],
      ["Estilo", (x) => L(x.perfil.estilos, "estilo")], ["Colores favoritos", (x) => L(x.perfil.coloresFav, "color")], ["Colores que no le gustan", (x) => L(x.perfil.coloresNo, "color")],
      ["Lleva tiempo queriendo", (x) => d(x).tiempo], ["Le sería útil", (x) => d(x).util], ["Nunca se compraría", (x) => d(x).nunca],
      ["Lista de deseos", (x) => (x.perfil.ideas || []).map((i) => `${i.nombre} [${P.etiqueta("prioridad", i.prioridad)}]${i.enlace ? " " + i.enlace : ""}`).join(" | ")],
      ["Tipo de regalo", (x) => L(x.perfil.tiposRegalo, "tipo")], ["Uno o varios", (x) => (x.perfil.formato ? P.etiqueta("formato", x.perfil.formato) : "")],
      ["Sorpresas", (x) => (x.perfil.sorpresas ? P.etiqueta("sorpresa", x.perfil.sorpresas) : "")], ["Aromas", (x) => L(x.perfil.aromas, "aroma")],
      ["Restricciones", (x) => [L(x.perfil.restricciones, "restriccion"), x.perfil.restriccionesTexto].filter(Boolean).join(". ")],
      ["No quiere recibir", (x) => [L(x.perfil.noRecibir, "no"), x.perfil.noRecibirTexto].filter(Boolean).join(". ")], ["Ya tiene", (x) => x.perfil.yaTengo],
      ["Última pista", (x) => x.perfil.ultimaPista], ["Avance", (x) => completitud(x.perfil) + "%"], ["Recibido", (x) => x.recibido]
    ];
    const celda = (v) => {
      let t = String(v == null ? "" : v);
      if (/^[=+\-@]/.test(t)) t = "'" + t;
      return '"' + t.replace(/"/g, '""') + '"';
    };
    const filas = [cols.map((c) => celda(c[0])).join(",")].concat(datos.participantes.map((x) => cols.map((c) => celda(c[1](x))).join(",")));
    S.descargar(`participantes-santa-${fechaArchivo()}.csv`, "﻿" + filas.join("\r\n"), "text/csv;charset=utf-8");
  }
  function respaldo() {
    const obj = { formato: "respaldo-directorio-santa", version: 2, exportado: new Date().toISOString(), participantes: datos.participantes, pendientes: datos.pendientes };
    S.descargar(`respaldo-santa-${fechaArchivo()}.json`, JSON.stringify(obj, null, 2), "application/json");
  }
  async function generarPublico() {
    const lista = datos.participantes
      .map((x) => x.perfil)
      .sort((a, b) => (a.apodo || a.nombre || "").localeCompare(b.apodo || b.nombre || "", "es"));
    const ahora = new Date().toISOString();
    S.descargar("participantes.json", JSON.stringify({ formato: "directorio-santa", version: 2, actualizado: ahora, participantes: lista }, null, 1), "application/json");
    datos.ultimaGeneracion = ahora;
    await guardarBoveda();
    S.aviso("Archivo listo. Ahora súbelo a la carpeta «datos» de GitHub.");
  }

  /* ------------------------------ Eventos ------------------------------ */
  async function recibirTexto(texto) {
    const { validos, errores } = await S.leerPaquetes(texto);
    const r = await integrar(validos, false);
    const msg = $("#msg-paquetes");
    msg.className = "mensaje" + (validos.length ? "" : " error");
    msg.textContent = textoResumen(r, errores);
    pintarTodo();
    revisarPublicado();
    return validos.length;
  }

  function enlazar() {
    $("#cerrar").addEventListener("click", () => {
      llave = null;
      datos = null;
      pantallaAcceso();
    });
    $("#agregar").addEventListener("click", async () => {
      if (await recibirTexto($("#paquetes").value)) $("#paquetes").value = "";
    });
    $("#archivos-paquete").addEventListener("change", async (e) => {
      let texto = "";
      for (const f of e.target.files) texto += "\n" + (await f.text());
      e.target.value = "";
      await recibirTexto(texto);
    });
    $("#buscar").addEventListener("input", (e) => {
      filtro = e.target.value;
      pintarTabla();
    });
    $("#nuevo").addEventListener("click", () => abrirEditor(null));
    $("#panel-revisar").addEventListener("click", async (e) => {
      const ver = e.target.closest("[data-ver-pend]");
      if (ver) return verPerfil(datos.pendientes.find((x) => x.perfil.id === ver.dataset.verPend).perfil);
      const ac = e.target.closest("[data-aceptar]");
      const de = e.target.closest("[data-descartar]");
      const id = (ac || de || {}).dataset ? (ac || de).dataset.aceptar || (ac || de).dataset.descartar : null;
      if (!id) return;
      const pend = datos.pendientes.find((x) => x.perfil.id === id);
      datos.pendientes = datos.pendientes.filter((x) => x.perfil.id !== id);
      if (ac) {
        const previo = buscar(id);
        if (previo) {
          previo.perfil = pend.perfil;
          previo.recibido = pend.recibido;
        } else datos.participantes.push({ perfil: pend.perfil, clave: pend.clave, recibido: pend.recibido });
        S.aviso("Cambios aceptados.");
      } else S.aviso("Cambios descartados.");
      await guardarBoveda();
      pintarTodo();
      revisarPublicado();
    });
    $("#tabla").addEventListener("click", async (e) => {
      const ver = e.target.closest("[data-ver]");
      if (ver) return verPerfil(buscar(ver.dataset.ver).perfil);
      const ed = e.target.closest("[data-editar]");
      if (ed) return abrirEditor(buscar(ed.dataset.editar));
      const el = e.target.closest("[data-eliminar]");
      if (el) {
        const x = buscar(el.dataset.eliminar);
        const ok = await S.confirmar({
          titulo: "¿Eliminar este expediente?",
          mensaje: `Se borrará el expediente de ${nombreDe(x.perfil)} de esta oficina. Seguirá en el directorio publicado hasta que vuelvas a publicar.`,
          aceptar: "Sí, eliminar",
          peligro: true
        });
        if (ok) {
          datos.participantes = datos.participantes.filter((y) => y !== x);
          await guardarBoveda();
          pintarTodo();
          S.aviso("Expediente eliminado.");
        }
      }
    });
    $("#generar").addEventListener("click", generarPublico);
    $("#revisar").addEventListener("click", revisarPublicado);
    $("#csv").addEventListener("click", csv);
    $("#respaldo").addEventListener("click", respaldo);
    $("#archivo-respaldo").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      const msg = $("#msg-respaldo");
      if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        if (obj.formato === "directorio-santa") throw new Error("publico");
        if (obj.formato !== "respaldo-directorio-santa" || !Array.isArray(obj.participantes)) throw new Error("formato");
        const r = await integrar(obj.participantes, true);
        msg.className = "mensaje";
        msg.textContent = textoResumen(r);
        pintarTodo();
        revisarPublicado();
      } catch (err) {
        msg.className = "mensaje error";
        msg.textContent =
          err.message === "publico"
            ? "Ese es el directorio publicado, no un respaldo. Para importar usa un respaldo exportado desde esta oficina."
            : "Ese archivo no es un respaldo válido del Expediente Secreto de Santa.";
      }
    });
    $("#borrar-todo").addEventListener("click", async () => {
      const ok = await S.confirmar({
        titulo: "¿Borrar todos los datos de este dispositivo?",
        mensaje: "Se eliminarán la contraseña y todos los expedientes guardados en esta oficina. El directorio publicado en GitHub no cambia. Exporta un respaldo antes.",
        aceptar: "Sí, borrar todo",
        peligro: true
      });
      if (ok) {
        S.local.borrar(CLAVE_BOVEDA);
        llave = null;
        datos = null;
        pantallaAcceso();
        S.aviso("Se borraron los datos de este dispositivo.");
      }
    });
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "santa.bandeja" && datos) procesarBandeja();
  });
  window.addEventListener("focus", () => datos && procesarBandeja());

  if (!window.crypto || !crypto.subtle) {
    raiz.innerHTML = '<p class="vacio">Abre el panel en una versión reciente de Chrome, Safari, Firefox o Edge, desde la dirección https de tu sitio.</p>';
    return;
  }
  pantallaAcceso();
})();
