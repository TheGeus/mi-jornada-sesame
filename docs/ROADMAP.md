# Hoja de ruta

Lista de trabajo del producto. No implica que haya una versión publicada o lista para instalar.

## En curso

- **Panel principal:** ventana amplia y tarjetas ordenadas por jornada, salida y saldo. Falta validar visualmente en Chrome y Edge.
- **Estados sin datos:** textos explicativos y acceso directo a la configuración implementados. Falta revisar los estados con datos reales de varios perfiles.
- **Saldos:** cálculo separado de la interfaz y comprobado para días cerrados, incidencias, festivos, incorporación, hoy y fechas futuras. Falta validar la interpretación del horario con jornadas reales distintas.
- **Ajustes:** grupos de perfil, horario, sincronización, apariencia y datos locales; preferencias aisladas por cuenta. Falta una pasada de accesibilidad y diseño en tamaños distintos.
- **Descanso:** contador local, pausa opcional y aclaración de que Sesame no se ficha ni se pausa desde aquí. Al abrir el panel se limpian sesiones de contador de días anteriores para que no queden pausas “atascadas”; añadidas comprobaciones de reinicio por fecha. Falta validar el flujo en una sesión real.
- **Vacaciones:** acceso a «Mis vacaciones» confirmado en Sesame; desde allí se abre el calendario oficial y se tramita la solicitud. Falta validar el enlace desde la ventana de la extensión.

## Pendiente

- **Idiomas:** selector por cuenta, detección automática y auditoría automática de todos los textos y atributos accesibles fijos. Eliminadas claves duplicadas y localizados los valores por defecto del nombre del panel y los mensajes de perfil. Falta revisión visual completa en español, inglés y portugués.
- **Horario e incorporación:** mejorar la configuración inicial sin introducir fechas ni horarios personales en el código. Confirmar cómo se calculan saldos con jornadas irregulares.
- **Historial:** el selector ahora excluye los meses anteriores a la incorporación (y, si falta esa fecha, solo muestra meses desde el actual); se reconstruye al cambiar la fecha. Añadidas comprobaciones para la incorporación del 9 de diciembre. Falta contrastar el comportamiento con datos reales y revisar periodos vacíos y registros futuros.
- **Accesibilidad:** pestañas con roles, paneles etiquetados y control por flechas, Inicio y Fin. El foco usa el color del tema y la barra anuncia el progreso solo cuando existe un objetivo. Añadidas comprobaciones automáticas. Pendiente probar lectores de pantalla, escalado y uso real en Chrome y Edge.
- **Integración Sesame:** comprobados en la página actual el formato de rutas de meses, las barras de jornada y los bloques de detalle; añadida una prueba de parser con esos elementos. Se conserva la sesión existente sin capturar credenciales. Pendiente comprobar la sincronización de extremo a extremo desde la extensión.
- **Comportamiento de ventana:** las aperturas simultáneas comparten una operación para evitar duplicados; la ventana existente se vuelve a enfocar y su identificador de sesión se limpia al cerrar. Pendiente validación real en Chrome y Edge; el navegador conectado no permite abrir su página interna de extensiones.
- **Versión local:** revisar que recargar la instalación descomprimida conserva los perfiles y preferencias existentes.
- **Datos y seguridad:** las lecturas exigen consentimiento y validación de origen/cuenta; los datos se guardan bajo el perfil identificado. Añadidas comprobaciones para permisos, destinos de red y ausencia de acceso directo a cookies o canales alternativos. Falta revisión final del paquete y confirmar el borrado/migración en navegador.
- **Publicación:** preparar documentación e imágenes de tienda con información de demostración, ejecutar validaciones, versionar y empaquetar solo después de la aprobación del usuario.

## Criterio de cierre

Cada punto se marca como terminado después de corregirlo en el proyecto y comprobar el comportamiento afectado. No se publica ni se genera un paquete de instalación antes de la aprobación final.

## Decisiones de producto

- La fecha de incorporación y el horario no se fijan en el código. La página de fichajes no expone de forma fiable los datos del contrato; cada persona los configura para su perfil.
- La extensión abre el flujo oficial de ausencias de Sesame. No envía solicitudes ni muestra como oficial un saldo calculado localmente.
- El idioma elegido se guarda por cuenta; «Automático» usa el idioma del navegador y mantiene español como alternativa.
