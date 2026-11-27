import { describe, expect, it } from "vitest"
import { EN_DICTIONARY } from "./en"
import { createTranslator } from "./translator"

const t = createTranslator({
  exact: {
    "Piso de producción": "Production floor",
    "Turno": "Shift",
    "Matutino": "Morning",
    "piezas": "pieces",
    "Activo": "Active",
    "Nombre completo": "Full name",
    "¿Eliminar este registro?": "Delete this record?",
    "Eliminar": "Delete",
    "Reporte": "Report",
  },
  templates: {
    "Hace {0} min": "{0} min ago",
    "Estado: {0}": "Status: {0}",
    "{0} piezas de {1}": "{0} of {1} pieces",
    "de {0}": "of {0}",
  },
})

describe("translator", () => {
  it("traduce textos exactos y conserva los espacios de los bordes", () => {
    expect(t("Piso de producción")).toBe("Production floor")
    expect(t("  Turno ")).toBe("  Shift ")
    expect(t("Piso   de\nproducción")).toBe("Production floor")
  })

  it("devuelve null si no sabe o si no hay letras", () => {
    expect(t("Juan Pérez")).toBeNull()
    expect(t("M-001")).toBeNull()
    expect(t("1,234")).toBeNull()
    expect(t("")).toBeNull()
  })

  it("ignora mayúsculas y la puntuación de los bordes", () => {
    expect(t("PISO DE PRODUCCIÓN")).toBe("PRODUCTION FLOOR")
    expect(t("turno")).toBe("shift")
    expect(t("Turno:")).toBe("Shift:")
    expect(t("Nombre completo *")).toBe("Full name *")
    expect(t("¿Eliminar?")).toBe("Delete?")
    expect(t("¿Eliminar este registro?")).toBe("Delete this record?")
  })

  it("aplica plantillas y traduce sus huecos", () => {
    expect(t("Hace 5 min")).toBe("5 min ago")
    expect(t("Estado: Activo")).toBe("Status: Active")
    expect(t("Estado: Juan")).toBe("Status: Juan")
    expect(t("3 piezas de 10")).toBe("3 of 10 pieces")
  })

  it("una plantilla débil ('de {0}') solo vale si su hueco se traduce o es número", () => {
    expect(t("de 20")).toBe("of 20")
    expect(t("de Juan")).toBeNull()
  })

  it("traduce fechas de Intl es-MX", () => {
    expect(t("26 nov 2026")).toBe("26 Nov 2026")
    expect(t("miércoles, 26 de noviembre de 2026")).toBe("Wednesday, 26 November 2026")
    expect(t("noviembre de 2026")).toBe("November 2026")
    expect(t("3 mar 2026")).toBe("3 Mar 2026")
    expect(t("mar, 3 nov")).toBe("Tue, 3 Nov")
    expect(t("02:30 p.m.")).toBe("02:30 PM")
    expect(t("02:30 a. m.")).toBe("02:30 AM")
    expect(t("lunes")).toBe("Monday")
  })

  it("traduce por segmentos lo que no tiene entrada completa", () => {
    expect(t("Turno 1 · Matutino")).toBe("Shift 1 · Morning")
    expect(t("Reporte: 26 nov 2026")).toBe("Report: 26 Nov 2026")
    expect(t("Juan Pérez · Activo")).toBe("Juan Pérez · Active")
  })

  it("no traduce lo que ya está en inglés", () => {
    expect(t("Production floor")).toBeNull()
    expect(t("5 min ago")).toBeNull()
  })
})

describe("diccionario EN", () => {
  it("las plantillas en inglés solo usan huecos que existen en el español", () => {
    for (const [es, en] of Object.entries(EN_DICTIONARY.templates)) {
      const holes = (es.match(/\{\d+\}/g) ?? []).length
      for (const m of en.matchAll(/\{(\d+)\}/g)) {
        expect(Number(m[1]), `${es} → ${en}`).toBeLessThan(holes)
      }
    }
  })

  it("no hay traducciones vacías", () => {
    for (const [es, en] of Object.entries(EN_DICTIONARY.exact)) expect(en.trim(), es).not.toBe("")
    for (const [es, en] of Object.entries(EN_DICTIONARY.templates)) expect(en.trim(), es).not.toBe("")
  })

  it("traduce frases reales de la plataforma", () => {
    const real = createTranslator(EN_DICTIONARY)
    expect(real("Piso de producción")).toBe("Production floor")
    expect(real("Paro / inactividad — M-012")).toBe("Stoppage / idle — M-012")
    expect(real("Sin producción por más de 15 min")).toBe("No production for more than 15 min")
    expect(real("Hace 3 días")).toBe("3 days ago")
    expect(real("Página 2 de 7")).toBe("Page 2 of 7")
    expect(real("Turno 2 (Vespertino)")).toBe("Shift 2 (Afternoon)")
    expect(real("Producción sin check-in — M-004")).toBe("Production without check-in — M-004")
  })
})
