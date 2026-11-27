import React, { useEffect, useState } from 'react';
import { ALL_PT_BRANDS } from '../data/ptAutomotiveTaxonomy';

const BRAND_SLUGS: Record<string, string> = {
  Abarth: 'abarth',
  'Alfa Romeo': 'alfa-romeo',
  Alpine: 'alpine',
  'Aston Martin': 'aston-martin',
  Audi: 'audi',
  Bentley: 'bentley',
  BMW: 'bmw',
  BYD: 'byd',
  Cadillac: 'cadillac',
  Chevrolet: 'chevrolet',
  Chrysler: 'chrysler',
  'Citroën': 'citroen',
  Cupra: 'cupra',
  Dacia: 'dacia',
  Dodge: 'dodge',
  DS: 'ds',
  Ferrari: 'ferrari',
  Fiat: 'fiat',
  Ford: 'ford',
  Honda: 'honda',
  Hyundai: 'hyundai',
  Infiniti: 'infiniti',
  Isuzu: 'isuzu',
  Jaguar: 'jaguar',
  Jeep: 'jeep',
  Kia: 'kia',
  Lamborghini: 'lamborghini',
  Lancia: 'lancia',
  'Land Rover': 'land-rover',
  Leapmotor: 'leapmotor',
  Lexus: 'lexus',
  Lotus: 'lotus',
  'Lynk & Co': 'lynk-and-co',
  Maserati: 'maserati',
  Maxus: 'maxus',
  Mazda: 'mazda',
  McLaren: 'mclaren',
  'Mercedes-Benz': 'mercedes-benz',
  MG: 'mg',
  Mini: 'mini',
  Mitsubishi: 'mitsubishi',
  Nissan: 'nissan',
  Omoda: 'omoda',
  Opel: 'opel',
  Peugeot: 'peugeot',
  Polestar: 'polestar',
  Porsche: 'porsche',
  Renault: 'renault',
  'Rolls-Royce': 'rolls-royce',
  Rover: 'rover',
  Saab: 'saab',
  SEAT: 'seat',
  Skoda: 'skoda',
  Smart: 'smart',
  SsangYong: 'ssangyong',
  Subaru: 'subaru',
  Suzuki: 'suzuki',
  Tesla: 'tesla',
  Toyota: 'toyota',
  Volkswagen: 'volkswagen',
  Volvo: 'volvo',
  XPENG: 'xpeng',
};

function BrandMark({ brand }: { brand: string }) {
  const slug = BRAND_SLUGS[brand];
  const [failed, setFailed] = useState(false);

  if (!slug || failed) {
    return (
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121214] text-[11px] font-bold text-[#E7C98A]">
        {brand.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={`/brands/${slug}.png`}
      alt=""
      width={36}
      height={36}
      className="h-9 w-9 object-contain"
      onError={() => setFailed(true)}
    />
  );
}

export const BrandMarquee: React.FC<{
  onSelectBrand: (brand: string) => void;
}> = ({ onSelectBrand }) => {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduceMotion(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  const brands = reduceMotion ? ALL_PT_BRANDS : [...ALL_PT_BRANDS, ...ALL_PT_BRANDS];

  return (
    <section aria-label="Marcas dos stands parceiros" className="relative py-8">
      <p className="px-6 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B3E]">
        Marcas de todos os stands
      </p>
      <div className="mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div
          className={`flex gap-3 px-3 ${reduceMotion ? 'flex-wrap justify-center' : 'brand-marquee w-max'}`}
        >
          {brands.map((brand, index) => (
            <button
              key={`${brand}-${index}`}
              type="button"
              onClick={() => onSelectBrand(brand)}
              className="inline-flex shrink-0 items-center gap-3 rounded-full border border-black/[0.06] bg-white px-3.5 py-2 shadow-[0_10px_24px_-18px_rgba(17,17,19,0.7)] transition-colors hover:border-[#C4A265]"
            >
              <BrandMark brand={brand} />
              <span className="pr-1 text-sm font-semibold tracking-tight text-[#111113]">{brand}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
