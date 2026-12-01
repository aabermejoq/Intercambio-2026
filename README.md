# El Expediente Secreto de Santa · Navidad 2026

*Departamento de Regalos del Polo Norte*

Directorio navideño de gustos para un intercambio de unas 35 personas. Cada participante crea su expediente (unos 5 minutos) con un personaje navideño, un emoji y sus gustos. Todos pueden ver todos los expedientes. El sorteo se hace con papelitos; después, cada quien busca en el directorio a la persona que le tocó y encuentra ideas de regalo de $300 a $400 MXN.

- La aplicación **no hace sorteos, no usa códigos y no sabe quién le regala a quién.**
- Sin cuentas, sin contraseñas para participantes, sin servidores, sin API keys, sin IA, sin costos.
- HTML, CSS y JavaScript publicados gratis en GitHub Pages. Funciona en teléfonos y computadoras.

## Cómo funciona

1. El participante entra al enlace, toca **Crear mi expediente**, elige su personaje y contesta.
2. Al guardar, ve un aviso de que su expediente será visible para todo el intercambio.
3. Su expediente aparece de inmediato en **su** teléfono, y con un botón se lo manda al organizador (WhatsApp, compartir, copiar o archivo).
4. El organizador pega los mensajes en su oficina (`admin.html`) y publica un archivo `datos/participantes.json` en GitHub. Desde ese momento aparece en el directorio de todos.

> ¿Por qué el paso 4? Una página gratuita de GitHub Pages solo puede mostrar archivos; no puede recibir información de los visitantes. Publicar el archivo toma un par de minutos y se puede hacer una o dos veces al día. Esta es la opción más sencilla y estable sin pagar ni crear cuentas a nadie.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Directorio, cuestionario y expedientes. |
| `admin.html` | Oficina del organizador (no está enlazada desde la aplicación). |
| `css/estilos.css` | Todo el diseño. |
| `js/config.js` | **Único archivo que tienes que editar**: tu nombre, fecha, número de participantes, WhatsApp, repositorio. |
| `js/preguntas.js` | Opciones del cuestionario y los 16 personajes navideños. |
| `js/catalogo.js` | Catálogo de 81 ideas de regalo para México ($300 a $400). |
| `js/sugerencias.js` | Reglas que cruzan cada expediente con el catálogo (sin IA). |
| `js/vista-expediente.js` | Tarjetas del directorio, expediente e ideas de regalo. |
| `js/nucleo.js`, `js/app.js`, `js/admin.js` | Lógica de la aplicación y del panel. |
| `datos/participantes.json` | El directorio publicado. Trae 3 expedientes **de ejemplo** que desaparecen al publicar por primera vez. |
| `datos/ejemplo-respaldo.json` | Respaldo de ejemplo para practicar en el panel. |
| `fuentes/` | Tipografías incluidas (Fraunces, DM Sans, Caveat; licencia SIL OFL). |
| `docs/` | Guías para el organizador y participantes, privacidad y pruebas. |
| `pruebas/` | Pruebas automáticas y generador de datos de ejemplo. |
