import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SUPPORTED_BRANDS, normalizeBrandName } from '../../data/brands';
import {
  AvailabilityStatus,
  Phone,
  PhoneColor,
  PhoneEra,
  PhoneGalleryItem,
  PhoneVariant,
  PriceVerificationState,
  SpecVerificationState,
} from '../../types/phone';
import { sanitizeFirestoreId } from '../../services/firestoreCatalog';

interface AdminPhoneFormTabProps {
  initialPhone: Phone | null;
  onSavePhone: (phone: Phone) => Promise<void>;
  onResetToNew: () => void;
}

const NOT_VERIFIED_EN = 'Not verified';
const NOT_VERIFIED_BN = 'যাচাইকৃত নয়';

function isValidImageOrAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSourceUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createEmptyVariant(index: number): PhoneVariant {
  return {
    id: `variant-${Date.now()}-${index}`,
    ram: '8GB',
    storage: '128GB',
    colorId: 'default-black',
    colorName: { en: 'Black', bn: 'কালো' },
    modelNumber: '',
    official: {
      currentPriceBDT: null,
      previousPriceBDT: null,
      launchPriceBDT: null,
      status: 'Available',
      verificationState: 'unverified',
      warrantyType: { en: NOT_VERIFIED_EN, bn: NOT_VERIFIED_BN },
      lastVerifiedDate: null,
      sourceName: '',
      sourceUrl: '',
    },
    unofficial: {
      currentPriceBDT: null,
      previousPriceBDT: null,
      launchPriceBDT: null,
      status: 'Available',
      verificationState: 'unverified',
      warrantyType: { en: NOT_VERIFIED_EN, bn: NOT_VERIFIED_BN },
      lastVerifiedDate: null,
      sourceName: '',
      sourceUrl: '',
    },
  };
}

export const AdminPhoneFormTab: React.FC<AdminPhoneFormTabProps> = ({
  initialPhone,
  onSavePhone,
  onResetToNew,
}) => {
  const { t } = useLanguage();

  // Basic metadata
  const [phoneId, setPhoneId] = useState('');
  const [brandChoice, setBrandChoice] = useState<string>('Samsung');
  const [customBrand, setCustomBrand] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<Phone['category']>('Midrange');
  const [networkType, setNetworkType] = useState<'4G' | '5G'>('5G');
  const [releaseYear, setReleaseYear] = useState<string>('2026');
  const [launchDateEn, setLaunchDateEn] = useState('');
  const [launchDateBn, setLaunchDateBn] = useState('');
  const [era, setEra] = useState<PhoneEra>('New Release');
  const [dataOrigin, setDataOrigin] = useState<'verified' | 'sample_demo' | 'unverified'>('verified');
  const [specVerificationState, setSpecVerificationState] =
    useState<SpecVerificationState>('verified_reference');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isLatest, setIsLatest] = useState(true);

  // Images (Front / Back / Side / Camera)
  const [frontImageUrl, setFrontImageUrl] = useState('');
  const [backImageUrl, setBackImageUrl] = useState('');
  const [sideImageUrl, setSideImageUrl] = useState('');
  const [cameraImageUrl, setCameraImageUrl] = useState('');

  // Colors & Variants
  const [colors, setColors] = useState<PhoneColor[]>([
    {
      id: 'default-black',
      name: { en: 'Black', bn: 'কালো' },
      hex: '#1E293B',
      image: '',
    },
  ]);
  const [variants, setVariants] = useState<PhoneVariant[]>([createEmptyVariant(1)]);

  // Highlights & Specifications (defaulting omitted specs to Not verified)
  const [hlDisplay, setHlDisplay] = useState('');
  const [hlChipset, setHlChipset] = useState('');
  const [hlCamera, setHlCamera] = useState('');
  const [hlBattery, setHlBattery] = useState('');

  const [specNetwork, setSpecNetwork] = useState('');
  const [specDimensions, setSpecDimensions] = useState('');
  const [specWeight, setSpecWeight] = useState('');
  const [specBuild, setSpecBuild] = useState('');
  const [specSim, setSpecSim] = useState('');
  const [specWater, setSpecWater] = useState('');
  const [specDisplayType, setSpecDisplayType] = useState('');
  const [specDisplaySize, setSpecDisplaySize] = useState('');
  const [specResolution, setSpecResolution] = useState('');
  const [specRefreshRate, setSpecRefreshRate] = useState('');
  const [specProtection, setSpecProtection] = useState('');
  const [specOs, setSpecOs] = useState('');
  const [specChipset, setSpecChipset] = useState('');
  const [specCpu, setSpecCpu] = useState('');
  const [specGpu, setSpecGpu] = useState('');
  const [specCardSlot, setSpecCardSlot] = useState('');
  const [specInternal, setSpecInternal] = useState('');
  const [specMainCamera, setSpecMainCamera] = useState('');
  const [specMainVideo, setSpecMainVideo] = useState('');
  const [specSelfieCamera, setSpecSelfieCamera] = useState('');
  const [specSelfieVideo, setSpecSelfieVideo] = useState('');
  const [specLoudspeaker, setSpecLoudspeaker] = useState('');
  const [specJack, setSpecJack] = useState('');
  const [specWlan, setSpecWlan] = useState('');
  const [specBluetooth, setSpecBluetooth] = useState('');
  const [specNfc, setSpecNfc] = useState('');
  const [specUsb, setSpecUsb] = useState('');
  const [specSensors, setSpecSensors] = useState('');
  const [specBattery, setSpecBattery] = useState('');
  const [specCharging, setSpecCharging] = useState('');
  const [verdictEn, setVerdictEn] = useState('');
  const [verdictBn, setVerdictBn] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!initialPhone) {
      setPhoneId('');
      setBrandChoice('Samsung');
      setCustomBrand('');
      setModel('');
      setCategory('Midrange');
      setNetworkType('5G');
      setReleaseYear('2026');
      setLaunchDateEn('');
      setLaunchDateBn('');
      setEra('New Release');
      setDataOrigin('verified');
      setSpecVerificationState('verified_reference');
      setIsFeatured(false);
      setIsLatest(true);
      setFrontImageUrl('');
      setBackImageUrl('');
      setSideImageUrl('');
      setCameraImageUrl('');
      setColors([
        {
          id: 'default-black',
          name: { en: 'Black', bn: 'কালো' },
          hex: '#1E293B',
          image: '',
        },
      ]);
      setVariants([createEmptyVariant(1)]);
      setHlDisplay('');
      setHlChipset('');
      setHlCamera('');
      setHlBattery('');
      setSpecNetwork('');
      setSpecDimensions('');
      setSpecWeight('');
      setSpecBuild('');
      setSpecSim('');
      setSpecWater('');
      setSpecDisplayType('');
      setSpecDisplaySize('');
      setSpecResolution('');
      setSpecRefreshRate('');
      setSpecProtection('');
      setSpecOs('');
      setSpecChipset('');
      setSpecCpu('');
      setSpecGpu('');
      setSpecCardSlot('');
      setSpecInternal('');
      setSpecMainCamera('');
      setSpecMainVideo('');
      setSpecSelfieCamera('');
      setSpecSelfieVideo('');
      setSpecLoudspeaker('');
      setSpecJack('');
      setSpecWlan('');
      setSpecBluetooth('');
      setSpecNfc('');
      setSpecUsb('');
      setSpecSensors('');
      setSpecBattery('');
      setSpecCharging('');
      setVerdictEn('');
      setVerdictBn('');
      return;
    }

    setPhoneId(initialPhone.id);
    const knownBrand = (SUPPORTED_BRANDS as readonly string[]).includes(initialPhone.brand);
    setBrandChoice(knownBrand ? initialPhone.brand : 'Other');
    setCustomBrand(knownBrand ? '' : initialPhone.brand);
    setModel(initialPhone.model);
    setCategory(initialPhone.category);
    setNetworkType(initialPhone.networkType);
    setReleaseYear(initialPhone.releaseYear ? String(initialPhone.releaseYear) : '');
    setLaunchDateEn(initialPhone.specs.launchDate.en);
    setLaunchDateBn(initialPhone.specs.launchDate.bn);
    setEra(initialPhone.era ?? 'Current');
    setDataOrigin(
      initialPhone.dataOrigin ??
        (initialPhone.specVerificationState === 'verified_reference'
          ? 'verified'
          : initialPhone.specVerificationState === 'unverified'
            ? 'unverified'
            : 'sample_demo')
    );
    setSpecVerificationState(initialPhone.specVerificationState ?? 'sample_demo');
    setIsFeatured(initialPhone.isFeatured);
    setIsLatest(initialPhone.isLatest);

    const findView = (v: PhoneGalleryItem['view']) =>
      initialPhone.gallery.find((g) => g.view === v)?.image || '';
    setFrontImageUrl(findView('front'));
    setBackImageUrl(findView('back') || initialPhone.image || '');
    setSideImageUrl(findView('side'));
    setCameraImageUrl(findView('camera'));

    setColors(
      initialPhone.colors.length > 0
        ? initialPhone.colors
        : [
            {
              id: 'default-black',
              name: { en: 'Black', bn: 'কালো' },
              hex: '#1E293B',
              image: initialPhone.image || '',
            },
          ]
    );
    setVariants(
      initialPhone.variants.length > 0
        ? initialPhone.variants
        : [createEmptyVariant(1)]
    );

    setHlDisplay(initialPhone.highlights.display);
    setHlChipset(initialPhone.highlights.chipset);
    setHlCamera(initialPhone.highlights.camera);
    setHlBattery(initialPhone.highlights.battery);
    setSpecNetwork(initialPhone.specs.network.en);
    setSpecDimensions(initialPhone.specs.dimensions);
    setSpecWeight(initialPhone.specs.weight);
    setSpecBuild(initialPhone.specs.build.en);
    setSpecSim(initialPhone.specs.sim.en);
    setSpecWater(initialPhone.specs.waterResistance.en);
    setSpecDisplayType(initialPhone.specs.displayType.en);
    setSpecDisplaySize(initialPhone.specs.displaySize);
    setSpecResolution(initialPhone.specs.resolution);
    setSpecRefreshRate(initialPhone.specs.refreshRate);
    setSpecProtection(initialPhone.specs.protection);
    setSpecOs(initialPhone.specs.os.en);
    setSpecChipset(initialPhone.specs.chipset);
    setSpecCpu(initialPhone.specs.cpu);
    setSpecGpu(initialPhone.specs.gpu);
    setSpecCardSlot(initialPhone.specs.cardSlot.en);
    setSpecInternal(initialPhone.specs.internalStorage);
    setSpecMainCamera(initialPhone.specs.mainCamera.en);
    setSpecMainVideo(initialPhone.specs.mainVideo);
    setSpecSelfieCamera(initialPhone.specs.selfieCamera.en);
    setSpecSelfieVideo(initialPhone.specs.selfieVideo);
    setSpecLoudspeaker(initialPhone.specs.loudspeaker.en);
    setSpecJack(initialPhone.specs.jack35mm.en);
    setSpecWlan(initialPhone.specs.wlan);
    setSpecBluetooth(initialPhone.specs.bluetooth);
    setSpecNfc(initialPhone.specs.nfc.en);
    setSpecUsb(initialPhone.specs.usb);
    setSpecSensors(initialPhone.specs.sensors.en);
    setSpecBattery(initialPhone.specs.batteryCapacity);
    setSpecCharging(initialPhone.specs.charging.en);
    setVerdictEn(initialPhone.verdict.en);
    setVerdictBn(initialPhone.verdict.bn);
  }, [initialPhone]);

  const updateVariant = (idx: number, patch: Partial<PhoneVariant>) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const updateVariantChannel = (
    idx: number,
    channel: 'official' | 'unofficial',
    patch: Partial<PhoneVariant['official']>
  ) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === idx ? { ...v, [channel]: { ...v[channel], ...patch } } : v
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const resolvedBrand =
      brandChoice === 'Other' && customBrand.trim()
        ? normalizeBrandName(customBrand)
        : brandChoice;

    if (!resolvedBrand.trim() || !model.trim()) {
      setErrorMsg(t.admin.form.validationMissingBrandModel);
      return;
    }

    const imageUrlsToCheck = [
      frontImageUrl,
      backImageUrl,
      sideImageUrl,
      cameraImageUrl,
      ...colors.map((c) => c.image),
    ];
    if (imageUrlsToCheck.some((u) => !isValidImageOrAssetUrl(u))) {
      setErrorMsg(t.admin.form.validationInvalidUrl);
      return;
    }
    if (
      variants.some(
        (v) =>
          !isValidSourceUrl(v.official.sourceUrl) ||
          !isValidSourceUrl(v.unofficial.sourceUrl)
      )
    ) {
      setErrorMsg(t.admin.form.validationInvalidUrl);
      return;
    }

    const safeId = sanitizeFirestoreId(
      phoneId.trim() || `${resolvedBrand}-${model}`
    );

    const gallery: PhoneGalleryItem[] = [];
    if (backImageUrl.trim()) {
      gallery.push({
        id: `${safeId}-back`,
        view: 'back',
        label: { en: 'Back View', bn: 'পিছনের দিক' },
        image: backImageUrl.trim(),
        colorId: colors[0]?.id,
      });
    }
    if (frontImageUrl.trim()) {
      gallery.push({
        id: `${safeId}-front`,
        view: 'front',
        label: { en: 'Front View', bn: 'সামনের দিক' },
        image: frontImageUrl.trim(),
      });
    }
    if (sideImageUrl.trim()) {
      gallery.push({
        id: `${safeId}-side`,
        view: 'side',
        label: { en: 'Side Profile', bn: 'সাইড ভিউ' },
        image: sideImageUrl.trim(),
      });
    }
    if (cameraImageUrl.trim()) {
      gallery.push({
        id: `${safeId}-camera`,
        view: 'camera',
        label: { en: 'Camera Module', bn: 'ক্যামেরা মডিউল' },
        image: cameraImageUrl.trim(),
      });
    }

    const primaryImage =
      backImageUrl.trim() ||
      frontImageUrl.trim() ||
      colors.find((c) => c.image.trim())?.image.trim() ||
      '';

    const cleanColors = colors
      .map((c, idx) => ({
        ...c,
        id: sanitizeFirestoreId(c.id || c.name.en || `color-${idx + 1}`),
        image: c.image.trim() || primaryImage,
      }))
      .filter((c) => c.name.en.trim() || c.image);

    const knownPrices = variants
      .flatMap((v) => [
        v.official.verificationState !== 'unverified' ? v.official.currentPriceBDT : null,
        v.unofficial.verificationState !== 'unverified'
          ? v.unofficial.currentPriceBDT
          : null,
      ])
      .filter((n): n is number => typeof n === 'number' && n > 0);

    const loc = (enVal: string, bnVal?: string) => {
      const cleanEn = enVal.trim() || NOT_VERIFIED_EN;
      const cleanBn = bnVal?.trim() || (enVal.trim() ? enVal.trim() : NOT_VERIFIED_BN);
      return { en: cleanEn, bn: cleanBn };
    };

    const parsedYear = Number(releaseYear);
    const validYear =
      Number.isInteger(parsedYear) && parsedYear >= 1995 && parsedYear <= 2035
        ? parsedYear
        : undefined;

    const payload: Phone = {
      id: safeId,
      slug: initialPhone?.slug || safeId,
      brand: resolvedBrand,
      model: model.trim(),
      category,
      releaseYear: validYear,
      era,
      specVerificationState,
      dataOrigin,
      networkType,
      is5G: networkType === '5G',
      isFeatured,
      isLatest,
      image: primaryImage,
      gallery,
      basePriceBDT: knownPrices.length > 0 ? Math.min(...knownPrices) : null,
      priceNote:
        dataOrigin === 'verified'
          ? {
              en: 'Verified Bangladesh market record (BDT)',
              bn: 'যাচাইকৃত বাংলাদেশ বাজার মূল্য (টাকা)',
            }
          : dataOrigin === 'sample_demo'
            ? {
                en: 'Sample demo catalog pricing (BDT)',
                bn: 'নমুনা ডেমো ক্যাটালগ মূল্য (টাকা)',
              }
            : {
                en: 'Unverified Bangladesh market entry',
                bn: 'অযাচাইকৃত বাংলাদেশ বাজার তথ্য',
              },
      variants: variants.map((v, idx) => {
        const linkedColor =
          cleanColors.find((c) => c.id === v.colorId) ?? cleanColors[0];
        return {
          ...v,
          id: sanitizeFirestoreId(
            v.id || `${safeId}-${v.ram}-${v.storage}-${idx + 1}`
          ),
          ram: v.ram.trim() || NOT_VERIFIED_EN,
          storage: v.storage.trim() || NOT_VERIFIED_EN,
          modelNumber: v.modelNumber.trim() || NOT_VERIFIED_EN,
          colorId: linkedColor?.id || v.colorId || 'default',
          colorName: linkedColor?.name || v.colorName,
          official: {
            ...v.official,
            currentPriceBDT:
              v.official.verificationState === 'unverified'
                ? null
                : v.official.currentPriceBDT,
          },
          unofficial: {
            ...v.unofficial,
            currentPriceBDT:
              v.unofficial.verificationState === 'unverified'
                ? null
                : v.unofficial.currentPriceBDT,
          },
        };
      }),
      colors: cleanColors,
      highlights: {
        display: hlDisplay.trim() || specDisplaySize.trim() || NOT_VERIFIED_EN,
        chipset: hlChipset.trim() || specChipset.trim() || NOT_VERIFIED_EN,
        camera: hlCamera.trim() || specMainCamera.trim() || NOT_VERIFIED_EN,
        battery: hlBattery.trim() || specBattery.trim() || NOT_VERIFIED_EN,
      },
      ratings: initialPhone?.ratings ?? {
        overall: 4.0,
        display: 4.0,
        performance: 4.0,
        camera: 4.0,
        battery: 4.0,
        value: 4.0,
        reviewCount: 0,
      },
      verdict: {
        en:
          verdictEn.trim() ||
          `${resolvedBrand} ${model.trim()} record stored in PhoneDam BD catalog.`,
        bn:
          verdictBn.trim() ||
          `${resolvedBrand} ${model.trim()} ফোনদাম বিডি ক্যাটালগে সংরক্ষিত হয়েছে।`,
      },
      pros: initialPhone?.pros ?? [{ en: NOT_VERIFIED_EN, bn: NOT_VERIFIED_BN }],
      cons: initialPhone?.cons ?? [{ en: NOT_VERIFIED_EN, bn: NOT_VERIFIED_BN }],
      specs: {
        network: loc(specNetwork || (networkType === '5G' ? 'GSM / LTE / 5G' : 'GSM / HSPA / LTE')),
        launchDate: loc(launchDateEn, launchDateBn),
        availability: variants[0]?.official.status || 'Available',
        dimensions: specDimensions.trim() || NOT_VERIFIED_EN,
        weight: specWeight.trim() || NOT_VERIFIED_EN,
        build: loc(specBuild),
        sim: loc(specSim),
        waterResistance: loc(specWater),
        displayType: loc(specDisplayType),
        displaySize: specDisplaySize.trim() || NOT_VERIFIED_EN,
        resolution: specResolution.trim() || NOT_VERIFIED_EN,
        refreshRate: specRefreshRate.trim() || NOT_VERIFIED_EN,
        protection: specProtection.trim() || NOT_VERIFIED_EN,
        os: loc(specOs),
        chipset: specChipset.trim() || NOT_VERIFIED_EN,
        cpu: specCpu.trim() || NOT_VERIFIED_EN,
        gpu: specGpu.trim() || NOT_VERIFIED_EN,
        cardSlot: loc(specCardSlot),
        internalStorage:
          specInternal.trim() ||
          Array.from(new Set(variants.map((v) => `${v.ram} / ${v.storage}`))).join(', '),
        mainCamera: loc(specMainCamera),
        mainCameraFeatures: initialPhone?.specs.mainCameraFeatures ?? {
          en: NOT_VERIFIED_EN,
          bn: NOT_VERIFIED_BN,
        },
        mainVideo: specMainVideo.trim() || NOT_VERIFIED_EN,
        selfieCamera: loc(specSelfieCamera),
        selfieVideo: specSelfieVideo.trim() || NOT_VERIFIED_EN,
        loudspeaker: loc(specLoudspeaker),
        jack35mm: loc(specJack),
        wlan: specWlan.trim() || NOT_VERIFIED_EN,
        bluetooth: specBluetooth.trim() || NOT_VERIFIED_EN,
        nfc: loc(specNfc),
        usb: specUsb.trim() || NOT_VERIFIED_EN,
        sensors: loc(specSensors),
        batteryCapacity: specBattery.trim() || NOT_VERIFIED_EN,
        charging: loc(specCharging),
      },
    };

    setSaving(true);
    try {
      await onSavePhone(payload);
      setSuccessMsg(
        t.admin.form.savedSuccess.replace('{name}', `${resolvedBrand} ${model.trim()}`)
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save phone.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header & Honesty Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F44]">
            {initialPhone
              ? t.admin.form.editTitle.replace(
                  '{name}',
                  `${initialPhone.brand} ${initialPhone.model}`
                )
              : t.admin.form.addTitle}
          </h2>
          {initialPhone && (
            <button
              type="button"
              onClick={onResetToNew}
              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:border-blue-600 self-start sm:self-auto cursor-pointer"
            >
              {t.admin.form.createModeBtn}
            </button>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 font-medium">
          {t.admin.form.honestyBanner}
        </div>
      </div>

      {/* Section 1: Basic Identity & Data Origin */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B1F44]">
          {t.admin.form.sectionBasic}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.brandLabel}
            </label>
            <select
              value={brandChoice}
              onChange={(e) => setBrandChoice(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              {SUPPORTED_BRANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {brandChoice === 'Other' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.admin.form.customBrandLabel}
              </label>
              <input
                type="text"
                value={customBrand}
                onChange={(e) => setCustomBrand(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.modelNameLabel}
            </label>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. Galaxy A56 5G"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.phoneIdLabel}
            </label>
            <input
              type="text"
              value={phoneId}
              disabled={Boolean(initialPhone)}
              onChange={(e) => setPhoneId(e.target.value)}
              placeholder="samsung-galaxy-a56-5g"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Phone['category'])}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Flagship">{t.catalog.catFlagship}</option>
              <option value="Midrange">{t.catalog.catMidrange}</option>
              <option value="Gaming">{t.catalog.catGaming}</option>
              <option value="Budget">{t.catalog.catBudget}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.networkLabel}
            </label>
            <select
              value={networkType}
              onChange={(e) => setNetworkType(e.target.value as '4G' | '5G')}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="5G">5G</option>
              <option value="4G">4G</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.releaseYearLabel}
            </label>
            <input
              type="number"
              min={1995}
              max={2035}
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.releaseDateEnLabel}
            </label>
            <input
              type="text"
              value={launchDateEn}
              onChange={(e) => setLaunchDateEn(e.target.value)}
              placeholder="e.g. March 2026"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.releaseDateBnLabel}
            </label>
            <input
              type="text"
              value={launchDateBn}
              onChange={(e) => setLaunchDateBn(e.target.value)}
              placeholder="যেমন: মার্চ ২০২৬"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.eraLabel}
            </label>
            <select
              value={era}
              onChange={(e) => setEra(e.target.value as PhoneEra)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="New Release">{t.card.eraNewRelease}</option>
              <option value="Current">{t.card.eraCurrent}</option>
              <option value="Classic / Old">{t.card.eraClassicOld}</option>
              <option value="Discontinued">{t.card.eraDiscontinued}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.dataOriginLabel}
            </label>
            <select
              value={dataOrigin}
              onChange={(e) =>
                setDataOrigin(
                  e.target.value as 'verified' | 'sample_demo' | 'unverified'
                )
              }
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="verified">{t.admin.manage.originVerified}</option>
              <option value="sample_demo">{t.admin.manage.originDemo}</option>
              <option value="unverified">{t.admin.manage.originUnverified}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.specVerificationLabel}
            </label>
            <select
              value={specVerificationState}
              onChange={(e) =>
                setSpecVerificationState(e.target.value as SpecVerificationState)
              }
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="verified_reference">{t.detail.specsReferenceBadge}</option>
              <option value="sample_demo">{t.admin.manage.originDemo}</option>
              <option value="unverified">{t.card.specsUnverified}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>{t.admin.form.featuredLabel}</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isLatest}
              onChange={(e) => setIsLatest(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>{t.admin.form.latestLabel}</span>
          </label>
        </div>
      </div>

      {/* Section 2: Variants & Price Management */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#0B1F44]">
            {t.admin.form.sectionVariantsPricing}
          </h3>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [...prev, createEmptyVariant(prev.length + 1)])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.admin.form.addVariantBtn}</span>
          </button>
        </div>

        <div className="space-y-5">
          {variants.map((variant, idx) => (
            <div
              key={variant.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0B1F44]">
                  {t.admin.form.variantTitle.replace('{num}', String(idx + 1))}
                </p>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.admin.form.removeVariantBtn}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {t.admin.form.ramLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={variant.ram}
                    onChange={(e) => updateVariant(idx, { ram: e.target.value })}
                    placeholder="8GB"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {t.admin.form.storageLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={variant.storage}
                    onChange={(e) => updateVariant(idx, { storage: e.target.value })}
                    placeholder="256GB"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {t.admin.form.modelNumberLabel}
                  </label>
                  <input
                    type="text"
                    value={variant.modelNumber}
                    onChange={(e) =>
                      updateVariant(idx, { modelNumber: e.target.value })
                    }
                    placeholder="SM-A566B/DS"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {t.admin.form.variantColorLabel}
                  </label>
                  <select
                    value={variant.colorId}
                    onChange={(e) => {
                      const chosen = colors.find((c) => c.id === e.target.value);
                      updateVariant(idx, {
                        colorId: e.target.value,
                        colorName: chosen?.name ?? variant.colorName,
                      });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {colors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Official & Unofficial Price Management Boxes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(['official', 'unofficial'] as const).map((channel) => {
                  const rec = variant[channel];
                  const heading =
                    channel === 'official'
                      ? t.admin.form.officialBoxTitle
                      : t.admin.form.unofficialBoxTitle;
                  return (
                    <div
                      key={channel}
                      className={`p-3.5 rounded-xl border space-y-3 ${
                        channel === 'official'
                          ? 'bg-blue-50/50 border-blue-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#0B1F44]">{heading}</p>
                        <button
                          type="button"
                          onClick={() =>
                            updateVariantChannel(idx, channel, {
                              currentPriceBDT: null,
                              verificationState: 'unverified',
                              lastVerifiedDate: null,
                            })
                          }
                          className="text-[11px] font-semibold text-amber-800 hover:underline cursor-pointer"
                        >
                          {t.admin.form.setUnverifiedBtn}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.currentPriceLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={rec.currentPriceBDT ?? ''}
                            onChange={(e) => {
                              const val = e.target.value ? Number(e.target.value) : null;
                              updateVariantChannel(idx, channel, {
                                currentPriceBDT: val,
                                verificationState:
                                  val === null
                                    ? 'unverified'
                                    : rec.verificationState === 'unverified'
                                      ? dataOrigin === 'verified'
                                        ? 'verified'
                                        : 'sample_demo'
                                      : rec.verificationState,
                              });
                            }}
                            placeholder="Price not verified"
                            className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.previousPriceLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={rec.previousPriceBDT ?? ''}
                            onChange={(e) =>
                              updateVariantChannel(idx, channel, {
                                previousPriceBDT: e.target.value
                                  ? Number(e.target.value)
                                  : null,
                              })
                            }
                            className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.launchPriceLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={rec.launchPriceBDT ?? ''}
                            onChange={(e) =>
                              updateVariantChannel(idx, channel, {
                                launchPriceBDT: e.target.value
                                  ? Number(e.target.value)
                                  : null,
                              })
                            }
                            className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono-num"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.priceStatusLabel}
                          </label>
                          <select
                            value={rec.status}
                            onChange={(e) =>
                              updateVariantChannel(idx, channel, {
                                status: e.target.value as AvailabilityStatus,
                              })
                            }
                            className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs"
                          >
                            <option value="Available">{t.card.statusAvailable}</option>
                            <option value="Out of stock">
                              {t.card.statusOutOfStock}
                            </option>
                            <option value="Discontinued">
                              {t.card.statusDiscontinued}
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.verificationStateLabel}
                          </label>
                          <select
                            value={rec.verificationState}
                            onChange={(e) =>
                              updateVariantChannel(idx, channel, {
                                verificationState: e.target
                                  .value as PriceVerificationState,
                              })
                            }
                            className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs"
                          >
                            <option value="verified">
                              {t.admin.manage.originVerified}
                            </option>
                            <option value="sample_demo">
                              {t.admin.manage.originDemo}
                            </option>
                            <option value="unverified">
                              {t.admin.manage.originUnverified}
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            {t.admin.form.lastVerifiedDateLabel}
                          </label>
                          <input
                            type="date"
                            value={rec.lastVerifiedDate ?? ''}
                            onChange={(e) =>
                              updateVariantChannel(idx, channel, {
                                lastVerifiedDate: e.target.value || null,
                              })
                            }
                            className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs font-mono-num"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={rec.warrantyType.en}
                          onChange={(e) =>
                            updateVariantChannel(idx, channel, {
                              warrantyType: {
                                ...rec.warrantyType,
                                en: e.target.value,
                              },
                            })
                          }
                          placeholder={t.admin.form.warrantyEnLabel}
                          className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={rec.warrantyType.bn}
                          onChange={(e) =>
                            updateVariantChannel(idx, channel, {
                              warrantyType: {
                                ...rec.warrantyType,
                                bn: e.target.value,
                              },
                            })
                          }
                          placeholder={t.admin.form.warrantyBnLabel}
                          className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={rec.sourceName}
                          onChange={(e) =>
                            updateVariantChannel(idx, channel, {
                              sourceName: e.target.value,
                            })
                          }
                          placeholder={t.admin.form.sourceNameLabel}
                          className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="url"
                          value={rec.sourceUrl}
                          onChange={(e) =>
                            updateVariantChannel(idx, channel, {
                              sourceUrl: e.target.value,
                            })
                          }
                          placeholder={t.admin.form.sourceUrlLabel}
                          className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Colors & Front / Back / Side Images */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="font-display text-lg font-bold text-[#0B1F44]">
          {t.admin.form.sectionColorsImages}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.frontImageLabel}
            </label>
            <input
              type="text"
              value={frontImageUrl}
              onChange={(e) => setFrontImageUrl(e.target.value)}
              placeholder="https://... or /src/assets/images/..."
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.backImageLabel}
            </label>
            <input
              type="text"
              value={backImageUrl}
              onChange={(e) => setBackImageUrl(e.target.value)}
              placeholder="https://... or /src/assets/images/..."
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.sideImageLabel}
            </label>
            <input
              type="text"
              value={sideImageUrl}
              onChange={(e) => setSideImageUrl(e.target.value)}
              placeholder="https://... or /src/assets/images/..."
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.admin.form.cameraImageLabel}
            </label>
            <input
              type="text"
              value={cameraImageUrl}
              onChange={(e) => setCameraImageUrl(e.target.value)}
              placeholder="https://... or /src/assets/images/..."
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono"
            />
          </div>
        </div>

        {/* Dynamic Colors */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              {t.detail.availableColors}
            </p>
            <button
              type="button"
              onClick={() =>
                setColors((prev) => [
                  ...prev,
                  {
                    id: `color-${Date.now()}`,
                    name: { en: '', bn: '' },
                    hex: '#475569',
                    image: '',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.admin.form.addColorBtn}</span>
            </button>
          </div>

          {colors.map((c, idx) => (
            <div
              key={c.id + idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-slate-50 border border-slate-200"
            >
              <input
                type="text"
                value={c.name.en}
                onChange={(e) =>
                  setColors((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            id:
                              sanitizeFirestoreId(e.target.value) ||
                              item.id,
                            name: { ...item.name, en: e.target.value },
                          }
                        : item
                    )
                  )
                }
                placeholder={t.admin.form.colorNameEnLabel}
                className="sm:col-span-3 h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={c.name.bn}
                onChange={(e) =>
                  setColors((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, name: { ...item.name, bn: e.target.value } }
                        : item
                    )
                  )
                }
                placeholder={t.admin.form.colorNameBnLabel}
                className="sm:col-span-3 h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  type="color"
                  value={c.hex}
                  onChange={(e) =>
                    setColors((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, hex: e.target.value } : item
                      )
                    )
                  }
                  className="w-10 h-10 rounded border border-slate-300 cursor-pointer"
                />
                <span className="text-[11px] font-mono text-slate-500">{c.hex}</span>
              </div>
              <input
                type="text"
                value={c.image}
                onChange={(e) =>
                  setColors((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, image: e.target.value } : item
                    )
                  )
                }
                placeholder={t.admin.form.colorImageUrlLabel}
                className="sm:col-span-3 h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
              <div className="sm:col-span-1 flex justify-end">
                {colors.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setColors((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label={t.admin.form.removeVariantBtn}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Full Specifications */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0B1F44]">
            {t.admin.form.sectionSpecs}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.admin.form.specsHelperNote}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={hlDisplay}
            onChange={(e) => setHlDisplay(e.target.value)}
            placeholder={t.admin.form.highlightDisplayLabel}
            className="h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
          <input
            type="text"
            value={hlChipset}
            onChange={(e) => setHlChipset(e.target.value)}
            placeholder={t.admin.form.highlightChipsetLabel}
            className="h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
          <input
            type="text"
            value={hlCamera}
            onChange={(e) => setHlCamera(e.target.value)}
            placeholder={t.admin.form.highlightCameraLabel}
            className="h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
          <input
            type="text"
            value={hlBattery}
            onChange={(e) => setHlBattery(e.target.value)}
            placeholder={t.admin.form.highlightBatteryLabel}
            className="h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          {[
            { label: t.detail.specFields.network, val: specNetwork, set: setSpecNetwork },
            { label: t.detail.specFields.dimensions, val: specDimensions, set: setSpecDimensions },
            { label: t.detail.specFields.weight, val: specWeight, set: setSpecWeight },
            { label: t.detail.specFields.build, val: specBuild, set: setSpecBuild },
            { label: t.detail.specFields.sim, val: specSim, set: setSpecSim },
            { label: t.detail.specFields.waterResistance, val: specWater, set: setSpecWater },
            { label: t.detail.specFields.displayType, val: specDisplayType, set: setSpecDisplayType },
            { label: t.detail.specFields.displaySize, val: specDisplaySize, set: setSpecDisplaySize },
            { label: t.detail.specFields.resolution, val: specResolution, set: setSpecResolution },
            { label: t.detail.specFields.refreshRate, val: specRefreshRate, set: setSpecRefreshRate },
            { label: t.detail.specFields.protection, val: specProtection, set: setSpecProtection },
            { label: t.detail.specFields.os, val: specOs, set: setSpecOs },
            { label: t.detail.specFields.chipset, val: specChipset, set: setSpecChipset },
            { label: t.detail.specFields.cpu, val: specCpu, set: setSpecCpu },
            { label: t.detail.specFields.gpu, val: specGpu, set: setSpecGpu },
            { label: t.detail.specFields.cardSlot, val: specCardSlot, set: setSpecCardSlot },
            { label: t.detail.specFields.internalStorage, val: specInternal, set: setSpecInternal },
            { label: t.detail.specFields.mainCamera, val: specMainCamera, set: setSpecMainCamera },
            { label: t.detail.specFields.mainVideo, val: specMainVideo, set: setSpecMainVideo },
            { label: t.detail.specFields.selfieCamera, val: specSelfieCamera, set: setSpecSelfieCamera },
            { label: t.detail.specFields.selfieVideo, val: specSelfieVideo, set: setSpecSelfieVideo },
            { label: t.detail.specFields.loudspeaker, val: specLoudspeaker, set: setSpecLoudspeaker },
            { label: t.detail.specFields.jack35mm, val: specJack, set: setSpecJack },
            { label: t.detail.specFields.wlan, val: specWlan, set: setSpecWlan },
            { label: t.detail.specFields.bluetooth, val: specBluetooth, set: setSpecBluetooth },
            { label: t.detail.specFields.nfc, val: specNfc, set: setSpecNfc },
            { label: t.detail.specFields.usb, val: specUsb, set: setSpecUsb },
            { label: t.detail.specFields.sensors, val: specSensors, set: setSpecSensors },
            { label: t.detail.specFields.batteryCapacity, val: specBattery, set: setSpecBattery },
            { label: t.detail.specFields.charging, val: specCharging, set: setSpecCharging },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                {field.label}
              </label>
              <input
                type="text"
                value={field.val}
                onChange={(e) => field.set(e.target.value)}
                placeholder={NOT_VERIFIED_EN}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <textarea
            rows={2}
            value={verdictEn}
            onChange={(e) => setVerdictEn(e.target.value)}
            placeholder={t.admin.form.verdictEnLabel}
            className="w-full p-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
          <textarea
            rows={2}
            value={verdictBn}
            onChange={(e) => setVerdictBn(e.target.value)}
            placeholder={t.admin.form.verdictBnLabel}
            className="w-full p-3 rounded-lg border border-slate-300 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Feedback & Submit */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-start gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] w-full sm:w-auto rounded-xl bg-[#0B1F44] hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>{saving ? t.admin.form.savingButton : t.admin.form.saveButton}</span>
        </button>
      </div>
    </form>
  );
};
