# REVIEW — "La parroquia vive en sus comunidades" (idea 1)

**Entregado (v2, 1/11/2026):** 1080×1920 · 30 fps · 43 s.
- `renders/parroquia-comunidades-vertical-v2-con-voz.mp4`: voz guía y efectos.
- `renders/parroquia-comunidades-vertical-v2-sin-voz.mp4`: solo efectos, para poner el audio del párroco con los tiempos de `../DECISIONES.md`.

La v1 (`renders/parroquia-comunidades-vertical.mp4`) se conserva como referencia.

## Estructura
1. 0–4 s · Gancho: templo lleno en la misa dominical, "Así se vive la fe en Ciudad Arce."
2. 4–13 s · Montaje de 5 fotos reales (Sector 15, Sector 8, Comunidades de Fe, Renovación Carismática, Sector 10) con barridos; cifras "22 sectores" y "24 grupos y ministerios"; pregunta "¿Cómo enterarte de todo lo que pasa?".
3. 13–32.4 s · Cuatro bloques foto → teléfono: cada foto se encoge dentro de la pantalla y se convierte en la pantalla real de la app (Sectores, Agenda, Rezar, Radio), acercamiento a la tarjeta y zoom a través hacia la siguiente foto.
4. 32.4–36.6 s · "La parroquia vive en sus comunidades. Y ahora, también en tu bolsillo." sobre la fachada del templo.
5. 36.6–43 s · Logo, QR y parroquiaciudadarce.org/app.

## Fuentes y datos
- Fotos: álbumes de la página de Facebook de la parroquia, vía Graph API (selección en `../fotos-facebook/seleccion-hd/`, con el texto de cada publicación en `pies-de-foto.json`). Los pies en pantalla salen de ese texto; ese texto describe la publicación, no a cada persona.
- La fachada (`m69-1`) se identificó por el arco, que dice "Parroquia Inmaculada Concepción de María"; el evento es la fiesta del Sector 3.
- Cifras 22 sectores y 24 grupos: auditoría del CMS del 6/10/2026 (`informe.md`). No se volvieron a comprobar para la v2.
- Voz: Kokoro local `ef_dora`, sin cambios desde la v1. Mezcla con voz −18.0 LUFS, pico −1.4 dBTP; sin voz −29.2 LUFS, pico −14.1 dBTP (medido, **no escuchado**).

## Cómo se renderizó
En este equipo no hay FFmpeg completo: se usó el de Remotion (`promo-app/node_modules/@remotion/compositor-win32-x64-msvc`), al que le faltan `setparams` y formatos que `hyperframes render` necesita a MP4. Por eso: secuencia PNG desde una copia sin `<audio>`, aplanado de los 192 fotogramas transparentes de la tarjeta final sobre `#09203e`, codificación con libx264 (CRF 16, BT.709) y mezcla aparte con los tiempos y volúmenes de `index.html`.

- `hyperframes render` puede salir con código 0 sin generar el MP4: comprobar que el archivo exista.
- `--format png-sequence` deja transparente el fondo que la escena hereda de la página: sin aplanar, la tarjeta final sale negra.

## Pendiente / débil
- Sin música (requiere sesión de HeyGen o un MP3 propio).
- Monaguillos que podrían ser menores se ven de lejos o de espaldas en algunas tomas; falta la confirmación de permisos de la parroquia.
- `o82-3` (1440×1080) y `m7-25` (1198×1600) se amplían más que el resto al llenar la pantalla vertical.
- Las tomas de altar de los Sectores 8 y 15 no muestran personas.
- El QR no se volvió a escanear en esta versión (la imagen no cambió).
