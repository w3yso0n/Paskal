#!/usr/bin/env node
/**
 * Extractor de textos para el modo inglés (lib/i18n).
 *
 * Recorre el AST de TypeScript del frontend (app, components, contexts, hooks, lib) y de los
 * mensajes del backend que llegan a la UI (títulos/mensajes de alertas, excepciones, validación)
 * y junta todo texto en español visible:
 *   - texto JSX            <p>Turno actual</p>                    → "Turno actual"
 *   - literales            label: "Piso de producción"           → "Piso de producción"
 *   - plantillas           `Hace ${n} min`                        → "Hace {0} min"
 *   - texto JSX mezclado   <p>Hace {n} min</p>                    → "Hace {0} min"
 *
 * Uso:
 *   node scripts/i18n-extract.mjs            → lista lo que falta traducir (sale con 1 si falta algo)
 *   node scripts/i18n-extract.mjs --json F   → además escribe todos los candidatos en F
 *
 * "Falta" = no está en el diccionario (lib/i18n/en/*.ts) ni en KEEP (textos que se quedan igual).
 */
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"

const require = createRequire(import.meta.url)
const ts = require("typescript")

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const FRONT_DIRS = ["app", "components", "contexts", "hooks", "lib"]
const BACKEND_SRC = path.resolve(ROOT, "../paskal-backend/src")

/** Archivos que no pintan UI: generan .xlsx (formato oficial de planta, se queda en español) o son datos. */
const FRONT_EXCLUDE = [
  /\.spec\.tsx?$/,
  /^lib[\\/]i18n[\\/]/,
  /-excel\.ts$/,
  /^lib[\\/]export-to-excel\.ts$/,
  /^lib[\\/]demo-anonymizer\.ts$/,
  /^lib[\\/]translate-dom-guard\.ts$/,
]

/** Atributos JSX que nunca son texto visible. */
const SKIP_ATTRS = new Set([
  "className", "key", "href", "id", "type", "variant", "size", "side", "align", "role", "name",
  "htmlFor", "value", "defaultValue", "src", "method", "autoComplete", "inputMode", "style",
  "mode", "orientation", "target", "rel", "sizes", "dataKey", "nameKey", "labelKey", "stroke",
  "fill", "color", "tone", "icon", "pattern", "accept", "lang", "dir", "form", "as", "direction",
  "position", "layout", "strokeDasharray", "stackId", "yAxisId", "xAxisId", "unit", "dateKey",
  "sortKey", "field", "status", "kind", "sideOffset", "collisionPadding", "viewBox", "d",
  "fontFamily", "textAnchor", "dominantBaseline", "interval", "scale", "legendType", "mask",
  "clipPath", "gradientTransform", "offset", "stopColor", "transform", "points", "tabIndex",
  "column", "accessorKey", "valueKey", "storageKey", "searchParam", "sku", "modules", "module",
  "permission", "permissions", "route", "path",
])

/** Propiedades de objeto cuyo valor es técnico (clases, rutas, claves). */
const SKIP_PROPS = new Set([
  "className", "href", "key", "id", "icon", "color", "variant", "tone", "type", "path", "route",
  "dataKey", "stroke", "fill", "module", "modules", "permission", "permissions", "code", "slug",
  "status", "kind", "value", "field", "unit", "role", "roles", "storageKey", "queryKey", "sheet",
  "sheetName", "format", "numFmt", "argb", "font", "background", "border", "bg", "text", "ring",
  "badgeClass", "dotClass", "barClass", "chipClass", "iconClass", "cellClass", "rowClass",
  "accent", "textClass", "bgClass", "borderClass", "headerClass", "class", "tw",
])

/** Llamadas cuyo contenido es técnico. */
const SKIP_CALLEE = /^(cn|clsx|cva|twMerge|classNames|require|console\.\w+|localStorage\.\w+|sessionStorage\.\w+|.*\.(getItem|setItem|removeItem|addEventListener|removeEventListener|querySelector|querySelectorAll|getElementById|startsWith|endsWith|split|replace|replaceAll|padStart|padEnd|join|indexOf|includes|localeCompare|toLocale\w*|getAttribute|setAttribute|removeAttribute|hasAttribute|append|get|set|has|delete|getAll)|fetch|fetchWithAuth|apiFetch|api\w*|router\.\w+|redirect|usePathname|useSearchParams|searchParams\.\w+|new URL|URL|encodeURIComponent|decodeURIComponent|JSON\.\w+|Number|parseInt|parseFloat|format|formatDate|formatInTimeZone|toZonedTime|fromZonedTime|parseISO|RegExp|logger\.\w+|this\.logger\.\w+|Logger|Column|Entity|Index|JoinColumn|ManyToOne|OneToMany|Get|Post|Put|Patch|Delete|Controller|Param|Query|Body|Headers|Header|UseGuards|SetMetadata|Roles|ApiProperty|ApiPropertyOptional|ApiTags|ApiResponse|ApiOperation|ApiQuery|ApiParam|ApiBody|ApiOkResponse|ApiBearerAuth|ApiHeader|createQueryBuilder|\w+\.createQueryBuilder|.*\.(where|andWhere|orWhere|select|addSelect|leftJoin|leftJoinAndSelect|innerJoin|innerJoinAndSelect|orderBy|addOrderBy|groupBy|addGroupBy|having|query|setParameter|setParameters|from|update|insert|into|values|returning|execute|getRawMany|getRawOne|getMany|getOne|raw)|.*\.emit|.*\.publish|.*\.subscribe|.*\.on)$/

const SKIP_TEXT = [
  /^[\s\d.,:;%+\-–—/()[\]{}#*·|<>=!?¿¡'"`$€x×→←↑↓…]*$/u, // sin letras
  /^https?:\/\//,
  /^[a-z0-9_]+(\.[a-z0-9_]+)+$/i, // claves con punto
  /^[a-z]+[A-Z]\w*$/, // camelCase
  /^[a-z0-9]+(_[a-z0-9]+)+$/i, // snake_case
  /^[a-z0-9]+(-[a-z0-9]+)+$/, // kebab-case
  /^\/[\w\-/[\]:.?=&]*$/, // rutas
  /^[A-Z0-9]+(_[A-Z0-9]+)+$/, // CONSTANTES
  /^#[0-9a-f]{3,8}$/i,
  /^(rgba?|hsla?|oklch|var)\(/,
  /^[yMdHhmsSaEXZTt\-/:.' ]+$/, // formatos de fecha (yyyy-MM-dd, HH:mm)
  /^\.\w+$/,
  /^@/,
  /^[\w-]+\.(png|jpe?g|svg|webp|ico|xlsx|csv|json|pdf)$/i,
]

const TAILWIND_TOKEN = /^(!?-?[a-z0-9]+(-[a-z0-9./[\]%#():]+)*|[a-z-]+:[^\s]+|\[[^\]]+\])$/
function looksLikeClasses(s) {
  const tokens = s.trim().split(/\s+/)
  if (tokens.length < 2) return false
  return tokens.every((t) => TAILWIND_TOKEN.test(t)) && tokens.some((t) => /[-:[]/.test(t))
}

const SQLISH = /^\s*(select|insert|update|delete|with|create|alter|drop)\b[\s\S]*\b(from|into|set|table|where)\b/i
/** Líneas sueltas de consultas SQL de ejemplo (/datos): se muestran en el editor, no se traducen. */
const SQL_FRAGMENT = /^(select|from|left join|inner join|join|where|order by|group by|limit|and|or|on) |^[a-z0-9_]+\.[a-z0-9_]+(,| as )|\b[a-z0-9]+_[a-z0-9_]+\b.*,$/

export function normalize(s) {
  return s.replace(/\s+/g, " ").trim()
}

const ENTITIES = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", middot: "·", laquo: "«", raquo: "»", iexcl: "¡", iquest: "¿" }
/** El texto JSX conserva las entidades del código (&quot;); React las pinta decodificadas. */
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    return ENTITIES[e.toLowerCase()] ?? m
  })
}

function isCandidate(raw) {
  const s = normalize(raw)
  if (!s || !/\p{L}/u.test(s)) return false
  if (s.length > 600) return false
  if (SKIP_TEXT.some((re) => re.test(s))) return false
  if (looksLikeClasses(s)) return false
  if (SQLISH.test(s) || SQL_FRAGMENT.test(s)) return false
  return true
}

/** Limpieza de espacios de JSX (misma regla que Babel/TS al compilar texto JSX). */
function cleanJsxText(text) {
  const lines = text.split(/\r\n|\n|\r/)
  let lastNonEmpty = 0
  for (let i = 0; i < lines.length; i++) if (/[^ \t]/.test(lines[i])) lastNonEmpty = i
  let out = ""
  for (let i = 0; i < lines.length; i++) {
    const isFirst = i === 0
    const isLast = i === lines.length - 1
    const isLastNonEmpty = i === lastNonEmpty
    let line = lines[i].replace(/\t/g, " ")
    if (!isFirst) line = line.replace(/^[ ]+/, "")
    if (!isLast) line = line.replace(/[ ]+$/, "")
    if (line) {
      if (!isLastNonEmpty) line += " "
      out += line
    }
  }
  return out
}

/** Literal JS de una cadena según el AST (para expresiones {"texto"} dentro de JSX). */
function stringLiteralText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  return null
}

function placeholderize(parts) {
  // parts: Array<string | null>, null = expresión
  let i = 0
  let out = ""
  for (const p of parts) out += p === null ? `{${i++}}` : p
  return { template: out, holes: i }
}

function walkFile(filePath, rel, sink, { backend }) {
  const src = fs.readFileSync(filePath, "utf8")
  const kind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(filePath, src, ts.ScriptTarget.Latest, true, kind)

  const add = (text, type) => {
    if (!isCandidate(text.replace(/\{\d+\}/g, ""))) return
    const key = type === "template" ? normalizeTemplate(text) : normalize(text)
    if (!key) return
    const prev = sink.get(key)
    if (prev) prev.files.add(rel)
    else sink.set(key, { text: key, type, files: new Set([rel]), backend })
  }

  // Backend: solo lo que acaba en la UI.
  const BACKEND_PROPS = new Set(["title", "message", "label", "description", "detail", "reason", "summary", "hint"])
  const inUserFacingBackendContext = (node) => {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isNewExpression(p) || ts.isCallExpression(p)) {
        const callee = p.expression.getText(sf)
        if (/(Exception|Error)$/.test(callee)) return true
        if (/logger|console/i.test(callee)) return false
      }
      if (ts.isPropertyAssignment(p) && BACKEND_PROPS.has(propName(p))) return true
      if ((ts.isFunctionDeclaration(p) || ts.isMethodDeclaration(p)) && p.name && /message|label|title|text|describe|reason/i.test(p.name.getText(sf))) return true
      if (ts.isVariableDeclaration(p) && /message|label|title|msg|reason|detail/i.test(p.name.getText(sf))) return true
      if (ts.isClassDeclaration(p) || ts.isSourceFile(p)) return false
    }
    return false
  }

  const propName = (p) => {
    const n = p.name
    if (ts.isIdentifier(n) || ts.isStringLiteral(n)) return n.text
    return ""
  }

  function handleJsxChildren(children) {
    // Corre secuencias texto/expresión entre elementos: <p>Hace {n} min</p> → "Hace {0} min"
    let run = []
    const flush = () => {
      if (run.some((p) => p === null) && run.some((p) => p !== null && /\p{L}/u.test(p))) {
        const { template } = placeholderize(run)
        if (/\p{L}/u.test(template.replace(/\{\d+\}/g, ""))) add(template, "template")
      }
      run = []
    }
    for (const child of children) {
      if (ts.isJsxText(child)) {
        const t = decodeEntities(cleanJsxText(child.text))
        if (t) run.push(t)
      } else if (ts.isJsxExpression(child)) {
        if (!child.expression) continue // comentario {/* */}
        const lit = stringLiteralText(child.expression)
        if (lit !== null) run.push(lit)
        else if (ts.isJsxElement(child.expression) || ts.isJsxSelfClosingElement(child.expression) || ts.isJsxFragment(child.expression)) flush()
        else run.push(null)
      } else {
        flush()
      }
    }
    flush()
  }

  function templateFromExpression(node) {
    const parts = [node.head.text]
    for (const span of node.templateSpans) {
      const lit = stringLiteralText(span.expression)
      if (lit !== null) parts[parts.length - 1] += lit
      else parts.push(null)
      parts.push(span.literal.text)
    }
    return placeholderize(parts.filter((p) => p !== "")).template
  }

  function flattenConcat(node, out) {
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      flattenConcat(node.left, out)
      flattenConcat(node.right, out)
    } else if (ts.isParenthesizedExpression(node)) {
      flattenConcat(node.expression, out)
    } else {
      const lit = stringLiteralText(node)
      out.push(lit !== null ? lit : null)
    }
    return out
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
    // Tipos unión con valores que se pintan tal cual: status: "Programado" | "Completado"
    if (ts.isLiteralTypeNode(node)) {
      const lit = stringLiteralText(node.literal)
      if (!backend && lit && /^[A-ZÁÉÍÓÚÑ¿¡]|[áéíóúñ]|\s/.test(lit)) add(lit, "exact")
      return
    }
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sf)
      if (SKIP_ATTRS.has(name) || name.startsWith("data-") || name.startsWith("on")) {
        if (name.startsWith("on") && node.initializer) ts.forEachChild(node.initializer, visit) // handlers pueden lanzar toasts
        return
      }
    }
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const callee = node.expression.getText(sf)
      if (SKIP_CALLEE.test(callee)) return
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind
      const EQ = [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword]
      if (EQ.includes(op)) {
        if (!stringLiteralText(node.left)) visit(node.left)
        if (!stringLiteralText(node.right)) visit(node.right)
        return
      }
      if (op === ts.SyntaxKind.PlusToken && (!ts.isBinaryExpression(node.parent) || node.parent.operatorToken.kind !== ts.SyntaxKind.PlusToken)) {
        const parts = flattenConcat(node, [])
        if (parts.some((p) => p === null) && parts.some((p) => p && /\p{L}/u.test(p))) {
          if (!backend || inUserFacingBackendContext(node)) add(placeholderize(parts).template, "template")
        }
      }
    }
    if (ts.isCaseClause(node)) {
      node.statements.forEach(visit)
      return
    }
    if (ts.isElementAccessExpression(node)) {
      visit(node.expression)
      if (!stringLiteralText(node.argumentExpression)) visit(node.argumentExpression)
      return
    }
    if (ts.isPropertyAssignment(node)) {
      if (SKIP_PROPS.has(propName(node)) || /Class(Name)?$|^on[A-Z]/.test(propName(node))) return
      visit(node.initializer)
      return
    }
    if (ts.isEnumDeclaration(node)) return
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) handleJsxChildren(node.children)
    if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) return // "use client"
    if (ts.isJsxText(node)) {
      const t = decodeEntities(cleanJsxText(node.text))
      if (t) add(t, "exact")
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const text = ts.isJsxAttribute(node.parent) ? decodeEntities(node.text) : node.text
      if (!backend || inUserFacingBackendContext(node)) add(text, "exact")
    } else if (ts.isTemplateExpression(node)) {
      if (!backend || inUserFacingBackendContext(node)) {
        const t = templateFromExpression(node)
        if (/\{\d+\}/.test(t)) add(t, "template")
        else add(t, "exact")
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}

/** "{3} piezas de {7}" → "{0} piezas de {1}" (renumera en orden de aparición). */
export function normalizeTemplate(t) {
  let i = 0
  return normalize(t.replace(/\{\d+\}/g, () => `{${i++}}`))
}

function listFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) listFiles(p, out)
    else if (/\.(tsx?|mts)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) out.push(p)
  }
  return out
}

export function extractAll() {
  const sink = new Map()
  for (const d of FRONT_DIRS) {
    for (const f of listFiles(path.join(ROOT, d))) {
      const rel = path.relative(ROOT, f)
      if (FRONT_EXCLUDE.some((re) => re.test(rel))) continue
      walkFile(f, rel, sink, { backend: false })
    }
  }
  for (const f of listFiles(BACKEND_SRC)) {
    const rel = "backend/" + path.relative(BACKEND_SRC, f).replace(/\\/g, "/")
    if (/\.spec\.ts$|[\\/]migrations?[\\/]|\.entity\.ts$|\.module\.ts$/.test(f)) continue
    walkFile(f, rel, sink, { backend: true })
  }
  return [...sink.values()].map((e) => ({ ...e, files: [...e.files].sort() }))
}

async function loadDictionary() {
  // Los diccionarios son .ts con `export default { ... }` de objetos planos: se leen con el AST.
  const dir = path.join(ROOT, "lib/i18n/en")
  const exact = new Map()
  const templates = new Map()
  const keep = new Set()
  if (!fs.existsSync(dir)) return { exact, templates, keep }
  for (const f of listFiles(dir)) {
    const sf = ts.createSourceFile(f, fs.readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true)
    sf.forEachChild(function visit(node) {
      if (ts.isVariableDeclaration(node) && node.initializer) {
        const name = node.name.getText(sf)
        let init = node.initializer
        while (ts.isAsExpression(init) || ts.isSatisfiesExpression?.(init)) init = init.expression
        if (ts.isObjectLiteralExpression(init)) {
          for (const p of init.properties) {
            if (!ts.isPropertyAssignment(p)) continue
            const k = ts.isStringLiteral(p.name) || ts.isIdentifier(p.name) ? p.name.text : null
            if (k == null) continue
            if (/TEMPLATES/.test(name)) templates.set(normalizeTemplate(k), true)
            else exact.set(normalize(k), true)
          }
        } else if (ts.isArrayLiteralExpression(init) && /KEEP/.test(name)) {
          for (const el of init.elements) if (ts.isStringLiteral(el)) keep.add(normalize(el.text))
        }
      }
      node.forEachChild(visit)
    })
  }
  return { exact, templates, keep }
}

async function main() {
  const args = process.argv.slice(2)
  const jsonIdx = args.indexOf("--json")
  const all = extractAll()
  if (jsonIdx >= 0) {
    fs.writeFileSync(args[jsonIdx + 1], JSON.stringify(all, null, 1))
  }
  const dict = await loadDictionary()
  const missing = all.filter((e) => {
    if (dict.keep.has(e.text)) return false
    if (e.type === "template") return !dict.templates.has(e.text) && !dict.exact.has(e.text)
    return !dict.exact.has(e.text)
  })
  const exactCount = all.filter((e) => e.type === "exact").length
  console.log(`candidatos: ${all.length} (${exactCount} exactos, ${all.length - exactCount} plantillas)`)
  console.log(`faltan: ${missing.length}`)
  if (args.includes("--list")) for (const m of missing) console.log(`  [${m.type}] ${JSON.stringify(m.text)}  ← ${m.files[0]}`)
  process.exitCode = missing.length ? 1 : 0
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
