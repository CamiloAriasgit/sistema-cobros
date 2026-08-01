"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Wallet,
  Activity,
  ArrowUpRight,
  PieChart
} from "lucide-react";

export default function ReportesPage() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    capitalInvertido: 0,
    utilidadProyectada: 0,
    totalRecaudado: 0,
    saldoEnCalle: 0,
    creditosActivos: 0,
    creditosFinalizados: 0
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      const supabase = createClient();
      
      // Obtenemos todos los créditos para el cálculo macro
      const { data: loans, error } = await supabase
        .from("loans")
        .select("amount_borrowed, total_amount, balance_amount, status");

      if (!error && loans) {
        let capInvertido = 0;
        let utilProyectada = 0;
        let recaudo = 0;
        let enCalle = 0;
        let activos = 0;
        let finalizados = 0;

        loans.forEach((loan) => {
          // Métricas generales
          capInvertido += Number(loan.amount_borrowed) || 0;
          utilProyectada += (Number(loan.total_amount) || 0) - (Number(loan.amount_borrowed) || 0);
          recaudo += (Number(loan.total_amount) || 0) - (Number(loan.balance_amount) || 0);
          enCalle += Number(loan.balance_amount) || 0;

          // Conteo de estado
          if (loan.status === "active") activos++;
          if (loan.status === "completed") finalizados++;
        });

        setMetrics({
          capitalInvertido: capInvertido,
          utilidadProyectada: utilProyectada,
          totalRecaudado: recaudo,
          saldoEnCalle: enCalle,
          creditosActivos: activos,
          creditosFinalizados: finalizados
        });
      }
      setLoading(false);
    };

    fetchMetrics();
  }, []);

  // Utilidad para formatear moneda rápidamente
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        
        {/* Encabezado */}
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-neutral-500" />
            Reportes Financieros
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Radiografía general del capital y rendimiento de la ruta
          </p>
        </div>

        {/* Grid de Métricas Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Tarjeta 1: Capital Invertido */}
          <div className="ui-card relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Wallet className="w-16 h-16 text-neutral-900 dark:text-neutral-100" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                <Wallet className="w-4 h-4" />
                <h3 className="text-xs font-medium">Capital Prestado</h3>
              </div>
              {loading ? (
                <div className="h-8 w-24 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-md" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                  {formatCurrency(metrics.capitalInvertido)}
                </p>
              )}
            </div>
          </div>

          {/* Tarjeta 2: Utilidad Proyectada */}
          <div className="ui-card relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <TrendingUp className="w-16 h-16 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <h3 className="text-xs font-medium">Utilidad Esperada</h3>
              </div>
              {loading ? (
                <div className="h-8 w-24 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-md" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  +{formatCurrency(metrics.utilidadProyectada)}
                </p>
              )}
            </div>
          </div>

          {/* Tarjeta 3: Total Recaudado */}
          <div className="ui-card relative overflow-hidden group bg-neutral-900 dark:bg-neutral-100 border-transparent text-white dark:text-neutral-900">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <DollarSign className="w-16 h-16" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2 text-neutral-400 dark:text-neutral-500">
                <Activity className="w-4 h-4" />
                <h3 className="text-xs font-medium">Total Recaudado</h3>
              </div>
              {loading ? (
                <div className="h-8 w-24 bg-neutral-700 dark:bg-neutral-300 animate-pulse rounded-md" />
              ) : (
                <p className="text-2xl font-bold tracking-tight">
                  {formatCurrency(metrics.totalRecaudado)}
                </p>
              )}
            </div>
          </div>

          {/* Tarjeta 4: Saldo en la Calle */}
          <div className="ui-card relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <PieChart className="w-16 h-16 text-neutral-900 dark:text-neutral-100" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                <ArrowUpRight className="w-4 h-4" />
                <h3 className="text-xs font-medium">Plata en la Calle (Por cobrar)</h3>
              </div>
              {loading ? (
                <div className="h-8 w-24 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-md" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                  {formatCurrency(metrics.saldoEnCalle)}
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Sección Secundaria: Estado del Portafolio */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="ui-card flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                Créditos Activos
              </p>
              {loading ? (
                <div className="h-6 w-12 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-md" />
              ) : (
                <p className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                  {metrics.creditosActivos}
                </p>
              )}
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
              <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>

          <div className="ui-card flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                Créditos Finalizados
              </p>
              {loading ? (
                <div className="h-6 w-12 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-md" />
              ) : (
                <p className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                  {metrics.creditosFinalizados}
                </p>
              )}
            </div>
            <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}