import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Vehicle } from '../types';
import { INQUIRY_LIMITS } from '../types';
import { createInquiry } from '../lib/vehiclesService';
import { formatEuro, formatKm } from '../utils/format';
import { SafeVehicleImage } from './SafeVehicleImage';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tradeInDetails, setTradeInDetails] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!vehicle) return;
    setName('');
    setPhone('');
    setEmail('');
    setTradeInDetails('');
    setMessage(`Tenho interesse na viatura ${vehicle.brand} ${vehicle.model} (${vehicle.year}).`);
    setSubmitted(false);
    setErrorMsg('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      await createInquiry({
        name,
        phone,
        email,
        inquiryType: tradeInDetails.trim() ? 'Retoma' : 'Viatura',
        vehicleId: vehicle.isSeedPreview ? '' : vehicle.id,
        vehicleTitle: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
        tradeInDetails,
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar o pedido. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-zinc-200 rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-500">
              {vehicle.brand}
              <span className="mx-2 text-zinc-300" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  vehicle.status === 'Disponível'
                    ? 'text-emerald-700 font-semibold'
                    : vehicle.status === 'Reservado'
                      ? 'text-amber-700 font-semibold'
                      : 'text-zinc-500 font-semibold'
                }
              >
                {vehicle.status}
              </span>
            </p>
            <h2
              id="vehicle-modal-title"
              className="text-xl font-semibold text-[#111113] truncate"
            >
              {vehicle.model}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="p-2 rounded-lg text-zinc-500 hover:text-[#111113] hover:bg-zinc-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous PDP Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-8">
          {/* Left: Photo + Description */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#ffffff,#ebe6dc)] border border-zinc-200/80">
              <SafeVehicleImage
                src={vehicle.imageUrl}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fallbackLabel={`${vehicle.brand} ${vehicle.model}`}
                className="w-full h-full object-contain object-center p-4"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#111113]">Sobre esta viatura</h3>
              <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
                {vehicle.description ||
                  'Viatura disponível através da rede multi-stand Norte Auto. Contacte-nos para mais informações ou marcação de visita.'}
              </p>
            </div>

            {/* Technical Specs Hairline Grid */}
            <div className="border-t border-zinc-200 pt-5">
              <h3 className="text-sm font-semibold text-[#111113] mb-4">Ficha técnica</h3>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-xs text-zinc-500">Ano</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113] tabular-nums">
                    {vehicle.year}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Quilómetros</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113] tabular-nums">
                    {formatKm(vehicle.mileage)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Combustível</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113]">{vehicle.fuel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Caixa</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113]">
                    {vehicle.transmission}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Potência</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113] tabular-nums">
                    {vehicle.powerHp} cv
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Cor exterior</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#111113]">{vehicle.color}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Price + Contiguous Contact Form */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-[#FAFAFA] border border-zinc-200 rounded-xl p-6">
              <p className="text-xs text-zinc-500">Preço da viatura</p>
              <p className="mt-1 font-[var(--font-mono)] text-3xl font-semibold text-[#111113] tabular-nums">
                {formatEuro(vehicle.price)}
              </p>
              <p className="mt-2 text-xs text-zinc-600">
                {vehicle.warrantyMonths > 0
                  ? `Com garantia de ${vehicle.warrantyMonths} meses · Rede multi-stand`
                  : 'Venda sem garantia · Rede multi-stand'}
              </p>

              <div className="mt-6 pt-6 border-t border-zinc-200">
                {submitted ? (
                  <div className="py-6 text-center">
                    <div className="w-10 h-10 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <h4 className="mt-3 text-base font-semibold text-[#111113]">
                      Pedido enviado com sucesso
                    </h4>
                    <p className="mt-1.5 text-xs text-zinc-600 leading-relaxed">
                      Obrigado pelo seu contacto. A equipa da Norte Auto irá responder-lhe com
                      brevidade.
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-5 px-4 py-2 text-xs font-semibold text-[#111113] border border-zinc-300 rounded-lg hover:bg-zinc-100 transition-colors"
                    >
                      Voltar às viaturas
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <h4 className="text-sm font-semibold text-[#111113]">
                      Pedir contacto ou agendar visita
                    </h4>

                    <div>
                      <label htmlFor="modal-name" className="block text-xs font-medium text-zinc-700 mb-1">
                        Nome *
                      </label>
                      <input
                        id="modal-name"
                        type="text"
                        required
                        minLength={INQUIRY_LIMITS.nameMin}
                        maxLength={INQUIRY_LIMITS.nameMax}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="O seu nome completo"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="modal-phone" className="block text-xs font-medium text-zinc-700 mb-1">
                          Telemóvel *
                        </label>
                        <input
                          id="modal-phone"
                          type="tel"
                          required
                          minLength={INQUIRY_LIMITS.phoneMin}
                          maxLength={INQUIRY_LIMITS.phoneMax}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="912 345 678"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                      <div>
                        <label htmlFor="modal-email" className="block text-xs font-medium text-zinc-700 mb-1">
                          Email (opcional)
                        </label>
                        <input
                          id="modal-email"
                          type="email"
                          maxLength={INQUIRY_LIMITS.emailMax}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nome@email.pt"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="modal-tradein" className="block text-xs font-medium text-zinc-700 mb-1">
                        Tem viatura para retoma? (opcional)
                      </label>
                      <input
                        id="modal-tradein"
                        type="text"
                        maxLength={INQUIRY_LIMITS.tradeInDetailsMax}
                        value={tradeInDetails}
                        onChange={(e) => setTradeInDetails(e.target.value)}
                        placeholder="Ex.: Renault Clio 2017, 110 000 km"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-message" className="block text-xs font-medium text-zinc-700 mb-1">
                        Mensagem *
                      </label>
                      <textarea
                        id="modal-message"
                        rows={3}
                        required
                        minLength={INQUIRY_LIMITS.messageMin}
                        maxLength={INQUIRY_LIMITS.messageMax}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113] resize-none"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs font-medium text-red-700" role="alert">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors min-h-[44px]"
                    >
                      {submitting ? 'A enviar pedido...' : 'Pedir Contacto'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
