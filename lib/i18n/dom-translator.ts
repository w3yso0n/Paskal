import type { Translate } from "./translator"

/**
 * Aplica el traductor sobre el DOM vivo y lo mantiene traducido mientras React re-renderiza.
 *
 * A diferencia del traductor del navegador (ver lib/translate-dom-guard.ts), aquí NUNCA se
 * reemplazan ni se mueven nodos: solo se cambia `nodeValue` de nodos de texto y algunos
 * atributos. React guarda referencias a esos mismos nodos y nunca relee su contenido, así que
 * cuando vuelve a pintar escribe el español nuevo, el MutationObserver lo detecta y se vuelve a
 * traducir antes del siguiente frame (los callbacks de MutationObserver son microtareas).
 *
 * JSX como `<p>Hace {n} min</p>` produce VARIOS nodos de texto hermanos ("Hace ", "5", " min").
 * Esas corridas se traducen juntas: el primer nodo recibe la frase completa en inglés y los
 * demás quedan vacíos; se guarda el original de cada uno para recalcular y para restaurar.
 *
 * Para excluir una zona: atributo `translate="no"`, `data-no-i18n` o clase `notranslate`.
 */

/** Zonas excluidas por completo (texto y atributos). */
const OPT_OUT_SELECTOR = '[translate="no"],[data-no-i18n],.notranslate,[contenteditable=""],[contenteditable="true"]'
/** Elementos cuyo CONTENIDO no se traduce (código, texto que escribe el usuario). */
const NO_CONTENT_SELECTOR = "script,style,noscript,textarea,code,pre"
/** El walker no entra en estos; TEXTAREA sí se visita, pero solo por sus atributos (placeholder). */
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE"])
const ATTRS = ["placeholder", "title", "aria-label", "alt"] as const

interface AttrState {
  orig: string
  shown: string
}

export interface DomTranslation {
  /** Traduce todo el documento una vez (se llama al arrancar). */
  translateAll(): void
  /** Deja de observar y devuelve todos los textos a su español original. */
  stop(): void
}

export function startDomTranslation(translate: Translate, root: HTMLElement = document.documentElement): DomTranslation {
  const textOrig = new WeakMap<Text, string>()
  const textShown = new WeakMap<Text, string>()
  const attrState = new WeakMap<Element, Map<string, AttrState>>()

  function optedOut(el: Element): boolean {
    return el.closest(OPT_OUT_SELECTOR) !== null
  }

  function contentSkipped(el: Element): boolean {
    return optedOut(el) || el.closest(NO_CONTENT_SELECTOR) !== null
  }

  function attrsSkipped(el: Element): boolean {
    return optedOut(el) || el.closest("script,style,noscript") !== null
  }

  /** Español vigente de un nodo: si alguien (React) lo cambió desde nuestra última escritura, ese es el nuevo original. */
  function originalOf(t: Text): string {
    const current = t.nodeValue ?? ""
    if (textShown.get(t) === current && textOrig.has(t)) return textOrig.get(t)!
    textOrig.set(t, current)
    textShown.delete(t)
    return current
  }

  function write(t: Text, value: string) {
    if (t.nodeValue !== value) t.nodeValue = value
    textShown.set(t, value)
  }

  function translateRun(run: Text[]) {
    const origs = run.map(originalOf)
    if (run.length > 1) {
      const joined = origs.join("")
      const whole = translate(joined)
      if (whole !== null) {
        write(run[0], whole)
        for (let i = 1; i < run.length; i++) write(run[i], "")
        return
      }
    }
    run.forEach((t, i) => write(t, translate(origs[i]) ?? origs[i]))
  }

  function translateChildren(el: Element) {
    let run: Text[] = []
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === Node.TEXT_NODE) run.push(n as Text)
      else if (n.nodeType === Node.ELEMENT_NODE) {
        if (run.length) translateRun(run)
        run = []
      }
      // comentarios y otros nodos no cortan la corrida (React no los genera entre textos)
    }
    if (run.length) translateRun(run)
  }

  function translateAttrs(el: Element) {
    for (const name of ATTRS) {
      const current = el.getAttribute(name)
      if (current === null) continue
      let states = attrState.get(el)
      const prev = states?.get(name)
      const orig = prev && prev.shown === current ? prev.orig : current
      const en = translate(orig)
      if (en === null) {
        states?.delete(name)
        continue
      }
      if (!states) attrState.set(el, (states = new Map()))
      states.set(name, { orig, shown: en })
      if (current !== en) el.setAttribute(name, en)
    }
  }

  function translateElement(el: Element) {
    if (el.tagName !== "TEXTAREA") translateChildren(el)
    translateAttrs(el)
  }

  function translateTree(start: Element) {
    if (optedOut(start)) return
    if (contentSkipped(start)) {
      if (!attrsSkipped(start)) translateAttrs(start)
      return
    }
    translateElement(start)
    const walker = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT, {
      acceptNode(node) {
        const el = node as Element
        if (SKIP_TAGS.has(el.tagName)) return NodeFilter.FILTER_REJECT
        if (el.hasAttribute("data-no-i18n") || el.getAttribute("translate") === "no" || el.classList.contains("notranslate")) {
          return NodeFilter.FILTER_REJECT
        }
        const ce = el.getAttribute("contenteditable")
        if (ce === "" || ce === "true") return NodeFilter.FILTER_REJECT
        return NodeFilter.FILTER_ACCEPT
      },
    })
    for (let n = walker.nextNode(); n; n = walker.nextNode()) translateElement(n as Element)
  }

  function handle(records: MutationRecord[]) {
    const trees = new Set<Element>()
    const elements = new Set<Element>()
    const attrEls = new Set<Element>()
    for (const r of records) {
      if (r.type === "childList") {
        if (r.target.nodeType === Node.ELEMENT_NODE) elements.add(r.target as Element)
        r.addedNodes.forEach((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) trees.add(n as Element)
          else if (n.nodeType === Node.TEXT_NODE && n.parentElement) elements.add(n.parentElement)
        })
      } else if (r.type === "characterData") {
        const parent = r.target.parentElement
        if (parent) elements.add(parent)
      } else if (r.type === "attributes") {
        attrEls.add(r.target as Element)
      }
    }
    for (const el of trees) if (el.isConnected) translateTree(el)
    for (const el of elements) if (el.isConnected && !trees.has(el) && !contentSkipped(el)) translateChildren(el)
    for (const el of attrEls) if (el.isConnected && !attrsSkipped(el)) translateAttrs(el)
  }

  const observer = new MutationObserver((records) => {
    handle(records)
    // Descarta los registros que provocaron nuestras propias escrituras.
    observer.takeRecords()
  })

  const nativeConfirm = window.confirm
  const nativeAlert = window.alert
  const nativePrompt = window.prompt
  const tr = (msg: unknown) => (typeof msg === "string" ? (translate(msg) ?? msg) : msg)
  window.confirm = (message?: string) => nativeConfirm.call(window, tr(message) as string)
  window.alert = (message?: unknown) => nativeAlert.call(window, tr(message))
  window.prompt = (message?: string, _default?: string) => nativePrompt.call(window, tr(message) as string, _default)

  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS],
  })

  return {
    translateAll() {
      translateTree(root)
      observer.takeRecords()
    },
    stop() {
      observer.disconnect()
      window.confirm = nativeConfirm
      window.alert = nativeAlert
      window.prompt = nativePrompt
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n as Text
        const orig = textOrig.get(t)
        if (orig !== undefined && textShown.get(t) === t.nodeValue && t.nodeValue !== orig) t.nodeValue = orig
      }
      root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach((el) => {
        const states = attrState.get(el)
        if (!states) return
        for (const [name, s] of states) if (el.getAttribute(name) === s.shown) el.setAttribute(name, s.orig)
      })
    },
  }
}
