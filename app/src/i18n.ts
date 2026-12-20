import { getLocales } from 'expo-localization';

const en = {
  appName: 'Vialog',
  tagline: 'Your private shot & vial logbook',
  // tabs
  tabToday: 'Today', tabLog: 'Log', tabCalc: 'Calculator', tabProgress: 'Progress', tabSettings: 'Settings',
  // onboarding
  obTitle1: 'Every shot, logged in 2 taps',
  obBody1: 'Track GLP-1s and other injectable medications: dose, injection site, side effects and how hungry you felt.',
  obTitle2: 'Never guess what\'s left in the vial',
  obBody2: 'Vialog subtracts each dose from your vial or pen and tells you when it runs out.',
  obTitle3: 'Private by design',
  obBody3: 'No account. No cloud. Your log lives on your phone, and you choose when to export it for your doctor.',
  obLangQ: 'Language', obUnitsQ: 'Weight unit',
  disclaimerTitle: 'A logbook, not a doctor',
  disclaimerBody: 'Vialog helps you record what you and your prescriber decided. It does not give medical advice, dosing recommendations or diagnoses. The calculator only does arithmetic on numbers you enter: always confirm with your pharmacist or prescriber. In an emergency, call your local emergency number.',
  disclaimerAccept: 'I understand',
  continue: 'Continue', getStarted: 'Get started', skip: 'Skip',
  // today
  goodMorning: 'Good morning', goodAfternoon: 'Good afternoon', goodEvening: 'Good evening',
  dueToday: 'Due today', upcoming: 'Coming up', noProtocols: 'Add your first medication to start your log.',
  addMedication: 'Add medication', logDose: 'Log dose', logged: 'Logged', at: 'at',
  next: 'Next', dosesLeft: 'doses left', runsOut: 'runs out', adherence30: '30-day consistency',
  lastSite: 'Last site', logExtra: 'Log an extra dose',
  // protocol editor
  editMedication: 'Edit medication', newMedication: 'New medication',
  name: 'Name', namePh: 'e.g. Semaglutide, Tirzepatide, B12…',
  doseAmount: 'Dose (as prescribed)', unit: 'Unit', frequency: 'Schedule',
  daily: 'Every day', everyN: 'Every N days', weekly: 'Specific weekdays', everyNDays: 'Every how many days?',
  time: 'Reminder time', startDate: 'Start date', reminders: 'Reminders',
  trackVial: 'Track vial / pen inventory', vialTotal: 'Total in vial or pen', waterMl: 'Diluent added (mL, optional)',
  openedOn: 'Opened on', remaining: 'Remaining', notes: 'Notes', save: 'Save', delete: 'Delete', cancel: 'Cancel',
  archive: 'Pause', unarchive: 'Resume', newVial: 'Start a new vial',
  weekdaysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  // dose modal
  logDoseFor: 'Log dose', injectionSite: 'Injection site', leastRecent: 'Least recently used',
  sideEffects: 'How did you feel?', hunger: 'Hunger / food noise', hungerLow: 'quiet', hungerHigh: 'loud',
  when: 'When', now: 'Now', dateTime: 'Date & time (YYYY-MM-DD HH:MM)',
  effects: { none: 'Felt fine', nausea: 'Nausea', fatigue: 'Tired', headache: 'Headache', constipation: 'Constipation', reflux: 'Reflux', site: 'Site redness', dizzy: 'Dizzy', sleep: 'Poor sleep' } as Record<string, string>,
  sites: {
    'abd-ul': 'Belly · upper left', 'abd-ur': 'Belly · upper right', 'abd-ll': 'Belly · lower left', 'abd-lr': 'Belly · lower right',
    'thigh-l': 'Left thigh', 'thigh-r': 'Right thigh', 'arm-l': 'Left arm', 'arm-r': 'Right arm', 'glute-l': 'Left glute', 'glute-r': 'Right glute',
  } as Record<string, string>,
  front: 'Front', back: 'Back',
  // log
  history: 'History', noDoses: 'No doses logged yet.', exportPdf: 'Doctor report (PDF)', exportCsv: 'Export CSV',
  deleteEntry: 'Delete this entry?',
  // calculator
  calcTitle: 'Reconstitution calculator', calcSub: 'Turn mg and mL into syringe units. Math only: confirm with your pharmacist.',
  vialAmount: 'Powder in vial', water: 'Water added', desiredDose: 'Amount per injection', syringe: 'Syringe (U-100)',
  drawTo: 'Draw to', unitsLbl: 'units', concentration: 'Concentration', volume: 'Volume', perVial: 'Doses per vial',
  overSyringe: 'This volume is larger than the selected syringe.', calcEmpty: 'Enter all values to see the result.',
  // progress
  weight: 'Weight', addWeight: 'Add weight', goal: 'Goal', change: 'Change', start: 'Start', current: 'Current',
  siteRotation: 'Site rotation · last 30 days', effectsSummary: 'Side effects · last 30 days', hungerTrend: 'Hunger / food noise',
  noData: 'Not enough data yet.',
  // paywall
  proTitle: 'Vialog Pro', proSub: 'Everything you need to stay consistent.',
  proF1: 'Unlimited medications & vials', proF2: 'Smart reminders for any schedule', proF3: 'Vial inventory & run-out dates',
  proF4: 'Progress charts & site rotation map', proF5: 'Doctor-ready PDF & CSV export',
  yearly: 'Yearly', monthly: 'Monthly', lifetime: 'Lifetime', bestValue: 'Best value', freeTrial: '7-day free trial',
  perMonth: '/mo', startTrial: 'Start free trial', subscribe: 'Continue', restore: 'Restore purchases', terms: 'Terms', privacy: 'Privacy',
  paywallFine: 'Payment is charged to your App Store / Google Play account. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the period. Manage in your account settings.',
  maybeLater: 'Not now', youArePro: 'You\'re Pro. Thank you!', proLocked: 'Pro feature', unlock: 'Unlock with Pro',
  freeLimit: 'Free plan includes 1 medication. Upgrade for unlimited.',
  // settings
  language: 'Language', units: 'Units', loadDemo: 'Load sample data', resetAll: 'Erase all data', resetConfirm: 'This deletes every entry on this device. Continue?',
  aboutData: 'Your data is stored only on this device. Deleting the app deletes your log, so export a backup regularly.',
  version: 'Version', manageSub: 'Manage subscription', medications: 'Medications', paused: 'paused',
  goalWeight: 'Goal weight', contact: 'Contact support', disclaimerShort: 'Not medical advice. Vialog is a personal logbook.',
  reminderTitle: 'Time for your dose', reminderBody: 'Tap to log it in Vialog.',
  enterNumber: 'Enter a number', required: 'Required',
  shareApp: 'Share Vialog with a friend', shareMsg: 'I log my shots with Vialog: private, no account, English & Spanish. https://vialog.app',
  ugcAsk: 'Enjoying Vialog? Post your shot-day routine on TikTok or Instagram and tag @vialogapp. Email us the link and we\'ll send you a free year of Pro.',
};

type Dict = typeof en;

const es: Dict = {
  appName: 'Vialog',
  tagline: 'Tu bitácora privada de inyecciones y viales',
  tabToday: 'Hoy', tabLog: 'Registro', tabCalc: 'Calculadora', tabProgress: 'Progreso', tabSettings: 'Ajustes',
  obTitle1: 'Cada inyección, registrada en 2 toques',
  obBody1: 'Lleva el control de tus GLP-1 y otros medicamentos inyectables: dosis, zona de inyección, efectos secundarios y cuánta hambre sentiste.',
  obTitle2: 'Sabe siempre cuánto queda en el vial',
  obBody2: 'Vialog resta cada dosis de tu vial o pluma y te dice cuándo se acaba.',
  obTitle3: 'Privado por diseño',
  obBody3: 'Sin cuenta. Sin nube. Tu registro vive en tu teléfono y tú decides cuándo exportarlo para tu médico.',
  obLangQ: 'Idioma', obUnitsQ: 'Unidad de peso',
  disclaimerTitle: 'Una bitácora, no un médico',
  disclaimerBody: 'Vialog te ayuda a registrar lo que tú y tu médico decidieron. No da consejos médicos, recomendaciones de dosis ni diagnósticos. La calculadora solo hace operaciones con los números que ingresas: confirma siempre con tu farmacéutico o médico. En una emergencia, llama al número de emergencias local.',
  disclaimerAccept: 'Entendido',
  continue: 'Continuar', getStarted: 'Empezar', skip: 'Omitir',
  goodMorning: 'Buenos días', goodAfternoon: 'Buenas tardes', goodEvening: 'Buenas noches',
  dueToday: 'Para hoy', upcoming: 'Próximas', noProtocols: 'Agrega tu primer medicamento para empezar tu registro.',
  addMedication: 'Agregar medicamento', logDose: 'Registrar dosis', logged: 'Registrada', at: 'a las',
  next: 'Próxima', dosesLeft: 'dosis restantes', runsOut: 'se acaba', adherence30: 'Constancia 30 días',
  lastSite: 'Última zona', logExtra: 'Registrar dosis extra',
  editMedication: 'Editar medicamento', newMedication: 'Nuevo medicamento',
  name: 'Nombre', namePh: 'p. ej. Semaglutida, Tirzepatida, B12…',
  doseAmount: 'Dosis (según receta)', unit: 'Unidad', frequency: 'Horario',
  daily: 'Todos los días', everyN: 'Cada N días', weekly: 'Días específicos', everyNDays: '¿Cada cuántos días?',
  time: 'Hora del recordatorio', startDate: 'Fecha de inicio', reminders: 'Recordatorios',
  trackVial: 'Controlar inventario del vial / pluma', vialTotal: 'Total en el vial o pluma', waterMl: 'Diluyente agregado (mL, opcional)',
  openedOn: 'Abierto el', remaining: 'Restante', notes: 'Notas', save: 'Guardar', delete: 'Eliminar', cancel: 'Cancelar',
  archive: 'Pausar', unarchive: 'Reanudar', newVial: 'Empezar un vial nuevo',
  weekdaysShort: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'],
  logDoseFor: 'Registrar dosis', injectionSite: 'Zona de inyección', leastRecent: 'Menos usada recientemente',
  sideEffects: '¿Cómo te sentiste?', hunger: 'Hambre / ruido mental de comida', hungerLow: 'bajo', hungerHigh: 'alto',
  when: 'Cuándo', now: 'Ahora', dateTime: 'Fecha y hora (AAAA-MM-DD HH:MM)',
  effects: { none: 'Me sentí bien', nausea: 'Náusea', fatigue: 'Cansancio', headache: 'Dolor de cabeza', constipation: 'Estreñimiento', reflux: 'Reflujo', site: 'Zona enrojecida', dizzy: 'Mareo', sleep: 'Mal sueño' },
  sites: {
    'abd-ul': 'Abdomen · arriba izq.', 'abd-ur': 'Abdomen · arriba der.', 'abd-ll': 'Abdomen · abajo izq.', 'abd-lr': 'Abdomen · abajo der.',
    'thigh-l': 'Muslo izquierdo', 'thigh-r': 'Muslo derecho', 'arm-l': 'Brazo izquierdo', 'arm-r': 'Brazo derecho', 'glute-l': 'Glúteo izquierdo', 'glute-r': 'Glúteo derecho',
  },
  front: 'Frente', back: 'Espalda',
  history: 'Historial', noDoses: 'Aún no hay dosis registradas.', exportPdf: 'Reporte para el médico (PDF)', exportCsv: 'Exportar CSV',
  deleteEntry: '¿Eliminar este registro?',
  calcTitle: 'Calculadora de reconstitución', calcSub: 'Convierte mg y mL en unidades de jeringa. Solo matemáticas: confirma con tu farmacéutico.',
  vialAmount: 'Polvo en el vial', water: 'Agua agregada', desiredDose: 'Cantidad por inyección', syringe: 'Jeringa (U-100)',
  drawTo: 'Cargar hasta', unitsLbl: 'unidades', concentration: 'Concentración', volume: 'Volumen', perVial: 'Dosis por vial',
  overSyringe: 'Este volumen es mayor que la jeringa seleccionada.', calcEmpty: 'Ingresa todos los valores para ver el resultado.',
  weight: 'Peso', addWeight: 'Agregar peso', goal: 'Meta', change: 'Cambio', start: 'Inicio', current: 'Actual',
  siteRotation: 'Rotación de zonas · últimos 30 días', effectsSummary: 'Efectos secundarios · últimos 30 días', hungerTrend: 'Hambre / ruido mental',
  noData: 'Aún no hay suficientes datos.',
  proTitle: 'Vialog Pro', proSub: 'Todo lo que necesitas para ser constante.',
  proF1: 'Medicamentos y viales ilimitados', proF2: 'Recordatorios para cualquier horario', proF3: 'Inventario del vial y fecha en que se acaba',
  proF4: 'Gráficas de progreso y mapa de rotación', proF5: 'Reporte PDF y CSV listo para tu médico',
  yearly: 'Anual', monthly: 'Mensual', lifetime: 'De por vida', bestValue: 'Mejor precio', freeTrial: '7 días gratis',
  perMonth: '/mes', startTrial: 'Empezar prueba gratis', subscribe: 'Continuar', restore: 'Restaurar compras', terms: 'Términos', privacy: 'Privacidad',
  paywallFine: 'El pago se carga a tu cuenta de App Store / Google Play. La suscripción se renueva automáticamente salvo que la canceles al menos 24 horas antes del fin del periodo. Adminístrala en los ajustes de tu cuenta.',
  maybeLater: 'Ahora no', youArePro: 'Eres Pro. ¡Gracias!', proLocked: 'Función Pro', unlock: 'Desbloquear con Pro',
  freeLimit: 'El plan gratis incluye 1 medicamento. Mejora para tener ilimitados.',
  language: 'Idioma', units: 'Unidades', loadDemo: 'Cargar datos de ejemplo', resetAll: 'Borrar todos los datos', resetConfirm: 'Esto elimina todos los registros de este dispositivo. ¿Continuar?',
  aboutData: 'Tus datos se guardan solo en este dispositivo. Si borras la app se borra tu registro, así que exporta un respaldo con frecuencia.',
  version: 'Versión', manageSub: 'Administrar suscripción', medications: 'Medicamentos', paused: 'en pausa',
  goalWeight: 'Peso meta', contact: 'Contactar soporte', disclaimerShort: 'No es consejo médico. Vialog es una bitácora personal.',
  reminderTitle: 'Hora de tu dosis', reminderBody: 'Toca para registrarla en Vialog.',
  enterNumber: 'Ingresa un número', required: 'Obligatorio',
  shareApp: 'Compartir Vialog', shareMsg: 'Registro mis inyecciones con Vialog: privada, sin cuenta y en español. https://vialog.app/es/',
  ugcAsk: '¿Te gusta Vialog? Publica tu rutina del día de inyección en TikTok o Instagram y etiqueta a @vialog.es. Mándanos el enlace por correo y te regalamos un año de Pro.',
};

export const dictionaries = { en, es };
export type Lang = keyof typeof dictionaries;
export type T = Dict;

export function deviceLang(): Lang {
  try {
    const code = getLocales()[0]?.languageCode;
    return code === 'es' ? 'es' : 'en';
  } catch { return 'en'; }
}
