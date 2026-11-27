import React, { useMemo } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  ALL_PT_BRANDS,
  getModelsForBrand,
  MILEAGE_FILTER_STEPS,
  PRICE_FILTER_STEPS,
  YEAR_FILTER_OPTIONS,
} from '../data/ptAutomotiveTaxonomy';
import {
  FUEL_OPTIONS,
  TRANSMISSION_OPTIONS,
  type FuelType,
  type TransmissionType,
  type Vehicle,
} from '../types';
import { formatEuro, formatKm } from '../utils/format';

export type WarrantyFilter = 'Todas' | 'com-garantia' | 'sem-garantia';
export type SortOption = 'recentes' | 'preco-asc' | 'preco-desc' | 'km-asc' | 'ano-desc';

export interface VehicleFiltersState {
  brand: string;
  model: string;
  fuel: 'Todos' | FuelType;
  transmission: 'Todas' | TransmissionType;
  priceMin: string;
  priceMax: string;
  yearMin: string;
  yearMax: string;
  mileageMax: string;
  warranty: WarrantyFilter;
  searchTerm: string;
  sortBy: SortOption;
}

export const INITIAL_VEHICLE_FILTERS: VehicleFiltersState = {
  brand: '',
  model: '',
  fuel: 'Todos',
  transmission: 'Todas',
  priceMin: '',
  priceMax: '',
  yearMin: '',
  yearMax: '',
  mileageMax: '',
  warranty: 'Todas',
  searchTerm: '',
  sortBy: 'recentes',
};

interface VehicleFilterPanelProps {
  vehicles: Vehicle[];
  filters: VehicleFiltersState;
  resultCount: number;
  onChange: (next: VehicleFiltersState) => void;
  onReset: () => void;
  onSubmitSearch?: () => void;
}

export const VehicleFilterPanel: React.FC<VehicleFilterPanelProps> = ({
  vehicles,
  filters,
  resultCount,
  onChange,
  onReset,
  onSubmitSearch,
}) => {
  const { inStockBrands, allBrands, brandCounts } = useMemo(() => {
    const counts = new Map<string, number>();
    const mergedBrands = new Set<string>(ALL_PT_BRANDS);

    for (const v of vehicles) {
      const b = v.brand.trim();
      if (!b) continue;
      mergedBrands.add(b);
      counts.set(b, (counts.get(b) ?? 0) + 1);
    }

    const inStock = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, 'pt-PT'));
    const all = Array.from(mergedBrands).sort((a, b) => a.localeCompare(b, 'pt-PT'));

    return { inStockBrands: inStock, allBrands: all, brandCounts: counts };
  }, [vehicles]);

  const availableModels = useMemo(() => {
    if (!filters.brand) return [];
    const liveModels = vehicles
      .filter((v) => v.brand.toLowerCase() === filters.brand.toLowerCase())
      .map((v) => v.model);
    return getModelsForBrand(filters.brand, liveModels);
  }, [filters.brand, vehicles]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.brand) count++;
    if (filters.model) count++;
    if (filters.fuel !== 'Todos') count++;
    if (filters.transmission !== 'Todas') count++;
    if (filters.priceMin) count++;
    if (filters.priceMax) count++;
    if (filters.yearMin) count++;
    if (filters.yearMax) count++;
    if (filters.mileageMax) count++;
    if (filters.warranty !== 'Todas') count++;
    if (filters.searchTerm.trim()) count++;
    return count;
  }, [filters]);

  const update = <K extends keyof VehicleFiltersState>(key: K, value: VehicleFiltersState[K]) => {
    if (key === 'brand') {
      onChange({ ...filters, brand: value as string, model: '' });
      return;
    }
    onChange({ ...filters, [key]: value });
  };

  const selectClass =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-[#111113] focus:outline-none focus:border-[#111113] transition-colors min-h-[42px] disabled:bg-zinc-50 disabled:text-zinc-400';

  return (
    <div
      id="filtros-viaturas"
      className="bg-white/95 backdrop-blur-sm border border-white/70 rounded-[1.4rem] p-5 sm:p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-zinc-100">
        <div>
          <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#111113]">
            Pesquisar Viaturas
          </h2>
          <p className="text-xs text-zinc-500">
            Filtre por marca, modelo, combustível, caixa, preço, ano, quilómetros ou garantia.
          </p>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111113] border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpar filtros ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Row 1: Primary Standvirtual-style cascading selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div>
          <label htmlFor="flt-brand" className="block text-xs font-medium text-zinc-600 mb-1.5">
            Marca
          </label>
          <select
            id="flt-brand"
            value={filters.brand}
            onChange={(e) => update('brand', e.target.value)}
            className={selectClass}
          >
            <option value="">Todas as marcas ({allBrands.length})</option>
            {inStockBrands.length > 0 && (
              <optgroup label="Em stock agora">
                {inStockBrands.map((brand) => (
                  <option key={`stock-${brand}`} value={brand}>
                    {brand} ({brandCounts.get(brand)})
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Todas as marcas (A–Z)">
              {allBrands.map((brand) => (
                <option key={`all-${brand}`} value={brand}>
                  {brand}
                  {brandCounts.has(brand) ? ` (${brandCounts.get(brand)})` : ''}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <label htmlFor="flt-model" className="block text-xs font-medium text-zinc-600 mb-1.5">
            Modelo
          </label>
          <select
            id="flt-model"
            value={filters.model}
            disabled={!filters.brand}
            onChange={(e) => update('model', e.target.value)}
            className={selectClass}
          >
            <option value="">
              {filters.brand ? `Todos os modelos ${filters.brand}` : 'Selecione primeiro a marca'}
            </option>
            {availableModels.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="flt-fuel" className="block text-xs font-medium text-zinc-600 mb-1.5">
            Combustível
          </label>
          <select
            id="flt-fuel"
            value={filters.fuel}
            onChange={(e) => update('fuel', e.target.value as 'Todos' | FuelType)}
            className={selectClass}
          >
            <option value="Todos">Todos os combustíveis</option>
            {FUEL_OPTIONS.map((fuel) => (
              <option key={fuel} value={fuel}>
                {fuel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="flt-transmission"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Caixa de velocidades
          </label>
          <select
            id="flt-transmission"
            value={filters.transmission}
            onChange={(e) => update('transmission', e.target.value as 'Todas' | TransmissionType)}
            className={selectClass}
          >
            <option value="Todas">Todas as caixas</option>
            {TRANSMISSION_OPTIONS.map((tr) => (
              <option key={tr} value={tr}>
                {tr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Price, Year, Mileage & Warranty */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <span className="block text-xs font-medium text-zinc-600 mb-1.5">Preço (€)</span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Preço mínimo"
              value={filters.priceMin}
              onChange={(e) => update('priceMin', e.target.value)}
              className={`${selectClass} tabular-nums px-2.5 text-xs sm:text-sm`}
            >
              <option value="">De</option>
              {PRICE_FILTER_STEPS.map((price) => (
                <option key={`pmin-${price}`} value={String(price)}>
                  {formatEuro(price)}
                </option>
              ))}
            </select>
            <select
              aria-label="Preço máximo"
              value={filters.priceMax}
              onChange={(e) => update('priceMax', e.target.value)}
              className={`${selectClass} tabular-nums px-2.5 text-xs sm:text-sm`}
            >
              <option value="">Até</option>
              {PRICE_FILTER_STEPS.map((price) => (
                <option key={`pmax-${price}`} value={String(price)}>
                  {formatEuro(price)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-zinc-600 mb-1.5">Ano</span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Ano mínimo"
              value={filters.yearMin}
              onChange={(e) => update('yearMin', e.target.value)}
              className={`${selectClass} tabular-nums px-2.5 text-xs sm:text-sm`}
            >
              <option value="">De</option>
              {YEAR_FILTER_OPTIONS.map((year) => (
                <option key={`ymin-${year}`} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>
            <select
              aria-label="Ano máximo"
              value={filters.yearMax}
              onChange={(e) => update('yearMax', e.target.value)}
              className={`${selectClass} tabular-nums px-2.5 text-xs sm:text-sm`}
            >
              <option value="">Até</option>
              {YEAR_FILTER_OPTIONS.map((year) => (
                <option key={`ymax-${year}`} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="flt-km" className="block text-xs font-medium text-zinc-600 mb-1.5">
            Quilómetros
          </label>
          <select
            id="flt-km"
            value={filters.mileageMax}
            onChange={(e) => update('mileageMax', e.target.value)}
            className={`${selectClass} tabular-nums`}
          >
            <option value="">Qualquer quilometragem</option>
            {MILEAGE_FILTER_STEPS.map((km) => (
              <option key={km} value={String(km)}>
                Até {formatKm(km)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="flt-warranty" className="block text-xs font-medium text-zinc-600 mb-1.5">
            Garantia
          </label>
          <select
            id="flt-warranty"
            value={filters.warranty}
            onChange={(e) => update('warranty', e.target.value as WarrantyFilter)}
            className={selectClass}
          >
            <option value="Todas">Com ou sem garantia</option>
            <option value="com-garantia">Com garantia</option>
            <option value="sem-garantia">Sem garantia</option>
          </select>
        </div>
      </div>

      {/* Row 3: Keyword search, Sort & Reset */}
      <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 lg:max-w-md">
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.searchTerm}
            onChange={(e) => update('searchTerm', e.target.value)}
            placeholder="Pesquisar versão, cor ou equipamento..."
            aria-label="Pesquisar versão, cor ou equipamento"
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg text-[#111113] placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-[#111113] min-h-[40px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
          <select
            aria-label="Ordenar viaturas"
            value={filters.sortBy}
            onChange={(e) => update('sortBy', e.target.value as SortOption)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:border-[#111113] min-h-[42px]"
          >
            <option value="recentes">Ordenar: Mais recentes</option>
            <option value="preco-asc">Preço: menor para maior</option>
            <option value="preco-desc">Preço: maior para menor</option>
            <option value="km-asc">Menor quilometragem</option>
            <option value="ano-desc">Ano mais recente</option>
          </select>

          {onSubmitSearch ? (
            <button
              type="button"
              onClick={onSubmitSearch}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 min-h-[42px] tabular-nums"
            >
              <Search className="w-4 h-4" />
              Ver {resultCount} {resultCount === 1 ? 'viatura' : 'viaturas'}
            </button>
          ) : (
            <p className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
              <span className="font-semibold text-[#111113]">{resultCount}</span>{' '}
              {resultCount === 1 ? 'viatura encontrada' : 'viaturas encontradas'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
