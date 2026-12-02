/* =========================================================================
   NÚCLEO: identificadores, archivo publicado, almacenamiento local, paquetes y utilidades.
   Sin servidores, sin API keys, sin servicios externos: solo Web Crypto del navegador.
   ========================================================================= */
(function () {
  "use strict";

  const CFG = window.CONFIG_SANTA || {};
  const RUTA_PUBLICADA = "datos/participantes.json";
  const ALFABETO = "23456789abcdefghjkmnpqrstuvwxyz";

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  /* ---------- Base64 URL ---------- */
  function aB64(bytes) {
    let s = "";
    const b = new Uint8Array(bytes);
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function deB64(txt) {
    let s = txt.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /** Identificador interno aleatorio (no se muestra a nadie). */
  function idAleatorio(largo) {
    const r = crypto.getRandomValues(new Uint8Array(largo || 10));
    return Array.from(r, (v) => ALFABETO[v % ALFABETO.length]).join("");
  }
  /** Llave de edición: solo la conoce el teléfono de quien creó el expediente y el organizador. */
  function claveAleatoria() {
    return aB64(crypto.getRandomValues(new Uint8Array(16)));
  }

  /* ---------- Archivo publicado (GitHub Pages) ---------- */
  async function leerPublicado() {
    const resp = await fetch(RUTA_PUBLICADA + "?v=" + Date.now(), { cache: "no-store" });
    if (!resp.ok) throw new Error("sin-archivo");
    const json = await resp.json();
    if (!json || !Array.isArray(json.participantes)) throw new Error("archivo-invalido");
    return json;
  }

  /* ---------- Almacenamiento local seguro ---------- */
  const local = {
    leer(clave, def) {
      try {
        const v = localStorage.getItem(clave);
        return v == null ? def : JSON.parse(v);
      } catch (e) {
        return def;
      }
    },
    guardar(clave, valor) {
      try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
      } catch (e) {
        return false;
      }
    },
    borrar(clave) {
      try {
        localStorage.removeItem(clave);
      } catch (e) {}
    }
  };

  /* ---------- Paquetes para enviar al organizador ---------- */
  async function comprimir(texto) {
    if (typeof CompressionStream === "undefined") return { tipo: "0", bytes: enc.encode(texto) };
    const cs = new Blob([texto]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return { tipo: "1", bytes: new Uint8Array(await new Response(cs).arrayBuffer()) };
  }
  async function descomprimir(tipo, bytes) {
    if (tipo === "0") return dec.decode(bytes);
    const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(ds).text();
  }
  /** Quita campos vacíos para que el mensaje sea lo más corto posible. */
  function compactar(v) {
    if (Array.isArray(v)) {
      const a = v.map(compactar).filter((x) => x !== undefined);
      return a.length ? a : undefined;
    }
    if (v && typeof v === "object") {
      const o = {};
      Object.keys(v).forEach((k) => {
        const c = compactar(v[k]);
        if (c !== undefined) o[k] = c;
      });
      return Object.keys(o).length ? o : undefined;
    }
    if (v === "" || v == null) return undefined;
    return v;
  }
  /**
   * Mensaje para el organizador. Se parte en renglones cortos para que ningún
   * programa de correo lo corte, y termina en ".FIN".
   */
  async function crearPaquete(perfil, clave) {
    const { tipo, bytes } = await comprimir(JSON.stringify({ p: compactar(perfil), k: clave || "" }));
    const cuerpo = aB64(bytes).match(/.{1,64}/g).join("\n");
    return "EXPSANTA" + (tipo === "1" ? "3" : "2") + "." + cuerpo + ".FIN";
  }
  /** Extrae todos los expedientes que encuentre en un texto (correos pegados, archivos, etc.). */
  async function leerPaquetes(texto) {
    const resultado = { validos: [], errores: 0 };
    const re = /EXPSANTA([23])\.([A-Za-z0-9_\-\s>]+?)\.FIN/g;
    let m;
    while ((m = re.exec(String(texto)))) {
      try {
        const datos = m[2].replace(/[\s>]/g, "");
        const obj = JSON.parse(await descomprimir(m[1] === "3" ? "1" : "0", deB64(datos)));
        if (!obj.p || typeof obj.p !== "object" || !obj.p.id) throw new Error("x");
        resultado.validos.push({ perfil: obj.p, clave: obj.k || "" });
      } catch (e) {
        resultado.errores++;
      }
    }
    return resultado;
  }

  /* ---------- Utilidades de interfaz ---------- */
  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function sinAcentos(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function urlSegura(u) {
    try {
      const url = new URL(String(u).trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (e) {
      return null;
    }
  }

  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e2) {}
      ta.remove();
      return ok;
    }
  }

  function descargar(nombre, contenido, tipo) {
    const blob = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1500);
  }

  let temporizadorAviso = null;
  function aviso(texto, tipo) {
    let el = document.getElementById("aviso");
    if (!el) {
      el = document.createElement("div");
      el.id = "aviso";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.className = "aviso visible " + (tipo || "");
    el.textContent = texto;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => el.classList.remove("visible"), 3200);
  }

  /** Ventana de confirmación propia (los diálogos del navegador pueden salir en inglés). */
  function confirmar({ titulo, mensaje, aceptar, cancelar, peligro }) {
    return new Promise((resolve) => {
      const fondo = document.createElement("div");
      fondo.className = "modal-fondo";
      fondo.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
          <div class="modal-sello" aria-hidden="true">✦</div>
          <h2 id="modal-titulo">${esc(titulo || "¿Seguro?")}</h2>
          <p>${esc(mensaje || "")}</p>
          <div class="modal-botones">
            <button type="button" class="btn btn-secundario" data-r="no">${esc(cancelar || "Cancelar")}</button>
            <button type="button" class="btn ${peligro ? "btn-peligro" : "btn-primario"}" data-r="si">${esc(aceptar || "Aceptar")}</button>
          </div>
        </div>`;
      const cerrar = (r) => {
        fondo.remove();
        document.removeEventListener("keydown", tecla);
        resolve(r);
      };
      const tecla = (e) => {
        if (e.key === "Escape") cerrar(false);
      };
      fondo.addEventListener("click", (e) => {
        if (e.target === fondo) cerrar(false);
        const b = e.target.closest("[data-r]");
        if (b) cerrar(b.dataset.r === "si");
      });
      document.addEventListener("keydown", tecla);
      document.body.appendChild(fondo);
      fondo.querySelector('[data-r="si"]').focus();
    });
  }

  function fechaLegible(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString("es-MX", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return iso;
    }
  }

  window.Santa = {
    CFG, idAleatorio, claveAleatoria, leerPublicado, local, crearPaquete, leerPaquetes,
    aB64, deB64, esc, sinAcentos, urlSegura, copiarTexto, descargar, aviso, confirmar, fechaLegible
  };
})();
