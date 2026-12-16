import { BuyingGuide, NewsArticle } from '../types/phone';
import { IMG_HERO_LINEUP, IMG_NEWS_CHIPSET } from './phones';

export const DEMO_NEWS: NewsArticle[] = [
  {
    id: 'news-3nm-chipsets-2026',
    category: 'Chipsets',
    title: {
      en: '3nm Mobile Silicon Brings Flagship Efficiency to Mid-Tier Phones',
      bn: '৩ ন্যানোমিটার মোবাইল প্রসেসর এখন মধ্যম বাজেটের ফোনেও ফ্ল্যাগশিপ গতি আনছে',
    },
    excerpt: {
      en: 'New fabrication nodes cut thermal throttling during 120fps mobile gaming while extending battery endurance in warm climates.',
      bn: 'নতুন ৩ ন্যানোমিটার আর্কিটেকচার অতিরিক্ত গরম হওয়া কমিয়ে দীর্ঘ গেমিং সেশনেও ব্যাটারি সাশ্রয় নিশ্চিত করছে।',
    },
    content: [
      {
        en: 'Modern smartphone processors built on 3nm and 4nm nodes have transformed battery longevity in Bangladesh, where high ambient temperatures and mobile data usage often strain thermal headroom.',
        bn: 'আধুনিক ৩ ন্যানোমিটার ও ৪ ন্যানোমিটার প্রযুক্তির প্রসেসর বাংলাদেশের মতো উষ্ণ আবহাওয়ায় স্মার্টফোনের তাপমাত্রা নিয়ন্ত্রণে রেখে ব্যাটারি ব্যাকআপ বাড়াতে বড় ভূমিকা রাখছে।',
      },
      {
        en: 'Instead of chasing peak synthetic benchmarks alone, chipset designers are prioritizing sustained GPU stability and hardware-level NPU acceleration for camera night processing and instant translation.',
        bn: 'শুধুমাত্র সর্বোচ্চ বেঞ্চমার্ক স্কোরের বদলে এখন নির্মাতারা স্থির গ্রাফিক্স পারফরম্যান্স, লো-লাইট ক্যামেরা প্রসেসিং এবং এআই এনপিইউ দক্ষতার দিকে বেশি গুরুত্ব দিচ্ছেন।',
      },
      {
        en: 'For buyers in the ৳30,000 to ৳55,000 bracket, this means upper-midrange devices now comfortably handle demanding titles and 4K stabilization that required a flagship two years ago.',
        bn: 'ফলে ৩০,০০০ থেকে ৫৫,০০০ টাকা বাজেটের মধ্যে থাকা ফোনগুলোতেই এখন ৪কে ভিডিও ও ভারী গেমিং অনায়েসে করা সম্ভব হচ্ছে।',
      },
    ],
    author: 'Rafiqul Islam',
    date: { en: 'Nov 22, 2026', bn: '২২ নভেম্বর ২০২৬' },
    readTime: { en: '4 min read', bn: '৪ মিনিট পাঠ' },
    image: IMG_NEWS_CHIPSET,
  },
  {
    id: 'news-bd-5g-readiness',
    category: '5G & Telecom',
    title: {
      en: 'What Bangladeshi Buyers Should Check Before Buying a 5G Smartphone',
      bn: 'বাংলাদেশে ৫জি স্মার্টফোন কেনার আগে যেসব ব্যান্ড ও নেটওয়ার্ক বিষয় যাচাই করবেন',
    },
    excerpt: {
      en: 'Understanding n78 and n41 5G band compatibility, carrier aggregation, and battery drain before upgrading your daily handset.',
      bn: 'ফোন কেনার আগে n78 ও n41 ৫জি ব্যান্ড সাপোর্ট, ৪জি+ ক্যারিয়ার অ্যাগ্রিগেশন ও ব্যাটারি অপ্টিমাইজেশন সম্পর্কে জানুন।',
    },
    content: [
      {
        en: 'Even before nationwide commercial 5G coverage reaches every district, choosing a phone with broad 5G band support—especially n78 (3500 MHz) and n41—helps future-proof devices you plan to keep for 3 to 4 years.',
        bn: 'সারাদেশে ৫জি নেটওয়ার্ক পূর্ণাঙ্গভাবে চালু হওয়ার আগেই যারা ৩-৪ বছর একটি ফোন ব্যবহার করতে চান, তাদের জন্য n78 এবং n41 ব্যান্ড সাপোর্ট থাকা গুরুত্বপূর্ণ।',
      },
      {
        en: 'Equally vital today is LTE 4G+ Carrier Aggregation support, which significantly improves indoor call stability and streaming speeds across Dhaka, Chattogram, and divisional cities.',
        bn: 'পাশাপাশি বর্তমান সময়ের জন্য এলটিই ৪জি+ ক্যারিয়ার অ্যাগ্রিগেশন সাপোর্ট ঘরের ভেতর দ্রুত ইন্টারনেট ও স্পষ্ট কল কোয়ালিটি পেতে সাহায্য করে।',
      },
    ],
    author: 'Mahmudul Hasan',
    date: { en: 'Nov 18, 2026', bn: '১৮ নভেম্বর ২০২৬' },
    readTime: { en: '3 min read', bn: '৩ মিনিট পাঠ' },
    image: IMG_HERO_LINEUP,
  },
  {
    id: 'news-silicon-carbon-batteries',
    category: 'Launches',
    title: {
      en: 'Silicon-Carbon Batteries Push Slim Phones Past 6000mAh',
      bn: 'সিলিকন-কার্বন ব্যাটারি প্রযুক্তিতে স্লিম ফোনেই মিলছে ৬০০০ এমএএইচ পাওয়ার',
    },
    excerpt: {
      en: 'Higher energy density allows manufacturers to pack 5500mAh–6000mAh cells into sub-8mm smartphones without added bulk.',
      bn: 'বেশি এনার্জি ডেনসিটির ফলে ৮ মিলিমিটারের চেয়ে পাতলা ফোনেও ৫৫০০-৬০০০ এমএএইচ ব্যাটারি দেওয়া সম্ভব হচ্ছে।',
    },
    content: [
      {
        en: 'For years, 5000mAh was the ceiling for sleek smartphones. New silicon-carbon anode chemistry boosts volumetric energy density, letting 2025–2026 devices fit 6000mAh batteries without heavy bricks.',
        bn: 'দীর্ঘদিন ধরে স্লিম স্মার্টফোনে ৫০০০ এমএএইচ ছিল অঘোষিত সীমা। নতুন সিলিকন-কার্বন অ্যানোড প্রযুক্তির কারণে এখন হালকা ও পাতলা ফোনেও ৬০০০ এমএএইচ ব্যাটারি যুক্ত করা যাচ্ছে।',
      },
      {
        en: 'Combined with adaptive 1–120Hz LTPO panels, heavy commuters and mobile gamers in Bangladesh can comfortably finish a full day without carrying a power bank.',
        bn: 'এলটিপিও ডিসপ্লের সাথে এই ব্যাটারি যুক্ত হওয়ায় সারাদিন বাইরে থাকা শিক্ষার্থী ও কর্মজীবীরা পাওয়ার ব্যাংক ছাড়াই নিশ্চিন্তে ফোন ব্যবহার করতে পারছেন।',
      },
    ],
    author: 'Farhana Akter',
    date: { en: 'Nov 10, 2026', bn: '১০ নভেম্বর ২০২৬' },
    readTime: { en: '3 min read', bn: '৩ মিনিট পাঠ' },
    image: IMG_NEWS_CHIPSET,
  },
  {
    id: 'news-local-assembly-bd',
    category: 'Market BD',
    title: {
      en: 'Local Smartphone Assembly Expands Warranty Choices Under ৳35,000',
      bn: 'দেশে অ্যাসেম্বল হওয়া ফোনের কারণে ৩৫,০০০ টাকার নিচে বাড়ছে অফিশিয়াল সুবিধা',
    },
    excerpt: {
      en: 'Domestic assembly plants continue improving official warranty coverage and spare-parts availability across popular budget models.',
      bn: 'স্থানীয় অ্যাসেম্বলি কারখানার কারণে বাজেট ও মিডরেঞ্জ ফোনের অফিশিয়াল ওয়ারেন্টি ও যন্ত্রাংশ সহজলভ্য হচ্ছে।',
    },
    content: [
      {
        en: 'Locally assembled devices from major brands have narrowed the price gap between official showroom units and grey-market imports in the sub-৳35,000 category.',
        bn: 'দেশের ভেতর অ্যাসেম্বলি বাড়ায় ৩৫,০০০ টাকার নিচের স্মার্টফোনগুলোতে অফিশিয়াল ও আনঅফিশিয়াল দামের পার্থক্য অনেকটাই কমে এসেছে।',
      },
      {
        en: 'Official buyers benefit from BTRC-compliant IMEI registration out of the box and accessible service centers in district towns.',
        bn: 'অফিশিয়াল ফোন ক্রেতারা শুরু থেকেই বিটিআরসি অনুমোদিত আইএমইআই এবং জেলা শহরগুলোতে সার্ভিস সেন্টার সুবিধা পাচ্ছেন।',
      },
    ],
    author: 'Tanvir Ahmed',
    date: { en: 'Nov 03, 2026', bn: '৩ নভেম্বর ২০২৬' },
    readTime: { en: '4 min read', bn: '৪ মিনিট পাঠ' },
    image: IMG_HERO_LINEUP,
  },
];

export const DEMO_GUIDES: BuyingGuide[] = [
  {
    id: 'guide-official-btrc-imei',
    topic: { en: 'Verification', bn: 'যাচাইকরণ' },
    title: {
      en: 'How to Verify Official BTRC IMEI Status Before Paying in Bangladesh',
      bn: 'বাংলাদেশে ফোন কেনার আগে অফিশিয়াল বিটিআরসি আইএমইআই যাচাই করার নিয়ম',
    },
    summary: {
      en: 'Step-by-step checklist to inspect sealed boxes, match IMEI stickers, and verify official status safely.',
      bn: 'সিল করা বক্স পরীক্ষা, আইএমইআই নম্বর মিলিয়ে দেখা এবং অফিশিয়াল নিবন্ধন যাচাইয়ের সহজ ধাপসমূহ।',
    },
    readTime: { en: '5 min guide', bn: '৫ মিনিটের গাইড' },
    updatedAt: { en: 'Updated Nov 2026', bn: 'আপডেট নভেম্বর ২০২৬' },
    steps: [
      {
        heading: { en: '1. Dial *#06# on the Handset', bn: '১. ফোনে *#০৬# ডায়াল করুন' },
        body: {
          en: 'Compare the 15-digit IMEI1 and IMEI2 numbers displayed on screen with the printed sticker on the retail box and warranty card.',
          bn: 'স্ক্রিনে প্রদর্শিত ১৫ ডিজিটের IMEI1 ও IMEI2 নম্বরটি ফোনের বক্স ও ওয়ারেন্টি কার্ডের স্টিকারের সাথে হুবহু মিলিয়ে নিন।',
        },
      },
      {
        heading: { en: '2. Check BTRC SMS Verification', bn: '২. বিটিআরসি এসএমএসের মাধ্যমে যাচাই করুন' },
        body: {
          en: 'Send KYD <space> 15-digit IMEI to 16002 from any local SIM to confirm whether the handset is registered in the official database.',
          bn: 'যেকোনো দেশীয় সিম থেকে মেসেজ অপশনে গিয়ে KYD <স্পেস> ১৫ ডিজিটের IMEI লিখে ১৬০০২ নম্বরে পাঠিয়ে অফিশিয়াল ডাটাবেস নিশ্চিত করুন।',
        },
      },
      {
        heading: { en: '3. Inspect Display & Sensors in Store', bn: '৩. দোকানেই ডিসপ্লে ও সেন্সর পরীক্ষা করুন' },
        body: {
          en: 'Test uniform white/grey backgrounds for dead pixels, check speaker balance, test OIS camera focus, and confirm original fast-charger wattage in the box.',
          bn: 'দোকান ছাড়ার আগে ডিসপ্লেতে কোনো ডেড পিক্সেল আছে কিনা, স্পিকার সাউন্ড, ক্যামেরা ফোকাস এবং বক্সে আসল চার্জার আছে কিনা দেখে নিন।',
        },
      },
    ],
  },
  {
    id: 'guide-under-25k-bd',
    topic: { en: 'Budget Strategy', bn: 'বাজেট পরামর্শ' },
    title: {
      en: 'Smart Checklist for Buying a Phone Under ৳25,000',
      bn: '৳২৫,০০০ টাকার নিচে সেরা স্মার্টফোন বাছাইয়ের স্মার্ট চেকলিস্ট',
    },
    summary: {
      en: 'Avoid common budget traps like 720p screens or slow eMMC storage when shopping in the ৳15,000–৳25,000 range.',
      bn: '১৫,০০০ থেকে ২৫,০০০ টাকা বাজেটে কম রেজোলিউশন বা ধীরগতির স্টোরেজ এড়িয়ে সঠিক হার্ডওয়্যার বেছে নিন।',
    },
    readTime: { en: '4 min guide', bn: '৪ মিনিটের গাইড' },
    updatedAt: { en: 'Updated Nov 2026', bn: 'আপডেট নভেম্বর ২০২৬' },
    steps: [
      {
        heading: { en: '1. Prioritize UFS 2.2 Storage Over High Megapixel Claims', bn: '১. বেশি মেগাপিক্সেলের চেয়ে UFS 2.2 স্টোরেজকে গুরুত্ব দিন' },
        body: {
          en: 'Storage speed dictates how fast apps open a year later. Look for UFS 2.2 instead of older eMMC 5.1 storage whenever spending above ৳18,000.',
          bn: '১৮,০০০ টাকার বেশি বাজেটে অবশ্যই eMMC 5.1-এর বদলে UFS 2.2 স্টোরেজযুক্ত ফোন বেছে নিন, এতে ফোন দীর্ঘদিন ফাস্ট থাকবে।',
        },
      },
      {
        heading: { en: '2. Demand Full HD+ Display (1080p)', bn: '২. ফুল এইচডি+ (১০৮০পি) ডিসপ্লে নিশ্চিত করুন' },
        body: {
          en: 'A 1080p AMOLED or crisp IPS panel keeps Bangla fonts sharp and readable compared to coarse 720p screens.',
          bn: 'বাংলা লেখা স্পষ্ট ও ঝকঝকে পড়ার জন্য ৭২০পি-র বদলে ১০৮০পি ফুল এইচডি+ অ্যামোলেড বা ভালো আইপিএস ডিসপ্লে বেছে নিন।',
        },
      },
      {
        heading: { en: '3. Minimum 6GB Physical RAM', bn: '৩. অন্তত ৬ জিবি আসল র‍্যাম' },
        body: {
          en: 'Do not rely on marketing "Virtual RAM" labels—aim for at least 6GB or 8GB physical LPDDR4X RAM for smooth multitasking.',
          bn: 'ভার্চুয়াল র‍্যামের বিজ্ঞাপনে বিভ্রান্ত না হয়ে কমপক্ষে ৬ জিবি বা ৮ জিবি ফিজিক্যাল র‍্যাম আছে এমন মডেল নিন।',
        },
      },
    ],
  },
  {
    id: 'guide-amoled-vs-ips',
    topic: { en: 'Display & Battery', bn: 'ডিসপ্লে ও ব্যাটারি' },
    title: {
      en: 'AMOLED vs IPS LCD & Fast Charging Care Tips',
      bn: 'অ্যামোলেড বনাম আইপিএস এলসিডি এবং ফাস্ট চার্জিংয়ে ব্যাটারি ভালো রাখার উপায়',
    },
    summary: {
      en: 'Learn which panel suits outdoor sunlight, how PWM dimming works, and habits that keep battery health above 85% after 2 years.',
      bn: 'রোদে কোন ডিসপ্লে ভালো দেখা যায় এবং কীভাবে চার্জ দিলে ২ বছর পরও ব্যাটারি হেলথ ৮৫%-এর উপরে থাকে।',
    },
    readTime: { en: '4 min guide', bn: '৪ মিনিটের গাইড' },
    updatedAt: { en: 'Updated Nov 2026', bn: 'আপডেট নভেম্বর ২০২৬' },
    steps: [
      {
        heading: { en: '1. Outdoor Sunlight Brightness Matters Most', bn: '১. রোদে ব্যবহারের জন্য নিটস (nits) ব্রাইটনেস দেখুন' },
        body: {
          en: 'Look for at least 800–1000 nits HBM (High Brightness Mode) so maps and messages remain legible outdoors at noon.',
          bn: 'দুপুরের রোদে স্ক্রিন স্পষ্ট দেখতে অন্তত ৮০০ থেকে ১০০০ নিটস HBM ব্রাইটনেস আছে কিনা দেখে নিন।',
        },
      },
      {
        heading: { en: '2. Avoid Charging Under Hot Cushions', bn: '২. অতিরিক্ত তাপে ফাস্ট চার্জিং এড়িয়ে চলুন' },
        body: {
          en: 'Keep your phone on a hard, ventilated desk during 45W–80W charging and avoid heavy gaming while plugged in to preserve lithium battery chemistry.',
          bn: '৪৫-৮০ ওয়াট ফাস্ট চার্জিংয়ের সময় ফোনটি শক্ত ও বাতাস চলাচল করে এমন জায়গায় রাখুন এবং চার্জে বসিয়ে ভারী গেম খেলা থেকে বিরত থাকুন।',
        },
      },
    ],
  },
];
