import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import { createInquiry } from '../lib/vehiclesService';
import {
  INQUIRY_LIMITS,
  type FuelType,
  type Vehicle,
} from '../types';
import { BrandLogo } from './BrandLogo';
import { HeroFeaturedCarousel } from './HeroFeaturedCarousel';
import { VehicleCard } from './VehicleCard';

interface StorefrontViewProps {
  vehicles: Vehicle[];
  loading: boolean;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenAdmin: () => void;
}

type FuelFilter = 'Todos' | FuelType;
type SortOption = 'recentes' | 'preco-asc' | 'preco-desc' | 'km-asc';

const FILTER_TABS: FuelFilter[] = ['Todos', 'Gasóleo', 'Gasolina', 'Híbrido', 'Elétrico'];

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  vehicles,
  loading,
  onSelectVehicle,
  onOpenAdmin,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>('Todos');
  const [sortBy, setSortBy] = useState<SortOption>('recentes');

  // Trade-in / General contact form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [tradeInCar, setTradeInCar] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sendingContact, setSendingContact] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const availableCount = useMemo(
    () => vehicles.filter((v) => v.status === 'Disponível').length,
    [vehicles]
  );

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = vehicles.filter((v) => {
      if (fuelFilter !== 'Todos') {
        if (fuelFilter === 'Híbrido') {
          if (v.fuel !== 'Híbrido' && v.fuel !== 'Híbrido Plug-in') return false;
        } else if (v.fuel !== fuelFilter) {
          return false;
        }
      }
      if (!query) return true;
      return (
        v.brand.toLowerCase().includes(query) ||
        v.model.toLowerCase().includes(query) ||
        String(v.year).includes(query) ||
        v.color.toLowerCase().includes(query)
      );
    });

    const sorted = [...list];
    if (sortBy === 'preco-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'preco-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'km-asc') {
      sorted.sort((a, b) => a.mileage - b.mileage);
    } else {
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAtMs - a.createdAtMs;
      });
    }

    return sorted;
  }, [vehicles, searchTerm, fuelFilter, sortBy]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setSendingContact(true);
    try {
      await createInquiry({
        name: contactName,
        phone: contactPhone,
        email: contactEmail,
        inquiryType: tradeInCar.trim() ? 'Retoma' : 'Geral',
        vehicleId: '',
        vehicleTitle: '',
        tradeInDetails: tradeInCar,
        message: contactMessage,
      });
      setContactSent(true);
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setTradeInCar('');
      setContactMessage('');
    } catch (err) {
      setContactError(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar o seu pedido. Tente novamente.'
      );
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA]">
      {/* SECTION 1: Storefront Hero — Balanced 2-column split with Featured Carousel */}
      <section className="bg-gradient-to-b from-white to-[#F7F7F5] border-b border-zinc-200/90">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#9A7B3E]">
                  Norte Auto · Plataforma Multi-Stand
                </p>
                <h1 className="mt-4 text-balance text-[clamp(2.25rem,3.7vw,3.3rem)] font-bold tracking-tight text-[#111113] leading-[1.08]">
                  Plataforma multi-stand de venda de automóveis.
                </h1>
                <p className="mt-5 text-[15px] text-zinc-600 leading-relaxed max-w-lg">
                  Reunimos num só lugar viaturas de vários stands parceiros, com opções de compra
                  com ou sem garantia conforme o perfil de cada automóvel. Acompanhamos todo o
                  processo — da escolha e marcação de visita presencial à negociação transparente e
                  tratamento de registo — tanto para clientes particulares como para profissionais
                  do setor.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => scrollTo('viaturas')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 shadow-xs transition-all whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    Ver Viaturas em Stock
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollTo('contacto')}
                    className="text-sm font-semibold text-zinc-700 hover:text-[#111113] underline underline-offset-4 decoration-[#C8A25A] hover:decoration-[#111113] transition-colors whitespace-nowrap shrink-0 py-2"
                  >
                    Falar Connosco
                  </button>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-zinc-200/90 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
                <span className="font-semibold text-[#111113] tabular-nums">
                  {availableCount}{' '}
                  {availableCount === 1 ? 'viatura disponível' : 'viaturas disponíveis'}
                </span>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span>Rede multi-stand</span>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span>Com ou sem garantia</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroFeaturedCarousel vehicles={vehicles} onSelectVehicle={onSelectVehicle} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Catálogo de Viaturas */}
      <section id="viaturas" className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20 scroll-mt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-zinc-200">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111113]">
              Viaturas em Stock
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Stock selecionado de vários stands parceiros, com opções disponíveis com ou sem
              garantia claramente indicadas em cada ficha.
            </p>
          </div>
          <p className="text-xs font-medium text-zinc-500 tabular-nums whitespace-nowrap">
            {filteredVehicles.length}{' '}
            {filteredVehicles.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
          </p>
        </div>

        {/* Interactive Filter Toolbar */}
        <div className="mt-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Fuel segmented buttons */}
          <div
            role="group"
            aria-label="Filtrar por combustível"
            className="flex items-center gap-1 p-1 bg-zinc-100 border border-zinc-200/80 rounded-lg overflow-x-auto"
          >
            {FILTER_TABS.map((tab) => {
              const active = fuelFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFuelFilter(tab)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#111113] shadow-xs'
                      : 'text-zinc-600 hover:text-[#111113]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar marca ou modelo..."
                aria-label="Pesquisar marca ou modelo"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-[#111113] placeholder:text-zinc-400 focus:outline-none focus:border-[#111113]"
              />
            </div>

            <select
              aria-label="Ordenar viaturas"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:border-[#111113] min-h-[42px]"
            >
              <option value="recentes">Mais recentes</option>
              <option value="preco-asc">Preço: menor para maior</option>
              <option value="preco-desc">Preço: maior para menor</option>
              <option value="km-asc">Menor quilometragem</option>
            </select>
          </div>
        </div>

        {/* 3-Column Uniform Product Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-zinc-200/70" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-zinc-200 rounded" />
                    <div className="h-5 w-44 bg-zinc-200 rounded" />
                    <div className="h-3 w-52 bg-zinc-100 rounded" />
                    <div className="pt-4 border-t border-zinc-100 flex justify-between">
                      <div className="h-5 w-24 bg-zinc-200 rounded" />
                      <div className="h-4 w-20 bg-zinc-100 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl py-16 px-6 text-center">
              <h3 className="text-base font-semibold text-[#111113]">
                Nenhuma viatura encontrada
              </h3>
              <p className="mt-2 text-sm text-zinc-600 max-w-md mx-auto">
                {vehicles.length === 0
                  ? 'Neste momento não existem viaturas publicadas no catálogo.'
                  : 'Não encontrámos viaturas que correspondam aos filtros selecionados.'}
              </p>
              {(searchTerm || fuelFilter !== 'Todos') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setFuelFilter('Todos');
                  }}
                  className="mt-5 px-4 py-2 text-xs font-semibold text-[#111113] border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onSelect={onSelectVehicle}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: Casa das Retomas (Subdomínio) + Contacto */}
      <section id="como-funciona" className="bg-white border-t border-zinc-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
          <div
            id="casa-das-retomas"
            className="rounded-2xl bg-[#111113] text-white px-7 py-9 sm:px-10 sm:py-12 border border-zinc-800 scroll-mt-24"
          >
            <p className="text-xs font-semibold tracking-wide text-[#D4AF6A]">
              Casa das Retomas · casadasretomas.norteauto.pt
            </p>
            <h2 className="mt-3 text-balance text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug max-w-3xl">
              Plataforma dedicada à venda de automóveis a comércio, sem garantia e com obra a fazer.
            </h2>
            <p className="mt-3.5 text-sm text-zinc-300 leading-relaxed max-w-2xl">
              Todas as viaturas são comercializadas no estado e uso em que se encontram, para
              profissionais e revendedores do setor automóvel.
            </p>
          </div>

          {/* Retomas & Contacto Form Split */}
          <div
            id="retomas"
            className="mt-16 pt-14 border-t border-zinc-200 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 scroll-mt-20"
          >
            <div id="contacto" className="lg:col-span-5 scroll-mt-20">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111113]">
                Quer dar o seu carro de retoma ou marcar visita?
              </h3>
              <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                Deixe-nos os seus dados e diga-nos qual o carro que procura ou que pretende entregar
                como retoma. Respondemos no próprio dia útil.
              </p>

              <dl className="mt-8 space-y-4 border-t border-zinc-200 pt-6 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">Horário de atendimento</dt>
                  <dd className="mt-0.5 font-medium text-[#111113]">
                    Segunda a Sábado · 09h30 às 19h00
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Contacto direto</dt>
                  <dd className="mt-0.5 font-medium text-[#111113] tabular-nums">
                    +351 910 000 000 · geral@norteauto.pt
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Stand & Visitas</dt>
                  <dd className="mt-0.5 font-medium text-[#111113]">
                    Atendimento presencial por marcação ou visita livre
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#FAFAFA] border border-zinc-200 rounded-2xl p-6 sm:p-8">
                {contactSent ? (
                  <div className="py-10 text-center">
                    <div className="w-11 h-11 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <h4 className="mt-4 text-lg font-semibold text-[#111113]">
                      Mensagem recebida
                    </h4>
                    <p className="mt-2 text-sm text-zinc-600 max-w-sm mx-auto">
                      Obrigado pelo contacto. Entraremos em contacto consigo assim que possível.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSent(false)}
                      className="mt-6 px-4 py-2 text-xs font-semibold text-[#111113] border border-zinc-300 rounded-lg hover:bg-white transition-colors"
                    >
                      Enviar novo pedido
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Nome *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          minLength={INQUIRY_LIMITS.nameMin}
                          maxLength={INQUIRY_LIMITS.nameMax}
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="O seu nome"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Telemóvel *
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          minLength={INQUIRY_LIMITS.phoneMin}
                          maxLength={INQUIRY_LIMITS.phoneMax}
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="912 345 678"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Email (opcional)
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          maxLength={INQUIRY_LIMITS.emailMax}
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="nome@email.pt"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-tradein"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Viatura para retoma (opcional)
                        </label>
                        <input
                          id="contact-tradein"
                          type="text"
                          maxLength={INQUIRY_LIMITS.tradeInDetailsMax}
                          value={tradeInCar}
                          onChange={(e) => setTradeInCar(e.target.value)}
                          placeholder="Marca, modelo, ano e km"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Mensagem *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        required
                        minLength={INQUIRY_LIMITS.messageMin}
                        maxLength={INQUIRY_LIMITS.messageMax}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Indique como podemos ajudar ou que viatura procura..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#111113] resize-none"
                      />
                    </div>

                    {contactError && (
                      <p className="text-xs font-medium text-red-700" role="alert">
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={sendingContact}
                      className="px-6 py-3 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors min-h-[44px]"
                    >
                      {sendingContact ? 'A enviar...' : 'Enviar Pedido'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Minimal Architectural Footer */}
      <footer className="bg-[#111113] text-zinc-400 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandLogo variant="dark" size="sm" />
            <p className="mt-2.5 text-xs text-zinc-400">
              © {new Date().getFullYear()} Norte Auto · www.norteauto.pt. Todos os direitos reservados.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <button
              type="button"
              onClick={() => scrollTo('viaturas')}
              className="hover:text-white transition-colors"
            >
              Viaturas
            </button>
            <button
              type="button"
              onClick={() => scrollTo('casa-das-retomas')}
              className="hover:text-white transition-colors"
            >
              Casa das Retomas
            </button>
            <button
              type="button"
              onClick={() => scrollTo('contacto')}
              className="hover:text-white transition-colors"
            >
              Contacto
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-zinc-300 hover:text-white transition-colors underline underline-offset-4 decoration-zinc-600"
            >
              Painel de Gestão
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
