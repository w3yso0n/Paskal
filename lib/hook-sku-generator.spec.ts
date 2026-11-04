import { describe, expect, it } from "vitest"
import { generateHookSku, validateFreeformHookSku } from "./hook-sku-generator"

const base = {
  hookType: "metal hook 22 cm",
  windingType: "Turbo Hook",
  mainMeters: 14,
  freeFallMeters: 3.5,
  hasFreeFall: true,
  rafiaMKg: 1200,
}

describe("generateHookSku multicolor", () => {
  it("bicolor sin metros por color → 522pk14+3.5wg-12", () => {
    const r = generateHookSku({ ...base, colors: ["white", "green"] }, [])
    expect(r.sku).toBe("522pk14+3.5wg-12")
    expect(validateFreeformHookSku(r.sku).ok).toBe(true)
  })

  it("bicolor con metros por color → w4l4", () => {
    const r = generateHookSku(
      { ...base, colors: ["white", "blue"], colorMeters: { white: 4, blue: 4 } },
      [],
    )
    expect(r.sku).toBe("522pk14+3.5w4l4-12")
  })

  it("metros solo en algunos colores → error", () => {
    expect(() =>
      generateHookSku({ ...base, colors: ["white", "blue"], colorMeters: { white: 4 } }, []),
    ).toThrow(/todos los colores/)
  })
})
