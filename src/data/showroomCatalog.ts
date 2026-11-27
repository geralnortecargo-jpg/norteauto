import type { PresetImage, Vehicle, VehicleFormInput } from '../types';

export const HERO_SHOWROOM_IMAGE = '/src/assets/images/hero_showroom_1795788543646.jpg';

export const PRESET_VEHICLE_IMAGES: PresetImage[] = [
  {
    id: 'bmw-118d',
    label: 'Hatchback Cinzento Mineral',
    url: '/src/assets/images/car_bmw_118d_1795788544616.jpg',
  },
  {
    id: 'golf-white',
    label: 'Compacto Branco Polar',
    url: '/src/assets/images/car_mercedes_a180d_1795788545505.jpg',
  },
  {
    id: 'golf-silver',
    label: 'Compacto Prata Reflex',
    url: '/src/assets/images/car_vw_golf_1795788546462.jpg',
  },
  {
    id: 'audi-q5',
    label: 'SUV Azul Navarra',
    url: '/src/assets/images/car_peugeot_3008_1795788547229.jpg',
  },
  {
    id: 'audi-a5',
    label: 'Sportback Preto Mito',
    url: '/src/assets/images/car_audi_a3_1795788548723.jpg',
  },
  {
    id: 'toyota-chr',
    label: 'Crossover Híbrido Bicolor',
    url: '/src/assets/images/car_toyota_chr_1795788549382.jpg',
  },
];

export interface SeedVehicleDefinition extends Omit<VehicleFormInput, 'catalog'> {
  seedId: string;
}

export const INITIAL_SHOWROOM_SEEDS: SeedVehicleDefinition[] = [
  {
    seedId: 'seed-bmw-118d-m',
    brand: 'BMW',
    model: 'Série 1 118d Pack M',
    year: 2021,
    price: 26900,
    mileage: 58400,
    fuel: 'Gasóleo',
    transmission: 'Automática',
    powerHp: 150,
    color: 'Cinzento Mineral',
    status: 'Disponível',
    featured: true,
    imageUrl: '/src/assets/images/car_bmw_118d_1795788544616.jpg',
    description:
      'Viatura nacional proveniente de retoma direta com histórico completo na marca. Equipada com Pack M interior e exterior, faróis LED adaptativos, sensores de estacionamento frente e trás, câmara traseira, cockpit digital e bancos desportivos.',
    warrantyMonths: 18,
  },
  {
    seedId: 'seed-audi-q5-quattro',
    brand: 'Audi',
    model: 'Q5 40 TDI Quattro S line',
    year: 2021,
    price: 39800,
    mileage: 64200,
    fuel: 'Gasóleo',
    transmission: 'Automática',
    powerHp: 204,
    color: 'Azul Navarra',
    status: 'Disponível',
    featured: true,
    imageUrl: '/src/assets/images/car_peugeot_3008_1795788547229.jpg',
    description:
      'SUV familiar com tração integral Quattro e caixa S tronic de 7 velocidades. Revisão geral acabada de efetuar, bagageira elétrica, Apple CarPlay / Android Auto, cruise control adaptativo e jantes 19 polegadas.',
    warrantyMonths: 18,
  },
  {
    seedId: 'seed-toyota-chr-hybrid',
    brand: 'Toyota',
    model: 'C-HR 1.8 Hybrid Comfort+Pack',
    year: 2022,
    price: 23450,
    mileage: 41800,
    fuel: 'Híbrido',
    transmission: 'Automática',
    powerHp: 122,
    color: 'Prata / Tejadilho Preto',
    status: 'Disponível',
    featured: true,
    imageUrl: '/src/assets/images/car_toyota_chr_1795788549382.jpg',
    description:
      'Sistema híbrido autorrecarregável extremamente económico em cidade (consumo real de 4,5 L/100 km). Pintura bicolor de fábrica, assistente de faixa, câmara de marcha-atrás, acesso sem chave e histórico completo Toyota.',
    warrantyMonths: 24,
  },
  {
    seedId: 'seed-audi-a5-sportback',
    brand: 'Audi',
    model: 'A5 Sportback 35 TDI S line',
    year: 2020,
    price: 31500,
    mileage: 76900,
    fuel: 'Gasóleo',
    transmission: 'Automática',
    powerHp: 163,
    color: 'Preto Mito',
    status: 'Disponível',
    featured: false,
    imageUrl: '/src/assets/images/car_audi_a3_1795788548723.jpg',
    description:
      'Elegância coupé de 5 portas com porta-bagagens amplo e acabamentos S line. Inclui estofos em pele e Alcantara, faróis Matrix LED, navegação MMI Plus, volante desportivo multifunções e duas chaves originais.',
    warrantyMonths: 18,
  },
  {
    seedId: 'seed-vw-golf-style',
    brand: 'Volkswagen',
    model: 'Golf 1.5 eTSI Style DSG',
    year: 2022,
    price: 24200,
    mileage: 39500,
    fuel: 'Híbrido',
    transmission: 'Automática',
    powerHp: 150,
    color: 'Prata Reflex',
    status: 'Disponível',
    featured: false,
    imageUrl: '/src/assets/images/car_vw_golf_1795788546462.jpg',
    description:
      'Tecnologia mild-hybrid com caixa automática DSG de 7 velocidades. Iluminação ambiente configurável, painel Digital Cockpit Pro, carregamento sem fios para smartphone, sensores 360° e livro de revisões completo.',
    warrantyMonths: 18,
  },
  {
    seedId: 'seed-vw-golf-life',
    brand: 'Volkswagen',
    model: 'Golf 2.0 TDI Life',
    year: 2020,
    price: 19950,
    mileage: 84300,
    fuel: 'Gasóleo',
    transmission: 'Manual',
    powerHp: 115,
    color: 'Branco Polar',
    status: 'Reservado',
    featured: false,
    imageUrl: '/src/assets/images/car_mercedes_a180d_1795788545505.jpg',
    description:
      'Motor 2.0 TDI de consumos muito contidos, ideal para estrada e uso diário. Entregue com revisão completa de filtros, óleo e travões, inspeção periódica válida e garantia sem limite de quilómetros.',
    warrantyMonths: 18,
  },
];

export function buildPreviewVehicles(): Vehicle[] {
  const now = Date.now();
  return INITIAL_SHOWROOM_SEEDS.map((seed, index) => ({
    id: seed.seedId,
    brand: seed.brand,
    model: seed.model,
    year: seed.year,
    price: seed.price,
    mileage: seed.mileage,
    fuel: seed.fuel,
    transmission: seed.transmission,
    powerHp: seed.powerHp,
    color: seed.color,
    status: seed.status,
    featured: seed.featured,
    imageUrl: seed.imageUrl,
    description: seed.description,
    warrantyMonths: seed.warrantyMonths,
    catalog: 'stand',
    createdBy: 'system',
    createdAtMs: now - index * 86400000,
    updatedAtMs: now - index * 86400000,
    isSeedPreview: true,
  }));
}
