"use client";

import React, { useState } from "react";
import { X, User, CreditCard, Phone, MapPin, Briefcase, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client"; // Asegúrate de tener el cliente público o helper

interface CreateClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newClient: any) => void;
}

export function CreateClientModal({ isOpen, onClose, onSuccess }: CreateClientModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    document_id: "",
    full_name: "",
    alias: "",
    primary_phone: "",
    address: "",
    city: "COPACABANA",
    occupation: "",
    notes: "",
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Forzar mayúsculas automáticamente en nombre, alias, ocupación y dirección
    const upperFields = ["full_name", "alias", "occupation", "address", "city"];
    const formattedValue = upperFields.includes(name) ? value.toUpperCase() : value;

    setFormData((prev) => ({
      ...prev,
      [name]: formattedValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const cleanDocumentId = formData.document_id.trim();
    const cleanFullName = formData.full_name.trim();

    if (!cleanFullName) {
      setError("El nombre completo es obligatorio.");
      setLoading(false);
      return;
    }

    try {
      // 1. Insertar Cliente
      const clientPayload = {
        document_id: cleanDocumentId || `TEMP-${Date.now()}`,
        full_name: cleanFullName,
        alias: formData.alias.trim() || null,
        primary_phone: formData.primary_phone.trim() || "0000000000",
        occupation: formData.occupation.trim() || null,
        notes: formData.notes.trim() || null,
      };

      const { data: clientData, error: clientErr } = await supabase
        .from("clients")
        .insert(clientPayload)
        .select()
        .single();

      if (clientErr) {
        if (clientErr.code === "23505") {
          throw new Error("Ya existe un cliente registrado con esa cédula / documento.");
        }
        throw new Error(clientErr.message);
      }

      // 2. Insertar Dirección (si se especificó)
      if (formData.address.trim() && clientData) {
        await supabase.from("client_addresses").insert({
          client_id: clientData.id,
          address: formData.address.trim(),
          city: formData.city.trim() || "COPACABANA",
        });
      }

      // Resetear estado y notificar
      setFormData({
        document_id: "",
        full_name: "",
        alias: "",
        primary_phone: "",
        address: "",
        city: "COPACABANA",
        occupation: "",
        notes: "",
      });

      if (onSuccess) onSuccess(clientData);
      onClose();
    } catch (err: any) {
      setError(err.message || "Error al registrar el cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 transition-all">
      <div className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-t-2xl sm:rounded-2xl border border-neutral-200/80 dark:border-neutral-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base text-neutral-900 dark:text-neutral-100">Nuevo Cliente</h3>
            <p className="text-xs text-neutral-400">Ingrese los datos básicos del cliente</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario scrollable */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium">
              {error}
            </div>
          )}

          {/* Cédula / Documento */}
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">
              Cédula / Documento <span className="text-neutral-400">(opcional)</span>
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                name="document_id"
                value={formData.document_id}
                onChange={handleChange}
                placeholder="Ej: 1000461123"
                className="ui-input pl-10"
              />
            </div>
          </div>

          {/* Nombre Completo */}
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">
              Nombre Completo <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Ej: JUAN PEREZ"
                className="ui-input pl-10 font-medium"
              />
            </div>
          </div>

          {/* Alias / Apodo + Teléfono (Grid 2 cols) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Alias / Referencia
              </label>
              <input
                type="text"
                name="alias"
                value={formData.alias}
                onChange={handleChange}
                placeholder="Ej: EL VECINO / ESPOSO DE CARO"
                className="ui-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Teléfono Principal
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="tel"
                  name="primary_phone"
                  value={formData.primary_phone}
                  onChange={handleChange}
                  placeholder="3001234567"
                  className="ui-input pl-10"
                />
              </div>
            </div>
          </div>

          {/* Dirección + Ciudad */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Dirección
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Ej: CR 50 # 45 - 12"
                  className="ui-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Municipio
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="COPACABANA"
                className="ui-input"
              />
            </div>
          </div>

          {/* Ocupación */}
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">
              Ocupación / Negocio
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="Ej: TIENDA DE ABARROTES / TALLER"
                className="ui-input pl-10"
              />
            </div>
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">
              Notas / Observaciones
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3.5 top-3 text-neutral-400" />
              <textarea
                name="notes"
                rows={2}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Detalles de cobranza o recomendaciones..."
                className="w-full p-3 pl-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/60 border border-transparent focus:border-neutral-400 text-xs text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 outline-none resize-none"
              />
            </div>
          </div>

          {/* Botones de acción */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-secondary text-xs h-10 px-4"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="ui-btn-primary text-xs h-10 px-5"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar Cliente"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}