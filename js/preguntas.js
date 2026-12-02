/* =========================================================================
   OPCIONES DEL CUESTIONARIO
   Cada opción tiene un "id" que se guarda en el expediente y una etiqueta visible.
   Las etiquetas (tags) conectan las respuestas con el catálogo de regalos.
   ========================================================================= */
(function () {
  "use strict";

  const o = (id, label, tag) => ({ id, label, tag: tag || id });

  // Cada opción tiene un ícono y las etiquetas del catálogo con las que combina.
  const i = (id, label, icono, tags) => ({ id, label, icono, tags: tags || [id], tag: (tags || [id])[0] });
  const interesesGrupos = [
    {
      id: "comida", titulo: "Para antojarse", icono: "🍫",
      opciones: [
        i("cafe", "Café", "☕", ["cafe", "cafeterias", "cafeteras"]), i("te", "Té", "🍵"), i("chocolate", "Chocolate", "🍫"),
        i("dulces-mx", "Dulces mexicanos", "🍬", ["dulces-mx", "snacks"]), i("picante", "Lo picosito", "🌶️", ["picante", "gourmet"]),
        i("vino", "Vino y mezcal", "🍷", ["vino", "gourmet"]), i("reposteria", "Hornear postres", "🧁", ["reposteria", "cocina"]),
        i("snacks", "Botanas", "🍿")
      ]
    },
    {
      id: "diversion", titulo: "Para divertirse", icono: "🎬",
      opciones: [
        i("cine-series", "Cine y series", "🎬", ["cine", "series"]), i("musica", "Música", "🎵", ["musica", "conciertos"]),
        i("videojuegos", "Videojuegos", "🎮"), i("lectura", "Leer", "📚"), i("deportes", "Deportes", "⚽"),
        i("juegos", "Juegos de mesa", "🎲"), i("anime", "Anime y cómics", "🎌", ["anime", "coleccionismo"]), i("podcasts", "Podcasts", "🎧", ["podcasts", "musica"])
      ]
    },
    {
      id: "hobbies", titulo: "En su tiempo libre", icono: "🌿",
      opciones: [
        i("fotografia", "Fotografía", "📷"), i("cocina", "Cocinar", "🍳"), i("plantas", "Plantas", "🌿", ["plantas", "jardineria"]),
        i("ejercicio", "Ejercicio", "🏃"), i("senderismo", "Salir al cerro", "🥾", ["senderismo", "aire-libre"]),
        i("manualidades", "Arte y manualidades", "🎨", ["manualidades", "pintura", "arte"]), i("viajes", "Viajar", "✈️"),
        i("tecnologia", "Tecnología", "💻"), i("museos", "Museos", "🖼️", ["museos", "arte"])
      ]
    },
    {
      id: "cuidado", titulo: "Para consentirse", icono: "🛁",
      opciones: [
        i("skincare", "Skincare", "🧴"), i("maquillaje", "Maquillaje", "💄"), i("perfumes", "Perfumes", "🌸"),
        i("velas", "Velas y aromas", "🕯️"), i("bano", "Spa en casa", "🛁"), i("cabello", "Cuidado del cabello", "💇")
      ]
    },
    {
      id: "casa", titulo: "Para su casa y su escritorio", icono: "🏠",
      opciones: [
        i("decoracion", "Decoración", "🏠", ["decoracion", "iluminacion"]), i("tazas", "Tazas y termos", "🫖", ["tazas", "termos"]),
        i("papeleria", "Papelería", "📓", ["papeleria", "escritorio"]), i("organizadores", "Organizar todo", "🗂️", ["organizadores", "escritorio"]),
        i("accesorios", "Bolsas y carteras", "👜", ["accesorios", "bolsas", "carteras"]), i("joyeria", "Joyería sencilla", "💍", ["joyeria"])
      ]
    }
  ];

  const prendas = [
    i("playeras", "Playeras", "👕"), i("pijamas", "Pijamas", "😴"), i("calcetines", "Calcetines divertidos", "🧦"),
    i("bufandas", "Bufandas y gorros", "🧣"), i("gorras", "Gorras", "🧢"), i("bolsas", "Bolsas de tela", "👜"), i("aretes", "Aretes y pulseras", "💍")
  ];
  const equipos = [
    i("america", "América", ""), i("chivas", "Chivas", ""), i("cruz-azul", "Cruz Azul", ""), i("pumas", "Pumas", ""),
    i("tigres", "Tigres", ""), i("rayados", "Rayados", ""), i("toluca", "Toluca", ""), i("atlas", "Atlas", ""),
    i("leon", "León", ""), i("santos", "Santos", ""), i("pachuca", "Pachuca", ""), i("seleccion", "Selección Mexicana", "🇲🇽"),
    i("diablos", "Diablos Rojos", "⚾"), i("sultanes", "Sultanes", "⚾"), i("real-madrid", "Real Madrid", ""), i("barcelona", "Barcelona", ""),
    i("nfl", "Un equipo de la NFL", "🏈"), i("f1", "Fórmula 1", "🏎️")
  ];
  const generosLibro = [
    i("novela", "Novela", "📖"), i("misterio", "Misterio y thriller", "🔍"), i("fantasia", "Fantasía", "🐉"), i("scifi", "Ciencia ficción", "🚀"),
    i("romance", "Romance", "💕"), i("historia", "Historia", "🏛️"), i("desarrollo", "Desarrollo personal", "🌱"), i("comic", "Cómic y manga", "💥"),
    i("cocina-libro", "Cocina", "🍲"), i("biografias", "Biografías", "👤"), i("poesia", "Poesía", "🪶")
  ];

  const personalidad = [
    o("calma", "Calma y paz"), o("aventura", "Espíritu aventurero"), o("creatividad", "Creatividad"),
    o("humor", "Buen humor"), o("orden", "Orden y planeación"), o("curiosidad", "Curiosidad"),
    o("social", "Alma de la fiesta"), o("hogareno", "Plan de casa y cobija"), o("practico", "Sentido práctico"),
    o("nostalgia", "Corazón nostálgico"), o("energia", "Energía sin fin"), o("detallista", "Ojo para los detalles")
  ];

  // Ilustraciones simples en SVG para las tarjetas de estilo.
  const S = (c) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${c}</svg>`;
  const estilos = [
    { id: "minimalista", icono: "⚪", label: "Minimalista", desc: "Poco, pero bien hecho", svg: S('<rect x="14" y="14" width="36" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><line x1="22" y1="44" x2="42" y2="44" stroke="currentColor" stroke-width="3"/>') },
    { id: "elegante", icono: "🎩", label: "Elegante", desc: "Detalles finos y sobrios", svg: S('<path d="M32 8 L44 28 L32 56 L20 28 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 28 H44" stroke="currentColor" stroke-width="3"/>') },
    { id: "clasico", icono: "🕰️", label: "Clásico", desc: "Lo que nunca pasa de moda", svg: S('<rect x="12" y="18" width="40" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 22 L32 36 L52 22" fill="none" stroke="currentColor" stroke-width="3"/>') },
    { id: "colorido", icono: "🌈", label: "Colorido", desc: "Mientras más color, mejor", svg: S('<circle cx="24" cy="26" r="11" fill="currentColor" opacity=".9"/><circle cx="40" cy="26" r="11" fill="currentColor" opacity=".55"/><circle cx="32" cy="40" r="11" fill="currentColor" opacity=".3"/>') },
    { id: "vintage", icono: "📻", label: "Vintage", desc: "Con historia y encanto", svg: S('<circle cx="32" cy="34" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 34 V24 M32 34 L39 38" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="28" y="10" width="8" height="6" rx="1" fill="currentColor"/>') },
    { id: "deportivo", icono: "🏅", label: "Deportivo", desc: "Práctico y con movimiento", svg: S('<circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 32 H50 M32 14 C24 22 24 42 32 50 M32 14 C40 22 40 42 32 50" fill="none" stroke="currentColor" stroke-width="2.5"/>') },
    { id: "tecnologico", icono: "🔌", label: "Tecnológico", desc: "Gadgets y funciones útiles", svg: S('<rect x="20" y="10" width="24" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="47" r="2.5" fill="currentColor"/><path d="M26 20 H38 M26 27 H38 M26 34 H34" stroke="currentColor" stroke-width="2.5"/>') },
    { id: "creativo", icono: "🎨", label: "Creativo", desc: "Original y hecho con ideas", svg: S('<path d="M18 46 L40 16 L48 22 L26 52 L16 54 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M36 21 L44 27" stroke="currentColor" stroke-width="3"/>') },
    { id: "natural", icono: "🍃", label: "Natural", desc: "Plantas, madera y texturas", svg: S('<path d="M32 54 V26" stroke="currentColor" stroke-width="3"/><path d="M32 34 C18 34 14 22 14 14 C26 14 32 22 32 34 Z M32 28 C44 28 50 18 50 10 C38 10 32 18 32 28 Z" fill="none" stroke="currentColor" stroke-width="3"/>') },
    { id: "acogedor", icono: "🧶", label: "Acogedor", desc: "Calientito y de casa", svg: S('<path d="M16 26 H44 V40 C44 48 38 52 30 52 C22 52 16 48 16 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 30 C52 30 52 40 44 40" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 18 C24 14 28 14 28 10 M32 18 C32 14 36 14 36 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>') }
  ];

  const colores = [
    { id: "rojo", label: "Rojo", hex: "#B3261E" }, { id: "vino", label: "Vino", hex: "#6E1F2C" },
    { id: "rosa", label: "Rosa", hex: "#E8A0B4" }, { id: "naranja", label: "Naranja", hex: "#E07A2E" },
    { id: "amarillo", label: "Amarillo", hex: "#E9C445" }, { id: "verde", label: "Verde", hex: "#3E7D4F" },
    { id: "verde-olivo", label: "Verde olivo", hex: "#7A7D3A" }, { id: "azul", label: "Azul", hex: "#2E6DB4" },
    { id: "azul-marino", label: "Azul marino", hex: "#1F2E4D" }, { id: "morado", label: "Morado", hex: "#6B4A9A" },
    { id: "terracota", label: "Terracota", hex: "#B8623E" }, { id: "cafe-color", label: "Café", hex: "#6B4A33" },
    { id: "beige", label: "Beige y neutros", hex: "#D9C7A7" }, { id: "blanco", label: "Blanco", hex: "#FAFAF5" },
    { id: "gris", label: "Gris", hex: "#8C8C88" }, { id: "negro", label: "Negro", hex: "#1C1C1A" },
    { id: "dorado", label: "Dorado", hex: "#C5A66B" }, { id: "plateado", label: "Plateado", hex: "#C4C7CC" },
    { id: "pastel", label: "Tonos pastel", hex: "linear-gradient(135deg,#F6C9D0,#C9E4F6,#E3F6C9)" }
  ];

  const tiposRegalo = [
    i("util", "Útil", "🛠️"), i("divertido", "Divertido", "😄"), i("bonito", "Bonito", "✨"), i("sentimental", "Sentimental", "💌"), i("experiencia", "Una experiencia", "🎟️")
  ];
  const formato = [o("uno", "Un solo regalo"), o("varios", "Varios detalles pequeños"), o("igual", "Me da igual")];
  const sorpresas = [o("si", "¡Me encantan!"), o("lista", "Prefiero algo de mi lista"), o("ambas", "Un poco de ambas")];

  const aromas = [
    o("vainilla", "Vainilla"), o("canela", "Canela y especias"), o("citricos", "Cítricos"), o("florales", "Florales"),
    o("lavanda", "Lavanda"), o("madera", "Maderas"), o("aroma-cafe", "Café"), o("frutales", "Frutales"),
    o("frescos", "Frescos y menta"), o("sin-aroma", "Prefiero sin aroma")
  ];

  const restricciones = [
    i("sin-cafeina", "Café o cafeína", "☕"), i("sin-alcohol", "Alcohol", "🍷"),
    i("sin-nueces", "Nueces o cacahuate (alergia)", "🥜"), i("sin-gluten", "Gluten", "🌾"), i("sin-lacteos", "Lácteos", "🥛"),
    i("vegano", "Productos de origen animal", "🌱"), i("sin-azucar", "Azúcar", "🍬"),
    i("sin-fragancias", "Fragancias (piel sensible)", "🌸"), i("sin-plantas", "Plantas", "🪴"),
    i("sin-comida", "Comida en general", "🍽️")
  ];

  const noRecibir = [
    i("no-tazas", "Tazas o termos", "🫖"), i("no-ropa", "Ropa", "👕"), i("no-velas", "Velas o difusores", "🕯️"), i("no-dulces", "Dulces", "🍬"),
    i("no-decoracion", "Adornos", "🏠"), i("no-cosmeticos", "Maquillaje o cremas", "💄"),
    i("no-peluches", "Peluches", "🧸"), i("no-libros", "Libros", "📚"), i("no-accesorios", "Joyería o accesorios", "💍"),
    i("no-tarjetas", "Tarjetas de regalo", "💳")
  ];

  const categoriasRegalo = [
    o("cafe-te", "Café y té"), o("tazas-termos", "Termos y tazas"), o("libros", "Libros"),
    o("papeleria", "Papelería y escritorio"), o("plantas", "Plantas y jardín"), o("tecnologia", "Accesorios tecnológicos"),
    o("cuidado", "Cuidado personal"), o("decoracion", "Decoración y hogar"), o("juegos", "Juegos de mesa"),
    o("cocina", "Cocina"), o("deporte", "Deporte y bienestar"), o("gourmet", "Snacks y gourmet"),
    o("experiencias", "Experiencias"), o("arte", "Arte y manualidades"), o("viaje", "Accesorios de viaje"),
    o("moda", "Moda y accesorios"), o("entretenimiento", "Entretenimiento"), o("otra", "Otra cosa")
  ];

  const prioridades = [
    { id: "encantaria", label: "Me encantaría", corto: "★★★" },
    { id: "gustaria", label: "Me gustaría", corto: "★★" },
    { id: "sorpresa", label: "Sería una sorpresa agradable", corto: "★" }
  ];


  /* ---------- Avatares navideños (ilustraciones originales en SVG) ---------- */
  const A = (id, label, fondo, dibujo) => ({ id, label, fondo, dibujo });
  const avatares = [
    A("santa", "Santa", "#9E2939", '<circle cx="50" cy="58" r="20" fill="#F2C9A5"/><path d="M28 60 Q30 86 50 88 Q70 86 72 60 Q62 70 50 70 Q38 70 28 60Z" fill="#FBF7EC"/><path d="M30 46 Q36 18 66 22 Q78 26 80 40 L70 42 Q64 32 56 34 Q44 36 70 46Z" fill="#C8303F"/><rect x="27" y="42" width="46" height="9" rx="4.5" fill="#FBF7EC"/><circle cx="81" cy="42" r="6" fill="#FBF7EC"/><circle cx="43" cy="58" r="2.4" fill="#282A27"/><circle cx="57" cy="58" r="2.4" fill="#282A27"/><ellipse cx="50" cy="64" rx="4" ry="3" fill="#E59A86"/><path d="M42 70 Q50 66 58 70" stroke="#E9DFC9" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    A("reno", "Reno", "#285747", '<path d="M34 36 L26 18 M30 27 L20 24 M66 36 L74 18 M70 27 L80 24" stroke="#C5A66B" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="30" cy="44" rx="8" ry="5" fill="#8A5A3C" transform="rotate(-25 30 44)"/><ellipse cx="70" cy="44" rx="8" ry="5" fill="#8A5A3C" transform="rotate(25 70 44)"/><path d="M34 44 Q50 32 66 44 L62 74 Q50 84 38 74Z" fill="#A56E48"/><ellipse cx="50" cy="72" rx="11" ry="9" fill="#D9B48C"/><circle cx="43" cy="54" r="2.6" fill="#282A27"/><circle cx="57" cy="54" r="2.6" fill="#282A27"/><circle cx="50" cy="67" r="6" fill="#D63A48"/><circle cx="48" cy="65" r="1.8" fill="#fff" opacity=".7"/>'),
    A("duende", "Duende", "#C5A66B", '<path d="M30 46 L50 10 L72 46Z" fill="#285747"/><circle cx="50" cy="10" r="4.5" fill="#9E2939"/><path d="M22 54 L34 50 L34 62Z M78 54 L66 50 L66 62Z" fill="#F2C9A5"/><circle cx="50" cy="60" r="18" fill="#F2C9A5"/><rect x="28" y="42" width="44" height="7" rx="3.5" fill="#9E2939"/><circle cx="43" cy="58" r="2.4" fill="#282A27"/><circle cx="57" cy="58" r="2.4" fill="#282A27"/><circle cx="39" cy="65" r="3" fill="#E59A86" opacity=".7"/><circle cx="61" cy="65" r="3" fill="#E59A86" opacity=".7"/><path d="M44 68 Q50 73 56 68" stroke="#282A27" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
    A("muneco", "Muñeco de nieve", "#2E6DB4", '<circle cx="50" cy="60" r="22" fill="#FBF7EC"/><rect x="34" y="22" width="32" height="20" rx="2" fill="#282A27"/><rect x="28" y="40" width="44" height="6" rx="3" fill="#282A27"/><rect x="34" y="35" width="32" height="5" fill="#9E2939"/><circle cx="42" cy="56" r="2.6" fill="#282A27"/><circle cx="58" cy="56" r="2.6" fill="#282A27"/><path d="M50 61 L66 65 L50 66Z" fill="#E07A2E"/><circle cx="41" cy="72" r="1.6" fill="#282A27"/><circle cx="47" cy="75" r="1.6" fill="#282A27"/><circle cx="53" cy="75" r="1.6" fill="#282A27"/><circle cx="59" cy="72" r="1.6" fill="#282A27"/>'),
    A("pinguino", "Pingüino", "#7FB3C9", '<ellipse cx="50" cy="58" rx="25" ry="28" fill="#282A27"/><ellipse cx="50" cy="62" rx="17" ry="20" fill="#FBF7EC"/><circle cx="43" cy="52" r="2.6" fill="#282A27"/><circle cx="57" cy="52" r="2.6" fill="#282A27"/><path d="M45 58 L55 58 L50 64Z" fill="#E9A23B"/><path d="M28 74 Q50 82 72 74 L72 80 Q50 88 28 80Z" fill="#9E2939"/><rect x="58" y="76" width="7" height="14" rx="2" fill="#9E2939"/>'),
    A("oso", "Oso polar", "#183D32", '<circle cx="31" cy="34" r="9" fill="#FBF7EC"/><circle cx="69" cy="34" r="9" fill="#FBF7EC"/><circle cx="31" cy="34" r="4" fill="#E9DFC9"/><circle cx="69" cy="34" r="4" fill="#E9DFC9"/><circle cx="50" cy="56" r="25" fill="#FBF7EC"/><ellipse cx="50" cy="66" rx="11" ry="8" fill="#E9DFC9"/><ellipse cx="50" cy="62" rx="4.5" ry="3.2" fill="#282A27"/><circle cx="41" cy="52" r="2.6" fill="#282A27"/><circle cx="59" cy="52" r="2.6" fill="#282A27"/><path d="M46 69 Q50 72 54 69" stroke="#282A27" stroke-width="2" fill="none" stroke-linecap="round"/>'),
    A("galleta", "Galleta de jengibre", "#E9DFC9", '<circle cx="50" cy="32" r="14" fill="#B8723E"/><path d="M36 46 Q50 42 64 46 L80 54 Q84 60 78 62 L66 58 L70 82 Q70 88 63 87 L50 74 L37 87 Q30 88 30 82 L34 58 L22 62 Q16 60 20 54Z" fill="#B8723E"/><circle cx="45" cy="30" r="2" fill="#FBF7EC"/><circle cx="55" cy="30" r="2" fill="#FBF7EC"/><path d="M44 37 Q50 41 56 37" stroke="#FBF7EC" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="50" cy="54" r="2.6" fill="#9E2939"/><circle cx="50" cy="63" r="2.6" fill="#285747"/><path d="M24 56 Q27 58 30 56 M70 56 Q73 58 76 56" stroke="#FBF7EC" stroke-width="2" fill="none"/>'),
    A("estrella", "Estrella", "#183D32", '<path d="M50 14 L60 38 L86 40 L66 57 L72 83 L50 69 L28 83 L34 57 L14 40 L40 38Z" fill="#E3C27A" stroke="#C5A66B" stroke-width="2" stroke-linejoin="round"/><circle cx="43" cy="50" r="2.6" fill="#282A27"/><circle cx="57" cy="50" r="2.6" fill="#282A27"/><path d="M44 58 Q50 63 56 58" stroke="#282A27" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="38" cy="56" r="3" fill="#E59A86" opacity=".6"/><circle cx="62" cy="56" r="3" fill="#E59A86" opacity=".6"/>'),
    A("arbol", "Arbolito", "#F5EEDC", '<path d="M50 14 L70 42 L62 42 L76 62 L66 62 L80 80 L20 80 L34 62 L24 62 L38 42 L30 42Z" fill="#285747"/><rect x="45" y="80" width="10" height="9" fill="#8A5A3C"/><circle cx="50" cy="14" r="5" fill="#C5A66B"/><circle cx="44" cy="40" r="3" fill="#9E2939"/><circle cx="57" cy="52" r="3" fill="#C5A66B"/><circle cx="40" cy="60" r="3" fill="#C5A66B"/><circle cx="60" cy="70" r="3" fill="#9E2939"/><circle cx="46" cy="72" r="3" fill="#FBF7EC"/>'),
    A("regalo", "Regalo", "#285747", '<rect x="22" y="44" width="56" height="40" rx="3" fill="#9E2939"/><rect x="18" y="34" width="64" height="14" rx="3" fill="#B5394A"/><rect x="45" y="34" width="10" height="50" fill="#C5A66B"/><path d="M50 34 Q36 14 30 26 Q28 34 50 34 Q72 34 70 26 Q64 14 50 34Z" fill="none" stroke="#C5A66B" stroke-width="5" stroke-linejoin="round"/>'),
    A("esfera", "Esfera", "#9E2939", '<rect x="43" y="14" width="14" height="10" rx="2" fill="#C5A66B"/><path d="M50 14 Q50 6 56 8" stroke="#C5A66B" stroke-width="2.5" fill="none"/><circle cx="50" cy="56" r="30" fill="#285747"/><path d="M22 48 Q50 40 78 48 M21 62 Q50 70 79 62" stroke="#C5A66B" stroke-width="3" fill="none"/><path d="M30 55 L34 52 L38 55 L42 52 L46 55 L50 52 L54 55 L58 52 L62 55 L66 52 L70 55" stroke="#FBF7EC" stroke-width="2.2" fill="none"/><ellipse cx="38" cy="38" rx="6" ry="3.5" fill="#fff" opacity=".35" transform="rotate(-30 38 38)"/>'),
    A("baston", "Bastón de caramelo", "#F5EEDC", '<path d="M58 88 L58 34 Q58 18 44 18 Q30 18 30 32" stroke="#FBF7EC" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M58 88 L58 34 Q58 18 44 18 Q30 18 30 32" stroke="#C8303F" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="7 7"/><path d="M72 30 L76 22 L80 30 L88 32 L80 35 L76 43 L72 35 L64 32Z" fill="#C5A66B"/>'),
    A("gato", "Gato navideño", "#C5A66B", '<path d="M28 48 L30 22 L46 38Z M72 48 L70 22 L54 38Z" fill="#6B6B68"/><circle cx="50" cy="58" r="24" fill="#6B6B68"/><path d="M30 38 Q46 8 74 22 L66 40Z" fill="#C8303F"/><circle cx="76" cy="22" r="5" fill="#FBF7EC"/><rect x="28" y="34" width="40" height="7" rx="3.5" fill="#FBF7EC" transform="rotate(-12 48 37)"/><ellipse cx="41" cy="56" rx="3" ry="4" fill="#C5E06B"/><ellipse cx="59" cy="56" rx="3" ry="4" fill="#C5E06B"/><path d="M47 63 L53 63 L50 66Z" fill="#E59A86"/><path d="M30 64 L42 65 M30 69 L42 67 M70 64 L58 65 M70 69 L58 67" stroke="#E9DFC9" stroke-width="1.5"/>'),
    A("cascanueces", "Cascanueces", "#183D32", '<rect x="32" y="12" width="36" height="22" rx="3" fill="#282A27"/><rect x="32" y="30" width="36" height="5" fill="#C5A66B"/><rect x="34" y="35" width="32" height="34" rx="4" fill="#F2C9A5"/><circle cx="43" cy="47" r="2.4" fill="#282A27"/><circle cx="57" cy="47" r="2.4" fill="#282A27"/><path d="M40 55 Q50 51 60 55" stroke="#FBF7EC" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="40" y="59" width="20" height="8" rx="2" fill="#FBF7EC"/><path d="M42 63 H58" stroke="#282A27" stroke-width="1.5"/><rect x="28" y="69" width="44" height="20" rx="4" fill="#9E2939"/><path d="M36 74 H64 M36 80 H64" stroke="#C5A66B" stroke-width="2"/>'),
    A("chocolate", "Taza de chocolate", "#285747", '<path d="M24 44 H70 V66 Q70 84 47 84 Q24 84 24 66Z" fill="#FBF7EC"/><path d="M70 50 Q84 50 82 62 Q80 72 68 70" stroke="#FBF7EC" stroke-width="6" fill="none"/><ellipse cx="47" cy="44" rx="23" ry="5" fill="#6B4A33"/><circle cx="40" cy="42" r="4" fill="#FBF7EC"/><circle cx="50" cy="41" r="3.5" fill="#FBF7EC"/><path d="M38 34 Q34 28 40 22 M50 32 Q46 26 52 18 M60 34 Q56 28 62 22" stroke="#FBF7EC" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M30 62 H64" stroke="#9E2939" stroke-width="4"/>'),
    A("trineo", "Trineo", "#7FB3C9", '<path d="M18 70 H78 Q88 70 86 60" stroke="#C5A66B" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 70 V62 M64 70 V62" stroke="#C5A66B" stroke-width="4"/><path d="M20 40 H74 L70 62 H26Z" fill="#9E2939"/><path d="M20 40 Q14 40 16 50" stroke="#9E2939" stroke-width="6" fill="none"/><rect x="34" y="24" width="18" height="16" fill="#285747"/><rect x="41" y="24" width="4" height="16" fill="#C5A66B"/><rect x="54" y="30" width="14" height="10" fill="#C5A66B"/><path d="M28 50 H66" stroke="#C5A66B" stroke-width="2"/>')
  ];
  function avatarSVG(id, clase) {
    const a = avatares.find((x) => x.id === id) || avatares[0];
    return `<svg class="${clase || "avatar"}" viewBox="0 0 100 100" role="img" aria-label="${a.label}"><circle cx="50" cy="50" r="50" fill="${a.fondo}"/>${a.dibujo}</svg>`;
  }
  const emojis = ["🎁", "🎄", "⭐", "☕", "🍫", "🌮", "🎮", "📚", "🎧", "⚽", "🏃", "🌵", "🌸", "🐱", "🐶", "🎨", "📷", "✈️", "🧶", "🍷", "🎬", "🎸", "🧘", "✨"];

  // Índices de búsqueda rápida.
  const mapa = {};
  const indexar = (lista, grupo) => lista.forEach((x) => (mapa[grupo + ":" + x.id] = x));
  interesesGrupos.forEach((g) => indexar(g.opciones, "interes"));
  indexar(personalidad, "personalidad");
  indexar(prendas, "prenda");
  indexar(equipos, "equipo");
  indexar(generosLibro, "libro");
  indexar(estilos, "estilo");
  indexar(colores, "color");
  indexar(tiposRegalo, "tipo");
  indexar(formato, "formato");
  indexar(sorpresas, "sorpresa");
  indexar(aromas, "aroma");
  indexar(restricciones, "restriccion");
  indexar(noRecibir, "no");
  indexar(categoriasRegalo, "categoria");
  indexar(prioridades, "prioridad");

  function etiqueta(grupo, id) {
    const x = mapa[grupo + ":" + id];
    return x ? x.label : id;
  }
  function grupoDeInteres(id) {
    return interesesGrupos.find((g) => g.opciones.some((x) => x.id === id));
  }
  function tagDeInteres(id) {
    const x = mapa["interes:" + id];
    return x ? x.tag : id;
  }
  function tagsDeInteres(id) {
    const x = mapa["interes:" + id];
    return x ? x.tags || [x.tag] : [id];
  }

  window.Preguntas = {
    interesesGrupos, personalidad, estilos, colores, tiposRegalo, formato, sorpresas, aromas,
    restricciones, noRecibir, categoriasRegalo, prioridades, prendas, equipos, generosLibro, tagsDeInteres, avatares, avatarSVG, emojis, etiqueta, grupoDeInteres, tagDeInteres, mapa
  };
})();
