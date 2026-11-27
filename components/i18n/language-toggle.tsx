"use client"

import { Languages } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLanguage, type Language } from "@/lib/i18n/language"

const OPTIONS: { value: Language; label: string; title: string }[] = [
  { value: "es", label: "ES", title: "Español" },
  { value: "en", label: "EN", title: "English" },
]

/**
 * Selector ES/EN. Queda fuera de la traducción (`data-no-i18n`) y su etiqueta es bilingüe para que
 * alguien que no lee español lo encuentre.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage()
  return (
    <div
      data-no-i18n
      role="group"
      aria-label="Idioma / Language"
      title="Idioma / Language"
      className={cn("flex items-center gap-1 rounded-md border border-border p-0.5 text-xs font-medium", className)}
    >
      <Languages className="mx-1 h-3.5 w-3.5 text-muted-foreground" aria-hidden />
      {OPTIONS.map((opt) => {
        const active = language === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setLanguage(opt.value)}
            aria-pressed={active}
            title={opt.title}
            className={cn(
              "rounded px-1.5 py-0.5 transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
