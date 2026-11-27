import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { signInWithPopup, signOut } from 'firebase/auth';
import { LogOut, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  createVehicle,
  deleteInquiry,
  deleteVehicle,
  seedInitialCatalogIfNeeded,
  subscribeInquiries,
  updateInquiryStatus,
  updateVehicle,
  updateVehicleFeatured,
  updateVehicleStatus,
} from '../lib/vehiclesService';
import {
  INQUIRY_STATUS_OPTIONS,
  STATUS_OPTIONS,
  type Inquiry,
  type InquiryStatus,
  type Vehicle,
  type VehicleCatalog,
  type VehicleFormInput,
  type VehicleStatus,
} from '../types';
import { formatDatePt, formatEuro, formatKm } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { SafeVehicleImage } from './SafeVehicleImage';
import { VehicleFormModal } from './VehicleFormModal';

interface AdminPanelViewProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  checkingAdmin: boolean;
  vehicles: Vehicle[];
  initialDesk?: VehicleCatalog;
  onBackToStorefront: () => void;
}

type AdminTab = 'viaturas' | 'pedidos';

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  user,
  authReady,
  isAdmin,
  checkingAdmin,
  vehicles,
  initialDesk = 'stand',
  onBackToStorefront,
}) => {
  const [desk, setDesk] = useState<VehicleCatalog>(initialDesk);
  const [activeTab, setActiveTab] = useState<AdminTab>('viaturas');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | VehicleStatus>('Todos');

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [confirmDeleteVehicle, setConfirmDeleteVehicle] = useState<Vehicle | null>(null);
  const [confirmDeleteInquiry, setConfirmDeleteInquiry] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Auto-seed initial showcase cars into Firestore on first admin sign-in
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    let active = true;

    void seedInitialCatalogIfNeeded(user.uid)
      .then((didSeed) => {
        if (active && didSeed) {
          setFeedback({
            type: 'ok',
            text: 'Catálogo inicial carregado na base de dados. Já pode editar, remover ou adicionar novas viaturas.',
          });
        }
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: 'error',
            text: err instanceof Error ? err.message : 'Erro ao inicializar catálogo.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin]);

  // Subscribe to customer inquiries only when authenticated as verified admin
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setInquiries([]);
      return;
    }

    const unsub = subscribeInquiries(
      (list) => setInquiries(list),
      (err) => {
        setFeedback({
          type: 'error',
          text: `Erro ao carregar pedidos de contacto: ${err.message}`,
        });
      }
    );

    return () => unsub();
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const liveVehicles = useMemo(
    () => vehicles.filter((v) => !v.isSeedPreview),
    [vehicles]
  );

  const deskVehicles = useMemo(
    () => liveVehicles.filter((v) => (v.catalog === 'retomas' ? 'retomas' : 'stand') === desk),
    [liveVehicles, desk]
  );

  const filteredVehicles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return deskVehicles.filter((v) => {
      if (statusFilter !== 'Todos' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        String(v.year).includes(q)
      );
    });
  }, [deskVehicles, searchTerm, statusFilter]);

  const kpis = useMemo(() => {
    const total = deskVehicles.length;
    const available = deskVehicles.filter((v) => v.status === 'Disponível').length;
    const reservedOrSold = deskVehicles.filter((v) => v.status !== 'Disponível').length;
    const newInquiries = inquiries.filter((i) => i.status === 'Novo').length;
    return { total, available, reservedOrSold, newInquiries };
  }, [deskVehicles, inquiries]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? 'Não foi possível concluir o início de sessão com Google. Tente novamente.'
          : 'Erro ao iniciar sessão.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveVehicle = async (input: VehicleFormInput, editingId: string | null) => {
    if (!user) return;
    if (editingId) {
      await updateVehicle(editingId, input);
      setFeedback({
        type: 'ok',
        text: `${input.brand} ${input.model} atualizado. Continua só ${input.catalog === 'retomas' ? 'na Casa das Retomas' : 'no Norte Auto'}.`,
      });
    } else {
      await createVehicle({ ...input, catalog: desk }, user.uid);
      setFeedback({
        type: 'ok',
        text: `${input.brand} ${input.model} ficou só ${desk === 'retomas' ? 'na Casa das Retomas' : 'no Norte Auto'}.`,
      });
    }
  };

  const handleStatusChange = async (vehicle: Vehicle, nextStatus: VehicleStatus) => {
    try {
      await updateVehicleStatus(vehicle.id, nextStatus);
      setFeedback({
        type: 'ok',
        text: `Estado de ${vehicle.brand} ${vehicle.model} alterado para ${nextStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao atualizar estado.',
      });
    }
  };

  const handleToggleFeatured = async (vehicle: Vehicle) => {
    const nextFeatured = !vehicle.featured;
    try {
      await updateVehicleFeatured(vehicle.id, nextFeatured);
      setFeedback({
        type: 'ok',
        text: nextFeatured
          ? `${vehicle.brand} ${vehicle.model} adicionado ao carrossel de destaques.`
          : `${vehicle.brand} ${vehicle.model} removido dos destaques.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao atualizar destaque.',
      });
    }
  };

  const handleConfirmDeleteVehicle = async () => {
    if (!confirmDeleteVehicle) return;
    setDeleting(true);
    try {
      const label = `${confirmDeleteVehicle.brand} ${confirmDeleteVehicle.model}`;
      await deleteVehicle(confirmDeleteVehicle.id);
      setConfirmDeleteVehicle(null);
      setFeedback({ type: 'ok', text: `${label} removido do stand.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao remover viatura.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleInquiryStatusChange = async (inquiry: Inquiry, nextStatus: InquiryStatus) => {
    try {
      await updateInquiryStatus(inquiry.id, nextStatus);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao atualizar pedido.',
      });
    }
  };

  const handleConfirmDeleteInquiry = async () => {
    if (!confirmDeleteInquiry) return;
    setDeleting(true);
    try {
      await deleteInquiry(confirmDeleteInquiry.id);
      setConfirmDeleteInquiry(null);
      setFeedback({ type: 'ok', text: 'Pedido de contacto removido.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao remover pedido.',
      });
    } finally {
      setDeleting(false);
    }
  };

  // Auth loading state
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <p className="text-sm text-zinc-500">A verificar sessão...</p>
      </div>
    );
  }

  // Not signed in: clean Google login gate
  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8">
          <BrandLogo variant="light" size="md" />
          <p className="mt-5 text-xs font-medium text-zinc-500">Área Reservada</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111113]">
            Painel de Gestão
          </h1>
          <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed">
            Inicie sessão com a sua conta Google de administrador para adicionar, editar ou remover
            viaturas da Norte Auto.
          </p>

          {authError && (
            <p className="mt-4 text-xs font-medium text-red-700" role="alert">
              {authError}
            </p>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors min-h-[44px]"
            >
              {signingIn ? 'A iniciar sessão...' : 'Entrar com Google'}
            </button>

            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full py-2.5 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors min-h-[42px]"
            >
              Voltar ao Stand
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in but not authorized admin
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8">
          <p className="text-xs font-medium text-zinc-500">Acesso Restrito</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111113]">
            Conta sem permissões de gestão
          </h1>
          <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed">
            A sessão atual (<span className="font-medium text-[#111113]">{user.email}</span>) não
            tem autorização para gerir o stock da Norte Auto.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 transition-colors min-h-[42px]"
            >
              Trocar de conta
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="flex-1 py-2.5 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors min-h-[42px]"
            >
              Voltar ao Stand
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Workspace
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 lg:py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        {/* Top Management Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              Sessão ativa · {user.email}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#111113]">
              Painel de Gestão
            </h1>
            <div className="mt-4 inline-flex rounded-full bg-zinc-100 p-1" role="tablist" aria-label="Onde publicar a viatura">
              <button
                type="button"
                role="tab"
                aria-selected={desk === 'stand'}
                onClick={() => setDesk('stand')}
                className={`px-4 py-2 text-xs font-semibold rounded-full ${desk === 'stand' ? 'bg-[#111113] text-white' : 'text-zinc-600'}`}
              >
                Norte Auto
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={desk === 'retomas'}
                onClick={() => setDesk('retomas')}
                className={`px-4 py-2 text-xs font-semibold rounded-full ${desk === 'retomas' ? 'bg-[#111113] text-white' : 'text-zinc-600'}`}
              >
                Casa das Retomas
              </button>
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              {desk === 'retomas'
                ? 'Estas viaturas só aparecem na Casa das Retomas.'
                : 'Estas viaturas só aparecem no Norte Auto.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              Adicionar Viatura
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Terminar Sessão
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-sm font-medium ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* 4-Column Hairline KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <p className="text-xs text-zinc-500">Total em Stock</p>
            <p className="mt-1.5 font-[var(--font-mono)] text-2xl font-semibold text-[#111113] tabular-nums">
              {kpis.total}
            </p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <p className="text-xs text-zinc-500">Disponíveis</p>
            <p className="mt-1.5 font-[var(--font-mono)] text-2xl font-semibold text-emerald-700 tabular-nums">
              {kpis.available}
            </p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <p className="text-xs text-zinc-500">Reservadas / Vendidas</p>
            <p className="mt-1.5 font-[var(--font-mono)] text-2xl font-semibold text-zinc-700 tabular-nums">
              {kpis.reservedOrSold}
            </p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <p className="text-xs text-zinc-500">Pedidos Novos</p>
            <p className="mt-1.5 font-[var(--font-mono)] text-2xl font-semibold text-[#111113] tabular-nums">
              {kpis.newInquiries}
            </p>
          </div>
        </div>

        {/* Workspace Toolbar: Tabs + Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Secções do painel"
            className="inline-flex items-center gap-1 p-1 bg-zinc-100 border border-zinc-200/80 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'viaturas'}
              onClick={() => setActiveTab('viaturas')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'viaturas'
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111113]'
              }`}
            >
              Viaturas ({deskVehicles.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pedidos'}
              onClick={() => setActiveTab('pedidos')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'pedidos'
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111113]'
              }`}
            >
              Pedidos de Contacto ({inquiries.length})
            </button>
          </div>

          {activeTab === 'viaturas' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative sm:w-64">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Procurar viatura..."
                  aria-label="Procurar viatura no stock"
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#111113]"
                />
              </div>

              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'Todos' | VehicleStatus)}
                className="px-3.5 py-2 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:border-[#111113] min-h-[40px]"
              >
                <option value="Todos">Todos os estados</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* TAB 1: Vehicles Management Table */}
        {activeTab === 'viaturas' && (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            {filteredVehicles.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <h2 className="text-base font-semibold text-[#111113]">
                  Sem viaturas para mostrar
                </h2>
                <p className="mt-1.5 text-sm text-zinc-600">
                  {desk === 'retomas'
                    ? 'Ainda não há retomas. As que adicionar aqui não entram no Norte Auto.'
                    : 'Adicione a sua primeira viatura clicando no botão acima.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium text-zinc-500">
                      <th className="py-3.5 pl-5 pr-4">Viatura</th>
                      <th className="py-3.5 px-4">Ano</th>
                      <th className="py-3.5 px-4">Quilómetros</th>
                      <th className="py-3.5 px-4">Preço</th>
                      <th className="py-3.5 px-4">Destaque</th>
                      <th className="py-3.5 px-4">Estado</th>
                      <th className="py-3.5 pl-4 pr-5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 text-sm">
                    {filteredVehicles.map((vehicle) => (
                      <tr key={vehicle.id} className="hover:bg-zinc-50/60 transition-colors">
                        <td className="py-3.5 pl-5 pr-4">
                          <div className="flex items-center gap-3.5 min-w-[220px]">
                            <div className="w-16 h-12 rounded-md overflow-hidden bg-[#F4F4F5] border border-zinc-200 shrink-0">
                              <SafeVehicleImage
                                src={vehicle.imageUrl}
                                alt={`${vehicle.brand} ${vehicle.model}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-zinc-500">
                                {vehicle.brand} · {vehicle.fuel}
                              </p>
                              <p className="font-semibold text-[#111113] truncate max-w-[220px]">
                                {vehicle.model}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-[var(--font-mono)] text-xs text-zinc-700 tabular-nums whitespace-nowrap">
                          {vehicle.year}
                        </td>
                        <td className="py-3.5 px-4 font-[var(--font-mono)] text-xs text-zinc-700 tabular-nums whitespace-nowrap">
                          {formatKm(vehicle.mileage)}
                        </td>
                        <td className="py-3.5 px-4 font-[var(--font-mono)] font-semibold text-[#111113] tabular-nums whitespace-nowrap">
                          {formatEuro(vehicle.price)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(vehicle)}
                            aria-pressed={vehicle.featured}
                            title={
                              vehicle.featured
                                ? 'Remover do carrossel de destaques'
                                : 'Mostrar no carrossel de destaques'
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                              vehicle.featured
                                ? 'border-[#D4AF6A] bg-[#FBF7EE] text-[#8A6B2F]'
                                : 'border-zinc-200 bg-white text-zinc-500 hover:text-[#111113]'
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                vehicle.featured ? 'fill-[#C8A25A] text-[#C8A25A]' : ''
                              }`}
                            />
                            {vehicle.featured ? 'No carrossel' : 'Destacar'}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Estado de ${vehicle.brand} ${vehicle.model}`}
                            value={vehicle.status}
                            onChange={(e) =>
                              handleStatusChange(vehicle, e.target.value as VehicleStatus)
                            }
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border bg-white focus:outline-none focus:border-[#111113] ${
                              vehicle.status === 'Disponível'
                                ? 'border-emerald-200 text-emerald-800'
                                : vehicle.status === 'Reservado'
                                  ? 'border-amber-200 text-amber-800'
                                  : 'border-zinc-200 text-zinc-600'
                            }`}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingVehicle(vehicle);
                                setFormOpen(true);
                              }}
                              aria-label={`Editar ${vehicle.brand} ${vehicle.model}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteVehicle(vehicle)}
                              aria-label={`Remover ${vehicle.brand} ${vehicle.model}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remover
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Customer Inquiries & Trade-in Leads */}
        {activeTab === 'pedidos' && (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            {inquiries.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <h2 className="text-base font-semibold text-[#111113]">
                  Ainda sem pedidos de contacto
                </h2>
                <p className="mt-1.5 text-sm text-zinc-600">
                  Quando um cliente pedir contacto ou avaliação de retoma no site, o pedido aparece
                  aqui automaticamente.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-200">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
                        <span className="font-semibold text-[#111113]">{inq.inquiryType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatDatePt(inq.createdAtMs)}</span>
                        {inq.vehicleTitle && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-zinc-700 font-medium">{inq.vehicleTitle}</span>
                          </>
                        )}
                      </div>

                      <p className="text-base font-semibold text-[#111113]">{inq.name}</p>

                      <p className="text-xs text-zinc-600 tabular-nums">
                        {inq.phone}
                        {inq.email ? ` · ${inq.email}` : ''}
                      </p>

                      {inq.tradeInDetails && (
                        <p className="text-xs text-zinc-700 pt-1">
                          <span className="font-semibold">Retoma indicada:</span>{' '}
                          {inq.tradeInDetails}
                        </p>
                      )}

                      <p className="text-sm text-zinc-700 pt-1 leading-relaxed">{inq.message}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Estado do pedido de ${inq.name}`}
                        value={inq.status}
                        onChange={(e) =>
                          handleInquiryStatusChange(inq, e.target.value as InquiryStatus)
                        }
                        className="px-3 py-1.5 text-xs font-semibold border border-zinc-200 rounded-md bg-white text-[#111113] focus:outline-none focus:border-[#111113]"
                      >
                        {INQUIRY_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteInquiry(inq)}
                        aria-label={`Remover pedido de ${inq.name}`}
                        className="p-2 text-zinc-500 hover:text-red-700 border border-zinc-200 rounded-md hover:border-red-200 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Vehicle Modal */}
      <VehicleFormModal
        open={formOpen}
        catalog={editingVehicle?.catalog === 'retomas' ? 'retomas' : desk}
        editingVehicle={editingVehicle}
        onClose={() => {
          setFormOpen(false);
          setEditingVehicle(null);
        }}
        onSave={handleSaveVehicle}
      />

      {/* Delete Vehicle Confirmation Dialog */}
      {confirmDeleteVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-vehicle-title"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h2 id="delete-vehicle-title" className="text-lg font-semibold text-[#111113]">
              Remover viatura do stand?
            </h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Tem a certeza que pretende remover{' '}
              <span className="font-semibold text-[#111113]">
                {confirmDeleteVehicle.brand} {confirmDeleteVehicle.model}
              </span>
              ? Esta ação é permanente.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteVehicle(null)}
                className="px-4 py-2 text-sm font-medium text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteVehicle}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? 'A remover...' : 'Remover Viatura'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Inquiry Confirmation Dialog */}
      {confirmDeleteInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-inquiry-title"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h2 id="delete-inquiry-title" className="text-lg font-semibold text-[#111113]">
              Remover pedido de contacto?
            </h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              O pedido enviado por{' '}
              <span className="font-semibold text-[#111113]">{confirmDeleteInquiry.name}</span> será
              apagado permanentemente.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteInquiry(null)}
                className="px-4 py-2 text-sm font-medium text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteInquiry}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? 'A remover...' : 'Remover Pedido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
