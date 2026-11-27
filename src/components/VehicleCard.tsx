import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Vehicle } from '../types';
import { formatEuro, formatKm } from '../utils/format';
import { SafeVehicleImage } from './SafeVehicleImage';

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onSelect }) => {
  const isUnavailable = vehicle.status !== 'Disponível';

  return (
    <article
      onClick={() => onSelect(vehicle)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(vehicle);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalhes de ${vehicle.brand} ${vehicle.model}`}
      className="group bg-white border border-zinc-200/90 rounded-2xl overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-zinc-900/[0.06] hover:border-zinc-300 flex flex-col focus-visible:outline-2 focus-visible:outline-[#111113]"
    >
      {/* 4:3 Studio Photo Container (~68% visual weight) */}
      <div className="relative aspect-[4/3] w-full bg-[#F3F3F1] overflow-hidden">
        <SafeVehicleImage
          src={vehicle.imageUrl}
          alt={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
          fallbackLabel={`${vehicle.brand} ${vehicle.model}`}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
            isUnavailable ? 'opacity-80' : ''
          }`}
        />
      </div>

      {/* Card Metadata — Zero-pill discipline */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
            <span className="font-semibold tracking-wide text-zinc-500 truncate">
              {vehicle.brand}
            </span>
            {vehicle.status !== 'Disponível' ? (
              <span
                className={`font-semibold shrink-0 ${
                  vehicle.status === 'Reservado' ? 'text-amber-700' : 'text-zinc-500'
                }`}
              >
                {vehicle.status}
              </span>
            ) : vehicle.featured ? (
              <span className="font-semibold text-[#9A7B3E] shrink-0">Destaque</span>
            ) : vehicle.warrantyMonths > 0 ? (
              <span className="text-zinc-500 shrink-0">Garantia {vehicle.warrantyMonths}m</span>
            ) : (
              <span className="text-zinc-400 shrink-0">Sem garantia</span>
            )}
          </div>

          <h3 className="mt-1.5 text-[17px] font-semibold text-[#111113] leading-snug line-clamp-1">
            {vehicle.model}
          </h3>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 tabular-nums">
            <span>{vehicle.year}</span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span>{formatKm(vehicle.mileage)}</span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span>{vehicle.fuel}</span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span>{vehicle.transmission}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-100 flex items-baseline justify-between gap-3">
          <span className="font-[var(--font-mono)] text-lg font-semibold text-[#111113] tabular-nums">
            {formatEuro(vehicle.price)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 group-hover:text-[#111113] transition-colors whitespace-nowrap shrink-0">
            Ver detalhes
            <ArrowUpRight className="w-3.5 h-3.5 text-[#9A7B3E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
