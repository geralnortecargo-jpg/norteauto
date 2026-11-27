import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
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
    if (currentView !== 'storefront') {
      onNavigateView('storefront');
      setTimeout(() => onScrollToSection(sectionId), 60);
    } else {
      onScrollToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/90">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark + wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          <BrandLogo variant="light" size="sm" />
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="relative py-1 text-zinc-600 hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#111113] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateView(currentView === 'storefront' ? 'admin' : 'storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#111113] rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {currentView === 'storefront' ? 'Painel de Gestão' : 'Ver Stand'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-zinc-700 hover:text-[#111113] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-6 py-4">
          <nav className="flex flex-col gap-1" aria-label="Navegação móvel">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="text-left py-2.5 text-sm font-medium text-zinc-700 hover:text-[#111113] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
