# Indicador de tarifa de DeepSeek

[Русский](README.md) · [English](README.en.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md)

> **Generado por IA.** Este complemento —código, pruebas, documentación, traducciones y gráficos— fue generado íntegramente por inteligencia artificial.

`@local/deepseek-tariff-indicator` es un plugin para DeepSeek Harness. Muestra la tarifa actual de la API de DeepSeek —**PEAK** u **OFF-PEAK**— directamente en el selector de modelo del campo de mensaje del chat y actualiza cada segundo la cuenta atrás hasta el próximo cambio de tarifa.

Repositorio: [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator).

- El indicador solo aparece para las rutas oficiales de DeepSeek (`deepseek-account` y `deepseek-official`); no aparece para modelos ni revendedores de terceros.
- En **PEAK**, la insignia, el punto y el texto se vuelven rojos. **OFF-PEAK** usa el verde del tema.
- Al pasar el cursor se muestra exactamente cuándo y a qué tarifa cambiará, en la zona horaria local.
- Todos los cálculos se realizan en el navegador con el reloj del sistema. El plugin no hace solicitudes de red, no lee conversaciones ni envía datos.

## Capturas de pantalla

### OFF-PEAK

![Insignia verde OFF-PEAK con cuenta atrás junto al modelo seleccionado](docs/screenshots/off-peak.png)

### PEAK

![Insignia roja PEAK con cuenta atrás junto al modelo seleccionado](docs/screenshots/peak.png)

Las capturas se hicieron en un DeepSeek Harness en ejecución. El estado PEAK de la
segunda captura se reprodujo desplazando temporalmente el reloj en DevTools; la
insignia y su estilo son reales.

## Idiomas

Las ayudas emergentes de la tarifa y la descripción del plugin que aparece en
Plugin Manager están traducidas a los idiomas integrados de DeepSeek Harness
`ru`, `en`, `zh`, `ja`, `es`, `fr`, `de` y `pt`: ruso, inglés, chino
simplificado, japonés, español, francés, alemán y portugués. Las descripciones y
los títulos están en `locale/*.json`; los textos de la interfaz, en `client.js`.
Si no hay traducción, se usa el inglés. El README también está traducido a los
ocho idiomas.

## Horario

El plugin sigue la [página oficial de precios de DeepSeek](https://api-docs.deepseek.com/quick_start/pricing/):

- **PEAK**: de lunes a viernes de 01:00 a 04:00 y de 06:00 a 10:00 UTC, excepto los festivos chinos.
- **OFF-PEAK**: el resto del tiempo, incluidos los fines de semana y los festivos chinos completos.

Los límites están en UTC, por lo que el resultado no depende de la zona horaria
del usuario. El calendario de festivos chinos de 2026 y 2027 está incluido según
las notificaciones oficiales del Gobierno de China:

- [2026](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm);
- [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm).

Los fines de semana laborables por compensación no convierten el fin de semana en
PEAK: DeepSeek indica expresamente que todas las horas de los fines de semana son
OFF-PEAK. Para los años fuera de 2026–2027 solo se aplica la regla de los días
laborables; el calendario habrá que ampliarlo cuando se publique el siguiente
horario. Mientras el calendario no cubra el año actual ni el año del próximo
cambio, la ayuda emergente advierte expresamente de que no se aplican las
excepciones por festivos.

## Dónde aparece el indicador

El plugin se integra en el espacio estándar `conversation.input.model.label`
dentro del selector de modelo. No se repite en la lista desplegable ni en sus
filas: allí permanece el nombre normal del modelo. Si la barra de herramientas se
queda sin espacio, DeepSeek Harness colapsa la etiqueta del modelo hasta un icono
igual que hace con el selector estándar.

Ejemplos:

- `PEAK · 03:25:18` — insignia roja;
- `OFF-PEAK · 11:56:03` — insignia verde;
- los fines de semana la cuenta atrás puede superar un día, por ejemplo `OFF-PEAK · 63:00:00`.

## Instalación

Descarga el archivo `.tgz` desde
[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
e inserta su enlace directo en **Plugins → Add plugin**. DSH instala el plugin
con su gestor de paquetes integrado; no hacen falta Git ni npm.

Para el desarrollo local, el directorio `deepseek-tariff-indicator` es un paquete
local. Instálalo mediante **Plugins → Add plugin**, seleccionando este
directorio, o con la acción `install_bundle` de `plugin_manager` y la ruta
absoluta a él. El paquete no tiene dependencias.

Después de instalarlo, actualiza la ventana de DeepSeek Harness si la interfaz no
se actualizó automáticamente. El plugin no necesita configuración. Al
desactivarlo o eliminarlo desaparecen la insignia, sus estilos, el temporizador
y los diccionarios.

## Comprobación

Las pruebas se ejecutan con el Node.js integrado:

```text
node --test tests/*.test.mjs
```

Comprueban los límites de las franjas PEAK, los fines de semana, los festivos de
2026–2027, la cuenta atrás, el formato, la detección de proveedores, las
traducciones a ocho idiomas, los metadatos, las capturas y el registro del
espacio.
