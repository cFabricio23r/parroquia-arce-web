# Entregables para redes — App y Web

Todo sale de fotos reales de la página de Facebook y de capturas reales del sitio y de la app.

## App (`app/`)

| Archivo | Formato | Duración | Dónde se publica |
|---|---|---|---|
| `app-reel-con-voz.mp4` / `-sin-voz` | 1080×1920 | 53,5 s | Instagram Reels, Facebook Reels, TikTok |
| `app-historia-con-voz.mp4` / `-sin-voz` | 1080×1920 | 15 s | Historias de Instagram y Facebook, TikTok |
| `app-facebook-4x5-con-voz.mp4` / `-sin-voz` | 1080×1350 | 63,5 s | Publicación normal de Facebook |
| `app-portada.jpg` | 1080×1920 | imagen | Portada del reel |

## Web (`web/`)

| Archivo | Formato | Duración | Dónde se publica |
|---|---|---|---|
| `web-reel-con-voz.mp4` / `-sin-voz` | 1080×1920 | 45 s | Instagram Reels, Facebook Reels, TikTok |
| `web-historia-con-voz.mp4` / `-sin-voz` | 1080×1920 | 15 s | Historias de Instagram y Facebook, TikTok |
| `web-facebook-4x5-con-voz.mp4` / `-sin-voz` | 1080×1350 | 53,5 s | Publicación normal de Facebook |
| `web-portada.jpg` | 1080×1920 | imagen | Portada del reel |

Las piezas web muestran el sitio **en versión de escritorio**: primero la página entera con el menú y después un zoom a la parte que se nombra. Las capturas están en `../capturas-web/escritorio-video/` (1280 px de ancho, tomadas el 1/11/2026).

## Audio

- **Con voz:** todas las piezas llevan **la voz del párroco** (grabaciones del 5/11/2026 y, la historia de la app, la del 10/11/2026). Todas llevan efectos. Ninguna versión tiene música, así que esta sirve también como "sin música": se le puede poner un sonido de la biblioteca de cada red al publicar.
- **Sin voz:** solo efectos, para el audio del párroco. Los tiempos están abajo.
- Los videos de Facebook llevan **subtítulos quemados** en las dos versiones. Si el párroco cambia las frases, hay que regenerarlos.

## Historias

La tarjeta final deja libre el espacio debajo de "Tocá el enlace". Ahí va el sticker de enlace:
- App: parroquiaciudadarce.org/app
- Web: parroquiaciudadarce.org

## Tiempos del guion para el audio del párroco

### Web · reel (45 s) y Facebook 4:5 (53,5 s), con la voz del párroco
| Reel | Facebook | Frase, como la dice el párroco |
|---|---|---|
| 0,3 s | 0,5 s | ¿Buscás horarios de misa, tu ermita o las próximas actividades? |
| 6,3 s | 6,5 s | Nuestra parroquia vive en veintidós sectores y veinticuatro grupos y ministerios. |
| 13,3 s | 14 s | Ahora está en un solo lugar. |
| 16,5 s | 17,6 s | Consultá los horarios de misa y cómo pedir los sacramentos. |
| 21,5 s | 24 s | Encontrá tu sector, tu ermita y sus horarios. |
| 26,3 s | 30 s | Mirá la agenda de celebraciones y actividades. |
| 30,9 s | 36 s | Seguí las noticias, fotos y transmisiones en vivo. |
| 35,7 s | 42 s | Y escuchá la radio de la parroquia. |
| 39 s | 47,5 s | Visitá parroquiaciudadarce.org. |

### App · reel (53,5 s) y Facebook 4:5 (63,5 s), con la voz del párroco
| Reel | Facebook | Frase, como la dice el párroco |
|---|---|---|
| 0,4 s | 0,5 s | En Ciudad Arce, la fe se vive en comunidad. |
| 5,4 s | 5,4 s | Veintidós sectores y veinticuatro grupos que celebran, rezan y sirven juntos. |
| 12,3 s | 14,3 s | Pero, ¿cómo enterarse de lo que pasa? |
| 15,7 s | 17,3 s | Ahora, toda la parroquia cabe en tu teléfono. |
| 19,4 s | 21,1 s | Conocé tu sector, tu ermita y sus grupos. |
| 24,15 s | 28 s | Mirá las misas y actividades de cada mes. |
| 28,75 s | 35 s | Rezá con el Evangelio del día y el Santo Rosario. |
| 33,35 s | 41,5 s | Y escuchá la radio de la parroquia, en vivo. |
| 37,75 s | 47,8 s | La parroquia vive en sus comunidades. Y ahora, también en tu bolsillo. |
| 44,67 s | 54,5 s | Escaneá el código, o entrá a parroquiaciudadarce.org/app. |

El texto de estas tablas sale de transcribir las grabaciones con Whisper (los modelos small y medium coinciden), pero nadie lo comprobó escuchándolo. Los títulos grandes en pantalla siguen el guion original ("¿Cómo enterarte de todo lo que pasa?", "Evangelio del día y Rosario"), así que no dicen exactamente lo mismo que la voz.

### Historias (15 s)
| Web | | App | |
|---|---|---|---|
| 0,25 s | ¿Buscás información de tu parroquia? | 0,3 s | Tu parroquia, también en tu bolsillo. |
| 3,3 s | Horarios de misa y sacramentos. | 3,3 s | Conocé tu sector y su ermita. |
| 7,2 s | Tu sector y su ermita. | 7,3 s | Escuchá la radio parroquial, en vivo. |
| 10,65 s | Todo en parroquiaciudadarce.org. | 11,5 s | Descargá la app. Tocá el enlace. |

## Volver a generar

`../piezas-redes/build.cjs` arma los proyectos de `../video-web/` y `../piezas-redes/`. `../piezas-redes/portadas.cjs` arma las portadas.

La voz guía está en `../piezas-redes/voz/`: `node build.cjs voz` desde `../piezas-redes/`. La voz del párroco para la app está cortada por frase en `../video-comunidad/assets/voice/` (v0–v9), con todas las frases al mismo volumen y los picos limitados.

## Estado y pendientes

Comprobado en los MP4 finales: tamaño, duración, pista de audio y fotogramas. La mezcla con voz queda cerca de −18 LUFS, con pico máximo de −1,4 dBTP (medido).

**Antes de publicar:**
- **Nadie escuchó todavía los audios.** Hay que oír la pronunciación de la voz guía, sobre todo "parroquia ciudad arce punto org".
- **Fechas en pantalla.** La agenda del sitio muestra el 1 de noviembre como evento destacado y la de la app muestra "Octubre 2026". Si se publica más adelante, conviene renovar las capturas.
- **Menores.** Falta la confirmación de permisos de la parroquia. Revisar sobre todo `m83-26` (gancho del reel, la historia y el video de Facebook de la app) y `m130-14` (Pastoral Juvenil, video web). No se comprobó la edad de las personas.
- **"Aviso de prueba".** Sigue publicado en `/` y `/noticias` del sitio. Estos videos no muestran esas páginas, pero quien entre a la web lo verá; hay que borrarlo en el CMS.
- **Títulos genéricos en `/actividad`.** "Publicación de la parroquia" alcanza a verse un momento.
- **Cifras.** 22 sectores y 24 grupos salen de la auditoría del CMS del 6/10/2026; no se volvieron a comprobar.
- **QR.** Desde el 10/11/2026 lleva a la descarga del APK en Google Drive (`drive.google.com/file/d/1n72FHD824vKfBguETJ0Hzivlqr7QMvYN`). Sale solo en el reel y el video de Facebook de la app. Se decodificó por software en la imagen y en el video final, pero no se escaneó con un teléfono. El texto en pantalla y la voz siguen diciendo "parroquiaciudadarce.org/app".
- **Música.** Ninguna pieza lleva.
