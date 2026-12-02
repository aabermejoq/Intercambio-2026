# Almacenamiento, privacidad y respaldos

## Cómo se guardan los datos

```
Teléfono del participante            Organizador (admin.html)              GitHub Pages
─────────────────────────            ────────────────────────              ────────────
Llena su expediente                  Pega los mensajes recibidos
Lo ve de inmediato en su teléfono    Revisa, edita, elimina
Lo envía por correo          ──►       Descarga participantes.json   ──►     datos/participantes.json
                                                                                │
Todos los teléfonos leen el directorio ─────────────────────────────────────────┘
```

| Lugar | Qué guarda |
|---|---|
| Teléfono del participante (`localStorage`) | Su avance, su propio expediente, su llave de edición y sus ideas favoritas. |
| Navegador del organizador (`localStorage`) | Todos los expedientes recibidos y sus llaves de edición, cifrados con la contraseña de la oficina. |
| `datos/participantes.json` en GitHub | Los expedientes publicados, **en texto legible**, sin llaves de edición. |

`localStorage` no comparte nada entre teléfonos; lo único compartido es el archivo publicado.

## Privacidad: lo que hay que saber

- **El directorio es abierto por diseño.** Cualquier persona que tenga el enlace puede ver todos los expedientes. Por eso, antes de guardar, la aplicación muestra: *«Este expediente será visible para todas las personas que participan en el intercambio. Comparte únicamente información que te sientas cómodo compartiendo.»*
- **El repositorio de GitHub es público** (requisito de GitHub Pages gratis) y el sitio no tiene contraseña. Quien tenga el enlace o encuentre el repositorio podrá leer el directorio. Las páginas están marcadas para que los buscadores no las indexen, pero eso no es una protección.
- **No se piden** apellidos, teléfonos, direcciones, correos ni edad. Las alergias y lo que no quieren recibir son opcionales y sirven solo para orientar el regalo.
- **La aplicación no guarda quién le regala a quién.** No hay sorteo, ni códigos, ni registro de consultas.
- **Llaves de edición:** cada expediente tiene una llave aleatoria que solo conocen el teléfono de quien lo creó y la oficina. Los cambios que llegan sin esa llave quedan en «Cambios por revisar» hasta que el organizador los acepta.
- **La contraseña de la oficina** protege los datos guardados en ese navegador. No es una seguridad de servidor: el código de la página es visible para cualquiera (no contiene ninguna contraseña).
- **El respaldo y el CSV** contienen todo, incluidas las llaves de edición. Guárdalos en privado y no los subas a GitHub.
- El mensaje que viaja por correo no va cifrado (solo comprimido). Contiene lo mismo que después se publica en el directorio, más una llave de edición; por eso solo debe enviarse a maribel.ramiro@banxico.org.mx.
- La aplicación no se conecta a ningún servicio externo; las tipografías vienen incluidas. Los enlaces de referencia de las listas de deseos solo se abren si alguien los toca.

## Sincronización

- Un expediente nuevo o corregido aparece de inmediato en el teléfono de quien lo hizo (con la etiqueta «aún no se publica») y en el de los demás cuando el organizador publica.
- GitHub Pages tarda de 1 a 3 minutos en mostrar un archivo nuevo. La aplicación siempre pide la versión más reciente.

## Respaldos

1. Oficina → sección 4 → **Exportar respaldo** al final de cada sesión.
2. Para restaurar o cambiar de dispositivo: **Importar respaldo**. Si un expediente está en ambos lados, gana el más reciente.

## Al terminar el intercambio

1. Sube a `datos/` un `participantes.json` vacío: `{"formato":"directorio-santa","version":2,"participantes":[]}`, o borra el repositorio (**Settings → Danger zone → Delete this repository**).
2. En la oficina: **Borrar todos los datos de este dispositivo**, y borra los respaldos y CSV descargados.
