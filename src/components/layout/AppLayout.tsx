"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  MapPin, 
  Users, 
  CreditCard, 
  Wallet, 
  Plus, 
  Settings, 
  BarChart3,
  Search,
  Loader2
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AppLayoutProps {
  children: React.ReactNode;
}

// 1. Separamos las rutas según el rol
const ADMIN_ITEMS = [
  { name: "Ruta del Día", href: "/dashboard/ruta", icon: MapPin },
  { name: "Clientes", href: "/dashboard/clientes", icon: Users },
  { name: "Créditos", href: "/dashboard/creditos", icon: CreditCard },
  { name: "Caja y Arqueo", href: "/dashboard/caja", icon: Wallet },
  { name: "Reportes", href: "/dashboard/reportes", icon: BarChart3 },
];

const COLLECTOR_ITEMS = [
  { name: "Mi Ruta", href: "/dashboard/ruta", icon: MapPin },
];

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 2. Efecto para validar la sesión y el rol
  useEffect(() => {
    const checkAccess = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          router.replace("/login");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();

        const userRole = profile?.role || "collector"; // Seguridad: por defecto el de menor rango
        setRole(userRole);

        // 3. Protección de rutas estricta
        if (userRole === "collector" && !pathname.startsWith("/dashboard/ruta")) {
          router.replace("/dashboard/ruta");
        } else {
          // Si todo está en orden, quitamos el loading y mostramos la app
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error validando accesos:", error);
        router.replace("/login");
      }
    };

    checkAccess();
  }, [pathname, router]);

  // Pantalla de carga minimalista para evitar el parpadeo (FOUC)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  // 4. Asignación de permisos para renderizado
  const navItems = role === "admin" ? ADMIN_ITEMS : COLLECTOR_ITEMS;
  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex text-neutral-900 dark:text-neutral-100">
      
      {/* ==================== DESKTOP SIDEBAR ==================== */}
      <aside className="hidden md:flex flex-col w-64 border-r border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shrink-0 h-screen sticky top-0">
        {/* Identificador / Brand */}
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-800/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 font-bold text-sm">
            C
          </div>
          <div>
            <h2 className="font-semibold text-sm tracking-tight leading-tight">Sistema Cobros</h2>
            <p className="text-xs text-neutral-400">{isAdmin ? "Admin" : "Ruta #525"}</p>
          </div>
        </div>

        {/* Links de Navegación Dinámicos */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href); // Soporta sub-rutas
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar / Oculto para cobradores */}
        {isAdmin && (
          <div className="p-3 border-t border-neutral-100 dark:border-neutral-800/60">
            <Link
              href="/dashboard/configuracion"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Configuración</span>
            </Link>
          </div>
        )}
      </aside>

      {/* ==================== ÁREA PRINCIPAL DE CONTENIDO ==================== */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen pb-20 md:pb-0">
        
        {/* Topbar Desktop & Mobile */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3 flex-1 max-w-xs md:max-w-sm">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input 
                type="text" 
                placeholder="Buscar cliente..." 
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 border-none text-xs text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>
          </div>

          {/* Botones de acción / Ocultos para el cobrador */}
          {isAdmin && (
            <div className="flex items-center gap-2">
              <Link href="/dashboard/creditos/nuevo" className="ui-btn-primary h-9 text-xs px-3">
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Nuevo Crédito</span>
              </Link>
            </div>
          )}
        </header>

        {/* Contenido Dinámico de la Página */}
        <main className="flex-1 p-4 md:p-8 w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* ==================== MOBILE BOTTOM NAVIGATION ==================== */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-lg border-t border-neutral-200/80 dark:border-neutral-800 px-2 py-2 flex justify-around items-center">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? "text-neutral-900 dark:text-neutral-100 font-semibold"
                  : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 font-normal"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{item.name.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

    </div>
  );
}