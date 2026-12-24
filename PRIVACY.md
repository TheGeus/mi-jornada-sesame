# Política de privacidad

**Última actualización: 24 de diciembre de 2026**

Jornada · Sesame es una extensión cuyo único propósito es facilitar la consulta local de fichajes y cálculos personales de jornada desde una sesión de Sesame iniciada por la persona usuaria.

## Datos que utiliza

La extensión puede leer el identificador de cuenta mostrado en las rutas de fichajes, el nombre visible del perfil, las horas y estados de los fichajes, sus tramos horarios y los totales presentados por Sesame. También guarda localmente los ajustes que introduzca la persona, como fecha de incorporación, horarios, pausas, tema y parámetros del simulador.

No lee ni almacena contraseñas, cookies, tokens de acceso, datos de pago ni información ajena a las páginas personales de fichajes. Las vacaciones se abren en Sesame; la extensión no elige ni envía solicitudes.

## Uso y almacenamiento

Los datos de fichajes se utilizan para mostrar el historial, estimar el saldo configurado, calcular previsiones y mostrar intervalos entre fichajes. Un intervalo se identifica como estimación y no como pausa oficial.

Los datos se guardan en el almacenamiento local de la extensión dentro del perfil del navegador. La extensión no opera un servidor de sincronización, no incorpora analítica y no vende ni comparte estos datos con terceros. Las peticiones de lectura se realizan directamente al dominio `panel.sesametime.com` con la sesión que la persona ya tiene en ese sitio.

La primera lectura requiere una acción afirmativa en la pantalla de privacidad de la extensión. La aceptación se guarda en el navegador; si se cambia sustancialmente esta política, podrá volver a solicitarse.

## Permisos de la extensión

- `storage`: guardar fichajes y preferencias localmente.
- `alarms`: actualizar lecturas cada cinco minutos solo si la persona activa esa opción y ha aceptado el aviso.
- `offscreen`: interpretar el HTML recibido sin ejecutar los scripts de Sesame.
- Acceso de red: limitado a `panel.sesametime.com` para leer fichajes autenticados.

## Conservación y control

Los datos permanecen en el perfil local hasta que la persona borra la información de la cuenta en Ajustes o elimina los datos de la extensión en el navegador. El historial puede exportarse desde la interfaz.

## Seguridad y alcance

La extensión limita el acceso de red a `panel.sesametime.com`, no solicita una contraseña y no envía fichajes a infraestructura propia. El almacenamiento local queda sujeto a la seguridad del perfil de navegador y del dispositivo de la persona usuaria.

La extensión es independiente de Sesame y no está patrocinada ni avalada por Sesame. La interfaz oficial de Sesame puede cambiar; una lectura fallida debe verificarse en el propio servicio.

## Contacto

Para informar de un problema, usa el repositorio público: <https://github.com/TheGeus/mi-jornada-sesame>. No publiques nombres de empleados, identificadores, horas reales, capturas de fichajes, exportaciones ni credenciales.
