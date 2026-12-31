/**
 * Single Source of Truth for The Royal Bengali Wedding: Sreejonee & Rohit.
 * All copy, names, honorifics, dates, times, venues, URLs, photos, captions,
 * and functions come exclusively from Section B of Master Prompt V5.2.
 * Never invent or silently alter any family detail here.
 */

export interface WeddingFunction {
  id: string;
  order: number;
  nameEn: string;
  nameBn: string;
  dateDisplay: string;
  weekday: string;
  isoDate: string; // YYYY-MM-DD in Asia/Kolkata
  startTimeDisplay: string;
  startIso: string; // ISO string with +05:30 offset
  endTimeDisplay: string | null; // null if not supplied by family
  endIso: string | null; // null if not supplied by family
  calendarEndIso: string | null; // explicit calendar override if supplied
  venue: string;
  mapsUrl: string;
  dressCode: string | null;
  accentSwatch: string | null;
  guestGroups: string[]; // empty means open to all guest groups
  motif: 'alpona' | 'lotus' | 'holud' | 'topor' | 'food' | 'mehndi' | 'dristi' | 'garlands' | 'vermillion' | 'banquet' | 'couple';
}

export interface GalleryPhoto {
  id: string;
  webp: string;
  jpg: string;
  thumbJpg: string;
  originalFilename: string;
  alt: string;
  caption: string;
  aspect: string; // width / height ratio hint
}

export interface AssetCredit {
  name: string;
  purpose: string;
  source: string;
  licence: string;
  dimensions: string;
  format: string;
}

export interface WeddingData {
  monogram: string;
  preferredOrder: 'bride-first';
  invitingFamily: string;
  bride: {
    nameEn: string;
    nameBn: string;
    parentsEn: string;
    parentsBn: string;
    bio: string;
    photo: {
      webp: string;
      jpg: string;
      thumbJpg: string;
      originalFilename: string;
      alt: string;
    };
  };
  groom: {
    nameEn: string;
    nameBn: string;
    parentsEn: string;
    parentsBn: string;
    bio: string;
    photo: {
      webp: string;
      jpg: string;
      thumbJpg: string;
      originalFilename: string;
      alt: string;
    };
  };
  invocation: {
    sanskritLine1: string;
    sanskritLine2: string;
    english: string;
  };
  wording: {
    en: string;
    bn: string;
  };
  ceremony: {
    dateDisplay: string;
    weekday: string;
    bengaliDateEn: string;
    bengaliDateBn: string;
    lagnaDisplay: string;
    startIso: string; // +05:30 IST
    endIso: string | null; // Not Required / not supplied
    calendarEndIso: string | null; // Not required / not supplied
    dayEndFallbackIso: string; // End of wedding day in IST for celebration message transition only
    actualCalendarDate: string;
    venueName: string;
    venueAddress: string;
    venueFull: string;
    mapsUrl: string;
    dressCode: string | null;
  };
  messages: {
    blessing: string;
    closing: string;
  };
  music: {
    title: string;
    src: string;
    approvedForWebsiteAndVideo: boolean;
  };
  rsvp: {
    whatsappNumber: string | null; // Not yet supplied by family; never invent one
    deadline: string | null; // Not yet supplied by family
  };
  sharing: {
    title: string; // Bride-first per Section B1 (note: B2 had [Groom] & [Bride] placeholder, flagged in notes)
    description: string;
    previewImage: string;
    domain: string | null;
  };
  functions: WeddingFunction[];
  gallery: GalleryPhoto[];
  videos: {
    landscape: {
      src: string;
      label: string;
      resolution: string;
      durationSeconds: number;
      poster: string;
    };
    portrait: {
      src: string;
      label: string;
      resolution: string;
      durationSeconds: number;
      poster: string;
    };
    storyboard: Array<{ scene: string; seconds: number }>;
  };
  bengaliInterfaceLabels: Array<{
    en: string;
    bn: string;
    status: 'Approved by family' | 'Proposed for family approval';
  }>;
  assetInventory: AssetCredit[];
}


const assetUrl = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
export const WEDDING_DATA: WeddingData = {
  monogram: 'RS',
  preferredOrder: 'bride-first',
  invitingFamily: "Bride's family",

  bride: {
    nameEn: 'Sreejonee Biswas',
    nameBn: 'সৃজনী বিশ্বাস',
    parentsEn: 'Mr. Samirendra Biswas & Mrs. Lipika Biswas',
    parentsBn: 'শ্রী সমীরেন্দ্র বিশ্বাস ও শ্রীমতী লিপিকা বিশ্বাস',
    bio: 'A beautiful blend of intellect, grace and kindness, she carries a heart that feels deeply and cares endlessly. With a soft spot for furry friends, a love for flowers and an unmistakable zest for celebrations, she brings warmth and sunshine wherever she goes.',
    photo: {
      webp: assetUrl('assets/images/bride.webp'),
      jpg: assetUrl('assets/images/bride.jpg'),
      thumbJpg: assetUrl('assets/images/bride-md.jpg'),
      originalFilename: 'Bride.jpeg',
      alt: 'Portrait of the bride, Sreejonee Biswas',
    },
  },

  groom: {
    nameEn: 'Rohit Mitra',
    nameBn: 'রোহিত মিত্র',
    parentsEn: 'Mr. Nisith Kumar Mitra & Mrs. Mahua Mitra',
    parentsBn: 'শ্রী নিশীথ কুমার মিত্র ও শ্রীমতী মহুয়া মিত্র',
    bio: 'A curious soul with a love for technology, photography and travelling, he finds happiness in exploring the little wonders of life. Hardworking by nature and a hopeless romantic at heart, he is endlessly in love with his bride and takes the greatest pride in being her biggest admirer and cheerleader.',
    photo: {
      webp: assetUrl('assets/images/groom.webp'),
      jpg: assetUrl('assets/images/groom.jpg'),
      thumbJpg: assetUrl('assets/images/groom-md.jpg'),
      originalFilename: 'Groom.jpeg',
      alt: 'Portrait of the groom, Rohit Mitra',
    },
  },

  invocation: {
    sanskritLine1: '॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥',
    sanskritLine2: '॥ যদিদং হৃদয়ং মম, ত্বদিদং হৃদয়ং তব ॥',
    english:
      'With the blessings of the Divine and the elders, the bride’s family warmly invites you to witness and hallow the union of our daughter.',
  },

  wording: {
    en: 'With immense joy and heartfelt blessings, we invite you to celebrate the wedding of our beloved daughter, Sreejonee, with Rohit, and grace the couple with your presence as they embark on a beautiful journey of togetherness.',
    bn: 'আমাদের স্নেহের সৃজনী ও রোহিতের শুভ পরিণয়ে আপনাকে সাদর আমন্ত্রণ। দুটি মনের এই সুন্দর মিলনে আপনার উপস্থিতি ও আশীর্বাদে অনুষ্ঠানটি আরও মঙ্গলময় হয়ে উঠুক।',
  },

  ceremony: {
    dateDisplay: '20th February, 2028',
    weekday: 'Sunday',
    bengaliDateEn: '7th Falgun, 1434 Bangabda',
    bengaliDateBn: '৭ই ফাল্গুন, ১৪৩৪ বঙ্গাব্দ',
    lagnaDisplay: '19:00 IST (7:00 pm onwards)',
    startIso: '2028-02-20T19:00:00+05:30',
    endIso: null,
    calendarEndIso: null,
    dayEndFallbackIso: '2028-02-20T23:59:59+05:30',
    actualCalendarDate: '20 February 2028',
    venueName: 'PARKSTONE',
    venueAddress: '150A, Diamond Harbour Rd, Pora Aswathatola, Behala Thakurpukur, Kolkata 700063',
    venueFull: 'PARKSTONE, 150A, Diamond Harbour Rd, Pora Aswathatola, Behala Thakurpukur, Kolkata 700063',
    mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5',
    dressCode: null,
  },

  messages: {
    blessing:
      'May grace guide their steps, may patience steady their home, and may their union endure in sacred harmony.',
    closing:
      'With abiding gratitude and humble reverence, the bride’s family awaits your presence to sanctify this occasion.',
  },

  music: {
    title: 'Sacred Ghazal',
    src: `${import.meta.env.BASE_URL}assets/aistudio/Sacred_Ghazal_d0923517.mp3`,
    approvedForWebsiteAndVideo: true,
  },

  rsvp: {
    whatsappNumber: null,
    deadline: null,
  },

  sharing: {
    title: 'The Wedding Celebration of Sreejonee & Rohit',
    description:
      'Sunday, 20th February, 2028 (7th Falgun, 1434 Bangabda) · 7:00 pm onwards · PARKSTONE, Kolkata',
    previewImage: assetUrl('assets/images/og-preview.jpg'),
    domain: null,
  },

  functions: [
    {
      id: 'bridal-luncheon',
      order: 1,
      nameEn: 'Bridal Luncheon Ceremony',
      nameBn: 'আইবুড়োভাত',
      dateDisplay: '19th February, 2028',
      weekday: 'Saturday',
      isoDate: '2028-02-19',
      startTimeDisplay: '02:00 pm onwards',
      startIso: '2028-02-19T14:00:00+05:30',
      endTimeDisplay: '04:00 pm (19 Feb 2028)',
      endIso: '2028-02-19T16:00:00+05:30',
      calendarEndIso: null,
      venue: 'Behala Thakurpukur, Kolkata',
      mapsUrl: 'https://maps.app.goo.gl/L7qe7eXVxBZDkrQA9',
      dressCode: null,
      accentSwatch: null,
      guestGroups: [],
      motif: 'food',
    },
    {
      id: 'mehndi',
      order: 2,
      nameEn: 'Mehndi Ceremony',
      nameBn: 'মেহেন্দি',
      dateDisplay: '19th February, 2028',
      weekday: 'Saturday',
      isoDate: '2028-02-19',
      startTimeDisplay: '06:00 pm onwards',
      startIso: '2028-02-19T18:00:00+05:30',
      endTimeDisplay: '09:00 pm (19 Feb 2028)',
      endIso: '2028-02-19T21:00:00+05:30',
      calendarEndIso: null,
      venue: 'Behala Thakurpukur, Kolkata',
      mapsUrl: 'https://maps.app.goo.gl/L7qe7eXVxBZDkrQA9',
      dressCode: null,
      accentSwatch: null,
      guestGroups: [],
      motif: 'mehndi',
    },
    {
      id: 'haldi',
      order: 3,
      nameEn: 'Haldi Ceremony',
      nameBn: 'গায়ে হলুদ',
      dateDisplay: '20th February, 2028',
      weekday: 'Sunday',
      isoDate: '2028-02-20',
      startTimeDisplay: '10:00 am onwards',
      startIso: '2028-02-20T10:00:00+05:30',
      endTimeDisplay: null,
      endIso: null,
      calendarEndIso: null,
      venue: 'Behala Thakurpukur, Kolkata',
      mapsUrl: 'https://maps.app.goo.gl/L7qe7eXVxBZDkrQA9',
      dressCode: 'Yellow Saree / Yellow Kurti for our Queens, and Yellow Kurtas / Punjabis for our Kings.',
      accentSwatch: '#D99B26',
      guestGroups: [],
      motif: 'holud',
    },
    {
      id: 'wedding-ceremony',
      order: 9,
      nameEn: 'The Wedding Ceremony',
      nameBn: 'শুভ বিবাহ',
      dateDisplay: '20th February, 2028',
      weekday: 'Sunday',
      isoDate: '2028-02-20',
      startTimeDisplay: '09:00 pm',
      startIso: '2028-02-20T21:00:00+05:30',
      endTimeDisplay: null,
      endIso: null,
      calendarEndIso: null,
      venue: 'PARKSTONE, 150A, Diamond Harbour Rd, Pora Aswathatola, Behala Thakurpukur, Kolkata 700063',
      mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5',
      dressCode: null,
      accentSwatch: '#A52B32',
      guestGroups: [],
      motif: 'couple',
    },
    {
      id: 'shubho-dristi', order: 5, nameEn: 'Shubho Dristi', nameBn: 'শুভ দৃষ্টি', dateDisplay: '20th February, 2028', weekday: 'Sunday', isoDate: '2028-02-20', startTimeDisplay: '07:15 pm', startIso: '2028-02-20T19:15:00+05:30', endTimeDisplay: null, endIso: null, calendarEndIso: null, venue: 'PARKSTONE, Kolkata', mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5', dressCode: null, accentSwatch: '#D8C29A', guestGroups: [], motif: 'garlands',
    },
    {
      id: 'seven-rounds-garlands', order: 6, nameEn: 'Seven Rounds and Exchange of Garlands', nameBn: 'সাত পাক ও মালা বদল', dateDisplay: '20th February, 2028', weekday: 'Sunday', isoDate: '2028-02-20', startTimeDisplay: '07:45 pm', startIso: '2028-02-20T19:45:00+05:30', endTimeDisplay: null, endIso: null, calendarEndIso: null, venue: 'PARKSTONE, Kolkata', mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5', dressCode: null, accentSwatch: '#D8C29A', guestGroups: [], motif: 'dristi',
    },
    {
      id: 'sacred-vermillion', order: 7, nameEn: 'Sacred Vermillion', nameBn: 'সিঁদুর দান', dateDisplay: '20th February, 2028', weekday: 'Sunday', isoDate: '2028-02-20', startTimeDisplay: '08:00 pm', startIso: '2028-02-20T20:00:00+05:30', endTimeDisplay: null, endIso: null, calendarEndIso: null, venue: 'PARKSTONE, Kolkata', mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5', dressCode: null, accentSwatch: '#A52B32', guestGroups: [], motif: 'vermillion',
    },
    {
      id: 'wedding-banquet', order: 8, nameEn: 'Wedding Banquet', nameBn: 'নৈশভোজ', dateDisplay: '20th February, 2028', weekday: 'Sunday', isoDate: '2028-02-20', startTimeDisplay: '08:00 pm', startIso: '2028-02-20T20:00:00+05:30', endTimeDisplay: null, endIso: null, calendarEndIso: null, venue: 'PARKSTONE, Kolkata', mapsUrl: 'https://maps.app.goo.gl/dqsr4Uj7c3Rj5Qkz5', dressCode: null, accentSwatch: '#D8C29A', guestGroups: [], motif: 'banquet',
    },
  ],

  gallery: [
    {
      id: 'couple-1',
      webp: assetUrl('assets/images/couple-1.webp'),
      jpg: assetUrl('assets/images/couple-1.jpg'),
      thumbJpg: assetUrl('assets/images/couple-1-md.jpg'),
      originalFilename: 'Couple 1.jpeg',
      alt: 'Sreejonee and Rohit standing together in their college classroom',
      caption: 'Where it all began — their first photograph together in college.',
      aspect: '2 / 3',
    },
    {
      id: 'couple-2',
      webp: assetUrl('assets/images/couple-2.webp'),
      jpg: assetUrl('assets/images/couple-2.jpg'),
      thumbJpg: assetUrl('assets/images/couple-2-md.jpg'),
      originalFilename: 'Couple 2.jpeg',
      alt: 'Sreejonee and Rohit smiling together with snow-covered mountains behind them in Manali',
      caption: 'A magical winter memory from Manali, where they witnessed snowfall together for the first time.',
      aspect: '3 / 4',
    },
    {
      id: 'couple-yes',
      webp: assetUrl('assets/aistudio/Couple_Photo_3_08d9d1a2.jpg'),
      jpg: assetUrl('assets/aistudio/Couple_Photo_3_08d9d1a2.jpg'),
      thumbJpg: assetUrl('assets/aistudio/Couple_Photo_3_08d9d1a2.jpg'),
      originalFilename: 'Couple_Photo_3_08d9d1a2.jpg',
      alt: 'Sreejonee and Rohit smiling together while showing their rings outdoors',
      caption: 'And Then, She Said Yes…',
      aspect: '3 / 4',
    },
    {
      id: 'couple-3',
      webp: assetUrl('assets/images/couple-3.webp'),
      jpg: assetUrl('assets/images/couple-3.jpg'),
      thumbJpg: assetUrl('assets/images/couple-3-md.jpg'),
      originalFilename: 'Couple 3.jpeg',
      alt: 'Sreejonee and Rohit smiling at each other beneath a floral arch at their engagement',
      caption: 'The Day They Made It Official',
      aspect: '3 / 4',
    },
  ],

  videos: {
    landscape: {
      src: assetUrl('assets/videos/royal-bengali-wedding-landscape.mp4'),
      label: 'Invitation Film',
      resolution: '1920 × 1080 (16:9)',
      durationSeconds: 37,
      poster: assetUrl('assets/images/og-preview.jpg'),
    },
    portrait: {
      src: assetUrl('assets/videos/royal-bengali-wedding-portrait.mp4'),
      label: 'Story Film',
      resolution: '1080 × 1920 (9:16)',
      durationSeconds: 37,
      poster: assetUrl('assets/images/video-portrait-poster.jpg'),
    },
    storyboard: [
      { scene: 'Rajbari exterior', seconds: 5 },
      { scene: 'Closed doors', seconds: 4 },
      { scene: 'Monogram', seconds: 4 },
      { scene: 'Doors open', seconds: 6 },
      { scene: 'Golden light and move inside', seconds: 6 },
      { scene: 'Invitation card: names, date, lagna, venue', seconds: 8 },
      { scene: 'শুভ বিবাহ', seconds: 4 },
    ],
  },

  bengaliInterfaceLabels: [
    { en: 'Subho Bibaha', bn: 'শুভ বিবাহ', status: 'Approved by family' },
    { en: 'Bridal Luncheon Ceremony', bn: 'আইবুড়োভাত', status: 'Approved by family' },
    { en: 'Mehndi Ceremony', bn: 'মেহেন্দি', status: 'Approved by family' },
    { en: 'Haldi Ceremony', bn: 'গায়ে হলুদ', status: 'Approved by family' },
    { en: '7th Falgun, 1434 Bangabda', bn: '৭ই ফাল্গুন, ১৪৩৪ বঙ্গাব্দ', status: 'Approved by family' },
    { en: 'Enter the Rajbari', bn: 'শুভ প্রবেশ', status: 'Proposed for family approval' },
    { en: 'Bride', bn: 'কনে', status: 'Proposed for family approval' },
    { en: 'Groom', bn: 'বর', status: 'Proposed for family approval' },
    { en: 'Daughter of', bn: 'কন্যা', status: 'Proposed for family approval' },
    { en: 'Son of', bn: 'পুত্র', status: 'Proposed for family approval' },
    { en: 'Ceremonies', bn: 'শুভ অনুষ্ঠানসমূহ', status: 'Proposed for family approval' },
    { en: 'Memories', bn: 'স্মৃতিচারণ', status: 'Proposed for family approval' },
    { en: 'Venue', bn: 'অনুষ্ঠানস্থল', status: 'Proposed for family approval' },
    { en: 'Blessings', bn: 'আশীর্বাদ ও শুভেচ্ছা', status: 'Proposed for family approval' },
  ],

  assetInventory: [
    {
      name: 'Bride.jpeg → bride.webp / bride.jpg',
      purpose: 'Bride portrait in Couple editorial feature',
      source: 'Supplied by family (EXIF/GPS stripped)',
      licence: 'Family-owned personal photograph',
      dimensions: '4024 × 6048 original (optimized max 1400px)',
      format: 'WebP / Progressive JPEG',
    },
    {
      name: 'Groom.jpeg → groom.webp / groom.jpg',
      purpose: 'Groom portrait in Couple editorial feature',
      source: 'Supplied by family (EXIF/GPS stripped)',
      licence: 'Family-owned personal photograph',
      dimensions: '1064 × 1600 original (optimized max 1400px)',
      format: 'WebP / Progressive JPEG',
    },
    {
      name: 'Couple 1.jpeg → couple-1.webp / couple-1.jpg',
      purpose: 'Gallery item 1 (college memory)',
      source: 'Supplied by family (EXIF/GPS stripped)',
      licence: 'Family-owned personal photograph',
      dimensions: '3264 × 4928 original (optimized max 1400px)',
      format: 'WebP / Progressive JPEG',
    },
    {
      name: 'Couple 2.jpeg → couple-2.webp / couple-2.jpg',
      purpose: 'Gallery item 2 (Manali snowfall)',
      source: 'Supplied by family (EXIF/GPS stripped)',
      licence: 'Family-owned personal photograph',
      dimensions: '2461 × 3281 original (optimized max 1400px)',
      format: 'WebP / Progressive JPEG',
    },
    {
      name: 'Couple 3.jpeg → couple-3.webp / couple-3.jpg',
      purpose: 'Gallery item 3 (engagement)',
      source: 'Supplied by family (EXIF/GPS stripped)',
      licence: 'Family-owned personal photograph',
      dimensions: '3000 × 4000 original (optimized max 1400px)',
      format: 'WebP / Progressive JPEG',
    },
    {
      name: 'Sacred Ghazal.mp3',
      purpose: 'Website background music & invitation video score',
      source: 'Supplied by family',
      licence: 'Approved by family for website & videos',
      dimensions: '161.4s audio track',
      format: 'MP3 (website) / AAC in MP4 (videos)',
    },
    {
      name: 'Rajbari Architecture & Bengali Motifs',
      purpose: 'Entrance facade, columns, carved double doors, khorkhori shutters, lanterns, garlands, alpana, topor-mukut, conch, paired fish, lotus',
      source: 'Original bespoke inline SVG artwork',
      licence: 'Commissioned original vector art for this wedding',
      dimensions: 'Scalable vector (infinite DPI)',
      format: 'Inline SVG',
    },
    {
      name: 'og-preview.jpg',
      purpose: 'Open Graph / WhatsApp link preview image',
      source: 'Generated locally from wedding palette and Pango-shaped Bengali type',
      licence: 'Original asset for this wedding',
      dimensions: '1200 × 630',
      format: 'JPEG (< 300 KB)',
    },
    {
      name: 'royal-bengali-wedding-landscape.mp4',
      purpose: 'Landscape video invitation (37s, 7 scenes)',
      source: 'Composed locally via Pango/ImageMagick + FFmpeg with Sacred Ghazal score',
      licence: 'Original asset for this wedding',
      dimensions: '1920 × 1080, 30fps',
      format: 'H.264 MP4 + AAC audio',
    },
    {
      name: 'royal-bengali-wedding-portrait.mp4',
      purpose: 'Portrait story video invitation (37s, 7 scenes)',
      source: 'Separately composed locally via Pango/ImageMagick + FFmpeg with Sacred Ghazal score',
      licence: 'Original asset for this wedding',
      dimensions: '1080 × 1920, 30fps',
      format: 'H.264 MP4 + AAC audio',
    },
  ],
};

/**
 * Filter functions by guest group key when separate links are configured.
 * Note: Separate links are a convenience for guests, not access control.
 */
export function getFunctionsForGroup(groupKey?: string | null): WeddingFunction[] {
  const ordered = [...WEDDING_DATA.functions].sort((a, b) => a.order - b.order);
  if (!groupKey) return ordered;
  return ordered.filter(
    (fn) => fn.guestGroups.length === 0 || fn.guestGroups.includes(groupKey)
  );
}
