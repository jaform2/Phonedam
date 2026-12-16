import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminUserRecord,
  ImportAuditLogRecord,
  Phone,
} from '../types/phone';

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  if (cleaned.length >= 2 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `phone-${Date.now()}`;
}

function clampStr(value: unknown, maxLen: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : String(value ?? '').trim();
  const res = s || fallback;
  return res.slice(0, maxLen);
}

function timestampToMs(val: unknown): number | undefined {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    const sec = Number((val as { seconds: number }).seconds);
    if (Number.isFinite(sec)) return sec * 1000;
  }
  return undefined;
}

/**
 * Strips undefined values and enforces blueprint volumetric limits before Firestore writes.
 */
function buildFirestorePhonePayload(phone: Phone): Record<string, unknown> {
  const safeId = sanitizeFirestoreId(phone.id || `${phone.brand}-${phone.model}`);
  const safeSlug = clampStr(phone.slug || safeId, 140, safeId);
  const safeBrand = clampStr(phone.brand, 64, 'Other');
  const safeModel = clampStr(phone.model, 140, 'Unknown Model');

  const safeVariants =
    phone.variants.length > 0
      ? phone.variants.slice(0, 40).map((v, idx) => ({
          id: clampStr(v.id || `${safeId}-v${idx + 1}`, 128),
          ram: clampStr(v.ram, 32, 'Not verified'),
          storage: clampStr(v.storage, 32, 'Not verified'),
          colorId: clampStr(v.colorId, 64, 'default'),
          colorName: {
            en: clampStr(v.colorName?.en, 64, 'Standard'),
            bn: clampStr(v.colorName?.bn, 64, 'স্ট্যান্ডার্ড'),
          },
          modelNumber: clampStr(v.modelNumber, 64, 'Not verified'),
          official: {
            currentPriceBDT:
              v.official.verificationState === 'unverified'
                ? null
                : v.official.currentPriceBDT ?? null,
            previousPriceBDT: v.official.previousPriceBDT ?? null,
            launchPriceBDT: v.official.launchPriceBDT ?? null,
            status: v.official.status ?? 'Available',
            verificationState: v.official.verificationState ?? 'unverified',
            warrantyType: {
              en: clampStr(v.official.warrantyType?.en, 120, 'Not verified'),
              bn: clampStr(v.official.warrantyType?.bn, 120, 'যাচাইকৃত নয়'),
            },
            lastVerifiedDate: v.official.lastVerifiedDate || null,
            sourceName: clampStr(v.official.sourceName, 120, 'Unverified'),
            sourceUrl: clampStr(v.official.sourceUrl, 500, ''),
          },
          unofficial: {
            currentPriceBDT:
              v.unofficial.verificationState === 'unverified'
                ? null
                : v.unofficial.currentPriceBDT ?? null,
            previousPriceBDT: v.unofficial.previousPriceBDT ?? null,
            launchPriceBDT: v.unofficial.launchPriceBDT ?? null,
            status: v.unofficial.status ?? 'Available',
            verificationState: v.unofficial.verificationState ?? 'unverified',
            warrantyType: {
              en: clampStr(v.unofficial.warrantyType?.en, 120, 'Not verified'),
              bn: clampStr(v.unofficial.warrantyType?.bn, 120, 'যাচাইকৃত নয়'),
            },
            lastVerifiedDate: v.unofficial.lastVerifiedDate || null,
            sourceName: clampStr(v.unofficial.sourceName, 120, 'Unverified'),
            sourceUrl: clampStr(v.unofficial.sourceUrl, 500, ''),
          },
        }))
      : [
          {
            id: `${safeId}-default`,
            ram: 'Not verified',
            storage: 'Not verified',
            colorId: 'default',
            colorName: { en: 'Standard', bn: 'স্ট্যান্ডার্ড' },
            modelNumber: 'Not verified',
            official: {
              currentPriceBDT: null,
              previousPriceBDT: null,
              launchPriceBDT: null,
              status: 'Available',
              verificationState: 'unverified',
              warrantyType: { en: 'Not verified', bn: 'যাচাইকৃত নয়' },
              lastVerifiedDate: null,
              sourceName: 'Unverified',
              sourceUrl: '',
            },
            unofficial: {
              currentPriceBDT: null,
              previousPriceBDT: null,
              launchPriceBDT: null,
              status: 'Available',
              verificationState: 'unverified',
              warrantyType: { en: 'Not verified', bn: 'যাচাইকৃত নয়' },
              lastVerifiedDate: null,
              sourceName: 'Unverified',
              sourceUrl: '',
            },
          },
        ];

  const safeColors = phone.colors.slice(0, 20).map((c, idx) => ({
    id: clampStr(c.id || `color-${idx + 1}`, 64),
    name: {
      en: clampStr(c.name?.en, 64, 'Standard'),
      bn: clampStr(c.name?.bn, 64, 'স্ট্যান্ডার্ড'),
    },
    hex: clampStr(c.hex, 20, '#334155'),
    image: clampStr(c.image, 900, ''),
  }));

  const safeGallery = phone.gallery.slice(0, 24).map((g, idx) => {
    const item: Record<string, unknown> = {
      id: clampStr(g.id || `gal-${idx + 1}`, 64),
      view: g.view || 'back',
      label: {
        en: clampStr(g.label?.en, 80, 'Product View'),
        bn: clampStr(g.label?.bn, 80, 'ছবি'),
      },
      image: clampStr(g.image, 900, ''),
    };
    if (g.colorId) item.colorId = clampStr(g.colorId, 64);
    return item;
  });

  const payload: Record<string, unknown> = {
    id: safeId,
    slug: safeSlug.length >= 2 ? safeSlug : safeId,
    brand: safeBrand,
    model: safeModel,
    category: phone.category || 'Midrange',
    networkType: phone.networkType === '4G' ? '4G' : '5G',
    is5G: phone.networkType !== '4G',
    isFeatured: Boolean(phone.isFeatured),
    isLatest: Boolean(phone.isLatest),
    isDeleted: Boolean(phone.isDeleted),
    image: clampStr(phone.image, 1000, ''),
    gallery: safeGallery,
    basePriceBDT:
      typeof phone.basePriceBDT === 'number' && Number.isFinite(phone.basePriceBDT) && phone.basePriceBDT >= 0
        ? Math.round(phone.basePriceBDT)
        : null,
    priceNote: {
      en: clampStr(phone.priceNote?.en, 240, 'Bangladesh market reference'),
      bn: clampStr(phone.priceNote?.bn, 240, 'বাংলাদেশ বাজার রেফারেন্স'),
    },
    variants: safeVariants,
    colors: safeColors,
    highlights: {
      display: clampStr(phone.highlights?.display, 200, 'Not verified'),
      chipset: clampStr(phone.highlights?.chipset, 200, 'Not verified'),
      camera: clampStr(phone.highlights?.camera, 200, 'Not verified'),
      battery: clampStr(phone.highlights?.battery, 200, 'Not verified'),
    },
    ratings: {
      overall: Number(phone.ratings?.overall ?? 0) || 0,
      display: Number(phone.ratings?.display ?? 0) || 0,
      performance: Number(phone.ratings?.performance ?? 0) || 0,
      camera: Number(phone.ratings?.camera ?? 0) || 0,
      battery: Number(phone.ratings?.battery ?? 0) || 0,
      value: Number(phone.ratings?.value ?? 0) || 0,
      reviewCount: Math.max(0, Math.round(Number(phone.ratings?.reviewCount ?? 0) || 0)),
    },
    verdict: {
      en: clampStr(phone.verdict?.en, 1200, 'Pending editorial verification.'),
      bn: clampStr(phone.verdict?.bn, 1200, 'সম্পাদনা যাচাই প্রক্রিয়াধীন।'),
    },
    pros: phone.pros.slice(0, 15).map((item) => ({
      en: clampStr(item.en, 300, 'Not verified'),
      bn: clampStr(item.bn, 300, 'যাচাইকৃত নয়'),
    })),
    cons: phone.cons.slice(0, 15).map((item) => ({
      en: clampStr(item.en, 300, 'Not verified'),
      bn: clampStr(item.bn, 300, 'যাচাইকৃত নয়'),
    })),
    specs: phone.specs,
  };

  if (
    typeof phone.releaseYear === 'number' &&
    Number.isInteger(phone.releaseYear) &&
    phone.releaseYear >= 1995 &&
    phone.releaseYear <= 2035
  ) {
    payload.releaseYear = phone.releaseYear;
  }
  if (phone.era) payload.era = phone.era;
  if (phone.specVerificationState) {
    payload.specVerificationState = phone.specVerificationState;
  }
  if (phone.dataOrigin) payload.dataOrigin = phone.dataOrigin;

  return payload;
}

export function subscribePublicPhones(
  onUpdate: (records: Phone[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'phones';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const list: Phone[] = snapshot.docs.map((snap) => {
        const raw = snap.data() as Phone & {
          updatedAt?: unknown;
          createdAt?: unknown;
        };
        return {
          ...raw,
          id: snap.id,
          updatedAtMs: timestampToMs(raw.updatedAt) ?? timestampToMs(raw.createdAt),
        };
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function savePhoneToFirestore(phone: Phone): Promise<Phone> {
  const payload = buildFirestorePhonePayload(phone);
  const safeId = String(payload.id);
  const ref = doc(db, 'phones', safeId);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const updatePayload = { ...payload };
      delete updatePayload.id;
      await updateDoc(ref, {
        ...updatePayload,
        isDeleted: false,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ...(payload as unknown as Phone),
      id: safeId,
      isDeleted: false,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `phones/${safeId}`);
  }
}

export async function bulkSavePhonesToFirestore(
  phones: Phone[],
  existingFirestoreIds: ReadonlySet<string>,
  auditInfo: {
    sourceType: 'csv' | 'json';
    skippedDuplicatesCount: number;
    errorCount: number;
    performedByUid: string;
  }
): Promise<void> {
  const CHUNK_SIZE = 300;
  try {
    for (let i = 0; i < phones.length; i += CHUNK_SIZE) {
      const chunk = phones.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);

      for (const phone of chunk) {
        const payload = buildFirestorePhonePayload(phone);
        const safeId = String(payload.id);
        const ref = doc(db, 'phones', safeId);

        if (existingFirestoreIds.has(safeId)) {
          const updatePayload = { ...payload };
          delete updatePayload.id;
          batch.update(ref, {
            ...updatePayload,
            isDeleted: false,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            ...payload,
            isDeleted: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    }

    const totalVariants = phones.reduce((sum, p) => sum + p.variants.length, 0);
    const logId = `import-${Date.now()}`;
    await setDoc(doc(db, 'importLogs', logId), {
      id: logId,
      sourceType: auditInfo.sourceType,
      importedModelsCount: phones.length,
      importedVariantsCount: totalVariants,
      skippedDuplicatesCount: auditInfo.skippedDuplicatesCount,
      errorCount: auditInfo.errorCount,
      performedByUid: auditInfo.performedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'phones (bulk batch)');
  }
}

export async function deletePhoneFromFirestore(
  phone: Phone,
  isBuiltInDemo: boolean
): Promise<void> {
  const safeId = sanitizeFirestoreId(phone.id);
  const ref = doc(db, 'phones', safeId);
  try {
    if (isBuiltInDemo) {
      const payload = buildFirestorePhonePayload({ ...phone, isDeleted: true });
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const updatePayload = { ...payload };
        delete updatePayload.id;
        await updateDoc(ref, {
          ...updatePayload,
          isDeleted: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...payload,
          isDeleted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `phones/${safeId}`);
  }
}

export async function restoreDeletedPhoneInFirestore(phoneId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(phoneId);
  const ref = doc(db, 'phones', safeId);
  try {
    await updateDoc(ref, {
      isDeleted: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `phones/${safeId}`);
  }
}

export async function listAdminsFromFirestore(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => {
      const data = d.data() as AdminUserRecord & { createdAt?: unknown; updatedAt?: unknown };
      return {
        ...data,
        uid: d.id,
        createdAtMs: timestampToMs(data.createdAt),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminInFirestore(input: {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor';
  addedByUid: string;
}): Promise<void> {
  const safeUid = input.uid.trim();
  if (!VALID_ID_REGEX.test(safeUid) || safeUid.length < 4 || safeUid.length > 128) {
    throw new Error('Admin UID must be 4–128 alphanumeric/dash/underscore characters.');
  }
  const ref = doc(db, 'admins', safeUid);
  try {
    await setDoc(ref, {
      uid: safeUid,
      email: input.email.trim().toLowerCase().slice(0, 160),
      displayName: input.displayName.trim().slice(0, 100),
      role: input.role,
      addedBy: input.addedByUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${safeUid}`);
  }
}

export async function removeAdminInFirestore(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function listImportLogsFromFirestore(): Promise<ImportAuditLogRecord[]> {
  try {
    const q = query(collection(db, 'importLogs'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.slice(0, 20).map((d) => {
      const data = d.data() as ImportAuditLogRecord & { createdAt?: unknown };
      return {
        ...data,
        id: d.id,
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'importLogs');
  }
}
