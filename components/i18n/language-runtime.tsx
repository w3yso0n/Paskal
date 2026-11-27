"use client"

import { useEffect } from "react"
import { applyLanguage } from "@/lib/i18n/language"

/**
 * Arranca el modo inglés tras hidratar (si el navegador lo tiene guardado). Va en el layout raíz;
 * traducir antes de hidratar haría que React viera un texto distinto al del servidor.
 */
export function LanguageRuntime() {
  useEffect(() => {
    void applyLanguage()
  }, [])
  return null
}
