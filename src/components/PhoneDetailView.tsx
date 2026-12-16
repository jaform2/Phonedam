import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  Camera,
  Check,
  Cpu,
  ExternalLink,
  Monitor,
  Scale,
  Star,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatBDT, formatNumber } from '../i18n/translations';
import {
  AvailabilityStatus,
  Phone,
  PhoneColor,
  PhoneEra,
  PhoneGalleryItem,
  PriceRecord,
  UserReview,
} from '../types/phone';
import { getPhoneEra, getPhoneReleaseYear } from '../utils/catalogIndex';
import {
  findMatchingVariant,
  formatVerificationDate,
  getUniqueRamStorageConfigs,
  isSafeHttpUrl,
  isVerifiedOrSamplePriced,
} from '../utils/phonePricing';
import { PhoneCard } from './PhoneCard';
import { SmartImage } from './SmartImage';

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

interface PhoneDetailViewProps {
  phone: Phone;
  allPhones: Phone[];
  compareIds: string[];
  userReviews: UserReview[];
  onBack: () => void;
  onSelectPhone: (phoneId: string) => void;
  onToggleCompare: (phoneId: string) => void;
  onGoToCompare: () => void;
  onAddUserReview: (review: Omit<UserReview, 'id' | 'createdAt'>) => void;
}

export const PhoneDetailView: React.FC<PhoneDetailViewProps> = ({
  phone,
  allPhones,
  compareIds,
  userReviews,
  onBack,
  onSelectPhone,
  onToggleCompare,
  onGoToCompare,
  onAddUserReview,
}) => {
  const { lang, t } = useLanguage();
  const availableColors = phone.colors.filter((c) => Boolean(c.image));
  const galleryItems = phone.gallery.filter((g) => Boolean(g.image));
  const ramStorageConfigs = getUniqueRamStorageConfigs(phone);

  const [selectedConfigKey, setSelectedConfigKey] = useState<string>(
    ramStorageConfigs[0]?.key ?? ''
  );
  const [selectedColorId, setSelectedColorId] = useState<string>(
    availableColors[0]?.id ?? phone.variants[0]?.colorId ?? ''
  );
  const [selectedGalleryId, setSelectedGalleryId] = useState<string>(
    galleryItems.find((g) => g.colorId === availableColors[0]?.id)?.id ??
      galleryItems[0]?.id ??
      ''
  );

  useEffect(() => {
    const nextColors = phone.colors.filter((c) => Boolean(c.image));
    const nextGallery = phone.gallery.filter((g) => Boolean(g.image));
    const nextConfigs = getUniqueRamStorageConfigs(phone);
    const firstColorId = nextColors[0]?.id ?? phone.variants[0]?.colorId ?? '';
    const firstGalleryId =
      nextGallery.find((g) => g.colorId === firstColorId)?.id ??
      nextGallery[0]?.id ??
      '';

    setSelectedConfigKey(nextConfigs[0]?.key ?? '');
    setSelectedColorId(firstColorId);
    setSelectedGalleryId(firstGalleryId);
  }, [phone.id, phone.colors, phone.gallery, phone.variants]);

  // User review form state
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const [activeRam, activeStorage] = selectedConfigKey.split('|');
  const variant =
    findMatchingVariant(phone, activeRam ?? '', activeStorage ?? '', selectedColorId) ??
    phone.variants[0];
  const isCompared = compareIds.includes(phone.id);

  const selectedColor = availableColors.find((c) => c.id === selectedColorId);
  const selectedGalleryItem = galleryItems.find((g) => g.id === selectedGalleryId);
  const activeImageSrc =
    selectedGalleryItem?.image || selectedColor?.image || phone.image || '';
  const activeImageAlt = selectedGalleryItem
    ? `${phone.brand} ${phone.model} - ${selectedGalleryItem.label[lang]}`
    : selectedColor
    ? `${phone.brand} ${phone.model} - ${selectedColor.name[lang]}`
    : `${phone.brand} ${phone.model}`;

  const handleSelectThumbnail = (item: PhoneGalleryItem) => {
    setSelectedGalleryId(item.id);
    if (item.colorId && availableColors.some((c) => c.id === item.colorId)) {
      setSelectedColorId(item.colorId);
    }
  };

  const handleSelectColor = (color: PhoneColor) => {
    setSelectedColorId(color.id);
    const matchingGallery = galleryItems.find((g) => g.colorId === color.id);
    setSelectedGalleryId(matchingGallery ? matchingGallery.id : '');
  };

  const formatStatus = (status: AvailabilityStatus) => {
    if (status === 'Out of stock') return t.card.statusOutOfStock;
    if (status === 'Discontinued') return t.card.statusDiscontinued;
    return t.card.statusAvailable;
  };

  const releaseYear = getPhoneReleaseYear(phone);
  const era = getPhoneEra(phone);
  const formatEra = (val: PhoneEra) => {
    if (val === 'New Release') return t.card.eraNewRelease;
    if (val === 'Classic / Old') return t.card.eraClassicOld;
    if (val === 'Discontinued') return t.card.eraDiscontinued;
    return t.card.eraCurrent;
  };

  const formatVerificationBadge = (record: PriceRecord) => {
    if (record.verificationState === 'verified') return t.detail.verifiedPriceBadge;
    if (record.verificationState === 'sample_demo') return t.detail.samplePriceBadge;
    return t.detail.unverifiedBadge;
  };

  const renderPriceCard = (
    heading: string,
    record: PriceRecord,
    toneClass: string
  ) => {
    const hasPrice = isVerifiedOrSamplePriced(record) && record.currentPriceBDT !== null;
    const hasSafeSourceUrl = isSafeHttpUrl(record.sourceUrl);

    return (
      <div className={`p-4 rounded-xl border ${toneClass}`}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-xs font-bold text-[#0B1F44]">{heading}</p>
          <span className="text-[11px] font-medium text-slate-500">
            {formatStatus(record.status)}
          </span>
        </div>

        <p className="font-mono-num text-2xl font-bold text-[#0B1F44]">
          {hasPrice && record.currentPriceBDT !== null
            ? formatBDT(record.currentPriceBDT, lang)
            : t.detail.priceNotVerified}
        </p>

        <p className="text-[11px] text-slate-600 mt-0.5 mb-3">
          {formatVerificationBadge(record)}
        </p>

        <dl className="space-y-1.5 text-xs border-t border-slate-200/80 pt-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-slate-500">{t.detail.launchPriceLabel}</dt>
            <dd className="font-mono-num font-semibold text-slate-800">
              {record.launchPriceBDT
                ? formatBDT(record.launchPriceBDT, lang)
                : t.detail.priceNotVerified}
            </dd>
          </div>
          {record.previousPriceBDT !== null && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-slate-500">{t.detail.previousPriceLabel}</dt>
              <dd className="font-mono-num text-slate-600 line-through">
                {formatBDT(record.previousPriceBDT, lang)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-slate-500">{t.detail.warrantyLabel}</dt>
            <dd className="text-right text-slate-700 font-medium">
              {record.warrantyType[lang]}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-slate-500">{t.detail.lastVerifiedLabel}</dt>
            <dd className="font-mono-num text-slate-700">
              {formatVerificationDate(record.lastVerifiedDate, lang)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-slate-500">{t.detail.sourceLabel}</dt>
            <dd className="text-right text-slate-700 truncate max-w-[190px]">
              {hasSafeSourceUrl ? (
                <a
                  href={record.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
                >
                  <span className="truncate">{record.sourceName || t.detail.viewSource}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <span>{record.sourceName}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    );
  };

  const phoneSpecificReviews = userReviews.filter((r) => r.phoneId === phone.id);

  const similarPhones = allPhones
    .filter((p) => p.id !== phone.id)
    .sort(
      (a, b) =>
        Math.abs((a.basePriceBDT ?? 40000) - (phone.basePriceBDT ?? 40000)) -
        Math.abs((b.basePriceBDT ?? 40000) - (phone.basePriceBDT ?? 40000))
    )
    .slice(0, 3);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !comment.trim()) return;
    onAddUserReview({
      phoneId: phone.id,
      author: author.trim(),
      city: city.trim() || 'Dhaka',
      rating,
      title: title.trim(),
      comment: comment.trim(),
    });
    setAuthor('');
    setCity('');
    setRating(5);
    setTitle('');
    setComment('');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4000);
  };

  const specSections = [
    {
      title: t.detail.specGroups.networkLaunch,
      rows: [
        { label: t.detail.specFields.network, value: phone.specs.network[lang] },
        { label: t.detail.specFields.launchDate, value: phone.specs.launchDate[lang] },
      ],
    },
    {
      title: t.detail.specGroups.body,
      rows: [
        { label: t.detail.specFields.dimensions, value: phone.specs.dimensions },
        { label: t.detail.specFields.weight, value: phone.specs.weight },
        { label: t.detail.specFields.build, value: phone.specs.build[lang] },
        { label: t.detail.specFields.sim, value: phone.specs.sim[lang] },
        { label: t.detail.specFields.waterResistance, value: phone.specs.waterResistance[lang] },
      ],
    },
    {
      title: t.detail.specGroups.display,
      rows: [
        { label: t.detail.specFields.displayType, value: phone.specs.displayType[lang] },
        { label: t.detail.specFields.displaySize, value: phone.specs.displaySize },
        { label: t.detail.specFields.resolution, value: phone.specs.resolution },
        { label: t.detail.specFields.refreshRate, value: phone.specs.refreshRate },
        { label: t.detail.specFields.protection, value: phone.specs.protection },
      ],
    },
    {
      title: t.detail.specGroups.platform,
      rows: [
        { label: t.detail.specFields.os, value: phone.specs.os[lang] },
        { label: t.detail.specFields.chipset, value: phone.specs.chipset },
        { label: t.detail.specFields.cpu, value: phone.specs.cpu },
        { label: t.detail.specFields.gpu, value: phone.specs.gpu },
      ],
    },
    {
      title: t.detail.specGroups.memory,
      rows: [
        { label: t.detail.specFields.cardSlot, value: phone.specs.cardSlot[lang] },
        { label: t.detail.specFields.internalStorage, value: phone.specs.internalStorage },
      ],
    },
    {
      title: t.detail.specGroups.mainCamera,
      rows: [
        { label: t.detail.specFields.mainCamera, value: phone.specs.mainCamera[lang] },
        { label: t.detail.specFields.mainCameraFeatures, value: phone.specs.mainCameraFeatures[lang] },
        { label: t.detail.specFields.mainVideo, value: phone.specs.mainVideo },
      ],
    },
    {
      title: t.detail.specGroups.selfieCamera,
      rows: [
        { label: t.detail.specFields.selfieCamera, value: phone.specs.selfieCamera[lang] },
        { label: t.detail.specFields.selfieVideo, value: phone.specs.selfieVideo },
      ],
    },
    {
      title: t.detail.specGroups.sound,
      rows: [
        { label: t.detail.specFields.loudspeaker, value: phone.specs.loudspeaker[lang] },
        { label: t.detail.specFields.jack35mm, value: phone.specs.jack35mm[lang] },
      ],
    },
    {
      title: t.detail.specGroups.comms,
      rows: [
        { label: t.detail.specFields.wlan, value: phone.specs.wlan },
        { label: t.detail.specFields.bluetooth, value: phone.specs.bluetooth },
        { label: t.detail.specFields.nfc, value: phone.specs.nfc[lang] },
        { label: t.detail.specFields.usb, value: phone.specs.usb },
        { label: t.detail.specFields.sensors, value: phone.specs.sensors[lang] },
      ],
    },
    {
      title: t.detail.specGroups.battery,
      rows: [
        { label: t.detail.specFields.batteryCapacity, value: phone.specs.batteryCapacity },
        { label: t.detail.specFields.charging, value: phone.specs.charging[lang] },
      ],
    },
  ];

  const ratingBars = [
    { label: t.detail.scoreDisplay, score: phone.ratings.display },
    { label: t.detail.scorePerformance, score: phone.ratings.performance },
    { label: t.detail.scoreCamera, score: phone.ratings.camera },
    { label: t.detail.scoreBattery, score: phone.ratings.battery },
    { label: t.detail.scoreValue, score: phone.ratings.value },
  ];

  return (
    <article className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 mb-6 min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.detail.backToCatalog}</span>
        </button>

        {/* Contiguous Product Overview Module */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Gallery & Color Variations */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 border border-slate-200">
                <SmartImage
                  src={activeImageSrc}
                  alt={activeImageAlt}
                  fallbackTitle={`${phone.brand} ${phone.model}`}
                  unavailableLabel={t.detail.imageUnavailable}
                  className="w-full h-full object-cover"
                />
                {selectedGalleryItem && (
                  <div className="absolute bottom-2.5 left-2.5 bg-[#0B1F44]/85 text-white text-[11px] font-medium px-2.5 py-1 rounded-md backdrop-blur-xs">
                    {selectedGalleryItem.label[lang]}
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {galleryItems.length > 1 && (
                <div className="mt-3" aria-label={t.detail.imageGallery}>
                  <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                    {galleryItems.map((item) => {
                      const isActive = selectedGalleryId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectThumbnail(item)}
                          aria-label={`${phone.model} - ${item.label[lang]}`}
                          aria-pressed={isActive}
                          className={`group flex flex-col rounded-lg overflow-hidden border transition-all text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                            isActive
                              ? 'border-blue-700 ring-2 ring-blue-700/25 bg-blue-50/40'
                              : 'border-slate-200 hover:border-blue-400 bg-white'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full bg-slate-50 overflow-hidden">
                            <SmartImage
                              src={item.image}
                              alt={`${phone.brand} ${phone.model} - ${item.label[lang]}`}
                              fallbackTitle={item.label[lang]}
                              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                          </div>
                          <span
                            className={`px-1.5 py-1 text-[10px] leading-tight font-medium truncate w-full ${
                              isActive ? 'text-blue-800 font-semibold' : 'text-slate-600'
                            }`}
                          >
                            {item.label[lang]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selectable Color Variations (only shown when matching images exist) */}
              {availableColors.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2.5">
                    {t.detail.selectedColor}:{' '}
                    <span className="text-[#0B1F44] font-bold">
                      {selectedColor?.name[lang]}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {availableColors.map((c) => {
                      const isSelected = selectedColorId === c.id;
                      const light = isLightColor(c.hex);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectColor(c)}
                          aria-label={c.name[lang]}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-lg border text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                            isSelected
                              ? 'border-blue-700 bg-blue-50 text-[#0B1F44] ring-2 ring-blue-700/20'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-black/15 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: c.hex }}
                          >
                            {isSelected && (
                              <Check
                                className={`w-3 h-3 ${light ? 'text-[#0B1F44]' : 'text-white'}`}
                                strokeWidth={3}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span className="whitespace-nowrap">{c.name[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pricing, Variant & Highlights */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-blue-700 mb-1">
                {phone.brand} · {phone.category} · {phone.networkType}
                {releaseYear ? ` · ${formatNumber(releaseYear, lang)}` : ''}
                {` · ${formatEra(era)}`}
                {variant?.modelNumber ? ` · ${t.detail.modelNumberLabel}: ${variant.modelNumber}` : ''}
                {' · '}
                {t.detail.demoDisclaimerBadge}
              </p>

              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F44]">
                  {phone.brand} {phone.model}
                </h1>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-base font-bold text-[#0B1F44]">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                  <span>{formatNumber(phone.ratings.overall.toFixed(1), lang)}</span>
                  <span className="text-xs font-normal text-slate-500">
                    {t.card.ratingOutOf5}
                  </span>
                </div>
              </div>

              {/* Variant Selector (RAM / Storage) */}
              <div className="mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-slate-500">
                    {t.detail.selectVariant}
                  </p>
                  {variant && (
                    <p className="text-xs font-mono-num text-slate-600">
                      {variant.ram} / {variant.storage} · {variant.colorName[lang]} ·{' '}
                      <span className="font-semibold text-[#0B1F44]">{variant.modelNumber}</span>
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ramStorageConfigs.map((cfg) => {
                    const isSelected = selectedConfigKey === cfg.key;
                    return (
                      <button
                        key={cfg.key}
                        type="button"
                        onClick={() => setSelectedConfigKey(cfg.key)}
                        className={`px-4 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm font-semibold font-mono-num transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600'
                        }`}
                      >
                        {cfg.ram} / {cfg.storage}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Separate Official & Unofficial BD Price Cards */}
              {variant && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
                  {renderPriceCard(
                    t.detail.officialPrice,
                    variant.official,
                    'bg-blue-50/60 border-blue-200'
                  )}
                  {renderPriceCard(
                    t.detail.unofficialPrice,
                    variant.unofficial,
                    'bg-slate-50 border-slate-200'
                  )}
                </div>
              )}

              {/* Quick Hardware Highlights */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-500 mb-2.5">
                  {t.detail.quickHighlights}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <Monitor className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-slate-500">{t.detail.displayLabel}</p>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800">
                        {phone.highlights.display}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <Cpu className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-slate-500">{t.detail.chipsetLabel}</p>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800">
                        {phone.highlights.chipset}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <Camera className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-slate-500">{t.detail.cameraLabel}</p>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800">
                        {phone.highlights.camera}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <BatteryCharging
                      className="w-4 h-4 text-blue-700 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[11px] text-slate-500">{t.detail.batteryLabel}</p>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800">
                        {phone.highlights.battery}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compare Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleCompare(phone.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                    isCompared
                      ? 'bg-amber-400 border-amber-500 text-[#0B1F44]'
                      : 'bg-[#0B1F44] border-[#0B1F44] hover:bg-blue-800 text-white'
                  }`}
                >
                  {isCompared ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
                  <span>{isCompared ? t.detail.removeFromCompare : t.detail.addToCompare}</span>
                </button>
                {compareIds.length >= 2 && (
                  <button
                    type="button"
                    onClick={onGoToCompare}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg border border-blue-700 text-blue-700 hover:bg-blue-50 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.detail.openCompare} ({formatNumber(compareIds.length, lang)})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Review Score Breakdown + Pros & Cons */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#0B1F44]">
                {t.detail.ratingBreakdown}
              </h2>
              <span className="font-mono-num text-2xl font-bold text-blue-700">
                {formatNumber(phone.ratings.overall.toFixed(1), lang)}
                <span className="text-xs font-normal text-slate-500">
                  {' '}
                  {t.card.ratingOutOf5}
                </span>
              </span>
            </div>

            <div className="space-y-3 mb-5">
              {ratingBars.map((bar) => (
                <div key={bar.label}>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>{bar.label}</span>
                    <span className="font-mono-num font-semibold">
                      {formatNumber(bar.score.toFixed(1), lang)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-700"
                      style={{ width: `${(bar.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
              {phone.verdict[lang]}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1F44] mb-3">
                {t.detail.prosLabel}
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {phone.pros.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-700 font-bold mt-0.5">+</span>
                    <span>{item[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1F44] mb-3">
                {t.detail.consLabel}
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {phone.cons.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold mt-0.5">−</span>
                    <span>{item[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Full Specifications Table */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-10">
          <div className="px-6 py-4 bg-[#0B1F44] text-white flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold">{t.detail.fullSpecsTitle}</h2>
            {phone.specVerificationState === 'verified_reference' && (
              <span className="text-xs font-medium text-amber-300">
                {t.detail.specsReferenceBadge}
              </span>
            )}
          </div>

          {phone.specVerificationState === 'unverified' && (
            <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 text-xs font-medium text-amber-900">
              {t.detail.specsUnverifiedNotice}
            </div>
          )}

          <div className="divide-y divide-slate-200">
            {specSections.map((group) => (
              <div key={group.title} className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-3 bg-slate-50 px-6 py-3.5 text-xs sm:text-sm font-bold text-[#0B1F44] border-b md:border-b-0 md:border-r border-slate-200">
                  {group.title}
                </div>
                <div className="md:col-span-9 divide-y divide-slate-100">
                  {group.rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 sm:grid-cols-12 px-6 py-3 text-sm gap-1 sm:gap-4"
                    >
                      <div className="sm:col-span-4 text-slate-500 font-medium">
                        {row.label}
                      </div>
                      <div className="sm:col-span-8 text-slate-900 font-medium">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Reader Reviews & Submission Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[#0B1F44] mb-4">
              {t.detail.userReviewsTitle}
            </h2>

            {phoneSpecificReviews.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {phoneSpecificReviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-bold text-[#0B1F44]">
                        {rev.author} · <span className="font-normal text-slate-500">{rev.city}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-slate-800">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        {formatNumber(rev.rating, lang)} / {formatNumber(5, lang)}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-blue-800 mb-1">{rev.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                {lang === 'bn'
                  ? 'এই মডেলের জন্য এখনো কোনো পাঠক রিভিউ নেই। প্রথম রিভিউটি আপনিই লিখুন!'
                  : 'No reader impressions posted for this model yet. Be the first to share yours.'}
              </p>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3.5"
          >
            <h3 className="font-display text-lg font-bold text-[#0B1F44]">
              {t.detail.writeReview}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={t.detail.yourName}
                className="h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-blue-700 focus:outline-none"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t.detail.yourCity}
                className="h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  aria-label={`${starVal} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.detail.reviewTitle}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:border-blue-700 focus:outline-none"
            />

            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.detail.reviewComment}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-blue-700 focus:outline-none"
            />

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.detail.submitReview}
            </button>

            {submittedNotice && (
              <p className="text-xs font-medium text-blue-700">{t.detail.reviewSubmitted}</p>
            )}
          </form>
        </section>

        {/* Similar Phones */}
        <section>
          <h2 className="font-display text-2xl font-bold text-[#0B1F44] mb-5">
            {t.detail.similarPhones}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarPhones.map((item) => (
              <PhoneCard
                key={item.id}
                phone={item}
                isCompared={compareIds.includes(item.id)}
                onSelectPhone={onSelectPhone}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};
