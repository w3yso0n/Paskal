/** Navegación y textos compartidos por varias pantallas. */

export const EXACT: Record<string, string> = {
  "Inicio": "Home",
  "Administración": "Administration",
  "Gestión de usuarios": "User management",
  "Gestión de SKUs": "SKU management",
  // lib/types.ts (valores que se pintan tal cual)
  "Mañana": "Morning",
  "Tarde": "Afternoon",
  "Noche": "Night",
  "Programado": "Scheduled",
  "Cancelado": "Canceled",
}

export const TEMPLATES: Record<string, string> = {}

/** El selector de idioma (components/i18n/language-toggle.tsx) es bilingüe y va con data-no-i18n. */
export const KEEP: string[] = ["Español", "EN", "English", "Idioma / Language"]
