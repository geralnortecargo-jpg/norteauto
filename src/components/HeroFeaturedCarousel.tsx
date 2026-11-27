import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Vehicle } from '../types';
import { formatEuro, formatKm } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { SafeVehicleImage } from './SafeVehicleImage';

interface HeroFeaturedCarouselProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vehicle: Vehicle) => void;
}

const AUTOPLAY_MS = 5500;

export const HeroFeaturedCarousel: React.FC<HeroFeaturedCarouselProps> = ({
  vehicles,
  onSelectVehicle,
}) => {
  const slides = useMemo(() => {
    const featuredAvailable = vehicles.filter((v) => v.featured && v.status !== 'Vendido');
    const otherAvailable = vehicles.filter((v) => !v.featured && v.status === 'Disponível');
    const combined = [...featuredAvailable, ...otherAvailable];

    if (combined.length > 0) {
      return combined.slice(0, 5);
    }
    return vehicles.slice(0, 5);
  }, [vehicles]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Keep index valid when slides list updates from Firestore
  useEffect(() => {
    if (currentIndex >= slides.length && slides.length > 0) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  // Smooth auto-advance
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  const goPrev = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  if (slides.length === 0) {
    return (
      <div className="h-full min-h-[360px] rounded-2xl bg-[#141417] border border-zinc-800 flex flex-col items-center justify-center p-10 text-center">
        <BrandLogo variant="dark" size="lg" />
        <p className="mt-4 text-sm text-zinc-400 max-w-xs">
          Os destaques do stand aparecerão aqui assim que adicionar viaturas no Painel de Gestão.
        </p>
      </div>
    );
  }

  const activeVehicle = slides[currentIndex] ?? slides[0];

  return (
    <div
      className="flex flex-col gap-3 h-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Viaturas em destaque"
    >
      {/* Main Featured Showcase Frame */}
      <div className="relative flex flex-col flex-1 min-h-[340px] sm:min-h-[400px] lg:min-h-[430px] w-full rounded-[1.6rem] overflow-hidden bg-[#F7F4EE] shadow-[0_30px_70px_-36px_rgba(0,0,0,0.8)] ring-1 ring-white/20 group">
        <div className="relative flex-1 min-h-[220px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeVehicle.id}
            initial={{ opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#ffffff,#e7e1d6)]"
          >
            <SafeVehicleImage
              src={activeVehicle.imageUrl}
              alt={`${activeVehicle.brand} ${activeVehicle.model}`}
              fallbackLabel={`${activeVehicle.brand} ${activeVehicle.model}`}
              className="w-full h-full object-contain object-center p-5 sm:p-7"
            />
          </motion.div>
        </AnimatePresence>

        {/* Top Bar Inside Carousel: Counter + Prev/Next */}
        <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-4 z-10">
          <p className="text-xs font-medium tracking-wide text-[#111113]/80 bg-white/70 backdrop-blur-md rounded-full px-3 py-1">
            Em Destaque
            <span className="mx-2 text-[#111113]/30" aria-hidden="true">
              ·
            </span>
            <span className="font-[var(--font-mono)] tabular-nums text-[#111113]/70">
              {String(currentIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </p>

          {slides.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Viatura anterior em destaque"
                className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#111113] shadow-sm border border-black/5 flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Próxima viatura em destaque"
                className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#111113] shadow-sm border border-black/5 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        </div>
        {/* Bottom Featured Info & Action */}
        <div className="relative z-10 bg-[#141416] px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-zinc-400 tabular-nums">
              {activeVehicle.brand}
              <span className="mx-2 text-white/25" aria-hidden="true">
                ·
              </span>
              {activeVehicle.year}
              <span className="mx-2 text-white/25" aria-hidden="true">
                ·
              </span>
              {formatKm(activeVehicle.mileage)}
              <span className="mx-2 text-white/25" aria-hidden="true">
                ·
              </span>
              {activeVehicle.fuel}
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
              {activeVehicle.model}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <span className="font-[var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#E8C882] tabular-nums whitespace-nowrap">
              {formatEuro(activeVehicle.price)}
            </span>

            <button
              type="button"
              onClick={() => onSelectVehicle(activeVehicle)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#111113] bg-[#E7C98A] rounded-full hover:bg-[#f3ddb0] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Ver Viatura
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Thumbnail Strip Selector */}
      {slides.length > 1 && (
        <div
          className="grid gap-2.5"
          style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}
        >
          {slides.map((slide, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ver destaque ${slide.brand} ${slide.model}`}
                aria-current={active ? 'true' : undefined}
                className={`group/thumb text-left rounded-xl overflow-hidden border transition-all duration-200 bg-white ${
                  active
                    ? 'border-[#111113] shadow-xs'
                    : 'border-zinc-200 opacity-75 hover:opacity-100 hover:border-zinc-300'
                }`}
              >
                <div className="aspect-[16/10] w-full bg-[#F4F4F5] overflow-hidden">
                  <SafeVehicleImage
                    src={slide.imageUrl}
                    alt={`${slide.brand} ${slide.model}`}
                    className="w-full h-full object-contain object-center p-1 bg-[#F6F4F0]"
                  />
                </div>
                <div className="px-2.5 py-1.5 hidden sm:block">
                  <p className="text-[11px] font-semibold text-[#111113] truncate">
                    {slide.brand}
                  </p>
                  <p className="text-[10px] text-zinc-500 truncate">{slide.model}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
