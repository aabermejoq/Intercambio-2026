/* =========================================================================
   MOTOR DE SUGERENCIAS (sin inteligencia artificial)
   Reglas fijas de correspondencia entre el expediente y el catálogo.
   ========================================================================= */
(function () {
  "use strict";

  const P = window.Preguntas;
  const { CATALOGO } = window.CatalogoRegalos;
  const norm = (t) => window.Santa.sinAcentos(t);

  function contienePalabra(textoNorm, palabra) {
    const p = norm(palabra).trim();
    if (!p || !textoNorm) return false;
    const re = new RegExp("(^|[^a-z0-9ñ])" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(es|s)?($|[^a-z0-9ñ])");
    return re.test(textoNorm);
  }

  function lista(a) {
    return Array.isArray(a) ? a : [];
  }

  /** Une etiquetas en español: "a, b y c". */
  function unir(arr) {
    const x = arr.filter(Boolean);
    if (x.length <= 1) return x.join("");
    return x.slice(0, -1).join(", ") + " y " + x[x.length - 1];
  }

  const sinPuntoFinal = (t) => String(t || "").trim().replace(/[.\s]+$/, "");

  function analizar(perfil) {
    perfil = perfil || {};
    const tagsInteres = new Set(lista(perfil.intereses).flatMap(P.tagsDeInteres));
    const etiquetaTag = {};
    lista(perfil.intereses).forEach((id) => P.tagsDeInteres(id).forEach((t) => (etiquetaTag[t] = etiquetaTag[t] || P.etiqueta("interes", id))));

    const bloqueos = new Set([...lista(perfil.restricciones), ...lista(perfil.noRecibir)]);
    const sinAroma = lista(perfil.aromas).includes("sin-aroma");
    const textoNo = norm([perfil.noRecibirTexto, perfil.yaTengo, perfil.restriccionesTexto].join(" \n "));
    const textoDeseos = norm(
      [
        ...lista(perfil.ideas).map((i) => i && i.nombre),
        perfil.deseos && perfil.deseos.tiempo,
        perfil.deseos && perfil.deseos.util,
        perfil.deseos && perfil.deseos.nunca,
        perfil.obsesiones && perfil.obsesiones.comprar,
        perfil.obsesiones && perfil.obsesiones.lujo,
        perfil.obsesiones && perfil.obsesiones.recomiendas,
        perfil.interesesOtro,
        ...["marcas", "productos", "prendas"].map((k) => perfil.favoritos && typeof perfil.favoritos[k] === "string" ? perfil.favoritos[k] : ""),
        perfil.ultimaPista
      ].join(" \n ")
    );
    const catsDeseo = new Set(lista(perfil.ideas).map((i) => i && i.categoria).filter(Boolean));
    const estilos = new Set(lista(perfil.estilos));
    const tipos = new Set(lista(perfil.tiposRegalo));
    const aromasLindos = lista(perfil.aromas).filter((a) => a !== "sin-aroma").map((a) => P.etiqueta("aroma", a).toLowerCase());

    const sugerencias = [];
    const descartadas = [];

    for (const item of CATALOGO) {
      // 1) Filtros duros: restricciones y cosas que no quiere.
      const choque = item.evita.find((e) => bloqueos.has(e));
      if (choque) {
        const grupo = choque.startsWith("no-") ? "no" : "restriccion";
        descartadas.push({ item, razon: (grupo === "no" ? "No quiere recibir: " : "Restricción: ") + P.etiqueta(grupo, choque) });
        continue;
      }
      if ((sinAroma || bloqueos.has("sin-fragancias")) && item.usaAroma) {
        descartadas.push({ item, razon: "Prefiere productos sin aroma" });
        continue;
      }
      if (bloqueos.has("vegano") && item.id === "funda-pasaporte") {
        descartadas.push({ item, razon: "Restricción: " + P.etiqueta("restriccion", "vegano") });
        continue;
      }
      const palabraNo = item.palabras.find((p) => contienePalabra(textoNo, p));
      if (palabraNo) {
        descartadas.push({ item, razon: "Mencionó que no quiere o ya tiene: «" + palabraNo + "»" });
        continue;
      }

      // 2) Puntuación por coincidencias.
      let puntos = 0;
      const motivos = [];

      const tagsCoinciden = item.tags.filter((t) => tagsInteres.has(t));
      if (tagsCoinciden.length) {
        puntos += 3 * Math.min(3, tagsCoinciden.length);
        motivos.push("le gusta " + unir([...new Set(tagsCoinciden.map((t) => (etiquetaTag[t] || t).toLowerCase()))].slice(0, 3)));
      }
      const palabraDeseo = item.palabras.find((p) => contienePalabra(textoDeseos, p));
      if (palabraDeseo) {
        puntos += 8;
        motivos.unshift("se parece a algo que mencionó en su lista de deseos («" + palabraDeseo + "»)");
      }
      if (catsDeseo.has(item.categoria)) {
        puntos += perfil.sorpresas === "lista" ? 4 : 3;
        motivos.push("es de una categoría que anotó en sus ideas de regalo");
      }
      const estilosCoinciden = item.estilos.filter((e) => estilos.has(e));
      if (estilosCoinciden.length) {
        puntos += 2 * Math.min(2, estilosCoinciden.length);
        motivos.push("va con su estilo " + unir(estilosCoinciden.slice(0, 2).map((e) => P.etiqueta("estilo", e).toLowerCase())));
      }
      const tiposCoinciden = item.tipos.filter((t) => tipos.has(t));
      if (tiposCoinciden.length) {
        puntos += 2 * Math.min(2, tiposCoinciden.length);
        motivos.push("prefiere regalos de tipo " + unir(tiposCoinciden.map((t) => P.etiqueta("tipo", t).toLowerCase())));
      }
      if (perfil.formato === "varios" && item.kit) {
        puntos += 1;
        motivos.push("le gustan los varios detalles pequeños");
      }
      if (perfil.formato === "uno" && item.kit) puntos -= 1;
      if (item.usaAroma && aromasLindos.length) {
        puntos += 1;
        motivos.push("puedes elegir un aroma que le gusta (" + unir(aromasLindos.slice(0, 2)) + ")");
      }
      const fav = perfil.favoritos || {};
      const libros = lista(fav.libros);
      if ((libros.length || (typeof fav.libros === "string" && fav.libros.trim())) && item.categoria === "libros" && item.tags.includes("lectura")) {
        puntos += 5;
        motivos.unshift(libros.length ? "le gustan los libros de " + unir(libros.slice(0, 3).map((x) => P.etiqueta("libro", x).toLowerCase())) : "tiene libros pendientes por leer");
      }
      const equipo = Array.isArray(fav.equipos) ? unir(fav.equipos.map((x) => P.etiqueta("equipo", x))) : String(fav.equipos || "").trim();
      if (equipo && item.id === "accesorio-deporte") {
        puntos += 5;
        motivos.unshift("le va a " + equipo.slice(0, 60));
      }
      const prendaItem = { bufandas: ["bufanda"], calcetines: ["calcetines"], gorras: ["accesorio-deporte"], aretes: ["plata-taxco", "organizador-joyas"], bolsas: ["tote-bag", "neceser"], pijamas: ["kit-descanso"] };
      const prendaCoincide = lista(fav.prendas).find((x) => (prendaItem[x] || []).includes(item.id));
      if (prendaCoincide) {
        puntos += 4;
        motivos.push("le gusta usar " + P.etiqueta("prenda", prendaCoincide).toLowerCase());
      }
      if (item.comodin) puntos += 0.5;

      sugerencias.push({ item, puntos, motivos });
    }

    sugerencias.sort((a, b) => b.puntos - a.puntos || a.item.nombre.localeCompare(b.item.nombre, "es"));

    for (const s of sugerencias) {
      s.nivel = s.puntos >= 8 ? "alta" : s.puntos >= 4 ? "media" : "extra";
      if (s.motivos.length) {
        const t = unir(s.motivos.slice(0, 3));
        s.motivo = t.charAt(0).toUpperCase() + t.slice(1) + ".";
      } else {
        s.motivo = "Idea versátil que funciona para casi cualquier persona.";
      }
    }
    return { sugerencias, descartadas };
  }

  /** Síntesis de pistas para la sección destacada del expediente. */
  function pistasClave(perfil) {
    const pistas = [];
    const intereses = [...new Set(lista(perfil.intereses).map((id) => P.etiqueta("interes", id)))];
    if (intereses.length) pistas.push({ icono: "💛", titulo: "Lo que le emociona", texto: unir(intereses.slice(0, 6)) + (intereses.length > 6 ? " y más" : "") + "." });

    const top = lista(perfil.ideas).filter((i) => i && i.nombre);
    const favorita = top.find((i) => i.prioridad === "encantaria") || top[0];
    if (!favorita && perfil.deseos && perfil.deseos.tiempo) pistas.push({ icono: "🎁", titulo: "Lleva tiempo queriendo", texto: perfil.deseos.tiempo + "." });

    const partes = [];
    if (lista(perfil.tiposRegalo).length) partes.push("algo " + unir(perfil.tiposRegalo.map((t) => P.etiqueta("tipo", t).toLowerCase())));
    if (perfil.formato === "uno") partes.push("un solo regalo");
    if (perfil.formato === "varios") partes.push("varios detalles pequeños");
    if (partes.length) pistas.push({ icono: "🎀", titulo: "Qué tipo de regalo prefiere", texto: partes.join(", en formato de ").replace(/^./, (c) => c.toUpperCase()) + "." });

    if (perfil.sorpresas) {
      const t = { si: "Le encantan las sorpresas: puedes arriesgarte.", lista: "Prefiere algo de su lista: mejor ve a la segura.", ambas: "Un poco de ambas: algo de su lista con un toque sorpresa." }[perfil.sorpresas];
      if (t) pistas.push({ icono: "🎉", titulo: "Sobre las sorpresas", texto: t });
    }

    const estilo = lista(perfil.estilos).map((e) => P.etiqueta("estilo", e).toLowerCase());
    const colores = lista(perfil.coloresFav).map((c) => P.etiqueta("color", c).toLowerCase());
    if (estilo.length || colores.length) {
      let t = "";
      if (estilo.length) t += "Estilo " + unir(estilo.slice(0, 3));
      if (colores.length) t += (t ? "; " : "") + "colores " + unir(colores.slice(0, 4));
      pistas.push({ icono: "🎨", titulo: "Su estética", texto: t.replace(/^./, (c) => c.toUpperCase()) + "." });
    }

    const fv = perfil.favoritos || {};
    const comoTexto = (v, g) => (Array.isArray(v) ? unir(v.map((x) => P.etiqueta(g, x))) : sinPuntoFinal(v));
    const favs = [
      typeof fv.marcas === "string" && fv.marcas && "Marcas: " + sinPuntoFinal(fv.marcas),
      fv.equipos && fv.equipos.length && "Le va a " + comoTexto(fv.equipos, "equipo")
    ].filter(Boolean);
    if (favs.length) pistas.push({ icono: "🛍️", titulo: "Sus favoritos", texto: favs.join("; ") });
    if (fv.libros && fv.libros.length) pistas.push({ icono: "📚", titulo: "Le gusta leer", texto: comoTexto(fv.libros, "libro") });
    if (perfil.obsesiones && perfil.obsesiones.lujo) pistas.push({ icono: "💖", titulo: "Su pequeño lujo", texto: perfil.obsesiones.lujo });

    const evitar = [
      ...lista(perfil.restricciones).map((r) => P.etiqueta("restriccion", r)),
      ...lista(perfil.noRecibir).map((r) => P.etiqueta("no", r))
    ];
    const coloresNo = lista(perfil.coloresNo).map((c) => P.etiqueta("color", c).toLowerCase());
    if (coloresNo.length) evitar.push("colores " + unir(coloresNo));
    if (evitar.length || perfil.noRecibirTexto) {
      pistas.push({ icono: "🚫", titulo: "Evita a toda costa", texto: unir(evitar) + (perfil.noRecibirTexto ? (evitar.length ? ". También: " : "") + perfil.noRecibirTexto : "") + ".", alerta: true });
    }
    return pistas;
  }

  window.Sugerencias = { analizar, pistasClave, unir, contienePalabra };
})();
