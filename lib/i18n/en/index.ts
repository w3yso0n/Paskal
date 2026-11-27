import type { Dictionary } from "../translator"
import * as backend from "./backend"
import * as common from "./common"
import * as components from "./components"
import * as lib from "./lib"
import * as pagesA from "./pages-a"
import * as pagesB from "./pages-b"
import * as pagesC from "./pages-c"
import * as pagesD from "./pages-d"

/**
 * Diccionario español → inglés de toda la interfaz.
 *
 * Al agregar texto nuevo en la UI, corre `pnpm i18n:check`: lista lo que falta traducir. Agrégalo
 * al archivo del área (`EXACT` para textos fijos, `TEMPLATES` para textos con valores `{0}`) o a
 * `KEEP` si se queda igual en inglés (claves técnicas, siglas, nombres propios).
 */
const modules = [common, pagesA, pagesB, pagesC, pagesD, components, lib, backend]

export const EN_DICTIONARY: Dictionary = {
  exact: Object.assign({}, ...modules.map((m) => m.EXACT)),
  templates: Object.assign({}, ...modules.map((m) => m.TEMPLATES)),
}
