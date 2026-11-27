/**
 * Traductor español → inglés de la interfaz (modo inglés). Función pura, sin DOM: recibe un
 * texto tal como aparece en pantalla y devuelve su versión en inglés, o `null` si no sabe
 * traducirlo (entonces se deja como está).
 *
 * Orden de intento:
 *   1. Diccionario exacto (espacios normalizados).            "Piso de producción"
 *   2. Igual, ignorando mayúsculas y puntuación de los bordes. "PISO DE PRODUCCIÓN", "Turno:"
 *   3. Plantillas con huecos, cuyos huecos se traducen a su vez. "Hace 5 min" ← "Hace {0} min"
 *   4. Fechas de Intl es-MX (meses, días, "de", a. m./p. m.).  "26 nov 2026" → "26 Nov 2026"
 *   5. Por segmentos separados por números/puntuación.          "Turno 1 · Matutino"
 */

export interface Dictionary {
  /** Texto exacto en español → inglés. */
  exact: Record<string, string>
  /** Plantillas con huecos {0}, {1}… (numerados en orden de aparición en el español). */
  templates: Record<string, string>
}

export type Translate = (text: string) => string | null

interface CompiledTemplate {
  re: RegExp
  /** Trozo literal más largo: filtro barato antes de probar la regex. */
  anchor: string
  en: string
  /** Plantilla con poca letra fija ("de {0}"): solo vale si sus huecos se traducen o son números. */
  weak: boolean
}

const HAS_LETTER = /\p{L}/u
const MAX_CACHE = 50_000

export function normalizeText(s: string): string {
  return s.replace(/\s+/g, " ").trim()
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function isAllUpper(s: string): boolean {
  return HAS_LETTER.test(s) && s === s.toUpperCase() && s !== s.toLowerCase()
}

function startsUpper(s: string): boolean {
  const c = s.charAt(0)
  return c !== c.toLowerCase()
}

/** Ajusta mayúsculas de la traducción al texto de origen (búsqueda sin distinguir mayúsculas). */
function matchCase(source: string, dictKey: string, en: string): string {
  if (source === dictKey) return en
  if (isAllUpper(source) && !isAllUpper(dictKey)) return en.toUpperCase()
  if (startsUpper(source) && !startsUpper(dictKey)) return en.charAt(0).toUpperCase() + en.slice(1)
  if (!startsUpper(source) && startsUpper(dictKey)) {
    // "piezas" con clave "Piezas" → "pieces"; sin tocar siglas ("SKU …").
    const second = en.charAt(1)
    if (second && second === second.toLowerCase()) return en.charAt(0).toLowerCase() + en.slice(1)
  }
  return en
}

// ── Fechas (Intl es-MX y nombres de mes/día escritos a mano) ───────────────────────────────

const MONTHS: Record<string, string> = {
  enero: "January", febrero: "February", marzo: "March", abril: "April", mayo: "May",
  junio: "June", julio: "July", agosto: "August", septiembre: "September", setiembre: "September",
  octubre: "October", noviembre: "November", diciembre: "December",
}
const MONTHS_SHORT: Record<string, string> = {
  ene: "Jan", feb: "Feb", mar: "Mar", abr: "Apr", may: "May", jun: "Jun", jul: "Jul",
  ago: "Aug", sep: "Sep", sept: "Sep", oct: "Oct", nov: "Nov", dic: "Dec",
}
const DAYS: Record<string, string> = {
  lunes: "Monday", martes: "Tuesday", miércoles: "Wednesday", miercoles: "Wednesday",
  jueves: "Thursday", viernes: "Friday", sábado: "Saturday", sabado: "Saturday", domingo: "Sunday",
}
const DAYS_SHORT: Record<string, string> = {
  lun: "Mon", mar: "Tue", mié: "Wed", mie: "Wed", jue: "Thu", vie: "Fri", sáb: "Sat", sab: "Sat", dom: "Sun",
}

const DATE_WORD = /(\p{L}+)(\.?)/gu
/** "02:30 p.m." / "2:30 p. m." (Intl es-MX, con espacios finos) → "02:30 PM". */
const AM_PM = /(\d)(\s*)([ap])\.\s?m\./gi

function hasDateWords(text: string): boolean {
  const hasDigit = /\d/.test(text)
  const lower = text.toLowerCase()
  let found = false
  for (const m of lower.matchAll(DATE_WORD)) {
    const w = m[1]
    if (w in MONTHS || w in DAYS || ((w in MONTHS_SHORT || w in DAYS_SHORT) && hasDigit)) {
      found = true
      break
    }
  }
  if (!found) return false
  // Sin dígitos solo se aceptan textos hechos únicamente de palabras de fecha ("noviembre", "lunes").
  if (!hasDigit) {
    const words = lower.match(/\p{L}+/gu) ?? []
    return words.every((w) => w in MONTHS || w in DAYS || w === "de")
  }
  return true
}

function translateDate(text: string): string | null {
  let out = text
  if (hasDateWords(text)) out = translateDateWords(text)
  out = out.replace(AM_PM, (_m, digit: string, space: string, ap: string) => `${digit}${space}${ap.toUpperCase()}M`)
  return out !== text ? out : null
}

function translateDateWords(text: string): string {
  // El punto de abreviatura ("mié.", "nov.") se descarta al traducir.
  let out = text.replace(DATE_WORD, (whole, word: string, _dot: string, offset: number, src: string) => {
    const w = word.toLowerCase()
    const before = src.slice(0, offset)
    const after = src.slice(offset + whole.length)
    const cap = (en: string) => (isAllUpper(word) && word.length > 1 ? en.toUpperCase() : en)
    if (w in MONTHS) return cap(MONTHS[w])
    if (w in DAYS) return cap(DAYS[w])
    const prevIsNumber = /\d\s*$/.test(before)
    const nextIsNumberOrComma = /^\s*[\d,]/.test(after)
    if (w in MONTHS_SHORT && (prevIsNumber || (w !== "mar" && /^\s*\d{4}/.test(after)))) {
      return cap(MONTHS_SHORT[w])
    }
    if (w in DAYS_SHORT && nextIsNumberOrComma && !prevIsNumber) return cap(DAYS_SHORT[w])
    if (w in MONTHS_SHORT && nextIsNumberOrComma) return cap(MONTHS_SHORT[w])
    return whole
  })
  // "26 de noviembre de 2026" → "26 November 2026"; "noviembre de 2026" → "November 2026"
  const monthNames = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
  return out
    .replace(new RegExp(`(\\d)\\s+de\\s+(${monthNames})\\b`, "g"), "$1 $2")
    .replace(new RegExp(`\\b(${monthNames})\\.?\\s+de\\s+(\\d{4})`, "g"), "$1 $2")
}

// ── Traductor ──────────────────────────────────────────────────────────────────────────────

/** Separadores para la traducción por segmentos (se conservan tal cual). */
const SEGMENT_SPLIT = /(\s*[·•|—–:;()[\]/,]\s*|\s+-\s+|\s*[+\-]?\d[\d.,:%]*\s*)/

const LEADING_PUNCT = /^[¿¡(«"“'*]+/
const TRAILING_PUNCT = /(?:\s*[:.…!?)»"”'*]+)+$/

export function createTranslator(dict: Dictionary): Translate {
  const exact = new Map<string, string>()
  const lower = new Map<string, { key: string; en: string }>()
  for (const [es, en] of Object.entries(dict.exact)) {
    const key = normalizeText(es)
    if (!key || exact.has(key)) continue
    exact.set(key, en)
    const lk = key.toLowerCase()
    if (!lower.has(lk)) lower.set(lk, { key, en })
  }

  const templates: CompiledTemplate[] = []
  for (const [es, en] of Object.entries(dict.templates)) {
    const key = normalizeText(es)
    const pieces = key.split(/\{\d+\}/)
    if (pieces.length < 2) {
      if (!exact.has(key)) exact.set(key, en)
      continue
    }
    const literal = pieces.join("")
    const letters = (literal.match(/\p{L}/gu) ?? []).length
    if (letters === 0) continue
    templates.push({
      re: new RegExp(`^${pieces.map(escapeRegExp).join("([\\s\\S]*?)")}$`, "u"),
      anchor: pieces.reduce((a, b) => (b.trim().length > a.length ? b.trim() : a), ""),
      en,
      weak: letters < 4,
    })
  }
  // Más texto fijo = más específica: se prueba antes.
  templates.sort((a, b) => b.re.source.length - a.re.source.length)

  const cache = new Map<string, string | null>()

  function lookup(key: string): string | null {
    const hit = exact.get(key)
    if (hit !== undefined) return hit
    const ci = lower.get(key.toLowerCase())
    if (ci) return matchCase(key, ci.key, ci.en)
    return null
  }

  /** Exacto ignorando puntuación de los bordes: "¿Eliminar?" / "Gravedad:" / "Nombre *". */
  function lookupLoose(key: string): string | null {
    const direct = lookup(key)
    if (direct !== null) return direct
    const lead = key.match(LEADING_PUNCT)?.[0] ?? ""
    const trail = key.slice(lead.length).match(TRAILING_PUNCT)?.[0] ?? ""
    if (!lead && !trail) return null
    const inner = key.slice(lead.length, key.length - trail.length).trim()
    if (!inner || !HAS_LETTER.test(inner)) return null
    const t = lookup(inner)
    if (t === null) return null
    const cleanLead = lead.replace(/[¿¡]/g, "")
    // La traducción ya puede traer su propio signo ("¿Eliminar?" → "Delete?").
    const cleanTrail = /[?!]$/.test(t) ? trail.replace(/[?!]/g, "") : trail
    return cleanLead + t + cleanTrail
  }

  function fillCapture(cap: string, depth: number): string | null {
    if (!HAS_LETTER.test(cap)) return cap
    const lead = cap.match(/^\s*/)![0]
    const core = cap.trim()
    const t = translateKey(normalizeText(core), depth + 1)
    return t === null ? null : lead + t + cap.slice(lead.length + core.length)
  }

  function matchTemplate(key: string, depth: number): string | null {
    for (const t of templates) {
      if (t.anchor && !key.includes(t.anchor)) continue
      const m = t.re.exec(key)
      if (!m) continue
      const caps = m.slice(1)
      const filled: string[] = []
      let ok = true
      for (const cap of caps) {
        const f = depth < 3 ? fillCapture(cap, depth) : cap
        if (f === null) {
          if (t.weak) {
            ok = false
            break
          }
          filled.push(cap)
        } else filled.push(f)
      }
      if (!ok) continue
      return t.en.replace(/\{(\d+)\}/g, (_x, i: string) => filled[Number(i)] ?? "")
    }
    return null
  }

  function translateSegments(key: string, depth: number): string | null {
    const parts = key.split(SEGMENT_SPLIT)
    if (parts.length < 2) return null
    let changed = false
    const out = parts.map((p, i) => {
      if (i % 2 === 1 || !p || !HAS_LETTER.test(p)) return p
      const t = lookupLoose(p) ?? translateDate(p) ?? (depth < 2 ? matchTemplate(p, depth + 1) : null)
      if (t === null) return p
      changed = true
      return t
    })
    return changed ? out.join("") : null
  }

  function translateKey(key: string, depth: number): string | null {
    const direct = lookupLoose(key) ?? matchTemplate(key, depth)
    if (direct !== null) return direct
    // Fecha dentro de otro texto ("Reporte: 26 nov 2026"): primero la fecha, luego el resto.
    const dated = translateDate(key)
    const base = dated ?? key
    return translateSegments(base, depth) ?? dated
  }

  return function translate(text: string): string | null {
    if (!text || !HAS_LETTER.test(text)) return null
    const cached = cache.get(text)
    if (cached !== undefined) return cached
    const lead = text.match(/^\s*/)![0]
    const core = text.slice(lead.length).trimEnd()
    const trail = text.slice(lead.length + core.length)
    const t = translateKey(normalizeText(core), 0)
    const result = t === null || t === core ? null : lead + t + trail
    if (cache.size >= MAX_CACHE) cache.clear()
    cache.set(text, result)
    return result
  }
}
