# El Expediente Secreto de Santa · Navidad 2026

*Departamento de Regalos del Polo Norte*

Directorio navideño de gustos para un intercambio de unas 35 personas. Cada participante crea su expediente con un personaje navideño y un emoji, y elige cómo ayudar a su amigo secreto: **escribir de una a tres opciones de regalo** (1 minuto) o **tocar sus gustos** en opciones de respuesta para que lo sorprendan (unos 2 minutos, sin escribir nada). También puede hacer ambas cosas. Todos pueden ver todos los expedientes. El sorteo se hace con papelitos; después, cada quien busca en el directorio a la persona que le tocó y encuentra ideas de regalo de $300 a $400 MXN.

- La aplicación **no hace sorteos, no usa códigos y no sabe quién le regala a quién.**
- Sin cuentas, sin contraseñas para participantes, sin servidores, sin API keys, sin IA, sin costos.
- HTML, CSS y JavaScript publicados gratis en GitHub Pages. Funciona en teléfonos y computadoras.

## Cómo funciona

1. El participante entra al enlace, toca **Crear mi expediente**, lee cómo funciona el intercambio y elige su camino: de una a tres opciones de regalo, o sus gustos.
2. Al guardar, ve un aviso de que su expediente será visible para todo el intercambio.
3. Su expediente aparece de inmediato en **su** teléfono, y con un botón lo envía por correo a **maribel.ramiro@banxico.org.mx** (también puede copiar el mensaje o descargarlo como archivo para adjuntarlo).
4. El organizador pega los mensajes en su oficina (`admin.html`) y publica un archivo `datos/participantes.json` en GitHub. Desde ese momento aparece en el directorio de todos.

> ¿Por qué el paso 4? Una página gratuita de GitHub Pages solo puede mostrar archivos; no puede recibir información de los visitantes. Publicar el archivo toma un par de minutos y se puede hacer una o dos veces al día. Esta es la opción más sencilla y estable sin pagar ni crear cuentas a nadie.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Directorio, cuestionario y expedientes. |
| `admin.html` | Oficina del organizador (no está enlazada desde la aplicación). |
| `css/estilos.css` | Todo el diseño. |
| `js/config.js` | **Único archivo que tienes que editar**: nombre y correo de quien recibe, número de participantes, repositorio. |
| `js/preguntas.js` | Opciones del cuestionario y los 16 personajes navideños. |
| `js/catalogo.js` | Catálogo de 79 ideas de regalo para México ($300 a $400). |
| `js/sugerencias.js` | Reglas que cruzan cada expediente con el catálogo (sin IA). |
| `js/vista-expediente.js` | Tarjetas del directorio, expediente e ideas de regalo. |
| `js/nucleo.js`, `js/app.js`, `js/admin.js` | Lógica de la aplicación y del panel. |
| `datos/participantes.json` | El directorio publicado. Trae 3 expedientes **de ejemplo** que desaparecen al publicar por primera vez. |
| `datos/ejemplo-respaldo.json` | Respaldo de ejemplo para practicar en el panel. |
| `fuentes/` | Tipografías incluidas (Fredoka, Nunito, Caveat; licencia SIL OFL). |
| `docs/` | Guías para el organizador y participantes, privacidad y pruebas. |
| `pruebas/` | Pruebas automáticas y generador de datos de ejemplo. |

## Publicar gratis en GitHub Pages (10 minutos)

1. Crea una cuenta gratuita en <https://github.com>.
2. Toca **+** → **New repository**. Nombre: por ejemplo `intercambio-2026`. Elige **Public** y toca **Create repository**.
3. Toca **uploading an existing file**, descomprime el ZIP y arrastra **el contenido** de la carpeta `expediente-santa` (no la carpeta). Toca **Commit changes**.
4. **Settings** → **Pages** → *Deploy from a branch* → rama **main**, carpeta **/ (root)** → **Save**.
5. En 1 o 2 minutos aparecerá tu enlace: `https://TU-USUARIO.github.io/intercambio-2026/`
6. Edita `js/config.js` en GitHub (ícono del lápiz): ya vienen puestos `nombreOrganizador: "Maribel"` y `correoOrganizador: "maribel.ramiro@banxico.org.mx"`; ajusta `participantesEsperados` si cambia el número y, si quieres, `repositorioGithub` (ej. `"tu-usuario/intercambio-2026"`). **Commit changes**.
7. Abre el enlace: verás tres tarjetas de ejemplo. Tócalas para ver cómo luce un expediente.
8. Tu oficina está en `https://TU-USUARIO.github.io/intercambio-2026/admin.html`. No la compartas.

Comparte con los participantes **solo** el enlace principal. El resto está en `docs/ORGANIZADOR.md`.

## Probar en tu computadora (opcional)

```bash
cd expediente-santa
python3 -m http.server 8000
# abre http://localhost:8000
```
(Con doble clic sobre `index.html` el directorio no puede leer su archivo; usa el servidor.)
