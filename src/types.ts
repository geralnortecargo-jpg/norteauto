export type FuelType =
  | 'Gasóleo'
  | 'Gasolina'
  | 'Híbrido'
  | 'Híbrido Plug-in'
  | 'Elétrico'
  | 'GPL'
  | 'GNC';

export type TransmissionType = 'Manual' | 'Automática';

export type VehicleStatus = 'Disponível' | 'Reservado' | 'Vendido';

export type VehicleCatalog = 'stand' | 'retomas';

export type InquiryType = 'Viatura' | 'Retoma' | 'Geral';

export type InquiryStatus = 'Novo' | 'Contactado' | 'Fechado';

export const FUEL_OPTIONS: FuelType[] = [
  'Gasóleo',
  'Gasolina',
  'Híbrido',
  'Híbrido Plug-in',
  'Elétrico',
  'GPL',
  'GNC',
];

export const TRANSMISSION_OPTIONS: TransmissionType[] = ['Manual', 'Automática'];

export const STATUS_OPTIONS: VehicleStatus[] = ['Disponível', 'Reservado', 'Vendido'];

export const INQUIRY_STATUS_OPTIONS: InquiryStatus[] = ['Novo', 'Contactado', 'Fechado'];

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VEHICLE_LIMITS = {
  brandMax: 60,
  modelMax: 100,
  yearMin: 1960,
  yearMax: 2030,
  priceMin: 100,
  priceMax: 2000000,
  mileageMin: 0,
  mileageMax: 2000000,
  powerHpMin: 20,
  powerHpMax: 2000,
  colorMax: 40,
  imageUrlMax: 500,
  descriptionMax: 1500,
  warrantyMin: 0,
  warrantyMax: 120,
} as const;

export const INQUIRY_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  phoneMin: 7,
  phoneMax: 30,
  emailMax: 160,
  vehicleIdMax: 128,
  vehicleTitleMax: 160,
  tradeInDetailsMax: 500,
  messageMin: 3,
  messageMax: 1200,
} as const;

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: FuelType;
  transmission: TransmissionType;
  powerHp: number;
  color: string;
  status: VehicleStatus;
  featured: boolean;
  imageUrl: string;
  description: string;
  warrantyMonths: number;
  catalog: VehicleCatalog;
  createdBy: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSeedPreview?: boolean;
}

export interface VehicleFormInput {
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: FuelType;
  transmission: TransmissionType;
  powerHp: number;
  color: string;
  status: VehicleStatus;
  featured: boolean;
  imageUrl: string;
  description: string;
  warrantyMonths: number;
  catalog: VehicleCatalog;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  inquiryType: InquiryType;
  vehicleId: string;
  vehicleTitle: string;
  tradeInDetails: string;
  message: string;
  status: InquiryStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface InquiryFormInput {
  name: string;
  phone: string;
  email: string;
  inquiryType: InquiryType;
  vehicleId: string;
  vehicleTitle: string;
  tradeInDetails: string;
  message: string;
}

export interface PresetImage {
  id: string;
  label: string;
  url: string;
}
