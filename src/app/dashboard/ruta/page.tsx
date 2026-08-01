"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/client";
import {
    MapPin,
    Search,
    DollarSign,
    User,
    CreditCard as CardIcon,
    CheckCircle2,
    X
} from "lucide-react";

export default function RutaDiaPage() {
    const [loans, setLoans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Estado para el modal de pago
    const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [processingPayment, setProcessingPayment] = useState(false);

    const fetchRoute = async () => {
        setLoading(true);
        const supabase = createClient();

        // Traemos los créditos activos con los datos del cliente
        const { data, error } = await supabase
            .from("loans")
            .select(`
        *,
        clients (id, full_name, alias, primary_phone, client_addresses(address, city))
      `)
            .eq("status", "active")
            .order("card_number", { ascending: true }); // Ordenamos por número de tarjeta para la ruta

        if (data) {
            setLoans(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchRoute();
    }, []);

    // Filtrado local para la búsqueda rápida
    const filteredLoans = loans.filter(loan => {
        const term = searchTerm.toLowerCase();
        return (
            loan.clients?.full_name?.toLowerCase().includes(term) ||
            loan.clients?.alias?.toLowerCase().includes(term) ||
            loan.card_number?.toString().includes(term)
        );
    });

    const handleOpenPayment = (loan: any) => {
        setSelectedLoan(loan);
        // Sugerimos el valor de la cuota por defecto
        setPaymentAmount(loan.installment_amount.toString());
    };

    const handleRegisterPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedLoan || !paymentAmount) return;

        setProcessingPayment(true);
        const supabase = createClient();
        const amount = parseFloat(paymentAmount);

        try {
            const newBalance = selectedLoan.balance_amount - amount;
            const newStatus = newBalance <= 0 ? "completed" : "active";

            // 1. Registrar el pago en el historial
            const { error: paymentError } = await supabase
                .from("payments")
                .insert({
                    loan_id: selectedLoan.id,
                    amount_paid: amount // Cambiamos 'amount' por 'amount_paid'
                });

            if (paymentError) throw paymentError;

            // 2. Actualizar el saldo del crédito
            const { error: loanError } = await supabase
                .from("loans")
                .update({
                    balance_amount: newBalance,
                    status: newStatus
                })
                .eq("id", selectedLoan.id);

            if (loanError) throw loanError;

            // Cerrar modal, limpiar y recargar lista
            setSelectedLoan(null);
            setPaymentAmount("");
            fetchRoute();

        } catch (error: any) {
            console.error("Error al registrar el pago:", error);
            // Esta alerta nos mostrará el mensaje exacto de rechazo de Supabase
            alert(`Error de BD: ${error?.message || error?.details || "Revisa la consola"}`);
        } finally {
            setProcessingPayment(false);
        }
    };

    return (
        <AppLayout>
            <div className="space-y-5">

                {/* Encabezado */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-neutral-500" />
                            Ruta del Día
                        </h1>
                        <p className="text-xs text-neutral-400 mt-0.5">
                            Créditos activos pendientes de cobro (Ruta #525)
                        </p>
                    </div>

                    <div className="px-4 py-2 bg-neutral-900 dark:bg-neutral-100 rounded-md flex items-center gap-3 w-fit">
                        <span className="text-xs text-neutral-400 dark:text-neutral-500 font-medium">Total Saldo Ruta:</span>
                        <span className="text-sm font-bold text-white dark:text-neutral-900">
                            ${loans.reduce((acc, loan) => acc + Number(loan.balance_amount), 0).toLocaleString()}
                        </span>
                    </div>
                </div>

                {/* Buscador Rápido */}
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Filtrar por nombre, alias o # de tarjeta..."
                        className="ui-input pl-10"
                    />
                </div>

                {/* Lista de Ruta */}
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="ui-card h-28 animate-pulse bg-neutral-100 dark:bg-neutral-800/40" />
                        ))}
                    </div>
                ) : filteredLoans.length === 0 ? (
                    <div className="ui-card text-center py-12 space-y-3">
                        <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400 dark:text-emerald-600" />
                        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                            Ruta completada o sin resultados
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredLoans.map((loan) => (
                            <div
                                key={loan.id}
                                className="ui-card flex flex-col justify-between border-l-4 border-l-neutral-900 dark:border-l-neutral-100"
                            >
                                <div className="space-y-3">
                                    {/* Info Cliente */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-0.5 rounded-sm bg-neutral-100 dark:bg-neutral-800 text-[10px] font-bold text-neutral-600 dark:text-neutral-400">
                                                    Tarj. {loan.card_number || "S/N"}
                                                </span>
                                                <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-100 truncate">
                                                    {loan.clients?.full_name}
                                                </h3>
                                            </div>
                                            <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1.5">
                                                <MapPin className="w-3 h-3" />
                                                {loan.clients?.client_addresses?.[0]?.address || "Sin dirección"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Info Finanzas */}
                                    <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/50 p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
                                        <div>
                                            <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider mb-0.5">Saldo Actual</p>
                                            <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                                                ${Number(loan.balance_amount).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider mb-0.5">Cuota</p>
                                            <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                                                ${Number(loan.installment_amount).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleOpenPayment(loan)}
                                    className="mt-3 w-full ui-btn-primary h-10 text-xs"
                                >
                                    <DollarSign className="w-4 h-4" />
                                    Registrar Abono
                                </button>
                            </div>
                        ))}
                    </div>
                )}

            </div>

            {/* MODAL DE PAGO */}
            {selectedLoan && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 transition-all">
                    <div className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-t-2xl sm:rounded-2xl border border-neutral-200/80 dark:border-neutral-800 shadow-xl overflow-hidden">

                        <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/50">
                            <div>
                                <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">Registrar Pago</h3>
                                <p className="text-xs text-neutral-500">{selectedLoan.clients?.full_name}</p>
                            </div>
                            <button
                                onClick={() => setSelectedLoan(null)}
                                className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleRegisterPayment} className="p-5 space-y-5">
                            <div className="bg-neutral-100 dark:bg-neutral-800/60 p-3 rounded-xl flex justify-between items-center text-sm">
                                <span className="text-neutral-500 font-medium text-xs">Saldo actual:</span>
                                <span className="font-bold text-neutral-900 dark:text-neutral-100">${Number(selectedLoan.balance_amount).toLocaleString()}</span>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                                    Valor del Abono
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-medium">$</span>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        max={selectedLoan.balance_amount}
                                        value={paymentAmount}
                                        onChange={(e) => setPaymentAmount(e.target.value)}
                                        className="ui-input pl-8 font-bold text-lg h-14"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedLoan(null)}
                                    className="ui-btn-secondary flex-1 h-12"
                                    disabled={processingPayment}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="ui-btn-primary flex-1 h-12 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white"
                                    disabled={processingPayment}
                                >
                                    {processingPayment ? "Procesando..." : "Confirmar Pago"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}