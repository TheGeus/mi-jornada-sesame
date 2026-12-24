# Jornada · Sesame

[![Comprobaciones](https://github.com/TheGeus/mi-jornada-sesame/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/TheGeus/mi-jornada-sesame/actions/workflows/check.yml) · [Versiones y descargas](https://github.com/TheGeus/mi-jornada-sesame/releases)

Extensión de Chrome y Edge para consultar fichajes de Sesame. Los datos se guardan en el navegador de cada persona.

## Instalar

1. Descarga y descomprime el ZIP en una carpeta permanente.
2. Abre `chrome://extensions/` o `edge://extensions/` y activa el modo de desarrollador.
3. Pulsa **Cargar extensión sin empaquetar** y elige la carpeta descomprimida.
4. Abre Sesame, entra en **Mis fichajes** y pulsa **Actualizar** en el panel.

Las instalaciones de Chrome Web Store y Edge Add-ons reciben actualizaciones del navegador. La publicación en tiendas está pendiente.

Mientras uses una copia local, actualiza copiando `manifest.json`, `assets/` y `src/` de la nueva versión sobre la misma carpeta que Chrome o Edge tiene cargada. Conserva las carpetas y pulsa **Recargar** en `chrome://extensions` o `edge://extensions`. La primera actualización desde v4.3.0 requiere este paso manual: el actualizador antiguo solo entiende archivos en la raíz y no puede migrar a esta estructura. Después, elimina `Actualizar-desde-Git.cmd` si aún está en esa carpeta.

## Historial de versiones

Cada versión publicada usa una etiqueta `vX.Y.Z` (por ejemplo, `v5.3.0`). GitHub Actions comprueba que la etiqueta coincida con `manifest.json` y publica `Jornada-Sesame-vX.Y.Z.zip` y `SHA256SUMS` en **Releases**.

## Organización

- `assets/icons/`: iconos de la extensión.
- `src/background/`: sincronización y almacenamiento local.
- `src/content/`: lectura y validación de las páginas personales de Sesame.
- `src/offscreen/`: lectura HTML sin ejecutar scripts del sitio.
- `src/popup/`: interfaz del panel y ajustes.
- `src/shared/`: cálculos compartidos de previsión y descanso.

El manifiesto mantiene todas las rutas relativas a la carpeta raíz; Chrome y Edge admiten recursos en subcarpetas.

## Vista anual y simulación

El resumen anual separa horas a favor y horas por recuperar, además del saldo neto. La simulación calcula cuánto habría que añadir en cada día laborable configurado para recuperar una salida anticipada durante un periodo. Es orientativa: usa festivos que ya estén guardados y no conoce aprobaciones ni festivos futuros.

## Pausas e intervalos

La vista puede mostrar cada tramo de trabajo y el tiempo entre dos fichajes cerrados. Sesame no clasifica ese hueco como una pausa: la extensión lo presenta como una estimación y permite ocultarlo en Ajustes.

## Ajustes

Cada persona configura su fecha de incorporación, las horas de cada día y el descanso previsto. No se asignan fechas ni horarios personales por defecto. La fecha de incorporación se introduce manualmente: no aparece en la vista de perfil de Sesame que usa la extensión.

El descanso previsto se guarda por cuenta. Para hoy puede cambiarse el tiempo pendiente e iniciarse un contador local. El contador sigue al cerrar y volver a abrir el panel. Al finalizar, guarda el tiempo que quede. No pausa el fichaje de Sesame.

En **Historial**, **Completar historial desde incorporación** consulta los meses anteriores de Sesame hasta el mes actual. Cada consulta está limitada a 120 meses. Los errores parciales se muestran para que la persona pueda volver a intentarlo.

## Material para la tienda

La ficha y las capturas requeridas se preparan en [docs/STORE-LISTING.md](docs/STORE-LISTING.md). Las imágenes finales deben capturarse desde la interfaz real con datos sintéticos.

## Datos y límites

- La extensión consulta el dominio de Sesame y guarda los resultados en `chrome.storage.local`. La primera lectura requiere aceptar el aviso de privacidad dentro de la extensión.
- No guarda contraseñas ni tokens y no envía fichajes a un servidor de esta extensión.
- Los datos se separan por el identificador de cuenta de Sesame en el navegador.
- El saldo local solo cuenta meses guardados, días cerrados y el horario configurado. No incluye meses ni cambios que no se hayan capturado o configurado.
- La lectura mensual oficial se muestra por separado. El saldo local y la previsión de salida son estimaciones.
- Vacaciones abre el calendario y el formulario oficial de Sesame. La extensión no envía solicitudes por su cuenta.

Consulta [PRIVACY.md](PRIVACY.md) para el detalle de datos y conservación. El código no contiene datos de fichajes. La importación v4.3 mueve el historial antiguo al perfil que la persona confirme y elimina la copia anterior sin perfil. **Borrar datos locales** elimina la información del perfil seleccionado.

## Informes y contribuciones

Usa las plantillas de GitHub para fallos y mejoras. Comparte pasos reproducibles con datos inventados; no publiques horarios, IDs, nombres ni capturas reales de Sesame. Las pull requests deben incluir validaciones y, si cambian la interfaz, una captura con datos sintéticos. Consulta [CONTRIBUTING.md](CONTRIBUTING.md) y [SECURITY.md](SECURITY.md).

El proyecto usa la licencia MIT. Conserva el aviso de copyright `TheGeus` y la licencia en forks y redistribuciones sustanciales.

## Desarrollo

La extensión usa Manifest V3 y JavaScript sin dependencias externas. Antes de publicar cambios, ejecuta `node --check` sobre los scripts de `src/` y `node scripts/check.mjs`. GitHub Actions ejecuta estas comprobaciones en cada push y pull request. No incluyas datos exportados de Sesame, capturas de fichajes, credenciales ni archivos del perfil local en commits o incidencias.
