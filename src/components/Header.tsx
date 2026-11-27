import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { retomasHref } from '../lib/site';
import { BrandLogo } from './BrandLogo';

export type AppView = 'storefront' | 'admin';

interface HeaderProps {
  currentView: AppView;
  onNavigateView: (view: AppView) => void;
  onScrollToSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'viaturas', label: 'Viaturas' },
  { id: 'casa-das-retomas', label: 'Casa das Retomas' },
  { id: 'como-funciona', label: 'Condições' },
  { id: 'contacto', label: 'Contacto' },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigateView,
  onScrollToSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (sectionId === 'casa-das-retomas') {
      window.location.assign(retomasHref());
      return;
    }
    if (currentView !== 'storefront') {
      onNavigateView('storefront');
      setTimeout(() => onScrollToSection(sectionId), 60);
    } else {
      onScrollToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121214]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-[4.75rem] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0"
        >
          <BrandLogo variant="dark" size="sm" />
          <span className="hidden lg:block h-8 w-px bg-white/15" aria-hidden="true" />
          <span className="hidden lg:block text-left leading-tight">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E7C98A]">
              Multi-stand
            </span>
            <span className="block text-[11px] text-zinc-400">norteauto.pt</span>
          </span>
        </button>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="rounded-full px-3.5 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateView(currentView === 'storefront' ? 'admin' : 'storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 text-xs font-semibold tracking-wide text-[#111113] bg-[#E7C98A] rounded-full hover:bg-[#f0d7a4] transition-colors whitespace-nowrap shrink-0 min-h-[40px] shadow-[0_8px_24px_-12px_rgba(231,201,138,0.9)]"
          >
            {currentView === 'storefront' ? 'Painel de Gestão' : 'Ver Stand'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-zinc-200 hover:text-white min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#121214] px-6 py-4">
          <nav className="flex flex-col gap-1" aria-label="Navegação móvel">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="text-left rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
      <div aria-hidden="true" className="h-px bg-gradient-to-r from-transparent via-[#E7C98A]/70 to-transparent" />
    </header>
  );
};
