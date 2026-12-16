import { PhoneColor, PhoneGalleryItem } from '../types/phone';
import { PHONE_COLORS } from './phoneColors';

export interface PhoneMediaEntry {
  colors: PhoneColor[];
  gallery: PhoneGalleryItem[];
}

/**
 * Strictly isolated per-model media registry keyed by each phone's unique model ID.
 * No image asset is ever shared across different phone models.
 */
export const PHONE_MEDIA: Record<string, PhoneMediaEntry> = {
  'samsung-galaxy-s25-ultra': {
    colors: [
      {
        id: 'titanium-silverblue',
        name: { en: 'Titanium Silverblue', bn: 'টাইটানিয়াম সিলভারব্লু' },
        hex: '#8BA0B8',
        image: '/src/assets/images/s25_ultra_silverblue_back_1795791168931.jpg',
      },
      {
        id: 'titanium-black',
        name: { en: 'Titanium Black', bn: 'টাইটানিয়াম ব্ল্যাক' },
        hex: '#22262C',
        image: '/src/assets/images/s25_ultra_black_back_1795791169760.jpg',
      },
    ],
    gallery: [
      {
        id: 's25u-back-silverblue',
        view: 'back',
        colorId: 'titanium-silverblue',
        label: { en: 'Rear · Silverblue', bn: 'পিছন · সিলভারব্লু' },
        image: '/src/assets/images/s25_ultra_silverblue_back_1795791168931.jpg',
      },
      {
        id: 's25u-back-black',
        view: 'back',
        colorId: 'titanium-black',
        label: { en: 'Rear · Black', bn: 'পিছন · ব্ল্যাক' },
        image: '/src/assets/images/s25_ultra_black_back_1795791169760.jpg',
      },
      {
        id: 's25u-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/s25_ultra_front_side_1795791170666.jpg',
      },
      {
        id: 's25u-camera',
        view: 'camera',
        label: { en: 'Camera Array', bn: 'ক্যামেরা মডিউল' },
        image: '/src/assets/images/s25_ultra_camera_macro_1795791170728.jpg',
      },
    ],
  },

  'apple-iphone-16-pro': {
    colors: [
      {
        id: 'desert-titanium',
        name: { en: 'Desert Titanium', bn: 'ডেজার্ট টাইটানিয়াম' },
        hex: '#BFA382',
        image: '/src/assets/images/iphone_16_pro_desert_back_1795791170627.jpg',
      },
      {
        id: 'natural-titanium',
        name: { en: 'Natural Titanium', bn: 'ন্যাচারাল টাইটানিয়াম' },
        hex: '#9B9891',
        image: '/src/assets/images/iphone_16_pro_natural_back_1795791171580.jpg',
      },
    ],
    gallery: [
      {
        id: 'i16p-back-desert',
        view: 'back',
        colorId: 'desert-titanium',
        label: { en: 'Rear · Desert', bn: 'পিছন · ডেজার্ট' },
        image: '/src/assets/images/iphone_16_pro_desert_back_1795791170627.jpg',
      },
      {
        id: 'i16p-back-natural',
        view: 'back',
        colorId: 'natural-titanium',
        label: { en: 'Rear · Natural', bn: 'পিছন · ন্যাচারাল' },
        image: '/src/assets/images/iphone_16_pro_natural_back_1795791171580.jpg',
      },
      {
        id: 'i16p-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/iphone_16_pro_front_side_1795791171981.jpg',
      },
      {
        id: 'i16p-camera',
        view: 'camera',
        label: { en: 'Camera System', bn: 'ক্যামেরা সিস্টেম' },
        image: '/src/assets/images/iphone_16_pro_camera_macro_1795791173248.jpg',
      },
    ],
  },

  'samsung-galaxy-a55-5g': {
    colors: [
      {
        id: 'awesome-navy',
        name: { en: 'Awesome Navy', bn: 'অসাম নেভি' },
        hex: '#1D2944',
        image: '/src/assets/images/galaxy_a55_navy_back_1795791172909.jpg',
      },
      {
        id: 'awesome-iceblue',
        name: { en: 'Awesome Iceblue', bn: 'অসাম আইসব্লু' },
        hex: '#C6DDF0',
        image: '/src/assets/images/galaxy_a55_iceblue_back_1795791174163.jpg',
      },
    ],
    gallery: [
      {
        id: 'a55-back-navy',
        view: 'back',
        colorId: 'awesome-navy',
        label: { en: 'Rear · Navy', bn: 'পিছন · নেভি' },
        image: '/src/assets/images/galaxy_a55_navy_back_1795791172909.jpg',
      },
      {
        id: 'a55-back-iceblue',
        view: 'back',
        colorId: 'awesome-iceblue',
        label: { en: 'Rear · Iceblue', bn: 'পিছন · আইসব্লু' },
        image: '/src/assets/images/galaxy_a55_iceblue_back_1795791174163.jpg',
      },
      {
        id: 'a55-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/galaxy_a55_front_side_1795791247455.jpg',
      },
      {
        id: 'a55-camera',
        view: 'camera',
        label: { en: 'Camera Lenses', bn: 'ক্যামেরা লেন্স' },
        image: '/src/assets/images/galaxy_a55_camera_macro_1795791274488.jpg',
      },
    ],
  },

  'xiaomi-redmi-note-14-pro': {
    colors: [
      {
        id: 'midnight-black',
        name: { en: 'Midnight Black', bn: 'মিডনাইট ব্ল্যাক' },
        hex: '#1E2024',
        image: '/src/assets/images/redmi_note14_pro_black_back_1795791274882.jpg',
      },
      {
        id: 'lavender-purple',
        name: { en: 'Lavender Purple', bn: 'ল্যাভেন্ডার পার্পল' },
        hex: '#A78BFA',
        image: '/src/assets/images/redmi_note14_pro_purple_back_1795791186188.jpg',
      },
    ],
    gallery: [
      {
        id: 'rn14p-back-black',
        view: 'back',
        colorId: 'midnight-black',
        label: { en: 'Rear · Black', bn: 'পিছন · ব্ল্যাক' },
        image: '/src/assets/images/redmi_note14_pro_black_back_1795791274882.jpg',
      },
      {
        id: 'rn14p-back-purple',
        view: 'back',
        colorId: 'lavender-purple',
        label: { en: 'Rear · Purple', bn: 'পিছন · পার্পল' },
        image: '/src/assets/images/redmi_note14_pro_purple_back_1795791186188.jpg',
      },
      {
        id: 'rn14p-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/redmi_note14_pro_front_side_1795791176457.jpg',
      },
      {
        id: 'rn14p-camera',
        view: 'camera',
        label: { en: 'Camera Island', bn: 'ক্যামেরা আইল্যান্ড' },
        image: '/src/assets/images/redmi_note14_pro_camera_macro_1795791275643.jpg',
      },
    ],
  },

  'oneplus-13r': {
    colors: [
      {
        id: 'nebula-noir',
        name: { en: 'Nebula Noir', bn: 'নেবুলা নোয়ার' },
        hex: '#1C1D21',
        image: '/src/assets/images/oneplus_13r_noir_back_1795791275698.jpg',
      },
      {
        id: 'astral-trail',
        name: { en: 'Astral Trail', bn: 'অ্যাস্ট্রাল ট্রেইল' },
        hex: '#D4D8DD',
        image: '/src/assets/images/oneplus_13r_astral_back_1795791276970.jpg',
      },
    ],
    gallery: [
      {
        id: 'op13r-back-noir',
        view: 'back',
        colorId: 'nebula-noir',
        label: { en: 'Rear · Noir', bn: 'পিছন · নোয়ার' },
        image: '/src/assets/images/oneplus_13r_noir_back_1795791275698.jpg',
      },
      {
        id: 'op13r-back-astral',
        view: 'back',
        colorId: 'astral-trail',
        label: { en: 'Rear · Astral', bn: 'পিছন · অ্যাস্ট্রাল' },
        image: '/src/assets/images/oneplus_13r_astral_back_1795791276970.jpg',
      },
      {
        id: 'op13r-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/oneplus_13r_front_side_1795791276955.jpg',
      },
    ],
  },

  'realme-13-plus-5g': {
    colors: [
      {
        id: 'victory-gold',
        name: { en: 'Victory Gold', bn: 'ভিক্টরি গোল্ড' },
        hex: '#D4B26A',
        image: '/src/assets/images/realme_13_plus_gold_back_1795791277653.jpg',
      },
      {
        id: 'speed-green',
        name: { en: 'Speed Green', bn: 'স্পিড গ্রিন' },
        hex: '#135E46',
        image: '/src/assets/images/realme_13_plus_green_back_1795791277697.jpg',
      },
    ],
    gallery: [
      {
        id: 'r13p-back-gold',
        view: 'back',
        colorId: 'victory-gold',
        label: { en: 'Rear · Gold', bn: 'পিছন · গোল্ড' },
        image: '/src/assets/images/realme_13_plus_gold_back_1795791277653.jpg',
      },
      {
        id: 'r13p-back-green',
        view: 'back',
        colorId: 'speed-green',
        label: { en: 'Rear · Green', bn: 'পিছন · গ্রিন' },
        image: '/src/assets/images/realme_13_plus_green_back_1795791277697.jpg',
      },
      {
        id: 'r13p-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/realme_13_plus_front_side_1795791277545.jpg',
      },
    ],
  },

  'vivo-v40-5g': {
    colors: [
      {
        id: 'lotus-purple',
        name: { en: 'Lotus Purple', bn: 'লোটাস পার্পল' },
        hex: '#9A78A8',
        image: '/src/assets/images/vivo_v40_purple_back_1795791306993.jpg',
      },
      {
        id: 'ganges-blue',
        name: { en: 'Ganges Blue', bn: 'গঙ্গা ব্লু' },
        hex: '#467BA1',
        image: '/src/assets/images/vivo_v40_blue_back_1795791349055.jpg',
      },
    ],
    gallery: [
      {
        id: 'v40-back-purple',
        view: 'back',
        colorId: 'lotus-purple',
        label: { en: 'Rear · Purple', bn: 'পিছন · পার্পল' },
        image: '/src/assets/images/vivo_v40_purple_back_1795791306993.jpg',
      },
      {
        id: 'v40-back-blue',
        view: 'back',
        colorId: 'ganges-blue',
        label: { en: 'Rear · Blue', bn: 'পিছন · ব্লু' },
        image: '/src/assets/images/vivo_v40_blue_back_1795791349055.jpg',
      },
      {
        id: 'v40-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/vivo_v40_front_side_1795791350324.jpg',
      },
    ],
  },

  'nothing-phone-2a-plus': {
    colors: [
      {
        id: 'metallic-grey',
        name: { en: 'Metallic Grey', bn: 'মেটালিক গ্রে' },
        hex: '#6E747C',
        image: '/src/assets/images/nothing_2a_plus_grey_back_1795791350753.jpg',
      },
      {
        id: 'black',
        name: { en: 'Black', bn: 'ব্ল্যাক' },
        hex: '#1E1E22',
        image: '/src/assets/images/nothing_2a_plus_black_back_1795791350842.jpg',
      },
    ],
    gallery: [
      {
        id: 'np2ap-back-grey',
        view: 'back',
        colorId: 'metallic-grey',
        label: { en: 'Rear · Grey', bn: 'পিছন · গ্রে' },
        image: '/src/assets/images/nothing_2a_plus_grey_back_1795791350753.jpg',
      },
      {
        id: 'np2ap-back-black',
        view: 'back',
        colorId: 'black',
        label: { en: 'Rear · Black', bn: 'পিছন · ব্ল্যাক' },
        image: '/src/assets/images/nothing_2a_plus_black_back_1795791350842.jpg',
      },
      {
        id: 'np2ap-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/nothing_2a_plus_front_side_1795791350563.jpg',
      },
    ],
  },

  'oppo-reno-12-5g': {
    colors: [
      {
        id: 'astro-silver',
        name: { en: 'Astro Silver', bn: 'অ্যাস্ট্রো সিলভার' },
        hex: '#C4CBD4',
        image: '/src/assets/images/oppo_reno12_silver_back_1795791351325.jpg',
      },
      {
        id: 'matte-brown',
        name: { en: 'Matte Brown', bn: 'ম্যাট ব্রাউন' },
        hex: '#574137',
        image: '/src/assets/images/oppo_reno12_brown_back_1795791351266.jpg',
      },
    ],
    gallery: [
      {
        id: 'reno12-back-silver',
        view: 'back',
        colorId: 'astro-silver',
        label: { en: 'Rear · Silver', bn: 'পিছন · সিলভার' },
        image: '/src/assets/images/oppo_reno12_silver_back_1795791351325.jpg',
      },
      {
        id: 'reno12-back-brown',
        view: 'back',
        colorId: 'matte-brown',
        label: { en: 'Rear · Brown', bn: 'পিছন · ব্রাউন' },
        image: '/src/assets/images/oppo_reno12_brown_back_1795791351266.jpg',
      },
      {
        id: 'reno12-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/oppo_reno12_front_side_1795791352480.jpg',
      },
    ],
  },

  'motorola-edge-50-fusion': {
    colors: [
      {
        id: 'marshmallow-blue',
        name: { en: 'Marshmallow Blue', bn: 'মার্শম্যালো ব্লু' },
        hex: '#7EA9CB',
        image: '/src/assets/images/moto_edge50_fusion_marshmallow_back_1795791352290.jpg',
      },
      {
        id: 'forest-blue',
        name: { en: 'Forest Blue', bn: 'ফরেস্ট ব্লু' },
        hex: '#1E465A',
        image: '/src/assets/images/moto_edge50_fusion_forest_back_1795791352774.jpg',
      },
    ],
    gallery: [
      {
        id: 'm50f-back-marshmallow',
        view: 'back',
        colorId: 'marshmallow-blue',
        label: { en: 'Rear · Marshmallow', bn: 'পিছন · মার্শম্যালো' },
        image: '/src/assets/images/moto_edge50_fusion_marshmallow_back_1795791352290.jpg',
      },
      {
        id: 'm50f-back-forest',
        view: 'back',
        colorId: 'forest-blue',
        label: { en: 'Rear · Forest', bn: 'পিছন · ফরেস্ট' },
        image: '/src/assets/images/moto_edge50_fusion_forest_back_1795791352774.jpg',
      },
      {
        id: 'm50f-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/moto_edge50_fusion_front_side_1795791430718.jpg',
      },
    ],
  },

  'tecno-camon-30-pro': {
    colors: [
      {
        id: 'iceland-dark',
        name: { en: 'Iceland Basaltic Dark', bn: 'আইসল্যান্ড ডার্ক' },
        hex: '#222428',
        image: '/src/assets/images/tecno_camon_30_pro_dark_back_1795791432241.jpg',
      },
      {
        id: 'alps-silver',
        name: { en: 'Alps Snowy Silver', bn: 'স্নোয়ি সিলভার' },
        hex: '#E2E6EB',
        image: '/src/assets/images/tecno_camon_30_pro_silver_back_1795791432292.jpg',
      },
    ],
    gallery: [
      {
        id: 'c30p-back-dark',
        view: 'back',
        colorId: 'iceland-dark',
        label: { en: 'Rear · Dark', bn: 'পিছন · ডার্ক' },
        image: '/src/assets/images/tecno_camon_30_pro_dark_back_1795791432241.jpg',
      },
      {
        id: 'c30p-back-silver',
        view: 'back',
        colorId: 'alps-silver',
        label: { en: 'Rear · Silver', bn: 'পিছন · সিলভার' },
        image: '/src/assets/images/tecno_camon_30_pro_silver_back_1795791432292.jpg',
      },
      {
        id: 'c30p-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/tecno_camon_30_pro_front_side_1795791432743.jpg',
      },
    ],
  },

  'xiaomi-redmi-14c': {
    colors: [
      {
        id: 'starry-blue',
        name: { en: 'Starry Blue', bn: 'স্টারি ব্লু' },
        hex: '#4D8CC4',
        image: '/src/assets/images/redmi_14c_blue_back_1795791433196.jpg',
      },
      {
        id: 'midnight-black',
        name: { en: 'Midnight Black', bn: 'মিডনাইট ব্ল্যাক' },
        hex: '#202226',
        image: '/src/assets/images/redmi_14c_black_back_1795791433287.jpg',
      },
    ],
    gallery: [
      {
        id: 'r14c-back-blue',
        view: 'back',
        colorId: 'starry-blue',
        label: { en: 'Rear · Starry Blue', bn: 'পিছন · স্টারি ব্লু' },
        image: '/src/assets/images/redmi_14c_blue_back_1795791433196.jpg',
      },
      {
        id: 'r14c-back-black',
        view: 'back',
        colorId: 'midnight-black',
        label: { en: 'Rear · Black', bn: 'পিছন · ব্ল্যাক' },
        image: '/src/assets/images/redmi_14c_black_back_1795791433287.jpg',
      },
      {
        id: 'r14c-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/redmi_14c_front_side_1795791434059.jpg',
      },
    ],
  },

  'samsung-galaxy-a16-4g': {
    colors: [
      {
        id: 'blue-black',
        name: { en: 'Blue Black', bn: 'ব্লু ব্ল্যাক' },
        hex: '#192238',
        image: '/src/assets/images/samsung_a16_blueblack_back_1795791434529.jpg',
      },
      {
        id: 'light-green',
        name: { en: 'Light Green', bn: 'লাইট গ্রিন' },
        hex: '#B3D6C3',
        image: '/src/assets/images/samsung_a16_green_back_1795791434763.jpg',
      },
    ],
    gallery: [
      {
        id: 'a16-back-blueblack',
        view: 'back',
        colorId: 'blue-black',
        label: { en: 'Rear · Blue Black', bn: 'পিছন · ব্লু ব্ল্যাক' },
        image: '/src/assets/images/samsung_a16_blueblack_back_1795791434529.jpg',
      },
      {
        id: 'a16-back-green',
        view: 'back',
        colorId: 'light-green',
        label: { en: 'Rear · Light Green', bn: 'পিছন · লাইট গ্রিন' },
        image: '/src/assets/images/samsung_a16_green_back_1795791434763.jpg',
      },
      {
        id: 'a16-front-side',
        view: 'front',
        label: { en: 'Front & Side', bn: 'সামনে ও সাইড' },
        image: '/src/assets/images/samsung_a16_front_side_1795791435416.jpg',
      },
    ],
  },
};

function colourSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'standard';
}

export function getPhoneMedia(phoneId: string): PhoneMediaEntry {
  const entry = PHONE_MEDIA[phoneId];
  if (!entry) {
    // Real product photo for every catalog model (public/images/phones/<id>.svg,
    // a JPEG photo embedded in SVG; sources in scripts/phone-image-sources.json).
    // Every known colour gets its own image in public/images/phones/colors/
    // (product photo with colour swatch + name banner, generated by
    // scripts/generate-color-images.py from scripts/phone-colors.json).
    const colourData = PHONE_COLORS[phoneId];
    if (colourData && colourData.length > 0) {
      const colors: PhoneColor[] = colourData.map((c) => {
        const slug = colourSlug(c.name);
        return {
          id: slug,
          name: { en: c.name, bn: c.name },
          hex: c.hex,
          image: `/images/phones/colors/${phoneId}--${slug}.svg`,
        };
      });
      return {
        colors,
        gallery: colors.map((c) => ({
          id: `${phoneId}-${c.id}`,
          view: 'front' as const,
          colorId: c.id,
          label: { en: c.name.en, bn: c.name.bn },
          image: c.image,
        })),
      };
    }
    const image = `/images/phones/${phoneId}.svg`;
    return {
      colors: [{ id: 'standard', name: { en: 'Standard', bn: 'স্ট্যান্ডার্ড' }, hex: '#3a3f47', image }],
      gallery: [{ id: `${phoneId}-photo`, view: 'front', colorId: 'standard', label: { en: 'Product photo', bn: 'পণ্যের ছবি' }, image }],
    };
  }
  return {
    colors: entry.colors.filter((c) => Boolean(c.image)),
    gallery: entry.gallery.filter((g) => Boolean(g.image)),
  };
}
