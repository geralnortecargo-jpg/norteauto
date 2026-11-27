import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { createInquiry } from '../lib/vehiclesService';
import { standHref } from '../lib/site';
import { INQUIRY_LIMITS, type Vehicle } from '../types';
import {
  INITIAL_VEHICLE_FILTERS,
  VehicleFilterPanel,
  type VehicleFiltersState,
} from './VehicleFilterPanel';
import { VehicleCard } from './VehicleCard';

function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export const RetomasView: React.FC<{
  vehicles: Vehicle[];
  loading: boolean;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenAdmin: () => void;
}> = ({ vehicles, loading, onSelectVehicle, onOpenAdmin }) => {
  const [filters, setFilters] = useState<VehicleFiltersState>(INITIAL_VEHICLE_FILTERS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const previous = document.title;
    document.title = 'Casa das Retomas — Norte Auto';
    return () => {
      document.title = previous;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = normalizeText(filters.searchTerm);
    return vehicles.filter((vehicle) => {
      if (filters.brand && normalizeText(vehicle.brand) !== normalizeText(filters.brand)) return false;
      if (filters.fuel !== 'Todos' && vehicle.fuel !== filters.fuel) return false;
      if (!query) return true;
      return (
        normalizeText(vehicle.brand).includes(query) ||
        normalizeText(vehicle.model).includes(query) ||
        normalizeText(vehicle.description).includes(query)
      );
    });
  }, [vehicles, filters]);

  return (
    <div className="bg-[#16130f] text-white min-h-screen">
      <header className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href={standHref()} className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Norte Auto
          </a>
          <p className="font-[var(--font-display)] text-lg font-bold tracking-tight">
            Casa das <span className="text-[#E7C98A]">Retomas</span>
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-4 py-2 text-xs font-semibold text-[#111113] bg-[#E7C98A] rounded-full"
          >
            Painel
          </button>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-14 pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E7C98A]">
          Só para comércio
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]">
          Retomas no estado em que estão. Sem garantia.
        </h1>
        <p className="mt-5 max-w-xl text-zinc-300">
          Este stock não entra no site principal. São viaturas para profissionais, com obra a fazer
          ou vendidas tal como se encontram.
        </p>
      </section>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-10">
        <VehicleFilterPanel
          vehicles={vehicles}
          filters={filters}
          resultCount={filtered.length}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_VEHICLE_FILTERS)}
        />
      </div>

      <section id="viaturas" className="max-w-7xl mx-auto px-6 lg:px-8 pb-16">
        {loading ? (
          <p className="text-sm text-zinc-400">A carregar retomas…</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-white/10 px-6 py-16 text-center">
            <h2 className="text-xl font-semibold">Ainda não há retomas publicadas</h2>
            <p className="mt-2 text-sm text-zinc-400">
              No painel, escolhe Casa das Retomas e adiciona a viatura. Ela não aparece no Norte Auto.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} onSelect={onSelectVehicle} />
            ))}
          </div>
        )}
      </section>

      <section id="contacto" className="bg-[#100e0c] border-t border-white/10">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold">Pedir informação sobre uma retoma</h2>
          {sent ? (
            <p className="mt-4 text-sm text-zinc-300">Mensagem recebida. Respondemos no próprio dia útil.</p>
          ) : (
            <form
              className="mt-6 space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                setSending(true);
                setError('');
                try {
                  await createInquiry({
                    name,
                    phone,
                    email: '',
                    inquiryType: 'Retoma',
                    vehicleId: '',
                    vehicleTitle: '',
                    tradeInDetails: '',
                    message,
                  });
                  setSent(true);
                  setName('');
                  setPhone('');
                  setMessage('');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Não foi possível enviar.');
                } finally {
                  setSending(false);
                }
              }}
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  minLength={INQUIRY_LIMITS.nameMin}
                  maxLength={INQUIRY_LIMITS.nameMax}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nome"
                  className="px-3.5 py-3 text-sm text-[#111113] bg-white rounded-xl"
                />
                <input
                  required
                  minLength={INQUIRY_LIMITS.phoneMin}
                  maxLength={INQUIRY_LIMITS.phoneMax}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Telemóvel"
                  className="px-3.5 py-3 text-sm text-[#111113] bg-white rounded-xl"
                />
              </div>
              <textarea
                required
                minLength={INQUIRY_LIMITS.messageMin}
                maxLength={INQUIRY_LIMITS.messageMax}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Qual a retoma que procura?"
                rows={4}
                className="w-full px-3.5 py-3 text-sm text-[#111113] bg-white rounded-xl resize-none"
              />
              {error && <p className="text-sm text-red-300">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#111113] bg-[#E7C98A] rounded-full disabled:opacity-60"
              >
                {sending ? 'A enviar…' : 'Enviar pedido'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
