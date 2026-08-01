"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { CreateClientModal } from "@/components/clientes/CreateClientModal";
import { createClient } from "@/lib/supabase/client";
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  MapPin, 
  CreditCard,
  ChevronRight,
  UserCheck
} from "lucide-react";

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    const supabase = createClient();
    
    let query = supabase
      .from("clients")
      .select(`
        *,
        client_addresses (address, city),
        loans (id, status, balance_amount)
      `)
      .order("created_at", { ascending: false });

    if (searchTerm.trim()) {
      const term = `%${searchTerm.trim().toUpperCase()}%`;
      query = query.or(`full_name.ilike.${term},document_id.ilike.${term},alias.ilike.${term},primary_phone.ilike.${term}`);
    }

    const { data, error } = await query.limit(50);

    if (!error && data) {
      setClients(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClients();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <AppLayout>
      <div className="space-y-5">
        
        {/* Encabezado y Acciones */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-neutral-500" />
              Directorio de Clientes
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              Gestione la base de datos de deudores y contactos
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="ui-btn-primary h-10 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Cliente</span>
          </button>
        </div>

        {/* Buscador Rápido */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, alias, cédula o teléfono..."
            className="ui-input pl-10"
          />
        </div>

        {/* Lista de Clientes */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ui-card h-24 animate-pulse bg-neutral-100 dark:bg-neutral-800/40" />
            ))}
          </div>
        ) : clients.length === 0 ? (
          <div className="ui-card text-center py-12 space-y-3">
            <UserCheck className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-600" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                No se encontraron clientes
              </p>
              <p className="text-xs text-neutral-400">
                {searchTerm ? "Pruebe con otro término de búsqueda" : "Empiece registrando su primer cliente"}
              </p>
            </div>
            {!searchTerm && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="ui-btn-secondary h-9 text-xs mx-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Cliente</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {clients.map((client) => {
              const activeLoans = client.loans?.filter((l: any) => l.status === "active") || [];
              const primaryAddress = client.client_addresses?.[0];

              return (
                <Link
                  key={client.id}
                  href={`/dashboard/clientes/${client.id}`}
                  className="ui-card hover:border-neutral-300 dark:hover:border-neutral-700 transition-all flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-2">
                    {/* Header Cliente */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-sm text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 transition-colors">
                          {client.full_name}
                        </h3>
                        {client.alias && (
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                            "{client.alias}"
                          </span>
                        )}
                      </div>

                      {/* Estado de Créditos Activos */}
                      {activeLoans.length > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                          {activeLoans.length} {activeLoans.length === 1 ? "crédito activo" : "créditos activos"}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-[10px] font-medium text-neutral-400 shrink-0">
                          Sin créditos
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1 pt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      {client.document_id && !client.document_id.startsWith("TEMP-") && (
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                          <span>C.C. {client.document_id}</span>
                        </div>
                      )}

                      {client.primary_phone && client.primary_phone !== "0000000000" && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                          <span>{client.primary_phone}</span>
                        </div>
                      )}

                      {primaryAddress?.address && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                          <span className="truncate">{primaryAddress.address} ({primaryAddress.city})</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Tarjeta */}
                  <div className="mt-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between text-xs text-neutral-400">
                    <span>{client.occupation || "Cliente registrado"}</span>
                    <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Modal de Creación */}
        <CreateClientModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            fetchClients();
          }}
        />

      </div>
    </AppLayout>
  );
}