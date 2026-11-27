import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AdminPanelView } from './components/AdminPanelView';
import { Header, type AppView } from './components/Header';
import { RetomasView } from './components/RetomasView';
import { StorefrontView } from './components/StorefrontView';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { buildPreviewVehicles } from './data/showroomCatalog';
import { auth } from './lib/firebase';
import { detectCatalog } from './lib/site';
import {
  checkIsAdmin,
  checkStorefrontSeeded,
  subscribeVehicles,
} from './lib/vehiclesService';
import type { Vehicle, VehicleCatalog } from './types';

export function App() {
  const [site] = useState<VehicleCatalog>(() => detectCatalog());
  const [currentView, setCurrentView] = useState<AppView>('storefront');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [firestoreVehicles, setFirestoreVehicles] = useState<Vehicle[]>([]);
  const [vehiclesLoaded, setVehiclesLoaded] = useState(false);
  const [catalogSeeded, setCatalogSeeded] = useState<boolean | null>(null);

  // Track Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Verify admin status whenever authenticated user changes
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    let active = true;
    setCheckingAdmin(true);
    void checkIsAdmin(user)
      .then((allowed) => {
        if (active) setIsAdmin(allowed);
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      })
      .finally(() => {
        if (active) setCheckingAdmin(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Check whether initial catalog has been seeded into Firestore
  useEffect(() => {
    let active = true;
    void checkStorefrontSeeded()
      .then((seeded) => {
        if (active) setCatalogSeeded(seeded);
      })
      .catch(() => {
        if (active) setCatalogSeeded(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  // Real-time subscription to public vehicle inventory
  useEffect(() => {
    const unsub = subscribeVehicles(
      (items) => {
        setFirestoreVehicles(items);
        setVehiclesLoaded(true);
        if (items.length > 0) {
          setCatalogSeeded(true);
        }
      },
      () => {
        setVehiclesLoaded(true);
      }
    );
    return () => unsub();
  }, []);

  // Until admin logs in for the first time and seeds Firestore, show curated showcase vehicles
  const standVehicles = useMemo(() => {
    const published = firestoreVehicles.filter((vehicle) => vehicle.catalog !== 'retomas');
    if (published.length > 0 || catalogSeeded === true) return published;
    return buildPreviewVehicles();
  }, [firestoreVehicles, catalogSeeded]);

  const retomasVehicles = useMemo(
    () => firestoreVehicles.filter((vehicle) => vehicle.catalog === 'retomas'),
    [firestoreVehicles]
  );

  const handleScrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#111113]">
      {!(site === 'retomas' && currentView === 'storefront') && (
        <Header
          currentView={currentView}
          onNavigateView={setCurrentView}
          onScrollToSection={handleScrollToSection}
        />
      )}

      <main className="flex-1">
        {currentView === 'storefront' ? (
          site === 'retomas' ? (
            <RetomasView
              vehicles={retomasVehicles}
              loading={!vehiclesLoaded && catalogSeeded === null}
              onSelectVehicle={setSelectedVehicle}
              onOpenAdmin={() => {
                setCurrentView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
            <StorefrontView
              vehicles={standVehicles}
              loading={!vehiclesLoaded && catalogSeeded === null}
              onSelectVehicle={setSelectedVehicle}
              onOpenAdmin={() => {
                setCurrentView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )
        ) : (
          <AdminPanelView
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            checkingAdmin={checkingAdmin}
            vehicles={firestoreVehicles}
            initialDesk={site}
            onBackToStorefront={() => {
              setCurrentView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <VehicleDetailModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}

export default App;
