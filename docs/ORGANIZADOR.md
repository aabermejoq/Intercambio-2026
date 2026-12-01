# Instrucciones para el organizador

## Tu trabajo, en resumen

1. Compartir el enlace.
2. Pegar en tu oficina los mensajes que te manden.
3. Publicar el archivo actualizado en GitHub (un par de minutos, una o dos veces al día).

La aplicación no participa en el sorteo: los papelitos son cosa tuya. 🎄

## Antes de empezar

1. Publica la aplicación (ver `README.md`) y ajusta `js/config.js`.
2. Entra a `admin.html` en tu computadora o tu teléfono principal y crea una contraseña. Solo sirve para que nadie más entre a tu oficina desde ese dispositivo.
3. Si usarás otro dispositivo después, exporta un respaldo y lo importas allá.

## Mensaje sugerido para el grupo

> 🎄 ¡Llegó el Expediente Secreto de Santa! Entra a este enlace, toca «Crear mi expediente» y cuéntanos tus gustos (son 5 minutos): ENLACE
> Al final, toca el botón para mandármelo y así aparecerás en el directorio. Después del sorteo, busca a quien te tocó y descubre qué le gusta. Presupuesto: $300 a $400.

## Día a día

**Recibir.** Los mensajes empiezan con 🎅 y traen un texto largo `EXPSANTA3.…`. En la sección 1 pégalos (puedes pegar muchos juntos, incluso un chat exportado de WhatsApp) y toca **Agregar expedientes**. Si te mandaron archivos `.txt`, usa **Cargar archivos**.
- Si alguien corrige su expediente desde el mismo teléfono, se actualiza solo.
- Si alguien lo corrige desde **otro** teléfono (con «¿Es tu expediente? Corrígelo»), el cambio aparece en **Cambios por revisar**: míralo y toca **Aceptar** o **Descartar**. Así nadie puede cambiar el expediente de otra persona sin que lo notes.

**Publicar.** Sección 3 → **Descargar participantes.json** → en GitHub, carpeta `datos` → **Add file** → **Upload files** → arrastra el archivo → **Commit changes**. Espera 1 a 3 minutos y toca **Volver a revisar lo publicado**: todos deben decir «Publicado».

## Funciones de la oficina

- Contador de perfiles completados («28 de 35»), publicados, pendientes y los que faltan.
- Buscar, ver el expediente completo, **Editar** (abre el mismo cuestionario en otra pestaña; al terminar, el cambio llega solo a tu oficina) y **Eliminar** (pide confirmación).
- **Llenar un expediente por alguien**, para quien prefiera dictarte sus respuestas o no use mucho el teléfono.
- Aviso «¿Duplicado?» cuando dos expedientes tienen el mismo nombre (por ejemplo, alguien que lo llenó dos veces). Elimina el que sobre.
- Exportar a Excel (CSV), exportar e importar respaldo.

## Expedientes de ejemplo

El directorio trae a Mari, Coque y Lu con la etiqueta «Ejemplo». Desaparecen la primera vez que publiques tu `participantes.json`. Para practicar en la oficina, importa `datos/ejemplo-respaldo.json` y luego elimínalos antes de publicar.

## Problemas frecuentes

| Situación | Qué hacer |
|---|---|
| «No me aparece en el directorio» | Revisa que esté en tu tabla como «Publicado». Si no, pega su mensaje y publica. |
| Alguien cambió de teléfono y quiere corregir | Puede usar «¿Es tu expediente? Corrígelo» (te llegará para revisión) o tú lo corriges con **Editar**. |
| Olvidaste la contraseña de la oficina | «Olvidé mi contraseña» borra la oficina de ese dispositivo; importa tu último respaldo. |
| Quieres cambiar preguntas o ideas | `js/preguntas.js` y `js/catalogo.js` (comentados en español). |
