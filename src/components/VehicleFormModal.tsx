import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { ALL_PT_BRANDS, getModelsForBrand } from '../data/ptAutomotiveTaxonomy';
import { PRESET_VEHICLE_IMAGES } from '../data/showroomCatalog';
import {
  FUEL_OPTIONS,
  STATUS_OPTIONS,
  TRANSMISSION_OPTIONS,
  VEHICLE_LIMITS,
  type FuelType,
  type TransmissionType,
  type Vehicle,
  type VehicleCatalog,
  type VehicleFormInput,
  type VehicleStatus,
} from '../types';
import { SafeVehicleImage } from './SafeVehicleImage';

interface VehicleFormModalProps {
  open: boolean;
  catalog: VehicleCatalog;
  editingVehicle: Vehicle | null;
  onClose: () => void;
  onSave: (input: VehicleFormInput, editingId: string | null) => Promise<void>;
}

const DEFAULT_FORM: VehicleFormInput = {
  brand: '',
  model: '',
  year: new Date().getFullYear() - 2,
  price: 19500,
  mileage: 45000,
  fuel: 'Gasóleo',
  transmission: 'Manual',
  powerHp: 130,
  color: '',
  status: 'Disponível',
  featured: false,
  imageUrl: PRESET_VEHICLE_IMAGES[0].url,
  description: '',
  warrantyMonths: 0,
  catalog: 'stand',
};

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  open,
  catalog,
  editingVehicle,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<VehicleFormInput>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const suggestedModels = useMemo(() => {
    const matchedBrand = ALL_PT_BRANDS.find(
      (b) => b.toLowerCase() === form.brand.trim().toLowerCase()
    );
    return matchedBrand ? getModelsForBrand(matchedBrand) : [];
  }, [form.brand]);

  useEffect(() => {
    if (!open) return;
    if (editingVehicle) {
      setForm({
        brand: editingVehicle.brand,
        model: editingVehicle.model,
        year: editingVehicle.year,
        price: editingVehicle.price,
        mileage: editingVehicle.mileage,
        fuel: editingVehicle.fuel,
        transmission: editingVehicle.transmission,
        powerHp: editingVehicle.powerHp,
        color: editingVehicle.color,
        status: editingVehicle.status,
        featured: editingVehicle.featured,
        imageUrl: editingVehicle.imageUrl,
        description: editingVehicle.description,
        warrantyMonths: editingVehicle.warrantyMonths,
        catalog: editingVehicle.catalog === 'retomas' ? 'retomas' : 'stand',
      });
    } else {
      setForm({ ...DEFAULT_FORM, catalog });
    }
    setErrorMsg('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, editingVehicle, onClose, saving, catalog]);

  if (!open) return null;

  const updateField = <K extends keyof VehicleFormInput>(key: K, value: VehicleFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      await onSave(form, editingVehicle ? editingVehicle.id : null);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível guardar a viatura. Tente novamente.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="bg-white border border-zinc-200 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="vehicle-form-title" className="text-lg font-semibold text-[#111113]">
              {editingVehicle ? 'Editar Viatura' : 'Adicionar Nova Viatura'}
            </h2>
            <p className="text-xs text-zinc-500">
              {catalog === 'retomas'
                ? 'Fica só na Casa das Retomas. Não entra no Norte Auto.'
                : 'Fica no Norte Auto. Não entra na Casa das Retomas.'}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Fechar formulário"
            className="p-2 rounded-lg text-zinc-500 hover:text-[#111113] hover:bg-zinc-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="vf-brand" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Marca *
              </label>
              <input
                id="vf-brand"
                type="text"
                list="pt-brands-list"
                required
                maxLength={VEHICLE_LIMITS.brandMax}
                value={form.brand}
                onChange={(e) => updateField('brand', e.target.value)}
                placeholder="Escolha ou escreva a marca (ex.: BMW, Audi)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
              <datalist id="pt-brands-list">
                {ALL_PT_BRANDS.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="vf-model" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Modelo e versão *
              </label>
              <input
                id="vf-model"
                type="text"
                list="pt-models-list"
                required
                maxLength={VEHICLE_LIMITS.modelMax}
                value={form.model}
                onChange={(e) => updateField('model', e.target.value)}
                placeholder="Ex.: Série 1 118d Pack M"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
              <datalist id="pt-models-list">
                {suggestedModels.map((model) => (
                  <option key={model} value={model} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Numbers Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="vf-price" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Preço (€) *
              </label>
              <input
                id="vf-price"
                type="number"
                required
                min={VEHICLE_LIMITS.priceMin}
                max={VEHICLE_LIMITS.priceMax}
                step={50}
                value={form.price}
                onChange={(e) => updateField('price', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-[var(--font-mono)] tabular-nums bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>

            <div>
              <label htmlFor="vf-year" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Ano *
              </label>
              <input
                id="vf-year"
                type="number"
                required
                min={VEHICLE_LIMITS.yearMin}
                max={VEHICLE_LIMITS.yearMax}
                value={form.year}
                onChange={(e) => updateField('year', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-[var(--font-mono)] tabular-nums bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>

            <div>
              <label htmlFor="vf-km" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Quilómetros *
              </label>
              <input
                id="vf-km"
                type="number"
                required
                min={VEHICLE_LIMITS.mileageMin}
                max={VEHICLE_LIMITS.mileageMax}
                value={form.mileage}
                onChange={(e) => updateField('mileage', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-[var(--font-mono)] tabular-nums bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>

            <div>
              <label htmlFor="vf-power" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Potência (cv) *
              </label>
              <input
                id="vf-power"
                type="number"
                required
                min={VEHICLE_LIMITS.powerHpMin}
                max={VEHICLE_LIMITS.powerHpMax}
                value={form.powerHp}
                onChange={(e) => updateField('powerHp', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-[var(--font-mono)] tabular-nums bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>
          </div>

          {/* Technical Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="vf-fuel" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Combustível *
              </label>
              <select
                id="vf-fuel"
                value={form.fuel}
                onChange={(e) => updateField('fuel', e.target.value as FuelType)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              >
                {FUEL_OPTIONS.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-trans" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Caixa *
              </label>
              <select
                id="vf-trans"
                value={form.transmission}
                onChange={(e) => updateField('transmission', e.target.value as TransmissionType)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              >
                {TRANSMISSION_OPTIONS.map((tr) => (
                  <option key={tr} value={tr}>
                    {tr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-color" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Cor exterior *
              </label>
              <input
                id="vf-color"
                type="text"
                required
                maxLength={VEHICLE_LIMITS.colorMax}
                value={form.color}
                onChange={(e) => updateField('color', e.target.value)}
                placeholder="Ex.: Cinzento Mineral"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>
          </div>

          {/* Status, Warranty & Featured */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="vf-status" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Estado
              </label>
              <select
                id="vf-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value as VehicleStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-warranty" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Garantia (meses · 0 = sem garantia)
              </label>
              <input
                id="vf-warranty"
                type="number"
                min={VEHICLE_LIMITS.warrantyMin}
                max={VEHICLE_LIMITS.warrantyMax}
                value={form.warrantyMonths}
                onChange={(e) => updateField('warrantyMonths', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-[var(--font-mono)] tabular-nums bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
              />
            </div>

            <label className="flex items-center gap-2.5 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateField('featured', e.target.checked)}
                className="w-4 h-4 rounded border-zinc-300 accent-[#111113]"
              />
              <span className="text-sm font-medium text-zinc-700">Destacar no topo</span>
            </label>
          </div>

          {/* Photograph Selector */}
          <div className="border-t border-zinc-200 pt-5 space-y-3">
            <label htmlFor="vf-image" className="block text-xs font-medium text-zinc-700">
              Fotografia da viatura *
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-[#F4F4F5] border border-zinc-200">
                <SafeVehicleImage
                  src={form.imageUrl}
                  alt="Pré-visualização da viatura"
                  fallbackLabel="Pré-visualização"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-7 space-y-3">
                <input
                  id="vf-image"
                  type="text"
                  required
                  maxLength={VEHICLE_LIMITS.imageUrlMax}
                  value={form.imageUrl}
                  onChange={(e) => updateField('imageUrl', e.target.value)}
                  placeholder="Cole o link https://... da foto ou escolha abaixo"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                />

                <div>
                  <p className="text-xs text-zinc-500 mb-2">
                    Ou selecione uma fotografia de estúdio pronta a usar:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {PRESET_VEHICLE_IMAGES.map((preset) => {
                      const selected = form.imageUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateField('imageUrl', preset.url)}
                          title={preset.label}
                          className={`aspect-[4/3] rounded-md overflow-hidden border-2 transition-all ${
                            selected
                              ? 'border-[#111113] ring-1 ring-[#111113]'
                              : 'border-transparent hover:border-zinc-300'
                          }`}
                        >
                          <SafeVehicleImage
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="vf-desc" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Descrição e equipamento
            </label>
            <textarea
              id="vf-desc"
              rows={3}
              maxLength={VEHICLE_LIMITS.descriptionMax}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Equipamento principal, histórico de revisões, extras..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113] resize-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-700" role="alert">
              {errorMsg}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors min-h-[42px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors min-h-[42px]"
            >
              {saving
                ? 'A guardar...'
                : editingVehicle
                  ? 'Guardar Alterações'
                  : 'Adicionar Viatura'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
