"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { 
  Search, 
  Plus, 
  CreditCard, 
  CheckCircle2, 
  Clock,
  ChevronRight
} from "lucide-react";

export default function CreditosPage() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    setLoading(true);
    const supabase = createClient();
    
    // Obtenemos los créditos junto con el nombre del cliente
    const { data, error } = await supabase
      .from("loans")
      .select(`
        *,
        clients ( full_name, document_id )
      `)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setLoans(data);
    }
    setLoading(false);
  };

  // Filtrado local por nombre de cliente
  const filteredLoans = loans.filter(loan => {
    const clientName = loan.clients?.full_name?.toLowerCase() || "";
    return clientName.includes(searchTerm.toLowerCase());
  });

  return (
    <AppLayout>
      <div className="space-y-6 mx-auto">
        
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-neutral-500" />
              Gestión de Créditos
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              Historial completo de préstamos activos y finalizados
            </p>
          </div>
          
          <Link href="/dashboard/creditos/nuevo" className="ui-btn-primary w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Nuevo Crédito
          </Link>
        </div>

        {/* Buscador */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-neutral-400" />
          </div>
          <input
            type="text"
            className="ui-input pl-10"
            placeholder="Buscar por nombre del cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Lista de Créditos */}
        <div className="ui-card overflow-hidden p-0">
          {loading ? (
            <div className="p-5 space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-16 animate-pulse bg-neutral-100 dark:bg-neutral-800/40 rounded-lg" />
              ))}
            </div>
          ) : filteredLoans.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center">
              <CreditCard className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mb-3" />
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">No hay créditos</p>
              <p className="text-xs text-neutral-500 mt-1">No se encontraron resultados para tu búsqueda.</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {filteredLoans.map((loan) => (
                <Link 
                  key={loan.id} 
                  href={`/dashboard/creditos/${loan.id}`}
                  className="p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      loan.status === 'active' 
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100' 
                        : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {loan.status === 'active' ? <Clock className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                    </div>
                    
                    <div>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {loan.clients?.full_name || "Cliente Desconocido"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-neutral-500">
                          Otorgado: {new Date(loan.created_at).toLocaleDateString('es-CO')}
                        </span>
                        <span className="text-xs text-neutral-300 dark:text-neutral-600">•</span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md ${
                          loan.status === 'active' 
                            ? 'bg-neutral-200/50 dark:bg-neutral-700/50 text-neutral-700 dark:text-neutral-300' 
                            : 'bg-emerald-100/50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                        }`}>
                          {loan.status === 'active' ? 'Activo' : 'Completado'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                        ${Number(loan.balance_amount).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
                        Saldo Pendiente
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-900 dark:group-hover:text-neutral-100 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
}