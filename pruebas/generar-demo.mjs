// Genera datos/participantes.json (directorio de ejemplo) y datos/ejemplo-respaldo.json.
// Uso: node pruebas/generar-demo.mjs .
import fs from "node:fs";
const dir = process.argv[2] || ".";
const t = "2026-12-01T12:00:00.000Z";
const base = (o) => Object.assign({ v: 2, palabras: ["", "", ""], personalidad: [], intereses: [], interesesOtro: "", obsesiones: {}, favoritos: {}, estilos: [], coloresFav: [], coloresNo: [], deseos: {}, ideas: [], tiposRegalo: [], formato: "", sorpresas: "", aromas: [], restricciones: [], restriccionesTexto: "", noRecibir: [], noRecibirTexto: "", yaTengo: "", ultimaPista: "", creado: t, actualizado: t, completado: true, ejemplo: true }, o);
const perfiles = [
  base({ id: "ejemplomari", nombre: "Mariana", apodo: "Mari", avatar: "chocolate", emoji: "☕", frase: "Café, novelas de misterio y planes tranquilos.",
    palabras: ["curiosa", "cafetera", "risueña"], personalidad: ["calma", "curiosidad", "hogareno"],
    intereses: ["cafe", "chocolate", "lectura", "podcasts", "hob-plantas", "manualidades", "velas", "papeleria", "escritorio", "hog-decoracion", "cafeterias", "museos"], interesesOtro: "Los gatos y el bordado",
    favoritos: { marcas: "Café Punta del Cielo, Moleskine, Pilot", productos: "Las plumas Pilot G2 y las velas de vainilla", equipos: "", prendas: "Suéteres holgados, aretes pequeños de plata", tallas: "", libros: "«Los años» de Annie Ernaux y cualquier novela de Agatha Christie" },
    obsesiones: { comprar: "Libretas y plumas bonitas", tienda: "Una librería de viejo o un vivero", tema: "Las novelas de misterio", recomiendas: "Los podcasts de historia", lujo: "Un buen café de olla los domingos", alegra: "Un pan dulce con café" },
    estilos: ["acogedor", "natural", "vintage"], coloresFav: ["verde-olivo", "terracota", "beige"], coloresNo: ["rosa", "plateado"],
    deseos: { tiempo: "Una lámpara para leer en la cama", util: "Un organizador para mi escritorio", nunca: "Una vela de soya de las caras" },
    ideas: [{ nombre: "Una libreta de pasta dura con hojas punteadas", categoria: "papeleria", prioridad: "encantaria", enlace: "" }, { nombre: "Una suculenta en maceta de barro", categoria: "plantas", prioridad: "sorpresa", enlace: "" }],
    tiposRegalo: ["util", "bonito"], formato: "varios", sorpresas: "ambas", aromas: ["vainilla", "canela"], restricciones: ["sin-alcohol"],
    noRecibir: ["no-ropa"], noRecibirTexto: "Nada de tazas, ya tengo demasiadas.", yaTengo: "Termos y tazas", ultimaPista: "Piensa en una tarde lluviosa, una cobija y algo que me acompañe mientras leo." }),
  base({ id: "ejemplocoque", nombre: "Jorge", apodo: "Coque", avatar: "reno", emoji: "🎮", frase: "Gamer de corazón y fan de las salsas picosas.",
    palabras: ["gamer", "bromista", "futbolero"], personalidad: ["humor", "energia", "social"],
    intereses: ["videojuegos", "anime", "tecnologia", "picante", "snacks", "deportes", "series", "musica"],
    favoritos: { marcas: "Nintendo, Adidas", productos: "Las papas enchiladas y los audífonos con cancelación", equipos: "Pumas y los Diablos Rojos", prendas: "Gorras y sudaderas", tallas: "Sudadera L", libros: "" },
    obsesiones: { comprar: "Figuras de anime", tienda: "Una tienda de videojuegos", tema: "El futbol y los torneos de esports", lujo: "Unas alitas los viernes", alegra: "Una partida con mis amigos" },
    estilos: ["tecnologico", "deportivo"], coloresFav: ["negro", "azul", "rojo"], coloresNo: ["amarillo"],
    deseos: { tiempo: "Unos audífonos inalámbricos", util: "Una batería portátil" },
    ideas: [{ nombre: "Audífonos inalámbricos", categoria: "tecnologia", prioridad: "encantaria", enlace: "" }],
    tiposRegalo: ["divertido", "util"], formato: "uno", sorpresas: "si", restricciones: ["sin-nueces"], restriccionesTexto: "Alergia al cacahuate",
    noRecibir: ["no-velas", "no-cosmeticos", "no-decoracion"], ultimaPista: "Algo que use todos los días en el camión." }),
  base({ id: "ejemplolu", nombre: "Lucía", apodo: "Lu", avatar: "estrella", emoji: "🧘", frase: "Viajera, ordenada y amante del yoga.",
    palabras: ["serena", "viajera", "ordenada"], personalidad: ["orden", "detallista", "calma"],
    intereses: ["te", "skincare", "bano", "maquillaje", "ejercicio", "hob-viajes", "organizadores", "fotografia"], interesesOtro: "El yoga",
    favoritos: { marcas: "Decathlon, The Ordinary", productos: "El protector solar sin aroma", prendas: "Ropa deportiva y bolsas pequeñas", libros: "" },
    obsesiones: { comprar: "Mascarillas faciales", tienda: "Una tienda de cosméticos", tema: "Planear viajes", lujo: "Una clase de yoga", alegra: "Un té caliente" },
    estilos: ["minimalista", "elegante"], coloresFav: ["blanco", "beige", "pastel"], coloresNo: ["negro"],
    deseos: { tiempo: "Organizadores para la maleta", nunca: "Un kit de skincare bonito" },
    ideas: [{ nombre: "Organizadores de maleta", categoria: "viaje", prioridad: "encantaria", enlace: "" }, { nombre: "Un tapete de yoga", categoria: "deporte", prioridad: "gustaria", enlace: "" }],
    tiposRegalo: ["util", "experiencia"], formato: "igual", sorpresas: "lista", aromas: ["sin-aroma"], restricciones: ["sin-fragancias", "sin-cafeina", "vegano"],
    noRecibir: ["no-dulces"], ultimaPista: "Me encanta todo lo que me ayude a viajar ligera." })
];
for (const p of perfiles) { delete p.obsesiones; delete p.palabras; delete p.personalidad; delete p.interesesOtro; delete p.yaTengo; delete p.aromas; delete p.coloresNo; if (p.deseos) { delete p.deseos.util; delete p.deseos.nunca; } p.ideas = (p.ideas || []).map((i) => ({ ...i, categoria: "" })); if (p.restriccionesTexto) { p.noRecibirTexto = [p.noRecibirTexto, p.restriccionesTexto].filter(Boolean).join(" "); } delete p.restriccionesTexto; }
fs.writeFileSync(dir + "/datos/participantes.json", JSON.stringify({ formato: "directorio-santa", version: 2, actualizado: t, participantes: perfiles }, null, 1));
const sinMarca = perfiles.map((p) => { const c = { ...p }; delete c.ejemplo; return { perfil: c, clave: "", recibido: t }; });
fs.writeFileSync(dir + "/datos/ejemplo-respaldo.json", JSON.stringify({ formato: "respaldo-directorio-santa", version: 2, exportado: t, participantes: sinMarca, pendientes: [] }, null, 2));
console.log("ok", perfiles.length);
