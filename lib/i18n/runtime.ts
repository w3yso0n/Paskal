import { EN_DICTIONARY } from "./en"
import { startDomTranslation, type DomTranslation } from "./dom-translator"
import { createTranslator, type Translate } from "./translator"

/**
 * Punto de entrada del modo inglés. Se importa de forma diferida (lib/i18n/language.ts) para que
 * el diccionario solo se descargue cuando alguien activa el inglés.
 */

let translator: Translate | null = null
let active: DomTranslation | null = null

export function getTranslator(): Translate {
  if (!translator) translator = createTranslator(EN_DICTIONARY)
  return translator
}

export function startEnglish() {
  if (active) return
  active = startDomTranslation(getTranslator())
  active.translateAll()
}

export function stopEnglish() {
  active?.stop()
  active = null
}
