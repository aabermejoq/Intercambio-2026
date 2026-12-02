// Genera datos/participantes.json (directorio de ejemplo) y datos/ejemplo-respaldo.json.
// Uso: node pruebas/generar-demo.mjs .
import fs from "node:fs";
const dir = process.argv[2] || ".";
const t = "2026-12-01T12:00:00.000Z";
const comun = { v: 2, creado: t, actualizado: t, completado: true, ejemplo: true };
const perfiles = [
  { ...comun, id: "ejemplocoque", nombre: "Jorge", apodo: "Coque", avatar: "reno", emoji: "🎮", modo: "lista",
    ideas: [
      { nombre: "Audífonos inalámbricos con estuche de carga", enlace: "", prioridad: "encantaria" },
      { nombre: "Una batería portátil para el celular", enlace: "", prioridad: "gustaria" }
    ],
    notaRegalo: "Los audífonos, de preferencia en negro." },
  { ...comun, id: "ejemplolu", nombre: "Lucía", apodo: "Lu", avatar: "estrella", emoji: "🧘", modo: "gustos",
    intereses: ["te", "skincare", "bano", "ejercicio", "viajes", "organizadores", "fotografia", "deportes"],
    tiposRegalo: ["util", "experiencia"], estilos: ["minimalista", "elegante"],
    favoritos: { prendas: ["bolsas", "calcetines"], equipos: "Diablos Rojos del México" },
    restricciones: ["sin-fragancias", "sin-cafeina", "vegano"], noRecibir: ["no-dulces"] },
  { ...comun, id: "ejemplomari", nombre: "Mariana", apodo: "Mari", avatar: "chocolate", emoji: "☕", modo: "ambos",
    ideas: [
      { nombre: "Una libreta de pasta dura con hojas punteadas", enlace: "", prioridad: "encantaria" },
      { nombre: "Una novela de misterio de autora mexicana", enlace: "", prioridad: "gustaria" },
      { nombre: "Una suculenta en maceta de barro", enlace: "", prioridad: "gustaria" }
    ],
    intereses: ["cafe", "chocolate", "lectura", "podcasts", "plantas", "manualidades", "velas", "papeleria", "decoracion", "museos"],
    tiposRegalo: ["util", "bonito"], estilos: ["acogedor", "natural", "vintage"],
    favoritos: { prendas: ["bufandas", "aretes", "pijamas"], libros: ["misterio", "novela"] },
    restricciones: ["sin-alcohol"], noRecibir: ["no-ropa", "no-tazas"] }
];
fs.writeFileSync(dir + "/datos/participantes.json", JSON.stringify({ formato: "directorio-santa", version: 2, actualizado: t, participantes: perfiles }, null, 1));
const sinMarca = perfiles.map((p) => { const c = { ...p }; delete c.ejemplo; return { perfil: c, clave: "", recibido: t }; });
fs.writeFileSync(dir + "/datos/ejemplo-respaldo.json", JSON.stringify({ formato: "respaldo-directorio-santa", version: 2, exportado: t, participantes: sinMarca, pendientes: [] }, null, 2));
console.log("ok", perfiles.length);
