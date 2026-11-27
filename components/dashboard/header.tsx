"use client"

import { useCallback } from "react"
import Link from "next/link"
import { ChevronDown, Eye, EyeOff, Menu, LogOut, Settings } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AlertsDropdown } from "@/components/notifications/alerts-dropdown"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { hasModuleAccess, hasPermission } from "@/lib/permissions"
import { useAlertsNotifications } from "@/hooks/use-alerts-notifications"
import { DEMO_USER_EMAIL, useDemoMode } from "@/lib/demo-mode"
import { LanguageToggle } from "@/components/i18n/language-toggle"

interface HeaderProps {
  breadcrumbs?: { label: string; href?: string }[]
  onOpenMobileMenu?: () => void
}

export function Header({ breadcrumbs, onOpenMobileMenu }: HeaderProps) {
  const { user, logout } = useAuth()
  const canAccessAlerts = hasModuleAccess(user, "alertas")
  const canDismissAlerts = hasPermission(user, "alerts.dismiss")
  const demo = useDemoMode()
  const {
    alerts,
    loading,
    pulse,
    markAsRead,
    markAllAsRead,
    dismiss,
  } = useAlertsNotifications()

  const handleMarkAsRead = useCallback(
    (id: string) => {
      void markAsRead(id)
    },
    [markAsRead],
  )

  const handleDismiss = useCallback(
    (id: string) => {
      void dismiss(id)
    },
    [dismiss],
  )

  const handleMarkAllAsRead = useCallback(() => {
    void markAllAsRead()
  }, [markAllAsRead])

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
      <div className="flex items-center gap-4">
        {onOpenMobileMenu && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        {breadcrumbs && (
          <nav className="flex min-w-0 items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <span key={index} className="flex items-center gap-2">
                {index > 0 && <span className="text-muted-foreground">/</span>}
                <span
                  className={
                    index === breadcrumbs.length - 1
                      ? "max-w-[45vw] truncate text-foreground sm:max-w-none"
                      : "max-w-[45vw] truncate text-muted-foreground sm:max-w-none"
                  }
                  title={crumb.label}
                >
                  {crumb.label}
                </span>
              </span>
            ))}
          </nav>
        )}
      </div>
      <div className="flex items-center gap-3">
        <LanguageToggle />
        {user?.role === "droven" && (
          <Button
            variant="ghost"
            size="icon"
            onClick={demo.toggle}
            aria-label={demo.active ? "Mostrar datos reales" : "Modo demo: ocultar datos privados"}
            title={demo.active ? "Mostrar datos reales" : "Modo demo: ocultar datos privados"}
            className={demo.active ? "text-primary" : "text-muted-foreground"}
          >
            {demo.active ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </Button>
        )}
        {canAccessAlerts && (
          <AlertsDropdown
            alerts={alerts}
            loading={loading}
            pulse={pulse}
            canDismiss={canDismissAlerts}
            onMarkAsRead={handleMarkAsRead}
            onDismiss={handleDismiss}
            onMarkAllAsRead={handleMarkAllAsRead}
          />
        )}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            {demo.active ? DEMO_USER_EMAIL : (user?.email ?? "Usuario")}
            <ChevronDown className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/configuracion" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Configuración
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => logout()}
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
