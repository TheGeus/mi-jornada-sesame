'use strict';

(() => {
  const entries = [
    ['Jornada · Sesame', 'Workday · Sesame', 'Jornada · Sesame'],
    ['Jornada', 'Workday', 'Jornada'],
    ['Control horario', 'Time tracking', 'Registo de horas'],
    ['Cargando…', 'Loading…', 'A carregar…'],
    ['Actualizar fichajes', 'Refresh time records', 'Atualizar registos'],
    ['Ajustes', 'Settings', 'Definições'],
    ['Abrir ajustes', 'Open settings', 'Abrir definições'],
    ['Secciones', 'Sections', 'Secções'],
    ['Hoy', 'Today', 'Hoje'],
    ['Historial', 'History', 'Histórico'],
    ['Vacaciones', 'Time off', 'Férias'],
    ['Jornada de hoy', "Today's workday", 'Jornada de hoje'],
    ['Sin datos', 'No data', 'Sem dados'],
    ['Sin dato', 'No data', 'Sem dados'],
    ['Configura tu horario para calcular el objetivo', 'Set your schedule to calculate the target', 'Configure o horário para calcular o objetivo'],
    ['Configurar jornada', 'Set up work schedule', 'Configurar jornada'],
    ['Configurar incorporación y horario', 'Set start date and schedule', 'Configurar início e horário'],
    ['Configurar horario', 'Set up schedule', 'Configurar horário'],
    ['Config.', 'Set up', 'Config.'],
    ['N/D', 'N/A', 'N/D'],
    ['Te queda', 'Remaining', 'Falta'],
    ['Entrada ', 'Started ', 'Entrada '],
    ['Entrada {time}', 'Started {time}', 'Entrada {time}'],
    ['Sin fichajes', 'No time records', 'Sem registos'],
    ['Salida prevista', 'Estimated finish', 'Saída prevista'],
    ['Sin previsión', 'No estimate', 'Sem previsão'],
    ['Configura tu horario para calcularla', 'Set your schedule to calculate it', 'Configure o horário para calcular'],
    ['Sin más pausas', 'No more breaks', 'Sem mais pausas'],
    ['Si compensas saldo', 'If you make up time', 'Se compensar horas'],
    ['Saldo acumulado', 'Running balance', 'Saldo acumulado'],
    ['Añade incorporación y horario en Ajustes', 'Add your start date and schedule in Settings', 'Adicione a data de início e o horário nas Definições'],
    ['Añade la incorporación y el horario en Ajustes', 'Add your start date and schedule in Settings', 'Adicione a data de início e o horário nas Definições'],
    ['Fichajes y pausas', 'Time records and breaks', 'Registos e pausas'],
    ['Tramos de trabajo e intervalos sin fichaje', 'Work periods and gaps between records', 'Períodos de trabalho e intervalos sem registo'],
    ['Progreso de jornada', 'Workday progress', 'Progresso da jornada'],
    ['Los intervalos se estiman entre dos fichajes; Sesame no los identifica como pausas oficiales.', 'Gaps are estimated between time records; Sesame does not identify them as official breaks.', 'Os intervalos são estimados entre registos; o Sesame não os identifica como pausas oficiais.'],
    ['Contador de descanso', 'Break timer', 'Contador de pausa'],
    ['Es orientativo: no ficha ni pausa Sesame. Registra entrada y salida en Sesame o en tu lector.', 'This is an estimate only. It does not clock you in or out in Sesame. Use Sesame or your time clock to record attendance.', 'É apenas indicativo. Não regista nem pausa o Sesame. Registe a entrada e a saída no Sesame ou no leitor.'],
    ['Minutos de descanso que quedan por hacer', 'Break minutes remaining today', 'Minutos de pausa que faltam hoje'],
    ['min', 'min', 'min'],
    ['Iniciar contador', 'Start timer', 'Iniciar contador'],
    ['Terminar contador', 'Stop timer', 'Terminar contador'],
    ['No haré pausa', 'No more breaks today', 'Não farei mais pausas'],
    ['Marcar que hoy no harás más descanso', 'Mark that you will not take another break today', 'Indicar que não fará mais pausas hoje'],
    ['Esta semana', 'This week', 'Esta semana'],
    ['Sin cierres', 'No closed days', 'Sem dias fechados'],
    ['Completar historial', 'Load history', 'Carregar histórico'],
    ['Detalle del saldo', 'Balance details', 'Detalhes do saldo'],
    ['La compensación es una simulación independiente, sujeta a las normas de la empresa.', 'Time make-up is a separate estimate and depends on your company policy.', 'A compensação é uma simulação independente e depende das regras da empresa.'],
    ['Saldo del mes', 'Monthly balance', 'Saldo do mês'],
    ['Objetivo oficial', 'Official target', 'Objetivo oficial'],
    ['No disponible', 'Unavailable', 'Indisponível'],
    ['Registrado: sin dato', 'Recorded: no data', 'Registado: sem dados'],
    ['Registrado {time}', 'Recorded {time}', 'Registado {time}'],
    ['{count} sin consultar', '{count} not checked', '{count} por consultar'],
    ['Saldo neto del año', 'Net balance this year', 'Saldo líquido do ano'],
    ['A favor', 'Time owed to you', 'A seu favor'],
    ['Por recuperar', 'Time to make up', 'Por recuperar'],
    ['Sin registros disponibles', 'No records available', 'Sem registos disponíveis'],
    ['Sin registros para mostrar', 'No records to show', 'Sem registos para mostrar'],
    ['Simular salida anticipada y recuperación', 'Plan an early finish and make-up time', 'Simular saída antecipada e compensação'],
    ['Indica cuánto antes quieres salir en tus días laborables y hasta cuándo repartir la recuperación. El cálculo es orientativo.', 'Choose how much earlier you want to finish on workdays and when you will make up the time. This is an estimate.', 'Indique quanto mais cedo quer sair nos dias de trabalho e até quando pretende compensar. O cálculo é indicativo.'],
    ['Desde', 'From', 'De'],
    ['Hasta', 'To', 'Até'],
    ['Minutos antes por día', 'Minutes earlier per day', 'Minutos mais cedo por dia'],
    ['Recuperar antes de', 'Make up time by', 'Compensar até'],
    ['Calcular reparto', 'Calculate schedule', 'Calcular distribuição'],
    ['Usa tu horario configurado y festivos guardados. No considera permisos futuros ni sustituye la aprobación de tu empresa.', 'Uses your configured schedule and saved holidays. It does not include future leave or replace company approval.', 'Usa o horário configurado e os feriados guardados. Não inclui ausências futuras nem substitui a aprovação da empresa.'],
    ['Completar historial desde incorporación', 'Load history from start date', 'Carregar histórico desde o início'],
    ['Indica la fecha de incorporación en Ajustes. Se consultarán los meses anteriores de Sesame hasta el mes actual.', 'Set your start date in Settings. Sesame will be checked from that month through the current month.', 'Indique a data de início nas Definições. O Sesame será consultado desde esse mês até ao mês atual.'],
    ['Exportar mes (JSON)', 'Export month (JSON)', 'Exportar mês (JSON)'],
    ['Vacaciones y permisos', 'Time off and leave', 'Férias e licenças'],
    ['Consulta tu saldo o tramita una solicitud en Sesame.', 'Check your balance or submit a request in Sesame.', 'Consulte o saldo ou faça um pedido no Sesame.'],
    ['Gestión oficial', 'Official management', 'Gestão oficial'],
    ['Calendario y solicitud', 'Calendar and request', 'Calendário e pedido'],
    ['El calendario y el saldo oficiales se consultan en Sesame. Allí puedes elegir las fechas, añadir un comentario y enviar la solicitud para aprobación.', 'The official calendar and balance are in Sesame. Choose dates there, add a comment and submit the request for approval.', 'O calendário e o saldo oficiais estão no Sesame. Escolha as datas, adicione um comentário e envie o pedido para aprovação.'],
    ['Abrir calendario y solicitar vacaciones', 'Open calendar and request time off', 'Abrir calendário e pedir férias'],
    ['Privacidad y seguridad', 'Privacy and security', 'Privacidade e segurança'],
    ['La extensión no presenta un saldo estimado como si fuera oficial ni envía solicitudes por tu cuenta. El envío se completa en Sesame con tu sesión habitual.', 'The extension does not present estimates as official balances or submit requests for you. Complete the request in Sesame using your usual session.', 'A extensão não apresenta estimativas como saldos oficiais nem envia pedidos por si. Conclua o pedido no Sesame com a sua sessão habitual.'],
    ['PRIVACIDAD', 'PRIVACY', 'PRIVACIDADE'],
    ['Antes de conectar Sesame', 'Before connecting Sesame', 'Antes de ligar ao Sesame'],
    ['Jornada · Sesame leerá tus fichajes para mostrar el historial, el saldo y las estimaciones que configures.', 'Workday · Sesame reads your time records to show history, balances and the estimates you configure.', 'Jornada · Sesame lê os seus registos para mostrar o histórico, os saldos e as estimativas configuradas.'],
    ['Los fichajes y ajustes se guardan en el almacenamiento local de tu perfil del navegador.', 'Time records and settings are stored locally in your browser profile.', 'Os registos e as definições são guardados localmente no perfil do navegador.'],
    ['La extensión no guarda tu contraseña ni envía estos datos a un servidor propio.', 'The extension does not store your password or send this data to its own server.', 'A extensão não guarda a sua palavra-passe nem envia estes dados para um servidor próprio.'],
    ['Los intervalos entre tramos se estiman y no se envían como pausas oficiales.', 'Gaps between work periods are estimates and are not sent as official breaks.', 'Os intervalos entre períodos são estimativas e não são enviados como pausas oficiais.'],
    ['Puedes exportar o borrar los datos desde Ajustes.', 'You can export or delete data in Settings.', 'Pode exportar ou apagar os dados nas Definições.'],
    ['Al continuar, aceptas esta forma de tratar los datos para usar la extensión.', 'By continuing, you agree to this data handling to use the extension.', 'Ao continuar, aceita este tratamento de dados para usar a extensão.'],
    ['Leer la política de privacidad', 'Read the privacy policy', 'Ler a política de privacidade'],
    ['Entiendo y continuar', 'I understand and want to continue', 'Compreendo e quero continuar'],
    ['PERSONALIZACIÓN', 'PREFERENCES', 'PERSONALIZAÇÃO'],
    ['Los cambios se guardan automáticamente para esta cuenta en este navegador.', 'Changes are saved automatically for this account in this browser.', 'As alterações são guardadas automaticamente para esta conta neste navegador.'],
    ['Tu perfil', 'Your profile', 'O seu perfil'],
    ['Cada cuenta de Sesame tiene datos y preferencias separados en este navegador.', 'Each Sesame account has separate data and preferences in this browser.', 'Cada conta Sesame tem dados e preferências separados neste navegador.'],
    ['Nombre del panel', 'Panel name', 'Nome do painel'],
    ['Mi jornada', 'My workday', 'A minha jornada'],
    ['Cuenta Sesame', 'Sesame account', 'Conta Sesame'],
    ['Tema', 'Theme', 'Tema'],
    ['Como el sistema', 'System default', 'Igual ao sistema'],
    ['Claro', 'Light', 'Claro'],
    ['Oscuro', 'Dark', 'Escuro'],
    ['Idioma', 'Language', 'Idioma'],
    ['Automático', 'Automatic', 'Automático'],
    ['Español', 'Spanish', 'Espanhol'],
    ['Inglés', 'English', 'Inglês'],
    ['Portugués', 'Portuguese', 'Português'],
    ['Jornada y descanso', 'Work schedule and breaks', 'Jornada e pausas'],
    ['Configura los datos de tu contrato. El saldo no se calcula hasta indicar la incorporación y las horas de cada día.', 'Set your contract details. Balances require a start date and the hours for each workday.', 'Configure os dados do contrato. O saldo requer a data de início e as horas de cada dia de trabalho.'],
    ['Fecha de incorporación', 'Start date', 'Data de início'],
    ['Horas de trabajo por día', 'Work hours by day', 'Horas de trabalho por dia'],
    ['Indica el total de horas que debes trabajar cada día. El viernes puede tener un horario distinto; deja en blanco los días libres.', 'Enter the total hours you are scheduled to work each day. Friday can have a different schedule; leave non-working days blank.', 'Indique o total de horas de trabalho previstas para cada dia. A sexta-feira pode ter um horário diferente; deixe em branco os dias sem trabalho.'],
    ['Pausa prevista', 'Planned break', 'Pausa prevista'],
    ['Descanso previsto cada día', 'Planned break each day', 'Pausa prevista por dia'],
    ['La pausa prevista se configura aparte del horario de trabajo y se puede ajustar para hoy.', 'Set the planned break separately from work hours; you can adjust it for today.', 'Configure a pausa prevista separadamente do horário de trabalho; pode ajustá-la para hoje.'],
    ['Lunes', 'Monday', 'Segunda-feira'],
    ['Martes', 'Tuesday', 'Terça-feira'],
    ['Miércoles', 'Wednesday', 'Quarta-feira'],
    ['Jueves', 'Thursday', 'Quinta-feira'],
    ['Viernes', 'Friday', 'Sexta-feira'],
    ['Sábado', 'Saturday', 'Sábado'],
    ['Domingo', 'Sunday', 'Domingo'],
    ['Deja en blanco los días que no trabajas. La pausa se guarda por cuenta y puedes ajustarla para hoy.', 'Leave non-working days blank. Break settings are stored per account and can be changed for today.', 'Deixe em branco os dias sem trabalho. A pausa é guardada por conta e pode ser ajustada para hoje.'],
    ['Sincronización', 'Sync', 'Sincronização'],
    ['Actualizar cada 5 minutos', 'Refresh every 5 minutes', 'Atualizar a cada 5 minutos'],
    ['Necesita una sesión válida de Sesame.', 'Requires an active Sesame session.', 'Requer uma sessão ativa do Sesame.'],
    ['La preferencia se guarda por cuenta. Los datos se quedan en el perfil local de Sesame correspondiente.', 'This preference is saved per account. Data stays in the corresponding local Sesame profile.', 'Esta preferência é guardada por conta. Os dados ficam no perfil Sesame local correspondente.'],
    ['Vista', 'Display', 'Visualização'],
    ['Mostrar pausas e intervalos entre fichajes', 'Show breaks and gaps between time records', 'Mostrar pausas e intervalos entre registos'],
    ['Se estiman con las horas de los tramos de Sesame.', 'Estimated from the time periods recorded by Sesame.', 'Estimados a partir dos períodos registados no Sesame.'],
    ['Datos locales', 'Local data', 'Dados locais'],
    ['Las preferencias y registros quedan separados por cuenta Sesame.', 'Preferences and records are kept separate for each Sesame account.', 'As preferências e os registos ficam separados por conta Sesame.'],
    ['Importar historial anterior a esta cuenta', 'Import earlier history into this account', 'Importar histórico anterior para esta conta'],
    ['Borrar solo los datos de esta cuenta', 'Delete only this account’s data', 'Apagar apenas os dados desta conta'],
    ['Actualizaciones', 'Updates', 'Atualizações'],
    ['Cuando se publique en Chrome Web Store o Edge Add-ons, el navegador instalará las nuevas versiones. Hasta entonces, una copia local se actualiza en la misma carpeta y se recarga desde la página de extensiones.', 'After release on the Chrome Web Store or Edge Add-ons, the browser will install updates. Until then, replace the files in the local extension folder and reload it from the extensions page.', 'Após a publicação na Chrome Web Store ou Edge Add-ons, o navegador instalará as atualizações. Até lá, substitua os ficheiros na pasta local e recarregue a extensão na página de extensões.'],
    ['Ver código y cambios en GitHub ↗', 'View source and changes on GitHub ↗', 'Ver código e alterações no GitHub ↗'],
    ['Recargar extensión', 'Reload extension', 'Recarregar extensão'],
    ['Datos locales · Solo lectura', 'Local data · Read only', 'Dados locais · Apenas leitura'],
    ['Cerrar ajustes', 'Close settings', 'Fechar definições'],
    ['Cerrar', 'Close', 'Fechar'],
    ['Abrir Sesame ↗', 'Open Sesame ↗', 'Abrir Sesame ↗'],
    ['Mes', 'Month', 'Mês'],
    ['Completo', 'Complete', 'Concluído'],
    ['Día no laborable', 'Non-working day', 'Dia sem trabalho'],
    ['Día festivo', 'Public holiday', 'Feriado'],
    ['Sin objetivo para hoy', 'No target for today', 'Sem objetivo para hoje'],
    ['Sin objetivo', 'No target', 'Sem objetivo'],
    ['No se pudo leer', 'Could not load', 'Não foi possível carregar'],
    ['Consulta fallida. Abre Sesame y actualiza; conservamos los datos anteriores.', 'Refresh failed. Open Sesame and try again; previous data was kept.', 'A atualização falhou. Abra o Sesame e tente novamente; os dados anteriores foram mantidos.'],
    ['Lectura antigua: actualiza antes de usar la previsión.', 'Data is out of date. Refresh before using the estimate.', 'Dados desatualizados. Atualize antes de usar a previsão.'],
    ['Lectura antigua · actualiza', 'Data is out of date · refresh', 'Dados desatualizados · atualizar'],
    ['Incidencia pendiente', 'Pending issue', 'Incidência pendente'],
    ['Descanso / festivo', 'Time off / holiday', 'Pausa / feriado'],
    ['En curso', 'In progress', 'Em curso'],
    ['Cerrado', 'Closed', 'Fechado'],
    ['Sin fichaje', 'No time record', 'Sem registo'],
    ['Sin intervalos', 'No gaps', 'Sem intervalos'],
    ['Pausas estimadas {time}', 'Estimated breaks {time}', 'Pausas estimadas {time}'],
    ['Quedan {time} de descanso', '{time} break remaining', 'Faltam {time} de pausa'],
    ['Objetivo {time} h', 'Target {time} h', 'Objetivo {time} h'],
    ['{time} · provisional', '{time} · provisional', '{time} · provisório'],
    ['{count} solicitudes pendientes. Previsión suspendida hasta resolverlas.', '{count} pending requests. The estimate is paused until they are resolved.', '{count} pedidos pendentes. A estimativa fica suspensa até serem resolvidos.'],
    ['Incluye {time} de pausa prevista', 'Includes {time} planned break', 'Inclui {time} de pausa prevista'],
    ['Si compensas (con pausa)', 'If making up time (with break)', 'Se compensar (com pausa)'],
    ['{months} meses guardados · {count} días laborables previos sin cerrar. Los meses no consultados no cuentan.', '{months} months saved · {count} earlier workdays still open. Unchecked months are not included.', '{months} meses guardados · {count} dias de trabalho anteriores por fechar. Os meses não consultados não contam.'],
    ['Jornada cerrada', 'Workday closed', 'Jornada fechada'],
    ['Descanso en curso · actualiza al terminar', 'Break timer running · refresh when finished', 'Pausa em curso · atualize ao terminar'],
    ['La salida prevista incluye {time} de pausa', 'Estimated finish includes a {time} break', 'A saída prevista inclui uma pausa de {time}'],
    ['Actualizado · {count} mes(es){failed}', 'Updated · {count} month(s){failed}', 'Atualizado · {count} mês(es){failed}'],
    ['Historial consultado desde {date}.', 'History loaded from {date}.', 'Histórico consultado desde {date}.'],
    ['Se consultaron como máximo los 120 meses más recientes.', 'Up to the most recent 120 months were loaded.', 'Foram consultados no máximo os 120 meses mais recentes.'],
    ['No hay meses anteriores a la fecha de incorporación dentro del periodo actual.', 'There are no earlier months before the start date in the current period.', 'Não existem meses anteriores à data de início no período atual.'],
    ['Para cargar todos los meses, configura primero la fecha de incorporación.', 'Set your start date first to load all months.', 'Configure primeiro a data de início para carregar todos os meses.'],
    ['Para completar desde la incorporación, indica la fecha en Ajustes.', 'Set your start date in Settings to load history from your first day.', 'Indique a data de início nas Definições para carregar o histórico desde o primeiro dia.'],
    ['{count} mes(es) no se pudieron consultar.', '{count} month(s) could not be loaded.', 'Não foi possível consultar {count} mês(es).'],
    ['Algunos meses no se pudieron consultar.', 'Some months could not be loaded.', 'Não foi possível consultar alguns meses.'],
    ['Sin acceso. Abre Mis fichajes o revisa tu sesión de Sesame.', 'No access. Open Sesame Time records or check your Sesame session.', 'Sem acesso. Abra os registos no Sesame ou verifique a sessão.'],
    ['Indica entre 1 y 600 minutos por jornada.', 'Enter between 1 and 600 minutes per workday.', 'Indique entre 1 e 600 minutos por dia de trabalho.'],
    ['Revisa las fechas del periodo.', 'Check the period dates.', 'Verifique as datas do período.'],
    ['Configura tu fecha de incorporación en Ajustes.', 'Set your start date in Settings.', 'Configure a data de início nas Definições.'],
    ['El plazo de recuperación debe ser posterior al periodo de salida anticipada.', 'The make-up deadline must be after the early-finish period.', 'O prazo de compensação tem de ser posterior ao período de saída antecipada.'],
    ['El periodo es demasiado largo o contiene fechas no válidas.', 'The period is too long or contains invalid dates.', 'O período é demasiado longo ou contém datas inválidas.'],
    ['Primero conecta una cuenta Sesame.', 'Connect a Sesame account first.', 'Ligue primeiro uma conta Sesame.'],
    ['¿Borrar todos los datos locales de {name}?', 'Delete all local data for {name}?', 'Apagar todos os dados locais de {name}?'],
    ['¿Mover el historial anterior a {name}? Comprueba que pertenecía a este perfil Sesame.', 'Move the earlier history to {name}? Make sure it belongs to this Sesame profile.', 'Mover o histórico anterior para {name}? Confirme que pertence a este perfil Sesame.'],
    ['duración sin cerrar', 'still open', 'por fechar'],
    ['Pausa / intervalo sin fichaje', 'Break / gap without a time record', 'Pausa / intervalo sem registo'],
    ['Trabajo', 'Work', 'Trabalho'],
    ['{label} · {range}', '{label} · {range}', '{label} · {range}'],
    ['{label}: {range} · {amount}', '{label}: {range} · {amount}', '{label}: {range} · {amount}'],
    ['{count} días cerrados · saldo estimado local (no oficial)', '{count} closed days · local estimated balance (unofficial)', '{count} dias fechados · saldo estimado local (não oficial)'],
    ['{count} días laborables previos sin cerrar · objetivo oficial ≠ saldo vencido.', '{count} earlier workdays still open · official target is not the final balance.', '{count} dias de trabalho anteriores por fechar · objetivo oficial não é o saldo final.'],
    ['{count} cierres · {time} trabajadas · {months} meses guardados', '{count} closed days · {time} worked · {months} months saved', '{count} dias fechados · {time} trabalhadas · {months} meses guardados'],
    ['Actualizado · {date}', 'Updated · {date}', 'Atualizado · {date}'],
    ['Datos guardados · {date}', 'Saved data · {date}', 'Dados guardados · {date}'],
    ['Conecta Sesame para cargar tus fichajes', 'Connect to Sesame to load your time records', 'Ligue ao Sesame para carregar os registos'],
    ['Sin lectura reciente', 'No recent data', 'Sem leitura recente'],
    ['Conecta Sesame para identificar el perfil', 'Connect to Sesame to identify this profile', 'Ligue ao Sesame para identificar o perfil'],
    ['Sin más pausas · estimación', 'No more breaks · estimate', 'Sem mais pausas · estimativa'],
    ['Configura la fecha de incorporación', 'Set the start date', 'Configure a data de início'],
    ['Configura las horas de tu horario', 'Set your scheduled hours', 'Configure as horas do horário'],
    ['Configurar', 'Set up', 'Configurar'],
    ['Conecta Sesame para abrir el calendario de tu perfil.', 'Connect to Sesame to open your calendar.', 'Ligue ao Sesame para abrir o calendário.'],
    ['Vas a consultar las vacaciones de {name} en Sesame.', 'You will view {name}’s time off in Sesame.', 'Vai consultar as férias de {name} no Sesame.'],
    ['Datos locales de esta cuenta borrados.', 'Local data for this account deleted.', 'Dados locais desta conta apagados.'],
    ['Historial movido a este perfil local.', 'History moved to this local profile.', 'Histórico movido para este perfil local.'],
    ['¿Recargar el código de la extensión? Los perfiles locales se conservan.', 'Reload the extension code? Local profiles will be kept.', 'Recarregar o código da extensão? Os perfis locais serão mantidos.'],
    ['Contador iniciado. Sesame seguirá con tu fichaje habitual.', 'Timer started. Keep recording attendance as usual in Sesame.', 'Contador iniciado. Continue a registar a presença normalmente no Sesame.'],
    ['Contador completado. El fichaje de Sesame no cambia.', 'Timer complete. Your Sesame time record is unchanged.', 'Contador concluído. O registo do Sesame não foi alterado.'],
    ['Contador terminado · quedan {time} por hacer. El fichaje de Sesame no cambia.', 'Timer stopped · {time} remaining. Your Sesame time record is unchanged.', 'Contador terminado · faltam {time}. O registo do Sesame não foi alterado.'],
    ['Indica primero cuántos minutos quieres descansar.', 'Enter how many minutes you plan to rest first.', 'Indique primeiro quantos minutos pretende descansar.'],
    ['Conecta Sesame para guardar este ajuste.', 'Connect to Sesame to save this setting.', 'Ligue ao Sesame para guardar esta definição.'],
    ['Conecta Sesame para guardar el contador en tu cuenta.', 'Connect to Sesame to save the timer for this account.', 'Ligue ao Sesame para guardar o contador nesta conta.'],
    ['Conecta Sesame para abrir las vacaciones de ese perfil.', 'Connect to Sesame to open this profile’s time off.', 'Ligue ao Sesame para abrir as férias deste perfil.'],
    ['Conecta Sesame para guardar esta preferencia.', 'Connect to Sesame to save this preference.', 'Ligue ao Sesame para guardar esta preferência.'],
    ['Conecta una cuenta Sesame para guardar esta preferencia.', 'Connect a Sesame account to save this preference.', 'Ligue uma conta Sesame para guardar esta preferência.'],
    ['Conecta una cuenta Sesame para abrir las vacaciones de ese perfil.', 'Connect a Sesame account to open this profile’s time off.', 'Ligue uma conta Sesame para abrir as férias deste perfil.'],
    ['esta cuenta', 'this account', 'esta conta'],
    ['No se pudieron leer los datos locales.', 'Could not read local data.', 'Não foi possível ler os dados locais.'],
    ['Conecta una cuenta Sesame y configura la jornada antes de simular.', 'Connect a Sesame account and set up your schedule before planning.', 'Ligue uma conta Sesame e configure a jornada antes de simular.'],
    ['No hay días laborables configurados en ese periodo.', 'No workdays are configured in that period.', 'Não há dias de trabalho configurados nesse período.'],
    ['El plan suma {time} para recuperar, pero no quedan días laborables configurados antes de esa fecha.', 'The plan adds {time} to make up, but there are no configured workdays before that date.', 'O plano soma {time} para compensar, mas não há dias de trabalho configurados até essa data.'],
    ['{days} días adelantando {daily} · {total} por recuperar. Repartido en {count} días laborables: añade {extra} al día.', '{days} days finishing {daily} earlier · {total} to make up. Spread over {count} workdays: add {extra} per day.', '{days} dias a sair {daily} mais cedo · {total} para compensar. Distribuído por {count} dias de trabalho: acrescente {extra} por dia.'],
    ['No se pudo consultar. Abre o recarga Mis fichajes de Sesame.', 'Could not refresh. Open or reload Sesame Time records.', 'Não foi possível atualizar. Abra ou recarregue os registos no Sesame.'],
    ['No se pudo actualizar.', 'Could not refresh.', 'Não foi possível atualizar.'],
    ['Consultando Sesame…', 'Checking Sesame…', 'A consultar o Sesame…'],
    ['Actualizado', 'Updated', 'Atualizado'],
    ['Sin pausa', 'No break', 'Sem pausa'],
    ['Descanso completado.', 'Break complete.', 'Pausa concluída.'],
    ['Pausa terminada · quedan {time} por hacer.', 'Break ended · {time} remaining.', 'Pausa terminada · faltam {time}.'],
    ['Día laborable', 'Workday', 'Dia de trabalho'],
    ['Festivo', 'Holiday', 'Feriado'],
    ['Libre', 'Day off', 'Folga'],
    ['Pendiente', 'Pending', 'Pendente'],
  ];

  const dictionaries = Object.fromEntries(['es', 'en', 'pt'].map((locale, index) => [locale, Object.fromEntries(entries.map(([source, ...values]) => [source, locale === 'es' ? source : values[index - 1]]))]));
  let locale = 'es';
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const resolve = value => {
    if (value !== 'auto') return ['es', 'en', 'pt'].includes(value) ? value : 'es';
    const language = (navigator.language || 'es').slice(0, 2).toLowerCase();
    return ['en', 'pt'].includes(language) ? language : 'es';
  };
  const translate = text => {
    const dictionary = dictionaries[locale];
    if (dictionary[text]) return dictionary[text];
    for (const [source, target] of Object.entries(dictionary)) {
      if (source === '{label} · {range}' || source === '{label}: {range} · {amount}') continue;
      if (!source.includes('{')) continue;
      const parts = source.split(/(\{[a-zA-Z]+\})/g);
      const names = parts.filter(part => /^\{[a-zA-Z]+\}$/.test(part));
      const pattern = '^' + parts.map(part => names.includes(part) ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + '$';
      const match = text.match(new RegExp(pattern));
      if (match) {
        let output = target;
        names.forEach((name, index) => { output = output.replace(name, match[index + 1]); });
        return output;
      }
    }
    return text;
  };
  const format = (pattern, values) => (dictionaries[locale][pattern] || pattern).replace(/\{([a-zA-Z]+)\}/g, (token, key) => values[key] ?? token);
  const hasTranslation = text => {
    const complete = source => ['es', 'en', 'pt'].every(language => typeof dictionaries[language][source] === 'string');
    if (complete(text)) return true;
    return Object.keys(dictionaries.es).some(source => {
      if (!source.includes('{') || !complete(source)) return false;
      const parts = source.split(/(\{[a-zA-Z]+\})/g);
      const names = parts.filter(part => /^\{[a-zA-Z]+\}$/.test(part));
      const pattern = '^' + parts.map(part => names.includes(part) ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + '$';
      return new RegExp(pattern).test(text);
    });
  };
  const resolveDefaultValue = (value, defaultText) => {
    const trimmed = String(value || '').trim().slice(0, 32);
    return !trimmed || trimmed === translate(defaultText) ? defaultText : trimmed;
  };
  const displayDefaultValue = (value, defaultText) => value === defaultText ? translate(defaultText) : value;
  const apply = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const value = node.nodeValue;
      const trimmed = value.trim();
      if (!trimmed) continue;
      if (!originalText.has(node)) originalText.set(node, trimmed);
      const source = originalText.get(node);
      const translated = translate(source);
      if (translated !== trimmed) node.nodeValue = value.replace(trimmed, translated);
    }
    for (const element of root.querySelectorAll('*')) {
      if (!originalAttributes.has(element)) originalAttributes.set(element, new Map());
      const saved = originalAttributes.get(element);
      for (const attribute of ['aria-label', 'title', 'placeholder']) {
        const value = element.getAttribute(attribute);
        if (value && !saved.has(attribute)) saved.set(attribute, value);
        if (saved.has(attribute)) element.setAttribute(attribute, translate(saved.get(attribute)));
      }
    }
    document.documentElement.lang = locale;
  };
  window.MJI18n = {
    get locale() { return locale; },
    setLanguage(value) { locale = resolve(value); document.documentElement.lang = locale; },
    t: translate,
    has: hasTranslation,
    resolveDefaultValue,
    displayDefaultValue,
    format,
    apply,
    get weekdays() { return locale === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : locale === 'pt' ? ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D']; },
    get dateLocale() { return locale === 'en' ? 'en-GB' : locale === 'pt' ? 'pt-PT' : 'es-ES'; }
  };
})();
