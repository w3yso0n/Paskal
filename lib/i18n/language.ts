import { useSyncExternalStore } from "react"
import { LANGUAGE_STORAGE_KEY } from "./head-snippet"

/**
 * Idioma de la interfaz. El código y los datos están en español; el modo inglés traduce lo que
 * se pinta en pantalla (ver lib/i18n/runtime.ts). La elección se guarda por navegador.
 */
export type Language = "es" | "en"

const listeners = new Set<() => void>()
let current: Language | null = null
let runtime: Promise<typeof import("./runtime")> | null = null

function readStored(): Language {
  if (typeof window === "undefined") return "es"
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "es"
  } catch {
    return "es"
  }
}

export function getLanguage(): Language {
  if (current === null) current = readStored()
  return current
}

function loadRuntime() {
  if (!runtime) runtime = import("./runtime")
  return runtime
}

function revealPage() {
  document.documentElement.removeAttribute("data-i18n-pending")
}

/** Arranca/detiene la traducción según el idioma vigente (lo llama LanguageRuntime al montar). */
export async function applyLanguage(): Promise<void> {
  if (typeof window === "undefined") return
  const lang = getLanguage()
  document.documentElement.lang = lang
  if (lang === "en") {
    try {
      const rt = await loadRuntime()
      if (getLanguage() === "en") rt.startEnglish()
    } finally {
      revealPage()
    }
  } else {
    revealPage()
    if (runtime) (await runtime).stopEnglish()
  }
}

export function setLanguage(lang: Language) {
  if (typeof window === "undefined" || lang === getLanguage()) return
  current = lang
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
  } catch {
    // almacenamiento bloqueado: el cambio dura hasta recargar
  }
  for (const l of listeners) l()
  void applyLanguage()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLanguage(): { language: Language; setLanguage: (lang: Language) => void; toggle: () => void } {
  const language = useSyncExternalStore(subscribe, getLanguage, () => "es" as Language)
  return { language, setLanguage, toggle: () => setLanguage(language === "en" ? "es" : "en") }
}
