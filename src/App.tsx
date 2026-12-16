import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
const AdminDashboardView = lazy(() => import('./components/admin/AdminDashboardView').then((m) => ({ default: m.AdminDashboardView })));
import { BrandStrip } from './components/BrandStrip';
import { CompareDock } from './components/CompareDock';
import { CompareView } from './components/CompareView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HomeSections } from './components/HomeSections';
import { Navbar } from './components/Navbar';
import { NewsAndGuidesView } from './components/NewsAndGuidesView';
import { PhoneCatalogView } from './components/PhoneCatalogView';
import { PhoneDetailView } from './components/PhoneDetailView';
import { ReviewsView } from './components/ReviewsView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { DEMO_PHONES, INITIAL_USER_REVIEWS } from './data/phones';
import {
  bulkSavePhonesToFirestore,
  deletePhoneFromFirestore,
  restoreDeletedPhoneInFirestore,
  savePhoneToFirestore,
  subscribePublicPhones,
} from './services/firestoreCatalog';
import { applyPriceOverrides, loadPriceOverrides, PriceOverride } from './services/priceOverrides';
import { CatalogFilters, Phone, UserReview, ViewRoute } from './types/phone';
import {
  clearImportedPhonesFromStorage,
  loadImportedPhonesFromStorage,
  saveImportedPhonesToStorage,
} from './utils/catalogStorage';
import { applySeo, brandPath, phoneJsonLd, phonePath, routePath, slugify } from './utils/seo';

const REVIEWS_STORAGE_KEY = 'phonedambd_user_reviews';

const INITIAL_FILTERS: CatalogFilters = {
  query: '',
  brand: '',
  brandGroup: '',
  letter: '',
  minPrice: null,
  maxPrice: null,
  channel: '',
  ram: '',
  storage: '',
  network: '',
  availability: '',
  era: '',
  category: '',
  sortBy: 'latest',
};

function parsePath(pathname: string): { route: ViewRoute; phoneSlug?: string; brandSlug?: string } {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const stripped = base && pathname.toLowerCase().startsWith(base.toLowerCase()) ? pathname.slice(base.length) || '/' : pathname;
  const path = stripped.toLowerCase().replace(/\/$/, '') || '/';
  if (path === '/admin') return { route: 'admin' };
  if (path === '/phones') return { route: 'phones' };
  if (path === '/compare') return { route: 'compare' };
  if (path === '/reviews') return { route: 'reviews' };
  if (path === '/news') return { route: 'news' };
  if (path === '/guides') return { route: 'guides' };
  const phone = path.match(/^\/phone\/(.+)-price-in-bangladesh$/);
  if (phone) return { route: 'detail', phoneSlug: phone[1] };
  const brand = path.match(/^\/brand\/(.+)-mobile-price-in-bangladesh$/);
  if (brand) return { route: 'phones', brandSlug: brand[1] };
  return { route: 'home' };
}

function resolveInitialRoute(): ViewRoute {
  if (typeof window === 'undefined') return 'home';
  if (window.location.hash.toLowerCase() === '#admin') return 'admin';
  return parsePath(window.location.pathname).route;
}

function AppContent() {
  const { user } = useAuth();
  const [route, setRoute] = useState<ViewRoute>(resolveInitialRoute);
  const [selectedPhoneId, setSelectedPhoneId] = useState<string>(() => { const s = typeof window !== 'undefined' ? parsePath(window.location.pathname).phoneSlug : undefined; return DEMO_PHONES.find((p) => p.slug === s || p.id === s)?.id ?? DEMO_PHONES[0].id; });
  const [compareIds, setCompareIds] = useState<string[]>([
    'samsung-galaxy-a55-5g',
    'xiaomi-redmi-note-14-pro',
  ]);
  const [homeBrandFilter, setHomeBrandFilter] = useState<string>('');
  const [filters, setFilters] = useState<CatalogFilters>(() => { if (typeof window === 'undefined') return INITIAL_FILTERS; const parsed = parsePath(window.location.pathname); const brand = parsed.brandSlug ? DEMO_PHONES.find((p) => slugify(p.brand) === parsed.brandSlug)?.brand ?? '' : ''; const q = new URLSearchParams(window.location.search).get('q') ?? ''; return { ...INITIAL_FILTERS, brand, query: q }; });

  // Sync URL hash for #admin route navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash.toLowerCase() === '#admin') {
        setRoute('admin');
      } else if (route === 'admin' && window.location.hash === '') {
        setRoute('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [route]);

  useEffect(() => {
    const onPop = () => {
      const parsed = parsePath(window.location.pathname);
      setRoute(parsed.route);
      if (parsed.phoneSlug) {
        const found = DEMO_PHONES.find((p) => p.slug === parsed.phoneSlug || p.id === parsed.phoneSlug);
        if (found) setSelectedPhoneId(found.id);
      }
      if (parsed.brandSlug) {
        const brand = DEMO_PHONES.find((p) => slugify(p.brand) === parsed.brandSlug)?.brand ?? '';
        setFilters({ ...INITIAL_FILTERS, brand });
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Persistent local IndexedDB imports (preserved from catalog system)
  const [importedPhones, setImportedPhones] = useState<Phone[]>([]);
  const storageHydratedRef = useRef(false);

  useEffect(() => {
    let active = true;
    loadImportedPhonesFromStorage()
      .then((stored) => {
        if (!active) return;
        if (stored.length > 0) {
          setImportedPhones(stored);
        }
      })
      .finally(() => {
        storageHydratedRef.current = true;
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageHydratedRef.current) return;
    void saveImportedPhonesToStorage(importedPhones);
  }, [importedPhones]);

  // Persistent Cloud Firestore catalog records
  const [firestorePhones, setFirestorePhones] = useState<Phone[]>([]);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  useEffect(() => {
    const unsubscribe = subscribePublicPhones(
      (records) => setFirestorePhones(records),
      (err) => setFirestoreError(err)
    );
    return () => unsubscribe();
  }, []);

  if (firestoreError) {
    throw firestoreError;
  }

  const demoIdSet = useMemo(() => new Set(DEMO_PHONES.map((p) => p.id)), []);
  const firestoreIdSet = useMemo(
    () => new Set(firestorePhones.filter((p) => !p.isDeleted).map((p) => p.id)),
    [firestorePhones]
  );

  const deletedDemoPhones = useMemo(
    () => firestorePhones.filter((p) => p.isDeleted && demoIdSet.has(p.id)),
    [firestorePhones, demoIdSet]
  );

  const [priceOverrides, setPriceOverrides] = useState<Record<string, PriceOverride>>({});
  useEffect(() => {
    let active = true;
    loadPriceOverrides().then((o) => { if (active) setPriceOverrides(o); });
    return () => { active = false; };
  }, []);

  const catalogPhones = useMemo(() => {
    const byId = new Map<string, Phone>();
    for (const phone of DEMO_PHONES) {
      byId.set(phone.id, {
        ...phone,
        dataOrigin: phone.dataOrigin ?? 'sample_demo',
      });
    }

    for (const custom of importedPhones) {
      const existing = byId.get(custom.id);
      if (existing) {
        byId.set(custom.id, {
          ...custom,
          image: custom.image || existing.image,
          gallery: custom.gallery.length > 0 ? custom.gallery : existing.gallery,
          colors: custom.colors.length > 0 ? custom.colors : existing.colors,
        });
      } else {
        byId.set(custom.id, custom);
      }
    }

    for (const dbPhone of firestorePhones) {
      if (dbPhone.isDeleted) {
        byId.delete(dbPhone.id);
        continue;
      }
      const existing = byId.get(dbPhone.id);
      if (existing) {
        byId.set(dbPhone.id, {
          ...dbPhone,
          image: dbPhone.image || existing.image,
          gallery: dbPhone.gallery.length > 0 ? dbPhone.gallery : existing.gallery,
          colors: dbPhone.colors.length > 0 ? dbPhone.colors : existing.colors,
        });
      } else {
        byId.set(dbPhone.id, dbPhone);
      }
    }

    return applyPriceOverrides(Array.from(byId.values()), priceOverrides);
  }, [importedPhones, firestorePhones, priceOverrides]);

  const [userReviews, setUserReviews] = useState<UserReview[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as UserReview[];
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_USER_REVIEWS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(userReviews));
    } catch {
      // Ignore storage errors
    }
  }, [userReviews]);

  const navigateTo = (nextRoute: ViewRoute, pathOverride?: string) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const logicalPath = pathOverride ?? routePath(nextRoute);
      const base = import.meta.env.BASE_URL.replace(/\/$/, '');
      const path = `${base}${logicalPath === '/' ? '/' : logicalPath}`;
      if (window.location.pathname !== path) window.history.pushState(null, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPhone = (phoneId: string) => {
    setSelectedPhoneId(phoneId);
    const phone = catalogPhones.find((p) => p.id === phoneId);
    navigateTo('detail', phone ? phonePath(phone) : undefined);
  };

  const handleSearchSubmit = (query: string) => {
    setFilters((prev) => ({ ...prev, query }));
    navigateTo('phones');
  };

  const handleQuickBudget = (minPrice: number | null, maxPrice: number | null) => {
    setFilters({
      ...INITIAL_FILTERS,
      minPrice,
      maxPrice,
      sortBy: 'price-asc',
    });
    navigateTo('phones');
  };

  const handleBrandClickFromHome = (brand: string) => {
    setHomeBrandFilter((prev) => (prev === brand ? '' : brand));
  };

  const handleToggleCompare = (phoneId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(phoneId)) {
        return prev.filter((id) => id !== phoneId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), phoneId];
      }
      return [...prev, phoneId];
    });
  };

  const handleSetCompareSlot = (slotIndex: number, phoneId: string) => {
    setCompareIds((prev) => {
      const copy = [...prev];
      if (!phoneId) {
        copy.splice(slotIndex, 1);
        return copy;
      }
      const existingIdx = copy.indexOf(phoneId);
      if (existingIdx !== -1 && existingIdx !== slotIndex) {
        copy.splice(existingIdx, 1);
      }
      copy[slotIndex] = phoneId;
      return copy.filter(Boolean).slice(0, 3);
    });
  };

  const handleQuickComparePair = (phoneA: string, phoneB: string) => {
    setCompareIds([phoneA, phoneB]);
    navigateTo('compare');
  };

  const handleAddUserReview = (review: Omit<UserReview, 'id' | 'createdAt'>) => {
    const newItem: UserReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUserReviews((prev) => [newItem, ...prev]);
  };

  const handleImportPhones = (incoming: Phone[]) => {
    setImportedPhones((prev) => {
      const map = new Map<string, Phone>();
      for (const p of prev) map.set(p.id, p);
      for (const p of incoming) map.set(p.id, p);
      return Array.from(map.values());
    });
  };

  const handleResetCatalog = () => {
    setImportedPhones([]);
    void clearImportedPhonesFromStorage();
  };

  const handleOpenBrandCatalog = (brand: string) => {
    setFilters({
      ...INITIAL_FILTERS,
      brand,
    });
    navigateTo('phones', brandPath(brand));
  };

  // Admin Firestore handlers
  const handleAdminSavePhone = async (phone: Phone) => {
    await savePhoneToFirestore(phone);
  };

  const handleAdminDeletePhone = async (phone: Phone) => {
    await deletePhoneFromFirestore(phone, demoIdSet.has(phone.id));
  };

  const handleAdminRestoreDemo = async (phoneId: string) => {
    await restoreDeletedPhoneInFirestore(phoneId);
  };

  const handleAdminBulkCommit = async (
    batchPhones: Phone[],
    meta: {
      sourceType: 'csv' | 'json';
      skippedDuplicatesCount: number;
      errorCount: number;
    }
  ) => {
    if (!user) return;
    const allExistingFirestoreIds = new Set(firestorePhones.map((p) => p.id));
    await bulkSavePhonesToFirestore(batchPhones, allExistingFirestoreIds, {
      ...meta,
      performedByUid: user.uid,
    });
  };

  const activePhone =
    catalogPhones.find((p) => p.id === selectedPhoneId) ?? catalogPhones[0];

  const comparePhones = compareIds
    .map((id) => catalogPhones.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  useEffect(() => {
    if (route === 'detail' && activePhone) {
      const name = `${activePhone.brand} ${activePhone.model}`;
      applySeo({
        title: `${name} Price in Bangladesh 2026, Full Specs | PhoneDam BD`,
        description: `${name} price in Bangladesh, official and unofficial price, full specifications, camera, battery and comparison on PhoneDam BD.`,
        path: phonePath(activePhone), image: activePhone.image, jsonLd: phoneJsonLd(activePhone),
      });
    } else if (route === 'phones' && filters.brand) {
      applySeo({
        title: `${filters.brand} Mobile Price in Bangladesh 2026 | PhoneDam BD`,
        description: `All ${filters.brand} mobile phones with latest price in Bangladesh, specifications, filters and comparisons.`,
        path: brandPath(filters.brand),
      });
    } else {
      const titles: Record<string, string> = {
        home: 'PhoneDam BD — Mobile Phone Prices & Specifications in Bangladesh',
        phones: 'All Mobile Phones Price in Bangladesh 2026 | PhoneDam BD',
        compare: 'Compare Mobile Phones in Bangladesh | PhoneDam BD',
        reviews: 'Mobile Phone Reviews in Bangladesh | PhoneDam BD',
        news: 'Mobile News Bangladesh | PhoneDam BD',
        guides: 'Mobile Buying Guides Bangladesh | PhoneDam BD',
        admin: 'Admin | PhoneDam BD',
      };
      applySeo({ title: titles[route] ?? titles.home, description: 'Mobile phone prices, full specifications, comparisons, reviews and buying guides in Bangladesh in Bangla and English.', path: routePath(route) });
    }
  }, [route, activePhone, filters.brand]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeRoute={route}
        compareCount={compareIds.length}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        {route === 'home' && (
          <>
            <HeroSection
              phones={catalogPhones}
              onSearchSubmit={handleSearchSubmit}
              onQuickBudget={handleQuickBudget}
              onSelectPhone={handleSelectPhone}
              onNavigate={navigateTo}
            />
            <BrandStrip
              phones={catalogPhones}
              selectedBrand={homeBrandFilter}
              onSelectBrand={handleBrandClickFromHome}
              onOpenCatalogForBrand={handleOpenBrandCatalog}
            />
            <HomeSections
              phones={catalogPhones}
              selectedBrand={homeBrandFilter}
              compareIds={compareIds}
              onSelectPhone={handleSelectPhone}
              onToggleCompare={handleToggleCompare}
              onQuickComparePair={handleQuickComparePair}
              onNavigate={navigateTo}
            />
          </>
        )}

        {route === 'phones' && (
          <PhoneCatalogView
            phones={catalogPhones}
            filters={filters}
            compareIds={compareIds}
            hasCustomImports={importedPhones.length > 0}
            onChangeFilters={setFilters}
            onSelectPhone={handleSelectPhone}
            onToggleCompare={handleToggleCompare}
            onImportPhones={handleImportPhones}
            onResetCatalog={handleResetCatalog}
          />
        )}

        {route === 'detail' && activePhone && (
          <PhoneDetailView
            key={activePhone.id}
            phone={activePhone}
            allPhones={catalogPhones}
            compareIds={compareIds}
            userReviews={userReviews}
            onBack={() => navigateTo('phones')}
            onSelectPhone={handleSelectPhone}
            onToggleCompare={handleToggleCompare}
            onGoToCompare={() => navigateTo('compare')}
            onAddUserReview={handleAddUserReview}
          />
        )}

        {route === 'compare' && (
          <CompareView
            allPhones={catalogPhones}
            compareIds={compareIds}
            onSetSlotPhone={handleSetCompareSlot}
            onRemoveSlot={(id) =>
              setCompareIds((prev) => prev.filter((item) => item !== id))
            }
            onClearAll={() => setCompareIds([])}
            onSelectPhone={handleSelectPhone}
          />
        )}

        {route === 'reviews' && (
          <ReviewsView phones={catalogPhones} onSelectPhone={handleSelectPhone} />
        )}

        {route === 'news' && <NewsAndGuidesView key="news-tab" initialTab="news" />}
        {route === 'guides' && <NewsAndGuidesView key="guides-tab" initialTab="guides" />}

        {route === 'admin' && (
          <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
          <AdminDashboardView
            phones={catalogPhones}
            deletedDemoPhones={deletedDemoPhones}
            firestoreIds={firestoreIdSet}
            onSavePhone={handleAdminSavePhone}
            onDeletePhone={handleAdminDeletePhone}
            onRestoreDemoPhone={handleAdminRestoreDemo}
            onBulkCommitToFirestore={handleAdminBulkCommit}
            onExitAdmin={() => navigateTo('home')}
          />
          </Suspense>
        )}
      </main>

      <Footer onNavigate={navigateTo} onQuickBudget={handleQuickBudget} />

      {route !== 'compare' && route !== 'admin' && (
        <CompareDock
          selectedPhones={comparePhones}
          onRemove={(id) =>
            setCompareIds((prev) => prev.filter((item) => item !== id))
          }
          onClear={() => setCompareIds([])}
          onOpenCompare={() => navigateTo('compare')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
