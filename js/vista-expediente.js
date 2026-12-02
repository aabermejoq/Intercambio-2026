/* =========================================================================
   VISTA DEL EXPEDIENTE CONFIDENCIAL + IDEAS DE REGALO
   Compartida por la consulta pública y el panel del organizador.
   ========================================================================= */
(function () {
  "use strict";

  const P = window.Preguntas;
  const S = window.Santa;
  const { CATEGORIAS_CATALOGO } = window.CatalogoRegalos;
  const esc = S.esc;
  const lista = (a) => (Array.isArray(a) ? a : []);
  const sinPunto = (t) => String(t || "").trim().replace(/[.\s]+$/, "");

  function chips(ids, grupo, clase) {
    const vistos = new Set();
    return lista(ids)
      .map((id) => ({ l: P.etiqueta(grupo, id), ic: (P.mapa[grupo + ":" + id] || {}).icono || "" }))
      .filter((x) => (vistos.has(x.l) ? false : vistos.add(x.l)))
      .map((x) => `<span class="ficha-chip ${clase || ""}">${x.ic ? `<span aria-hidden="true">${x.ic}</span> ` : ""}${esc(x.l)}</span>`)
      .join("");
  }
  /** Favoritos: listas de opciones (versión actual) o texto libre (expedientes anteriores). */
  function fav(v, grupo) {
    if (Array.isArray(v)) return v.length ? `<div class="chips-linea">${chips(v, grupo)}</div>` : "";
    return v && String(v).trim() ? `<p class="exp-texto">${esc(v)}</p>` : "";
  }

  function seccion(titulo, contenido, clase) {
    if (!contenido) return "";
    return `<section class="exp-seccion ${clase || ""}"><h3 class="exp-subtitulo">${esc(titulo)}</h3>${contenido}</section>`;
  }

  function qa(pares) {
    const filas = pares.filter(([, r]) => r && String(r).trim());
    if (!filas.length) return "";
    return `<dl class="exp-qa">${filas.map(([p, r]) => `<dt>${esc(p)}</dt><dd>${esc(r)}</dd>`).join("")}</dl>`;
  }

  function swatches(ids) {
    return ids
      .map((id) => {
        const c = P.mapa["color:" + id];
        if (!c) return "";
        return `<span class="swatch-mini"><i style="background:${c.hex}"></i>${esc(c.label)}</span>`;
      })
      .join("");
  }

  function texto(t) {
    return t && String(t).trim() ? `<p class="exp-texto">${esc(t)}</p>` : "";
  }

  /** Tarjeta del directorio. */
  function tarjeta(p, extra) {
    extra = extra || {};
    const intereses = [...new Set(lista(p.intereses).map((id) => P.etiqueta("interes", id)))].slice(0, 4);
    const palabras = lista(p.palabras).filter((x) => x && x.trim());
    const top = [...new Set(lista(p.intereses).map((id) => P.etiqueta("interes", id).toLowerCase()))].slice(0, 3);
    const desc = p.frase || (palabras.length ? palabras.join(" · ") : top.length ? "Le encanta: " + window.Sugerencias.unir(top) : "");
    const nIdeas = lista(p.ideas).filter((i) => i && i.nombre).length;
    const etiquetaModo = nIdeas ? `🎁 Dejó ${nIdeas === 1 ? "una opción" : nIdeas + " opciones"} de regalo` : "✨ Quiere que lo sorprendan";
    return `<a class="tarjeta-persona" href="#p/${esc(p.id)}" data-nombre="${esc(S.sinAcentos([p.apodo, p.nombre, ...intereses].join(" ")))}">
      ${extra.insignia ? `<span class="insignia-persona">${esc(extra.insignia)}</span>` : ""}
      <span class="tp-avatar">${P.avatarSVG(p.avatar)}<span class="tp-emoji" aria-hidden="true">${esc(p.emoji || "🎁")}</span></span>
      <span class="tp-nombre">${esc(p.apodo || p.nombre || "Participante")}</span>
      ${p.nombre && p.apodo && p.nombre !== p.apodo ? `<span class="tp-real">${esc(p.nombre)}</span>` : ""}
      ${desc ? `<span class="tp-desc">${esc(desc)}</span>` : ""}
      <span class="tp-modo">${esc(etiquetaModo)}</span>
      ${intereses.length ? `<span class="tp-intereses">${intereses.map((i) => `<span>${esc(i)}</span>`).join("")}</span>` : ""}
      <span class="tp-ver">Ver su expediente →</span>
    </a>`;
  }

  function render(perfil, opciones) {
    opciones = opciones || {};
    const p = perfil || {};
    const intereses = lista(p.intereses);
    const enGrupo = (gid) => intereses.filter((id) => (P.grupoDeInteres(id) || {}).id === gid);
    const comida = enGrupo("comida");
    const hobbies = enGrupo("hobbies");
    const principales = intereses.filter((id) => !comida.includes(id) && !hobbies.includes(id));
    const fv = p.favoritos || {};
    const deseos = p.deseos || {};
    const obs = p.obsesiones || {};
    const pistas = window.Sugerencias.pistasClave(p);
    const apodo = p.apodo || p.nombre || "Participante";

    const ideas = lista(p.ideas).filter((i) => i && i.nombre);
    const soloLista = p.modo === "lista" || (!p.modo && ideas.length && !intereses.length);
    const opcionesRegalo = ideas.length
      ? `<section class="opciones-regalo" aria-labelledby="titulo-opciones">
          <p class="pistas-antetitulo">${soloLista ? "Ya sabe qué quiere" : "Lo que más le gustaría"}</p>
          <h3 id="titulo-opciones">${ideas.length > 1 ? "Sus opciones de regalo" : "Su regalo ideal"}</h3>
          <ol class="opciones-lista">${ideas
            .map((i, n) => {
              const url = i.enlace ? S.urlSegura(i.enlace) : null;
              return `<li class="opcion-regalo"><span class="opcion-num" aria-hidden="true">${n + 1}</span><div>
                <strong>${esc(i.nombre)}</strong>${n === 0 && ideas.length > 1 ? '<span class="opcion-fav">La que más le gustaría</span>' : ""}
                ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow" class="enlace-ref">Ver referencia ↗</a>` : ""}
              </div></li>`;
            })
            .join("")}</ol>
          ${p.notaRegalo ? `<p class="opciones-nota"><b>Detalle:</b> ${esc(p.notaRegalo)}</p>` : ""}
          <p class="opciones-pie">${ideas.length > 1 ? "Elige la que prefieras" : "Ese es su regalo ideal"}, de $${S.CFG.presupuestoMin || 300} a $${S.CFG.presupuestoMax || 400}.</p>
        </section>`
      : "";
    const wishlist = "";
    const deseosQA = qa([
      ["Lleva tiempo queriendo comprar", deseos.tiempo],
      ["Le sería especialmente útil", deseos.util],
      ["Nunca se lo compraría, pero le encantaría recibirlo", deseos.nunca]
    ]);

    const leGusta = [
      principales.length ? `<div class="chips-linea">${chips(principales, "interes")}</div>` : "",
      comida.length ? `<p class="mini-titulo">Comidas y bebidas</p><div class="chips-linea">${chips(comida, "interes")}</div>` : "",
      p.interesesOtro ? `<p class="mini-titulo">También le gusta</p>${texto(p.interesesOtro)}` : "",
      lista(p.estilos).length ? `<p class="mini-titulo">Su estilo</p><div class="estilos-linea">${lista(p.estilos).map((id) => { const e = P.mapa["estilo:" + id]; return e ? `<span class="estilo-mini">${e.svg}<b>${esc(e.label)}</b></span>` : ""; }).join("")}</div>` : "",
      lista(p.coloresFav).length ? `<p class="mini-titulo">Colores favoritos</p><div class="swatches-linea">${swatches(p.coloresFav)}</div>` : ""
    ].join("");

    const noGusta = [
      lista(p.noRecibir).length ? `<div class="chips-linea">${chips(p.noRecibir, "no", "chip-no")}</div>` : "",
      p.noRecibirTexto ? `<p class="nota-mano">${esc(p.noRecibirTexto)}</p>` : "",
      p.yaTengo ? `<p><strong>Ya tiene y no quiere repetir:</strong> ${esc(p.yaTengo)}</p>` : "",
      lista(p.coloresNo).length ? `<p class="mini-titulo">Colores que no le gustan</p><div class="swatches-linea">${swatches(p.coloresNo)}</div>` : ""
    ].join("");

    const preferencias = [
      qa([
        ["Tipo de regalo que prefiere", lista(p.tiposRegalo).map((t) => P.etiqueta("tipo", t)).join(", ")],
        ["¿Uno o varios?", p.formato ? P.etiqueta("formato", p.formato) : ""],
        ["¿Le gustan las sorpresas?", p.sorpresas ? P.etiqueta("sorpresa", p.sorpresas) : ""],
        ["Aromas favoritos", lista(p.aromas).map((a) => P.etiqueta("aroma", a)).join(", ")]
      ]),
      lista(p.restricciones).length ? `<p class="mini-titulo">Restricciones</p><div class="chips-linea">${chips(p.restricciones, "restriccion", "chip-alerta")}</div>` : "",
      p.restriccionesTexto ? texto(p.restriccionesTexto) : ""
    ].join("");

    const obsesiones = qa([
      ["Le encanta comprar aunque no lo necesite", obs.comprar],
      ["Tienda que podría recorrer durante horas", obs.tienda],
      ["Tema que le emociona demasiado", obs.tema],
      ["Producto que siempre recomienda", obs.recomiendas],
      ["Su pequeño lujo", obs.lujo],
      ["Lo que le alegra un día complicado", obs.alegra]
    ]);

    const palabras = lista(p.palabras).filter((x) => x && x.trim());

    return `
    <article class="expediente">
      <div class="exp-pestana">Expediente de <b>${esc(apodo)}</b></div>
      <div class="exp-hoja">
        <div class="sello-confidencial" aria-hidden="true">Polo Norte</div>
        <header class="exp-encabezado exp-con-avatar">
          <span class="exp-avatar">${P.avatarSVG(p.avatar)}<span class="tp-emoji" aria-hidden="true">${esc(p.emoji || "🎁")}</span></span>
          <div>
            <p class="exp-depto">Departamento de Regalos del Polo Norte · Navidad 2026</p>
            <h2 class="exp-nombre">${esc(apodo)}</h2>
            ${p.nombre && p.apodo && p.nombre !== p.apodo ? `<p class="exp-nombre-real">${esc(p.nombre)}</p>` : ""}
            ${p.frase ? `<p class="exp-frase">${esc(p.frase)}</p>` : ""}
            ${palabras.length ? `<div class="tres-palabras">${palabras.map((w) => `<span>${esc(w)}</span>`).join('<i aria-hidden="true">✦</i>')}</div>` : ""}
            ${lista(p.personalidad).length ? `<p class="exp-personalidad"><span class="mini-titulo">Personalidad:</span> ${esc(lista(p.personalidad).map((x) => P.etiqueta("personalidad", x)).join(" · "))}</p>` : ""}
          </div>
        </header>

        <p class="saludo-regalo">🎄 Gracias por regalarle a <b>${esc(apodo)}</b>. ¡Que tengas una feliz Navidad!</p>
        ${opcionesRegalo}
        ${pistas.length && !soloLista ? `
        <section class="pistas-clave" aria-labelledby="titulo-pistas">
          <p class="pistas-antetitulo">Resumen para quien le regala</p>
          <h3 id="titulo-pistas">Pistas para encontrar el regalo perfecto</h3>
          <ul>${pistas.map((x) => `<li class="${x.alerta ? "pista-alerta" : ""}"><span class="pista-icono" aria-hidden="true">${x.icono}</span><div><b>${esc(x.titulo)}</b><span>${esc(sinPunto(x.texto))}.</span></div></li>`).join("")}</ul>
        </section>` : ""}

        ${p.ultimaPista ? `<blockquote class="carta-pista"><p class="mini-titulo">Su pista para ti</p><p class="letra-mano">“${esc(p.ultimaPista)}”</p><span class="sello-cera" aria-hidden="true">S</span></blockquote>` : ""}

        <div class="exp-rejilla">
          ${seccion("Lo que le gusta", leGusta, "exp-ancho")}
          ${seccion("Lo que no le gusta", noGusta, "exp-alerta")}
          ${seccion("Sus marcas favoritas", fav(fv.marcas))}
          ${seccion("Sus equipos", fav(fv.equipos, "equipo"))}
          ${seccion("Sus hobbies", hobbies.length ? `<div class="chips-linea">${chips(hobbies, "interes")}</div>` : "")}
          ${seccion("Prendas y accesorios que le gustan", fav(fv.prendas, "prenda") + (fv.tallas ? `<p><strong>Tallas:</strong> ${esc(fv.tallas)}</p>` : ""))}
          ${seccion("Libros que le gustan", fav(fv.libros, "libro"))}
          ${seccion("Sus productos favoritos", fav(fv.productos))}
          ${seccion("Algo que lleva tiempo queriendo", deseosQA, "exp-ancho")}
          ${seccion("Preferencias y restricciones", preferencias, "exp-ancho")}
          ${seccion("Sus pequeñas obsesiones", obsesiones, "exp-ancho")}
        </div>
      </div>
      ${opciones.sinSugerencias || soloLista ? "" : `<section class="ideas" aria-labelledby="titulo-ideas" data-ideas></section>`}
    </article>`;
  }

  /* ---------------- Ideas de regalo con filtros y favoritas ---------------- */
  function montarIdeas(contenedor, perfil, clave) {
    const zona = contenedor.querySelector("[data-ideas]");
    if (!zona) return;
    const { sugerencias, descartadas } = window.Sugerencias.analizar(perfil);
    const claveFav = "santa.favoritas." + clave;
    let favoritas = new Set(S.local.leer(claveFav, []));
    const estado = { categoria: "todas", soloFav: false, limite: 9, verDescartadas: false };

    const categorias = [...new Set(sugerencias.map((s) => s.item.categoria))];

    function tarjeta(s) {
      const it = s.item;
      const fav = favoritas.has(it.id);
      return `<li class="idea-tarjeta nivel-${s.nivel}" data-id="${esc(it.id)}">
        <div class="idea-cabeza">
          <span class="idea-categoria">${esc(CATEGORIAS_CATALOGO[it.categoria] || it.categoria)}</span>
          <button type="button" class="btn-fav ${fav ? "activo" : ""}" data-fav="${esc(it.id)}" aria-pressed="${fav}" aria-label="${fav ? "Quitar de favoritas" : "Marcar como favorita"}: ${esc(it.nombre)}">${fav ? "♥" : "♡"}</button>
        </div>
        <h4>${esc(it.nombre)}</h4>
        <p class="idea-precio">$${it.precio[0]}–$${it.precio[1]} MXN <small>aprox.</small></p>
        <p class="idea-desc">${esc(it.descripcion)}</p>
        <p class="idea-motivo"><b>Por qué podría gustarle:</b> ${esc(s.motivo)}</p>
        <p class="idea-alt"><b>Alternativa similar:</b> ${esc(it.alternativa)}</p>
        <p class="idea-donde"><b>Dónde buscar:</b> ${esc(it.donde)}</p>
        ${s.nivel === "alta" ? '<span class="idea-insignia">Gran coincidencia</span>' : ""}
      </li>`;
    }

    function pintar() {
      let visibles = sugerencias.filter((s) => (estado.categoria === "todas" || s.item.categoria === estado.categoria) && (!estado.soloFav || favoritas.has(s.item.id)));
      const total = visibles.length;
      const mostradas = visibles.slice(0, estado.limite);
      zona.innerHTML = `
        <div class="ideas-encabezado">
          <p class="pistas-antetitulo">Catálogo del Departamento</p>
          <h3 id="titulo-ideas">Ideas de regalo para ${esc(perfil.apodo || perfil.nombre || "esta persona")}</h3>
          <p class="ideas-nota">Ordenadas según su expediente. Presupuesto de $${S.CFG.presupuestoMin || 300} a $${S.CFG.presupuestoMax || 400} MXN. Los precios son orientativos: compruébalos antes de comprar.</p>
        </div>
        <div class="filtros" role="group" aria-label="Filtrar ideas por categoría">
          <button type="button" class="filtro ${estado.categoria === "todas" ? "activo" : ""}" data-cat="todas">Todas</button>
          ${categorias.map((c) => `<button type="button" class="filtro ${estado.categoria === c ? "activo" : ""}" data-cat="${esc(c)}">${esc(CATEGORIAS_CATALOGO[c] || c)}</button>`).join("")}
          <button type="button" class="filtro filtro-fav ${estado.soloFav ? "activo" : ""}" data-solofav aria-pressed="${estado.soloFav}">♥ Mis favoritas (${favoritas.size})</button>
        </div>
        ${total ? `<ul class="ideas-lista">${mostradas.map(tarjeta).join("")}</ul>` : `<p class="vacio">${estado.soloFav ? "Todavía no marcas ideas como favoritas. Toca el corazón de las que te gusten." : "No hay ideas en esta categoría."}</p>`}
        ${total > estado.limite ? `<div class="centrado"><button type="button" class="btn btn-secundario" data-mas>Ver más ideas (${total - estado.limite})</button></div>` : ""}
        ${descartadas.length ? `
          <div class="descartadas">
            <button type="button" class="btn-texto" data-descartadas aria-expanded="${estado.verDescartadas}">${estado.verDescartadas ? "Ocultar" : "Ver"} ideas descartadas por sus restricciones (${descartadas.length})</button>
            ${estado.verDescartadas ? `<ul>${descartadas.map((d) => `<li><s>${esc(d.item.nombre)}</s> — ${esc(d.razon)}</li>`).join("")}</ul>` : ""}
          </div>` : ""}
      `;
    }

    zona.addEventListener("click", (e) => {
      const f = e.target.closest("[data-fav]");
      if (f) {
        const id = f.dataset.fav;
        if (favoritas.has(id)) favoritas.delete(id);
        else favoritas.add(id);
        S.local.guardar(claveFav, [...favoritas]);
        S.aviso(favoritas.has(id) ? "Guardada en tus favoritas ♥" : "Se quitó de tus favoritas");
        pintar();
        return;
      }
      const c = e.target.closest("[data-cat]");
      if (c) {
        estado.categoria = c.dataset.cat;
        estado.soloFav = false;
        estado.limite = 9;
        pintar();
        return;
      }
      if (e.target.closest("[data-solofav]")) {
        estado.soloFav = !estado.soloFav;
        estado.categoria = "todas";
        estado.limite = 60;
        pintar();
        return;
      }
      if (e.target.closest("[data-mas]")) {
        estado.limite += 9;
        pintar();
        return;
      }
      if (e.target.closest("[data-descartadas]")) {
        estado.verDescartadas = !estado.verDescartadas;
        pintar();
      }
    });
    pintar();
  }

  window.VistaExpediente = { render, tarjeta, montarIdeas };
})();
