"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  Clock,
  History,
  CreditCard
} from "lucide-react";

export default function DetalleCreditoPage() {
  const params = useParams();
  const router = useRouter();
  const [loan, setLoan] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchLoanDetails(params.id as string);
    }
  }, [params.id]);

  const fetchLoanDetails = async (loanId: string) => {
    setLoading(true);
    const supabase = createClient();

    // 1. Traer datos del crédito y cliente (incluyendo dirección)
    const { data: loanData } = await supabase
      .from("loans")
      .select(`
        *,
        clients ( full_name, document_id, primary_phone, client_addresses(address, city) )
      `)
      .eq("id", loanId)
      .single();

    if (loanData) setLoan(loanData);

    // 2. Traer historial de pagos
    const { data: paymentsData } = await supabase
      .from("payments")
      .select("*")
      .eq("loan_id", loanId)
      .order("payment_date", { ascending: false });

    if (paymentsData) setPayments(paymentsData);

    setLoading(false);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-8 w-32 bg-neutral-100 dark:bg-neutral-800 animate-pulse rounded-md"></div>
          <div className="ui-card h-40 animate-pulse bg-neutral-100 dark:bg-neutral-800/40"></div>
          <div className="ui-card h-64 animate-pulse bg-neutral-100 dark:bg-neutral-800/40"></div>
        </div>
      </AppLayout>
    );
  }

  if (!loan) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto text-center py-20">
          <p className="text-neutral-500">Crédito no encontrado.</p>
          <button onClick={() => router.back()} className="mt-4 ui-btn-secondary mx-auto">
            Volver
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto space-y-6">
        
        {/* Encabezado y botón volver */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors text-neutral-500"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              Detalle del Préstamo
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              ID: {loan.id.split('-')[0].toUpperCase()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Columna Izquierda: Info Resumen */}
          <div className="space-y-6">
            
            {/* Tarjeta de Cliente */}
            <div className="ui-card space-y-4">
              <h2 className="text-sm font-semibold flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-2">
                <User className="w-4 h-4 text-neutral-400" />
                Información del Cliente
              </h2>
              <div>
                <p className="font-bold text-neutral-900 dark:text-neutral-100">
                  {loan.clients?.full_name}
                </p>
                <p className="text-xs text-neutral-500 mt-1">C.C. {loan.clients?.document_id || 'N/A'}</p>
                <p className="text-xs text-neutral-500 mt-1">Tel: {loan.clients?.primary_phone || 'N/A'}</p>
              </div>
            </div>

            {/* Tarjeta de Estado del Crédito */}
            <div className="ui-card space-y-4">
              <h2 className="text-sm font-semibold flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-2">
                <CreditCard className="w-4 h-4 text-neutral-400" />
                Condiciones
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500">Estado</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 ${
                    loan.status === 'active' 
                      ? 'bg-neutral-200/50 dark:bg-neutral-700/50 text-neutral-700 dark:text-neutral-300' 
                      : 'bg-emerald-100/50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                  }`}>
                    {loan.status === 'active' ? <Clock className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                    {loan.status === 'active' ? 'Activo' : 'Completado'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500">Capital Prestado</span>
                  <span className="text-sm font-medium">${Number(loan.amount_borrowed).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500">Total a Recaudar</span>
                  <span className="text-sm font-medium">${Number(loan.total_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500">Cuotas</span>
                  <span className="text-sm font-medium">{loan.installment_count} de ${Number(loan.installment_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500">Días de cobro</span>
                  <span className="text-xs font-medium">{loan.collection_day_text}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Columna Derecha: Finanzas e Historial */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Balance Card */}
            <div className="ui-card bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-none">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1">
                    Saldo Pendiente
                  </p>
                  <p className="text-4xl font-bold tracking-tight">
                    ${Number(loan.balance_amount).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-neutral-800 dark:bg-neutral-200/50 rounded-lg">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
              
              {/* Barra de progreso */}
              <div className="mt-6">
                <div className="flex justify-between text-xs mb-1.5 text-neutral-400 dark:text-neutral-500 font-medium">
                  <span>Progreso del pago</span>
                  <span>
                    {Math.round(((loan.total_amount - loan.balance_amount) / loan.total_amount) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-800 dark:bg-neutral-200/50 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${((loan.total_amount - loan.balance_amount) / loan.total_amount) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Historial de Pagos */}
            <div className="ui-card space-y-4">
              <h2 className="text-sm font-semibold flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
                <History className="w-4 h-4 text-neutral-400" />
                Historial de Abonos ({payments.length})
              </h2>

              {payments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-neutral-500">Aún no hay abonos registrados en este crédito.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {payments.map((payment) => (
                    <div 
                      key={payment.id} 
                      className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-100 dark:border-neutral-800/60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                            Abono registrado
                          </p>
                          <p className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            {new Date(payment.payment_date).toLocaleString('es-CO', { 
                              day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        ${Number(payment.amount_paid).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </AppLayout>
  );
}