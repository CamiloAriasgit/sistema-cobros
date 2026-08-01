"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import { 
  CreditCard, 
  Search, 
  User, 
  Calculator, 
  Calendar,
  Hash,
  ArrowRight
} from "lucide-react";

export default function NuevoCreditoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Búsqueda de cliente
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Formulario de crédito
  const [formData, setFormData] = useState({
    amount_borrowed: "",
    total_amount: "",
    installment_count: "24", // Valor por defecto común
    card_number: "",
    collection_day_text: "TODOS LOS DIAS",
  });

  // Efecto para buscar clientes en tiempo real
  useEffect(() => {
    const searchClients = async () => {
      if (!searchQuery.trim() || selectedClient) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      const supabase = createClient();
      const term = `%${searchQuery.toUpperCase()}%`;
      
      const { data } = await supabase
        .from("clients")
        .select("id, full_name, document_id, alias")
        .or(`full_name.ilike.${term},document_id.ilike.${term},alias.ilike.${term}`)
        .limit(5);

      if (data) setSearchResults(data);
      setIsSearching(false);
    };

    const debounce = setTimeout(searchClients, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery, selectedClient]);

  // Manejar click fuera del buscador para cerrarlo
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "collection_day_text" ? value.toUpperCase() : value
    }));
  };

  // Cálculo automático de la cuota
  const amountBorrowed = parseFloat(formData.amount_borrowed) || 0;
  const totalAmount = parseFloat(formData.total_amount) || 0;
  const installments = parseInt(formData.installment_count) || 1;
  const installmentAmount = totalAmount > 0 ? (totalAmount / installments).toFixed(2) : "0.00";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) {
      setError("Debe seleccionar un cliente.");
      return;
    }
    if (amountBorrowed <= 0 || totalAmount <= 0) {
      setError("Los valores del préstamo deben ser mayores a cero.");
      return;
    }

    setLoading(true);
    setError(null);
    const supabase = createClient();

    try {
      const loanPayload = {
        client_id: selectedClient.id,
        route_code: "525", // Esto luego puede venir de la configuración del usuario
        card_number: parseInt(formData.card_number) || null,
        amount_borrowed: amountBorrowed,
        total_amount: totalAmount,
        balance_amount: totalAmount, // Al inicio, el saldo es el total a recaudar
        installment_count: installments,
        installment_amount: parseFloat(installmentAmount),
        collection_day_text: formData.collection_day_text,
        status: "active" as const
      };

      const { error: insertError } = await supabase.from("loans").insert(loanPayload);

      if (insertError) throw insertError;

      // Redirigir a la lista de créditos o al perfil del cliente al terminar
      router.push("/dashboard/clientes"); 
      router.refresh();

    } catch (err: any) {
      setError(err.message || "Error al crear el crédito");
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Encabezado */}
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-neutral-500" />
            Nuevo Crédito
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Asigne un nuevo préstamo a un cliente existente
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium">
              {error}
            </div>
          )}

          {/* 1. Selección de Cliente */}
          <div className="ui-card space-y-4 relative" ref={searchRef}>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <User className="w-4 h-4 text-neutral-400" />
              1. Seleccionar Cliente
            </h2>
            
            {!selectedClient ? (
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, cédula o alias..."
                  className="ui-input pl-10"
                  autoComplete="off"
                />
                
                {/* Dropdown de resultados */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-float overflow-hidden z-10">
                    {searchResults.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => {
                          setSelectedClient(client);
                          setSearchQuery("");
                          setSearchResults([]);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors border-b border-neutral-100 dark:border-neutral-800/60 last:border-0"
                      >
                        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {client.full_name}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {client.document_id ? `CC: ${client.document_id}` : 'Sin documento'} {client.alias && `• Alias: ${client.alias}`}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
                
                {isSearching && <p className="text-xs text-neutral-400 mt-2 px-1">Buscando...</p>}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{selectedClient.full_name}</p>
                  <p className="text-xs text-neutral-500">C.C. {selectedClient.document_id}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300 px-3 py-1.5 rounded-lg bg-neutral-200/50 dark:bg-neutral-700/50 transition-colors"
                >
                  Cambiar
                </button>
              </div>
            )}
          </div>

          {/* 2. Detalles del Préstamo */}
          <div className="ui-card space-y-5">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-neutral-400" />
              2. Detalles del Préstamo
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                  Valor a Prestar (Capital)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-medium">$</span>
                  <input
                    type="number"
                    name="amount_borrowed"
                    required
                    value={formData.amount_borrowed}
                    onChange={handleInputChange}
                    placeholder="Ej: 500000"
                    className="ui-input pl-8 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                  Total a Recaudar (Capital + Interés)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-medium">$</span>
                  <input
                    type="number"
                    name="total_amount"
                    required
                    value={formData.total_amount}
                    onChange={handleInputChange}
                    placeholder="Ej: 600000"
                    className="ui-input pl-8 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                  Número de Cuotas
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="number"
                    name="installment_count"
                    required
                    min="1"
                    value={formData.installment_count}
                    onChange={handleInputChange}
                    className="ui-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                  Días de Cobro
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    name="collection_day_text"
                    value={formData.collection_day_text}
                    onChange={handleInputChange}
                    placeholder="Ej: LUNES A SABADO"
                    className="ui-input pl-10"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                  Número de Tarjeta (Opcional)
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="number"
                    name="card_number"
                    value={formData.card_number}
                    onChange={handleInputChange}
                    placeholder="Ej: 105"
                    className="ui-input pl-10"
                  />
                </div>
              </div>

            </div>

            {/* Resumen del crédito */}
            <div className="mt-4 p-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-between">
              <div>
                <p className="text-xs text-neutral-400 dark:text-neutral-500 font-medium mb-1">
                  Valor de la Cuota
                </p>
                <p className="text-2xl font-bold tracking-tight">
                  ${installmentAmount}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-neutral-400 dark:text-neutral-500 font-medium mb-1">
                  Total Recaudo
                </p>
                <p className="text-lg font-semibold">
                  ${totalAmount.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="ui-btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !selectedClient}
              className="ui-btn-primary"
            >
              {loading ? "Registrando..." : "Crear Crédito"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

        </form>
      </div>
    </AppLayout>
  );
}