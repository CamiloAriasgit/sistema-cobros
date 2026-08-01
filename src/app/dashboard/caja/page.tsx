"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import { 
  Wallet, 
  ArrowDownRight, 
  ArrowUpRight, 
  DollarSign,
  Calendar
} from "lucide-react";

export default function CajaArqueoPage() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    totalCollected: 0,
    totalLent: 0,
    netBalance: 0
  });

  useEffect(() => {
    fetchDailyData();
  }, []);

  const fetchDailyData = async () => {
    setLoading(true);
    const supabase = createClient();
    
    // Obtener inicio y fin del día actual
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Obtener pagos del día
    const { data: paymentsData } = await supabase
      .from("payments")
      .select(`
        id, amount_paid, payment_date,
        loans ( clients ( full_name ) )
      `)
      .gte("payment_date", startOfDay.toISOString())
      .lte("payment_date", endOfDay.toISOString())
      .order("payment_date", { ascending: false });

    // 2. Obtener créditos otorgados hoy
    const { data: loansData } = await supabase
      .from("loans")
      .select("amount_borrowed")
      .gte("created_at", startOfDay.toISOString())
      .lte("created_at", endOfDay.toISOString());

    // Cálculos
    const collected = (paymentsData || []).reduce((acc, curr) => acc + Number(curr.amount_paid), 0);
    const lent = (loansData || []).reduce((acc, curr) => acc + Number(curr.amount_borrowed), 0);
    const net = collected - lent;

    setPayments(paymentsData || []);
    setMetrics({
      totalCollected: collected,
      totalLent: lent,
      netBalance: net
    });

    setLoading(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6 mx-auto">
        
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-neutral-500" />
              Caja y Arqueo
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              Resumen financiero y movimientos del día actual
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg w-fit">
            <Calendar className="w-4 h-4 text-neutral-500" />
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              {new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>

        {/* Tarjetas de Métricas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="ui-card flex flex-col justify-center">
            <p className="text-xs text-neutral-500 font-medium flex items-center gap-1.5 mb-2">
              <ArrowDownRight className="w-4 h-4 text-emerald-500" />
              Total Recaudado
            </p>
            <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
              ${metrics.totalCollected.toLocaleString()}
            </p>
          </div>

          <div className="ui-card flex flex-col justify-center">
            <p className="text-xs text-neutral-500 font-medium flex items-center gap-1.5 mb-2">
              <ArrowUpRight className="w-4 h-4 text-red-500" />
              Efectivo Prestado
            </p>
            <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
              ${metrics.totalLent.toLocaleString()}
            </p>
          </div>

          <div className={`ui-card flex flex-col justify-center border-l-4 ${metrics.netBalance >= 0 ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
            <p className="text-xs text-neutral-500 font-medium flex items-center gap-1.5 mb-2">
              <DollarSign className="w-4 h-4 text-neutral-400" />
              Balance en Caja
            </p>
            <p className={`text-2xl font-bold ${metrics.netBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              ${metrics.netBalance.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Historial de Movimientos del Día */}
        <div className="ui-card space-y-4">
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            Últimos abonos registrados hoy
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse bg-neutral-100 dark:bg-neutral-800/40 rounded-lg" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-6">
              Aún no hay abonos registrados el día de hoy.
            </p>
          ) : (
            <div className="space-y-2">
              {payments.map((payment) => (
                <div 
                  key={payment.id} 
                  className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-100 dark:border-neutral-800/60"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {payment.loans?.clients?.full_name || "Cliente Desconocido"}
                      </p>
                      <p className="text-[10px] text-neutral-500">
                        {new Date(payment.payment_date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    +${Number(payment.amount_paid).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
}