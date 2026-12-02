# Pruebas realizadas

Pruebas automáticas de extremo a extremo con un navegador Chromium real (Playwright), servido igual que en GitHub Pages. Se simularon tres dispositivos: el teléfono de quien crea su expediente (que se cerró y se volvió a abrir), el teléfono de quien regala y la computadora del organizador.

**Resultado: 92 de 92 pruebas aprobadas, sin errores en la consola.**

| | Prueba |
|---|---|
| ✅ | Inicio muestra el directorio en tarjetas |
| ✅ | Tarjeta: nombre, descripción y cómo quiere su regalo |
| ✅ | Inicio con contexto y saludo navideño |
| ✅ | Tarjeta: avatar y emoji |
| ✅ | Sin desbordamiento horizontal en teléfono |
| ✅ | Sin enlace visible al panel |
| ✅ | Guardado automático del avance |
| ✅ | Bienvenida con contexto y saludo navideño |
| ✅ | Dos caminos: tres opciones o gustos |
| ✅ | Camino rápido: solo 2 pasos |
| ✅ | Valida que haya nombre |
| ✅ | No pide apellidos, teléfono, dirección ni edad |
| ✅ | Elegir avatar y emoji |
| ✅ | Sin preguntas abiertas salvo el nombre |
| ✅ | Empieza con un solo espacio para una opción |
| ✅ | Pide al menos una opción |
| ✅ | Máximo tres opciones |
| ✅ | Puede quedarse con una, dos o tres (quitar una) |
| ✅ | En el camino rápido el botón ya dice Guardar |
| ✅ | Opción de agregar también sus gustos |
| ✅ | Gustos: todo opción múltiple |
| ✅ | Favoritos: opción múltiple; solo el equipo se escribe |
| ✅ | Equipo y libros aparecen porque eligió Deportes y Leer |
| ✅ | Sin tiendas ni relojes |
| ✅ | Lo que NO: todo opción múltiple |
| ✅ | Aviso de privacidad visible en la última pantalla |
| ✅ | Atrás conserva respuestas |
| ✅ | Aviso de privacidad antes de guardar (texto exacto) |
| ✅ | Cancelar el aviso regresa al cuestionario |
| ✅ | Pantalla final con saludo navideño |
| ✅ | Pantalla final sin códigos |
| ✅ | Sin fecha de intercambio |
| ✅ | Botón de correo a maribel.ramiro@banxico.org.mx |
| ✅ | El correo trae el expediente completo en el cuerpo |
| ✅ | Dirección de correo visible |
| ✅ | Mensaje para el organizador copiado |
| ✅ | Se marca como enviado |
| ✅ | Su expediente aparece de inmediato en su teléfono |
| ✅ | Expediente propio muestra marcas, equipo y libros |
| ✅ | Enlace inseguro descartado |
| ✅ | Libros pendientes impulsan la idea de libro |
| ✅ | Editar precarga respuestas |
| ✅ | Descargar archivo para el organizador |
| ✅ | La edición conserva el mismo expediente (no duplica) |
| ✅ | Los datos persisten al cerrar el navegador |
| ✅ | Otro teléfono: aún no ve lo no publicado |
| ✅ | Buscar por nombre (sin acentos) |
| ✅ | Mensaje claro si no encuentra a nadie |
| ✅ | Expediente muestra «sus opciones de regalo» |
| ✅ | Expediente muestra «lo que le gusta» |
| ✅ | Expediente muestra «lo que no le gusta» |
| ✅ | Expediente muestra «sus hobbies» |
| ✅ | Expediente muestra «prendas y accesorios que le gustan» |
| ✅ | Expediente muestra «libros que le gustan» |
| ✅ | Expediente muestra «preferencias y restricciones» |
| ✅ | Expediente muestra «pistas para encontrar el regalo perfecto» |
| ✅ | Expediente muestra «ideas de regalo» |
| ✅ | Expediente muestra «feliz navidad» |
| ✅ | Quien solo dejó 3 opciones: se ven destacadas y sin catálogo |
| ✅ | Expediente muestra «Sus equipos deportivos» |
| ✅ | Alergia a cacahuate excluye salsas y botanas |
| ✅ | Audífonos primero (estaban en su lista) |
| ✅ | Restricciones de Lu respetadas (fragancias, cafeína, vegano, dulces) |
| ✅ | Filtro por categoría |
| ✅ | Marcar y ver favoritas |
| ✅ | Botón grande para volver al directorio |
| ✅ | Corregir su expediente desde otro teléfono precarga datos |
| ✅ | Importar respaldo |
| ✅ | Recibir mensajes pegados (nuevo + actualización) |
| ✅ | Cambios sin llave quedan por revisar |
| ✅ | Aceptar cambios y ver perfil completo |
| ✅ | Contador de perfiles completados |
| ✅ | Editar desde el panel precarga el expediente |
| ✅ | El organizador no ve el aviso de privacidad al editar por otros |
| ✅ | La edición del organizador llega al panel |
| ✅ | Llenar un expediente por alguien |
| ✅ | Avisa posible duplicado (dos «Ana») |
| ✅ | Cancelar eliminación conserva |
| ✅ | Eliminar con confirmación |
| ✅ | Buscar en el panel |
| ✅ | Exportar CSV |
| ✅ | Exportar respaldo |
| ✅ | Archivo publicado sin llaves de edición |
| ✅ | Todos quedan «Publicado» |
| ✅ | Otro teléfono ve el expediente tras publicar |
| ✅ | Ya no aparecen ejemplos tras publicar |
| ✅ | Panel rechaza contraseña incorrecta |
| ✅ | Sin textos en inglés |
| ✅ | Sin códigos ni sorteo en la interfaz |
| ✅ | Una sola opción se muestra como «Su regalo ideal» |
| ✅ | Catálogo sin relojes ni talleres |
| ✅ | Catálogo: 50+ ideas dentro del presupuesto |

## Revisiones adicionales

- No hay llamadas a servicios externos ni de IA, ni API keys, ni CDN: la app solo lee `datos/participantes.json` de su propio sitio.
- No se usan diálogos nativos del navegador (podrían salir en inglés); todas las confirmaciones son propias y en español.
- No quedan códigos, sorteos ni emparejamientos en la interfaz ni en los datos.

## Volver a correr las pruebas

```bash
pip install playwright && python -m playwright install chromium
cd expediente-santa && python3 -m http.server 8765 &
python3 pruebas/pruebas_e2e.py
```

## Lo que no se pudo probar aquí

- Teléfonos físicos: se usó emulación móvil de Chromium (390×844, táctil). Safari en iPhone soporta todo lo que usa la app; en versiones de iOS anteriores a la 16.4 el mensaje para el organizador sale sin comprimir (más largo) y funciona igual.
- El botón «Enviar por correo» abre la app de correo del teléfono o la computadora; se verificó que el enlace va dirigido a maribel.ramiro@banxico.org.mx con el expediente completo (unos 1,000 caracteres en un perfil típico) y que el mensaje también queda copiado. Si un expediente fuera muy largo para el enlace, el correo se abre con una indicación para pegar el mensaje. No se pudo probar el envío real desde Outlook o Gmail.
- La subida real a GitHub: se simuló reemplazando `datos/participantes.json` en el servidor, que es exactamente lo que hace subir el archivo.
