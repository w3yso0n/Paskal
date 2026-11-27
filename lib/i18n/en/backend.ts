/**
 * Mensajes generados por paskal-backend que se muestran en la UI: títulos/mensajes de alertas,
 * errores de API y de validación. Se guardan en español en la base de datos; aquí se traducen al
 * pintarse.
 */

export const EXACT: Record<string, string> = {
  // ── Alertas ──
  "title es requerido": "title is required",
  "closedAt es requerido cuando status es closed": "closedAt is required when status is closed",
  "closedAt debe ser null cuando status no es closed": "closedAt must be null when status isn't closed",
  "alerta no encontrada": "alert not found",
  "El equipo cayó a rojo con personal asignado (no se hizo check-out)": "The device went red with staff assigned (no check-out was done)",
  "Posible corte de conectividad de planta": "Possible plant connectivity outage",

  // ── Auth ──
  "Email y contraseña son requeridos": "Email and password are required",
  "idToken es requerido": "idToken is required",
  "Credenciales inválidas": "Invalid credentials",
  "Usuario inactivo o suspendido": "User inactive or suspended",
  "El token de Firebase no incluye email": "The Firebase token doesn't include an email",
  "Tu cuenta no está registrada en la plataforma. Contacta al administrador.": "Your account isn't registered on the platform. Contact the administrator.",
  "No se pudo validar la sesión para este usuario.": "Couldn't validate the session for this user.",
  "Tu cuenta no está vinculada. Pide al administrador que vuelva a guardar tu usuario o que te cree de nuevo.":
    "Your account isn't linked. Ask the administrator to save your user again or to recreate it.",
  "Refresh token requerido": "Refresh token required",
  "Sesión inválida o expirada": "Invalid or expired session",
  "Sesión expirada": "Session expired",
  "Usuario no válido": "Invalid user",
  "Contraseña actual requerida": "Current password required",
  "La nueva contraseña debe tener al menos 8 caracteres": "The new password must be at least 8 characters long",
  "Contraseña actual incorrecta": "Incorrect current password",
  "currentPassword es requerido": "currentPassword is required",
  "newPassword debe tener al menos 8 caracteres": "newPassword must be at least 8 characters long",
  "Solo los administradores pueden realizar esta acción.": "Only administrators can perform this action.",
  "No tienes permiso para consultar empleados.": "You don't have permission to view employees.",
  "No tienes permiso para modificar empleados.": "You don't have permission to modify employees.",
  "No tienes permiso para acceder a producción.": "You don't have permission to access production.",
  "No autorizado": "Unauthorized",
  "Solo administradores o managers pueden realizar esta acción.": "Only administrators or managers can perform this action.",
  "No tienes permiso para realizar esta acción.": "You don't have permission to perform this action.",
  "Solo los administradores de la organización pueden realizar esta acción.": "Only organization administrators can perform this action.",
  "Token inválido": "Invalid token",

  // ── Roles ──
  "Equipo Droven": "Droven Team",
  "Supervisor (por turno)": "Supervisor (per shift)",
  "Jefe de Producción": "Production Manager",
  "Gerente de Operaciones": "Operations Manager",
  "Recursos Humanos": "Human Resources",

  // ── Bono / reglas ──
  "No hay configuración de bono": "There's no bonus configuration",
  "Configuración no encontrada": "Configuration not found",
  "Año inválido": "Invalid year",
  "holidayDate es requerido": "holidayDate is required",
  "name es requerido": "name is required",
  "Día festivo no encontrado": "Holiday not found",
  "incidentDate es requerido": "incidentDate is required",
  "Incidencia no encontrada": "Incident not found",
  "sourceKey es requerido": "sourceKey is required",
  "alertStage debe ser 1 o 2": "alertStage must be 1 or 2",
  "occurredAt inválido": "Invalid occurredAt",
  "La alerta 2 debe ser mayor o igual que la alerta 1": "Alert 2 must be greater than or equal to alert 1",
  "Debe haber al menos un material de scrap": "There must be at least one scrap material",
  "Material de scrap inválido": "Invalid scrap material",
  "mixto": "mixed",
  "sin asignar": "unassigned",

  // ── Captura ──
  "category es requerido": "category is required",
  "recordYear y recordMonth son requeridos para producción histórica": "recordYear and recordMonth are required for historical production",
  "productionQty es requerido para producción histórica": "productionQty is required for historical production",
  "Para scrap se requiere recordYear+recordMonth (mensual) O recordDate (diario)": "Scrap requires recordYear+recordMonth (monthly) OR recordDate (daily)",
  "scrapQty es requerido para scrap": "scrapQty is required for scrap",
  "sourceKey es requerido para scrap": "sourceKey is required for scrap",
  "recordDate es requerido": "recordDate is required",
  "productionQty es requerido": "productionQty is required",
  "operatorCode es requerido para producción manual": "operatorCode is required for manual production",
  "packagerCode es requerido para producción manual": "packagerCode is required for manual production",
  "operador y empacador deben ser distintos": "operator and packer must be different people",
  "El operador no tiene un turno asignado": "The operator has no assigned shift",
  "El empacador no tiene un turno asignado": "The packer has no assigned shift",
  "recordYear inválido": "Invalid recordYear",
  "recordMonth inválido": "Invalid recordMonth",
  "Registro de captura no encontrado": "Data entry record not found",

  // ── Datos (SQL) ──
  "La consulta está vacía.": "The query is empty.",
  "Solo se permite una sentencia SQL.": "Only one SQL statement is allowed.",
  "Solo se permiten consultas de lectura (SELECT, WITH, TABLE, EXPLAIN, SHOW, VALUES).": "Only read queries are allowed (SELECT, WITH, TABLE, EXPLAIN, SHOW, VALUES).",
  "La consulta usa una función o relación no permitida.": "The query uses a function or relation that isn't allowed.",
  "Error al ejecutar la consulta.": "Error running the query.",

  // ── Registros de día / roles / empleados ──
  "Fecha inválida": "Invalid date",
  "La incapacidad no puede registrarse para una fecha futura.": "Sick leave can't be recorded for a future date.",
  "Registro no encontrado": "Record not found",
  "secondaryRole debe ser operator, packer, roller, bending o auxiliary": "secondaryRole must be operator, packer, roller, bending or auxiliary",
  "Empleado no encontrado": "Employee not found",
  "Una operadora de base no puede tener Operador como rol temporal": "A base operator can't have Operator as a temporary role",
  "Solo se permite Operadora → otro rol o Empacadora → Operador; la meta permanece ligada al rol primordial":
    "Only Operator → another role or Packer → Operator is allowed; the goal stays tied to the primary role",
  "Evento de rol no encontrado": "Role event not found",
  "El número de IMSS debe tener 11 dígitos": "The IMSS number must have 11 digits",
  "Cabecera ausente/incorrecta o servidor sin key configurada.": "Missing/incorrect header or the server has no key configured.",
  "UID no registrado, empleado sin código o inactivo.": "Unregistered UID, employee without a code, or inactive.",
  "Falta el query `uid` o el valor no es válido.": "The `uid` query is missing or the value isn't valid.",
  "uid es requerido": "uid is required",
  "Combinación de roles inválida: el segundo rol es opcional; si se usa, Operadora puede cubrir otro puesto y Empacadora solo Operador temporal":
    "Invalid role combination: the second role is optional; if used, an Operator can cover another position and a Packer only temporary Operator",
  "rfc debe ser único": "rfc must be unique",
  "imss debe ser único": "imss must be unique",
  "No se pudo generar un employee_code único": "Couldn't generate a unique employee_code",
  "uid inválido": "Invalid uid",
  "Tarjeta no registrada, empleado sin código o inactivo": "Unregistered card, employee without a code, or inactive",
  "fullName es requerido": "fullName is required",
  "employeeCode debe ser único": "employeeCode must be unique",
  "nfcCardUid debe ser único": "nfcCardUid must be unique",
  "empleado no encontrado": "employee not found",

  // ── Bitácora de eventos ──
  "plataforma": "platform",
  "cierre automático de turno": "automatic shift close",
  "mantenimiento": "maintenance",
  "(desconocido)": "(unknown)",
  "La alerta no es de tipo producción sin check-in": "The alert isn't a production-without-check-in alert",
  "La alerta no pertenece a esta máquina": "The alert doesn't belong to this machine",
  "La alerta no es de tipo producción sin empacador": "The alert isn't a production-without-packer alert",
  "Se requiere al menos un empacador para atribuir": "At least one packer is required to attribute",
  "Se requiere al menos un operador para atribuir": "At least one operator is required to attribute",
  "La alerta no admite atribución de producción": "The alert doesn't allow production attribution",
  "operador ni SKU": "operator or SKU",

  // ── Firebase ──
  "Firebase Admin no está configurado; no se pueden sincronizar usuarios.": "Firebase Admin isn't configured; users can't be synced.",
  "Autenticación Firebase no disponible en el servidor": "Firebase authentication isn't available on the server",
  "Token de Firebase inválido o expirado": "Invalid or expired Firebase token",
  "Ya existe un usuario en Firebase con ese correo. Elimínalo en la consola o usa otro email.":
    "A Firebase user with that email already exists. Delete it in the console or use another email.",
  "No se pudo crear el usuario en Firebase. Revisa credenciales Admin y el proyecto.": "Couldn't create the user in Firebase. Check the Admin credentials and the project.",
  "Ese correo ya está en uso en Firebase.": "That email is already in use in Firebase.",
  "No se pudo actualizar el usuario en Firebase.": "Couldn't update the user in Firebase.",
  "No se pudo eliminar el usuario en Firebase.": "Couldn't delete the user in Firebase.",
  "Firebase Admin no está configurado: no se pueden crear usuarios.": "Firebase Admin isn't configured: users can't be created.",
  "Firebase Admin no está configurado: no se puede sincronizar el perfil.": "Firebase Admin isn't configured: the profile can't be synced.",
  "Firebase Admin no está configurado: no se pueden eliminar usuarios.": "Firebase Admin isn't configured: users can't be deleted.",
  "Este usuario no tiene cuenta en Firebase. Elimínalo y créalo de nuevo desde administración.":
    "This user has no Firebase account. Delete it and create it again from administration.",

  // ── Firmware / máquinas ──
  "Query `MACHINE_ID` vacío, ausente o formato inválido (debe ser M-###).": "`MACHINE_ID` query empty, missing or invalid format (must be M-###).",
  "Máquina inexistente (el `MACHINE_ID` no corresponde a ninguna máquina registrada).": "Machine doesn't exist (the `MACHINE_ID` doesn't match any registered machine).",
  "metricKind es requerido": "metricKind is required",
  "endDate debe ser >= startDate": "endDate must be >= startDate",
  "meta no encontrada": "goal not found",
  "code debe ser M-### (tres dígitos), p. ej. M-001 … M-999 (coincide con MACHINE_ID del PLC).":
    "code must be M-### (three digits), e.g. M-001 … M-999 (matches the PLC's MACHINE_ID).",
  "OPERATOR_2 debe ser distinto a OPERATOR": "OPERATOR_2 must be different from OPERATOR",
  "Los empacadores deben ser distintos (sin duplicados)": "Packers must be different (no duplicates)",
  "Un mismo empleado no puede repetirse dentro del mismo check-in (operadores/empacadores duplicados).":
    "The same employee can't appear twice in one check-in (duplicate operators/packers).",
  "unitsPerBox debe ser un entero entre 1 y 65535 (o null)": "unitsPerBox must be an integer between 1 and 65535 (or null)",
  "máquina no encontrada": "machine not found",
  "No hay ranura libre de empacador en la máquina": "There's no free packer slot on the machine",
  "code debe ser único": "code must be unique",
  "code no puede quedar vacío; use formato M-### (p. ej. M-001) o omita el campo en el PATCH.":
    "code can't be empty; use the M-### format (e.g. M-001) or omit the field in the PATCH.",
  "La máquina no está en mantenimiento": "The machine isn't in maintenance",
  "Canal HTTP legacy del firmware/PLC deshabilitado: la flota migró a MQTT.": "Legacy firmware/PLC HTTP channel disabled: the fleet moved to MQTT.",
  "Reactivable con LEGACY_PLC_HTTP_ENABLED=true.": "Can be re-enabled with LEGACY_PLC_HTTP_ENABLED=true.",
  "Ingesta PLC no configurada en el servidor (PLC_INGEST_API_KEY).": "PLC ingestion isn't configured on the server (PLC_INGEST_API_KEY).",
  "Clave de ingesta PLC inválida o ausente.": "Invalid or missing PLC ingestion key.",

  // ── Producción ──
  "evento de producción no encontrado": "production event not found",
  "snapshotMaxIngestSeq y snapshotIngestedBefore deben enviarse juntos": "snapshotMaxIngestSeq and snapshotIngestedBefore must be sent together",
  "snapshotSignature requiere snapshotMaxIngestSeq y snapshotIngestedBefore": "snapshotSignature requires snapshotMaxIngestSeq and snapshotIngestedBefore",
  "cursor requiere el snapshot original completo": "cursor requires the full original snapshot",
  "snapshotMaxIngestSeq debe ser un bigint no negativo": "snapshotMaxIngestSeq must be a non-negative bigint",
  "snapshotMaxIngestSeq excede el rango bigint": "snapshotMaxIngestSeq exceeds the bigint range",
  "snapshotSignature inválida": "Invalid snapshotSignature",
  "El cursor no pertenece a estos filtros/snapshot": "The cursor doesn't belong to these filters/snapshot",
  "La verificación requiere snapshotMaxIngestSeq, snapshotIngestedBefore y snapshotSignature":
    "Verification requires snapshotMaxIngestSeq, snapshotIngestedBefore and snapshotSignature",
  "id inválido": "Invalid id",
  "Cursor de reporte inválido": "Invalid report cursor",
  "eventTypes solo admite PROD y ORPHAN_PROD": "eventTypes only accepts PROD and ORPHAN_PROD",

  // ── SKUs ──
  "Estándar (S)": "Standard (S)",
  "Mediano (M)": "Medium (M)",
  "Grande (L)": "Large (L)",
  "Reforzado": "Reinforced",
  "Negro": "Black",
  "Blanco": "White",
  "Rojo": "Red",
  "Azul": "Blue",
  "Verde": "Green",
  "5 metros": "5 meters",
  "10 metros": "10 meters",
  "15 metros": "15 meters",
  "20 metros": "20 meters",
  "Tipo de gancho, color y metraje son obligatorios.": "Hook type, color and length are required.",
  "Código SKU inválido.": "Invalid SKU code.",
  "SKU no encontrado.": "SKU not found.",
  "Piezas por caja inválidas.": "Invalid pieces per box.",
  "Valor de componente inválido.": "Invalid component value.",
  "SKU incompleto: se requieren tipo, color y metraje.": "Incomplete SKU: type, color and length are required.",

  // ── Usuarios ──
  "Clave compartida de ingesta PLC. Debe coincidir con la variable de entorno `PLC_INGEST_API_KEY` del backend.":
    "Shared PLC ingestion key. Must match the backend's `PLC_INGEST_API_KEY` environment variable.",
  "(vacío)": "(empty)",
}

export const TEMPLATES: Record<string, string> = {
  "lleva {0} (límite turno {1}: {2})": "has been on for {0} (shift {1} limit: {2})",
  "sigue en check-in después del fin del turno {0}": "still checked in after the end of shift {0}",
  "Horas de trabajo excedidas — {0}": "Work hours exceeded — {0}",
  "sourceKey duplicado: {0}": "Duplicate sourceKey: {0}",
  "{0} inválida": "Invalid {0}",
  "Material de scrap desconocido o inactivo: {0}": "Unknown or inactive scrap material: {0}",
  "El turno de la captura debe coincidir con el turno asignado del operador ({0})": "The entry's shift must match the operator's assigned shift ({0})",
  "Ya existe un registro de scrap para {0}-{1} y material {2}. Edita o elimina el existente.":
    "A scrap record already exists for {0}-{1} and material {2}. Edit or delete the existing one.",
  "La incapacidad solo puede registrarse dentro de las {0} horas": "Sick leave can only be recorded within the {0} hours",
  "siguientes al día de la falta. Ya no es posible registrar para {0}.": "after the day of absence. It's no longer possible to record it for {0}.",
  "Las vacaciones requieren al menos {0} días de anticipación.": "Vacation requires at least {0} days' notice.",
  "No se puede registrar entre {0} y {1}.": "It can't be recorded between {0} and {1}.",
  "La fecha más próxima permitida es {0}.": "The earliest allowed date is {0}.",
  "Producción sin check-in: {0} piezas ({1} cajas) pendientes": "Production without check-in: {0} pieces ({1} boxes) pending",
  "Atribución acumulada a empacador(es): {0} piezas ({1} cajas){2}": "Cumulative attribution to packer(s): {0} pieces ({1} boxes){2}",
  "· SKU {0}": "· SKU {0}",
  "Producción sin empacador — {0}": "Production without packer — {0}",
  "Producción sin empacador: {0} piezas pendientes de atribuir": "Production without packer: {0} pieces pending attribution",
  "Falta check-out — {0}": "Missing check-out — {0}",
  "Se rechazó el check-in de {0} {1}{2}: la ranura ya está ocupada. Saca a la persona anterior (con su tarjeta o desde la plataforma) para liberar el lugar.":
    "Check-in of {0} {1}{2} was rejected: the slot is already taken. Check out the previous person (with their card or from the platform) to free the slot.",
  "Contador no inició en 0 — {0}": "Counter didn't start at 0 — {0}",
  "El check-in arrancó en {0} sin resetear{1}": "The check-in started at {0} without a reset{1}",
  "(último check-out: {0})": "(last check-out: {0})",
  "Contador reseteado en turno — {0}": "Counter reset during shift — {0}",
  "El contador bajó de {0} a {1} con la máquina ya en verde{2}. La producción previa ya está contada; la pantalla de la máquina mostrará menos que la plataforma el resto del turno.":
    "The counter dropped from {0} to {1} with the machine already green{2}. Earlier production is already counted; the machine's display will show less than the platform for the rest of the shift.",
  "Producción sin {0}: {1} piezas huérfanas pendientes de atribuir": "Production without {0}: {1} orphan pieces pending attribution",
  "Producción sin check-in — {0}": "Production without check-in — {0}",
  "(fw {0})": "(fw {0})",
  'Máquina con código "{0}" no encontrada. Verifique que exista en maestros con el mismo code.':
    'Machine with code "{0}" not found. Check that it exists in master data with the same code.',
  'El operador "{0}" ya está asignado (check-in activo) en la máquina "{1}".': 'Operator "{0}" is already assigned (active check-in) to machine "{1}".',
  "Empleado no encontrado: {0}": "Employee not found: {0}",
  "{0} ({1}) no puede asignarse como operador. Debe ser operador de base o empacador con rol temporal Operador.":
    "{0} ({1}) can't be assigned as operator. Must be a base operator or a packer with the temporary Operator role.",
  "{0} ({1}) no puede asignarse como empacador. Debe ser empacador de base o operador con rol secundario Empaque.":
    "{0} ({1}) can't be assigned as packer. Must be a base packer or an operator with the secondary Packing role.",
  "{0} es requerido": "{0} is required",
  "{0} debe ser M-### (tres dígitos), p. ej. M-001 … M-999, coincidente con machines.code.":
    "{0} must be M-### (three digits), e.g. M-001 … M-999, matching machines.code.",
  "Paro / inactividad — {0}": "Stoppage / idle — {0}",
  "Sin producción por más de {0} min": "No production for more than {0} min",
  "Sin check-out — {0}": "No check-out — {0}",
  "{0} máquinas con personal asignado dejaron de reportar en los últimos minutos": "{0} machines with assigned staff stopped reporting in the last few minutes",
  "Producción: {0} piezas ({1} cajas) · SKU {2}": "Production: {0} pieces ({1} boxes) · SKU {2}",
  "Producción: {0} piezas ({1} cajas)": "Production: {0} pieces ({1} boxes)",
  "{0} debe ser una fecha ISO válida": "{0} must be a valid ISO date",
  'El SKU "{0}" ya está registrado.': 'SKU "{0}" is already registered.',
  "Producción (resumen horario): {0} piezas ({1} cajas) · SKU {2} · {3} eventos": "Production (hourly summary): {0} pieces ({1} boxes) · SKU {2} · {3} events",
  "Producción (resumen horario): {0} piezas ({1} cajas) · {2} eventos": "Production (hourly summary): {0} pieces ({1} boxes) · {2} events",
  "Producción sin check-in (resumen horario): {0} piezas ({1} cajas) pendientes · {2} eventos":
    "Production without check-in (hourly summary): {0} pieces ({1} boxes) pending · {2} events",
  "SKU: {0}, {1} cajas (≈{2} u, upb {3})": "SKU: {0}, {1} boxes (≈{2} u, upb {3})",
}

export const KEEP: string[] = [
  "Director", "Bending 1", "Bending 2", "Bending 3", "Roller 1", "Roller 2", "Roller 3", "NFC",
  // Herramientas internas (rollup / seed): solo salen en logs de servidor.
  "Rollup checksum PROD MISMATCH: antes={0} después={1}", "(delta={0})",
  "Rollup PROD concurrente: esperados={0}, eliminados={1}", "Rollup ORPHAN concurrente: esperados={0}, eliminados={1}",
  "ROLLUP_FROM inválido: {0}", "ROLLUP_TO inválido: {0}", "ROLLUP_BATCH inválido: {0}",
  "NODE_ENV=production (el seed de producción solo corre en desarrollo)", "SEED_TODAY_PRODUCTION_DATA={0}",
  "NODE_ENV=production", "SEED_GOALS={0}",
  "password must be at least 8 characters", "email is required", "password is required", "fullName is required",
  "email must be unique", "user not found",
]
