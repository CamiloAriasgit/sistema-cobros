"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import {
    ArrowLeft,
    User,
    Phone,
    MapPin,
    CreditCard,
    Briefcase,
    History,
    Plus,
    Clock,
    CheckCircle2,
    ChevronRight
} from "lucide-react";

export default function DetalleClientePage() {
    const params = useParams();
    const router = useRouter();
    const [client, setClient] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Captura defensiva: Busca 'id', pero si la carpeta se llama distinto, 
        // toma el primer parámetro disponible en la URL.
        const routeId = params?.id || (params && Object.values(params)[0]);

        if (routeId) {
            fetchClientDetails(routeId as string);
        } else {
            console.warn("No se detectó ningún ID en los parámetros de la ruta:", params);
            setLoading(false);
        }
    }, [params]);

    const fetchClientDetails = async (clientId: string) => {
        try {
            const supabase = createClient();

            const { data, error } = await supabase
                .from("clients")
                .select(`
        *,
        client_addresses (id, address, city, neighborhood),
        loans (id, status, amount_borrowed, total_amount, balance_amount, created_at, installment_count)
      `) // <-- Eliminamos "reference" de aquí
                .eq("id", clientId)
                .single();

            if (error) {
                console.error("Error de Supabase:", error.message);
                return;
            }

            if (data) {
                setClient(data);
            }
        } catch (err) {
            console.error("Error crítico:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <AppLayout>
                <div className="max-w-5xl mx-auto space-y-4">
                    <div className="h-8 w-32 bg-neutral-100 dark:bg-neutral-800 animate-pulse rounded-md" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="ui-card h-64 animate-pulse bg-neutral-100 dark:bg-neutral-800/40" />
                        <div className="md:col-span-2 ui-card h-96 animate-pulse bg-neutral-100 dark:bg-neutral-800/40" />
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (!client) {
        return (
            <AppLayout>
                <div className="max-w-4xl mx-auto text-center py-20">
                    <p className="text-neutral-500">Cliente no encontrado o error en la consulta.</p>
                    <button onClick={() => router.back()} className="mt-4 ui-btn-secondary mx-auto">
                        Volver
                    </button>
                </div>
            </AppLayout>
        );
    }

    // Separar créditos por estado
    const activeLoans = client.loans?.filter((l: any) => l.status === "active") || [];
    const completedLoans = client.loans?.filter((l: any) => l.status === "completed") || [];

    // Función para formatear moneda
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0,
        }).format(value);
    };

    return (
        <AppLayout>
            <div className="mx-auto space-y-6">

                {/* Encabezado y Acciones */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors text-neutral-500"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                                {client.full_name}
                            </h1>
                            <p className="text-xs text-neutral-400 mt-0.5">
                                {client.alias ? `Alias: "${client.alias}"` : "Perfil de cliente"}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => console.log("Abrir modal/ruta de crédito para", client.id)}
                        className="ui-btn-primary hidden h-10 text-xs shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Nuevo Crédito</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Columna Izquierda: Datos del Cliente */}
                    <div className="space-y-6">
                        <div className="ui-card space-y-5">
                            <h2 className="text-sm font-semibold flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3 text-neutral-900 dark:text-neutral-100">
                                <User className="w-4 h-4 text-neutral-400" />
                                Datos Personales
                            </h2>

                            <div className="space-y-4">
                                {client.document_id && (
                                    <div className="flex items-start gap-3">
                                        <CreditCard className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
                                        <div>
                                            <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Cédula</p>
                                            <p className="text-sm text-neutral-900 dark:text-neutral-200 mt-0.5">{client.document_id}</p>
                                        </div>
                                    </div>
                                )}

                                {client.primary_phone && (
                                    <div className="flex items-start gap-3">
                                        <Phone className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
                                        <div>
                                            <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Teléfono Principal</p>
                                            <p className="text-sm text-neutral-900 dark:text-neutral-200 mt-0.5">{client.primary_phone}</p>
                                        </div>
                                    </div>
                                )}

                                {client.occupation && (
                                    <div className="flex items-start gap-3">
                                        <Briefcase className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
                                        <div>
                                            <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Ocupación</p>
                                            <p className="text-sm text-neutral-900 dark:text-neutral-200 mt-0.5">{client.occupation}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Tarjeta de Direcciones */}
                        {/* Tarjeta de Direcciones */}
                        {client.client_addresses && client.client_addresses.length > 0 && (
                            <div className="ui-card space-y-4">
                                <h2 className="text-sm font-semibold flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3 text-neutral-900 dark:text-neutral-100">
                                    <MapPin className="w-4 h-4 text-neutral-400" />
                                    Direcciones Registradas
                                </h2>
                                <div className="space-y-3">
                                    {client.client_addresses.map((addr: any) => (
                                        <div key={addr.id} className="p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-100 dark:border-neutral-800/60">
                                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-200">{addr.address}</p>
                                            <p className="text-xs text-neutral-500 mt-1">{addr.city}</p>
                                            {/* Eliminamos el bloque que intentaba renderizar addr.reference */}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Columna Derecha: Historial de Créditos */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="ui-card space-y-4">
                            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                                <h2 className="text-sm font-semibold flex items-center gap-2 text-neutral-900 dark:text-neutral-100">
                                    <History className="w-4 h-4 text-neutral-400" />
                                    Créditos ({client.loans?.length || 0})
                                </h2>
                            </div>

                            {client.loans?.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-sm text-neutral-500">Este cliente aún no tiene créditos registrados.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {[...activeLoans, ...completedLoans].map((loan: any) => (
                                        <div
                                            key={loan.id}
                                            onClick={() => router.push(`/dashboard/creditos/${loan.id}`)}
                                            className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 rounded-xl border border-neutral-200 dark:border-neutral-800 cursor-pointer transition-all"
                                        >
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-3">
                                                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 ${loan.status === 'active'
                                                            ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                                                            : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                                                        }`}>
                                                        {loan.status === 'active' ? <Clock className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                                                        {loan.status === 'active' ? 'Activo' : 'Completado'}
                                                    </span>
                                                    <span className="text-xs text-neutral-400">
                                                        {new Date(loan.created_at).toLocaleDateString('es-CO')}
                                                    </span>
                                                </div>
                                                <div className="flex gap-4 text-sm">
                                                    <div>
                                                        <p className="text-[10px] text-neutral-500">Prestado</p>
                                                        <p className="font-medium text-neutral-900 dark:text-neutral-100">{formatCurrency(loan.amount_borrowed)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-neutral-500">Total</p>
                                                        <p className="font-medium text-neutral-900 dark:text-neutral-100">{formatCurrency(loan.total_amount)}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 sm:mt-0 flex items-center justify-between sm:justify-end gap-6 text-right">
                                                {loan.status === 'active' && (
                                                    <div>
                                                        <p className="text-[10px] text-neutral-500 uppercase tracking-wider">Saldo Pendiente</p>
                                                        <p className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                                                            {formatCurrency(loan.balance_amount)}
                                                        </p>
                                                    </div>
                                                )}
                                                <div className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center group-hover:bg-neutral-200 dark:group-hover:bg-neutral-700 transition-colors">
                                                    <ChevronRight className="w-4 h-4 text-neutral-500" />
                                                </div>
                                            </div>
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