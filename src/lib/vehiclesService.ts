import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { INITIAL_SHOWROOM_SEEDS } from '../data/showroomCatalog';
import {
  FUEL_OPTIONS,
  INQUIRY_LIMITS,
  INQUIRY_STATUS_OPTIONS,
  STATUS_OPTIONS,
  TRANSMISSION_OPTIONS,
  VEHICLE_LIMITS,
  type FuelType,
  type Inquiry,
  type InquiryFormInput,
  type InquiryStatus,
  type InquiryType,
  type TransmissionType,
  type Vehicle,
  type VehicleFormInput,
  type VehicleStatus,
} from '../types';

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(val) ? val : min);
  return Math.min(max, Math.max(min, n));
}

function clampNumber(val: number, min: number, max: number): number {
  const n = Number.isFinite(val) ? Math.round(val * 100) / 100 : min;
  return Math.min(max, Math.max(min, n));
}

function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (typeof ts === 'object' && ts !== null && 'seconds' in ts) {
    const seconds = Number((ts as { seconds: unknown }).seconds);
    if (Number.isFinite(seconds)) {
      return seconds * 1000;
    }
  }
  return Date.now();
}

function createSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function validateAndSanitizeVehicleInput(input: VehicleFormInput): VehicleFormInput {
  const brand = sanitizeString(input.brand, VEHICLE_LIMITS.brandMax);
  const model = sanitizeString(input.model, VEHICLE_LIMITS.modelMax);
  const color = sanitizeString(input.color, VEHICLE_LIMITS.colorMax);
  const imageUrl = sanitizeString(input.imageUrl, VEHICLE_LIMITS.imageUrlMax);
  const description = sanitizeString(input.description, VEHICLE_LIMITS.descriptionMax);

  if (!brand) {
    throw new Error('Indique a marca da viatura.');
  }
  if (!model) {
    throw new Error('Indique o modelo da viatura.');
  }
  if (!color) {
    throw new Error('Indique a cor da viatura.');
  }
  if (!imageUrl) {
    throw new Error('Selecione ou indique uma fotografia para a viatura.');
  }

  const fuel: FuelType = FUEL_OPTIONS.includes(input.fuel) ? input.fuel : 'Gasóleo';
  const transmission: TransmissionType = TRANSMISSION_OPTIONS.includes(input.transmission)
    ? input.transmission
    : 'Manual';
  const status: VehicleStatus = STATUS_OPTIONS.includes(input.status)
    ? input.status
    : 'Disponível';

  return {
    brand,
    model,
    year: clampInt(input.year, VEHICLE_LIMITS.yearMin, VEHICLE_LIMITS.yearMax),
    price: clampNumber(input.price, VEHICLE_LIMITS.priceMin, VEHICLE_LIMITS.priceMax),
    mileage: clampInt(input.mileage, VEHICLE_LIMITS.mileageMin, VEHICLE_LIMITS.mileageMax),
    fuel,
    transmission,
    powerHp: clampInt(input.powerHp, VEHICLE_LIMITS.powerHpMin, VEHICLE_LIMITS.powerHpMax),
    color,
    status,
    featured: Boolean(input.featured),
    imageUrl,
    description,
    warrantyMonths: clampInt(
      input.warrantyMonths,
      VEHICLE_LIMITS.warrantyMin,
      VEHICLE_LIMITS.warrantyMax
    ),
    catalog: input.catalog === 'retomas' ? 'retomas' : 'stand',
  };
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkStorefrontSeeded(): Promise<boolean> {
  const path = 'settings/storefront';
  try {
    const snap = await getDoc(doc(db, 'settings', 'storefront'));
    return snap.exists() && snap.data()?.seeded === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function seedInitialCatalogIfNeeded(adminUid: string): Promise<boolean> {
  const alreadySeeded = await checkStorefrontSeeded();
  if (alreadySeeded) {
    return false;
  }

  const batch = writeBatch(db);
  for (const item of INITIAL_SHOWROOM_SEEDS) {
    const vehicleRef = doc(db, 'vehicles', item.seedId);
    const clean = validateAndSanitizeVehicleInput({ ...item, catalog: 'stand' });
    batch.set(vehicleRef, {
      ...clean,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const settingsRef = doc(db, 'settings', 'storefront');
  batch.set(settingsRef, {
    seeded: true,
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'vehicles/seed');
  }
}

export function subscribeVehicles(
  onUpdate: (vehicles: Vehicle[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const vehiclesQuery = query(
    collection(db, 'vehicles'),
    where('status', 'in', ['Disponível', 'Reservado', 'Vendido'])
  );

  return onSnapshot(
    vehiclesQuery,
    (snapshot) => {
      const items: Vehicle[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          brand: String(data.brand ?? ''),
          model: String(data.model ?? ''),
          year: Number(data.year ?? 2020),
          price: Number(data.price ?? 0),
          mileage: Number(data.mileage ?? 0),
          fuel: (data.fuel as FuelType) ?? 'Gasóleo',
          transmission: (data.transmission as TransmissionType) ?? 'Manual',
          powerHp: Number(data.powerHp ?? 110),
          color: String(data.color ?? ''),
          status: (data.status as VehicleStatus) ?? 'Disponível',
          featured: Boolean(data.featured),
          imageUrl: String(data.imageUrl ?? ''),
          description: String(data.description ?? ''),
          warrantyMonths: Number(data.warrantyMonths ?? 18),
          catalog: data.catalog === 'retomas' ? 'retomas' : 'stand',
          createdBy: String(data.createdBy ?? ''),
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
        };
      });

      items.sort((a, b) => {
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return b.createdAtMs - a.createdAtMs;
      });

      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'vehicles');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createVehicle(input: VehicleFormInput, adminUid: string): Promise<string> {
  const clean = validateAndSanitizeVehicleInput(input);
  const id = createSafeDocId('car');
  const path = `vehicles/${id}`;

  try {
    await setDoc(doc(db, 'vehicles', id), {
      ...clean,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVehicle(id: string, input: VehicleFormInput): Promise<void> {
  const clean = validateAndSanitizeVehicleInput(input);
  const path = `vehicles/${id}`;

  try {
    await updateDoc(doc(db, 'vehicles', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVehicleStatus(id: string, status: VehicleStatus): Promise<void> {
  const safeStatus: VehicleStatus = STATUS_OPTIONS.includes(status) ? status : 'Disponível';
  const path = `vehicles/${id}`;

  try {
    await updateDoc(doc(db, 'vehicles', id), {
      status: safeStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVehicleFeatured(id: string, featured: boolean): Promise<void> {
  const path = `vehicles/${id}`;

  try {
    await updateDoc(doc(db, 'vehicles', id), {
      featured: Boolean(featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVehicle(id: string): Promise<void> {
  const path = `vehicles/${id}`;
  try {
    await deleteDoc(doc(db, 'vehicles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createInquiry(input: InquiryFormInput): Promise<string> {
  const name = sanitizeString(input.name, INQUIRY_LIMITS.nameMax);
  const phone = sanitizeString(input.phone, INQUIRY_LIMITS.phoneMax);
  const email = sanitizeString(input.email, INQUIRY_LIMITS.emailMax);
  const vehicleId = sanitizeString(input.vehicleId, INQUIRY_LIMITS.vehicleIdMax);
  const vehicleTitle = sanitizeString(input.vehicleTitle, INQUIRY_LIMITS.vehicleTitleMax);
  const tradeInDetails = sanitizeString(input.tradeInDetails, INQUIRY_LIMITS.tradeInDetailsMax);
  const message = sanitizeString(input.message, INQUIRY_LIMITS.messageMax);

  if (name.length < INQUIRY_LIMITS.nameMin) {
    throw new Error('Por favor, indique o seu nome.');
  }
  if (phone.length < INQUIRY_LIMITS.phoneMin) {
    throw new Error('Por favor, indique um contacto telefónico válido.');
  }
  if (message.length < INQUIRY_LIMITS.messageMin) {
    throw new Error('Por favor, escreva uma breve mensagem.');
  }

  const allowedTypes: InquiryType[] = ['Viatura', 'Retoma', 'Geral'];
  const inquiryType: InquiryType = allowedTypes.includes(input.inquiryType)
    ? input.inquiryType
    : 'Geral';

  const id = createSafeDocId('inq');
  const path = `inquiries/${id}`;

  try {
    await setDoc(doc(db, 'inquiries', id), {
      name,
      phone,
      email,
      inquiryType,
      vehicleId,
      vehicleTitle,
      tradeInDetails,
      message,
      status: 'Novo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeInquiries(
  onUpdate: (inquiries: Inquiry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'inquiries'),
    (snapshot) => {
      const list: Inquiry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          phone: String(data.phone ?? ''),
          email: String(data.email ?? ''),
          inquiryType: (data.inquiryType as InquiryType) ?? 'Geral',
          vehicleId: String(data.vehicleId ?? ''),
          vehicleTitle: String(data.vehicleTitle ?? ''),
          tradeInDetails: String(data.tradeInDetails ?? ''),
          message: String(data.message ?? ''),
          status: (data.status as InquiryStatus) ?? 'Novo',
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
        };
      });

      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const safeStatus: InquiryStatus = INQUIRY_STATUS_OPTIONS.includes(status) ? status : 'Novo';
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status: safeStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
