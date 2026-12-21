export type FlavorSlug = 'burst' | 'cola-boost' | 'refresh' | 'power' | 'recharge' | 'original';

export interface StoryChapter {
  index: string;
  label: string;
  heading: string;
  body: string;
  align: 'left' | 'right';
  detailLabel: string;
  detailValue: string;
}

export interface FlavorConfig {
  slug: FlavorSlug;
  brand: string;
  name: string;
  words: string[];
  badgeCopy: string;
  tagline: string;
  statusLabel: string;
  description: string;
  themeColor: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentText: string;
  pageBg: string;
  surface: string;
  surfaceBorder: string;
  surfaceInk: string;
  surfaceInkSoft: string;
  backdropGradient: string;
  rimLightHex: number;
  secondaryRimHex: number;
  keyLightHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  fogHex: number;
  capHex: number;
  liquidHex: number;
  liquidAttenuationHex: number;
  labelUrl: string;
  labelPrimaryHex: string;
  labelSecondaryHex: string;
  labelAccentHex: string;
  labelInkHex: string;
  fizzDensity: number;
  fizzSpeed: number;
  fizzColorHex: number;
  garnishType: 'burst' | 'cola' | 'refresh' | 'power' | 'recharge' | 'original';
  nameStyle: 'italic' | 'normal';
  nameCase: 'uppercase' | 'none';
  iconLetter: string;
  iconBg: string;
  iconFg: string;
  specs: {
    volume: string;
    energy: string;
    caffeine: string;
    keyBoost: string;
  };
  nutrition: {
    energy: string;
    protein: string;
    carbs: string;
    sugars: string;
    fat: string;
    b3: string;
    b5: string;
    b6: string;
    b12: string;
  };
  story: StoryChapter[];
  /** Optional ISO launch timestamp, e.g. "2027-01-15T09:00:00+03:00". Leave empty for "Coming soon". */
  launchDate: string;
}

export const FLAVOR_ORDER: readonly FlavorSlug[] = [
  'burst',
  'cola-boost',
  'refresh',
  'power',
  'recharge',
  'original',
];

export const FLAVORS: Record<FlavorSlug, FlavorConfig> = {
  burst: {
    slug: 'burst',
    brand: 'STEAM',
    name: 'Burst',
    words: ['Burst'],
    badgeCopy: 'Made with Zinc & Vitamin C',
    tagline: 'Bring your A-game. Make every moment count.',
    statusLabel: 'Coming soon',
    description:
      'STEAM Burst Energy Drink with Zinc & Vitamin C from Kenafric Beverages & Bottling Limited. 400 ml PET bottle.',
    themeColor: '#6f3493',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.86)',
    accent: '#fef458',
    accentText: '#1b1d4c',
    pageBg: '#6f3493',
    surface: 'rgba(52, 17, 70, 0.86)',
    surfaceBorder: 'rgba(254, 244, 88, 0.34)',
    surfaceInk: '#ffffff',
    surfaceInkSoft: 'rgba(255, 255, 255, 0.82)',
    backdropGradient:
      'radial-gradient(120% 95% at 68% 40%, #9b4dca 0%, #6f3493 42%, #4a1c66 76%, #2b0f3b 100%)',
    rimLightHex: 0xfef458,
    secondaryRimHex: 0xb967ff,
    keyLightHex: 0xfff8f0,
    hemiSkyHex: 0xe6c7ff,
    hemiGroundHex: 0x341146,
    fogHex: 0x6f3493,
    capHex: 0x261036,
    liquidHex: 0x3b0c63,
    liquidAttenuationHex: 0x1c0433,
    labelUrl: '/textures/steam-burst-label.webp',
    labelPrimaryHex: '#6f3493',
    labelSecondaryHex: '#341146',
    labelAccentHex: '#fef458',
    labelInkHex: '#ffffff',
    fizzDensity: 66,
    fizzSpeed: 1.05,
    fizzColorHex: 0xfef458,
    garnishType: 'burst',
    nameStyle: 'italic',
    nameCase: 'uppercase',
    iconLetter: 'B',
    iconBg: '#6f3493',
    iconFg: '#fef458',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '182 kJ / 44 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Zinc & Vitamin C',
    },
    nutrition: {
      energy: '182 kJ / 44 kcal',
      protein: '0.0 g',
      carbs: '11 g',
      sugars: '11 g',
      fat: '0.0 g',
      b3: '8.0 mg',
      b5: '2.0 mg',
      b6: '2.0 mg',
      b12: '2.0 µg',
    },
    story: [
      {
        index: '01',
        label: 'Functional Blend',
        heading: 'With Zinc & Vitamin C',
        body: 'Packed with zinc and vitamin C. Zinc plays an important role in brain function, while vitamin C helps fight tiredness and fatigue so every moment counts.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: 'Zinc + Vitamin C + B3/B5/B6/B12',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Built cold in a 400 ml grab-and-go bottle',
        body: 'Resealable ribbed screw cap over a glossy, chilled 400 ml PET silhouette wrapped in the signature royal purple and volt yellow STEAM Burst sleeve.',
        align: 'right',
        detailLabel: 'Caffeine & Taurine',
        detailValue: '30 mg/100 ml · 0.03% Taurine',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Crisp lift made in Nairobi, Kenya',
        body: 'Store in a cool dry place and serve chilled. Up to 3 bottles per day. Crafted by Kenafric Beverages & Bottling Limited (ISO 22000 Certified).',
        align: 'left',
        detailLabel: 'Per 100 ml',
        detailValue: '182 kJ / 44 kcal · 11 g carbs',
      },
    ],
    launchDate: '',
  },
  'cola-boost': {
    slug: 'cola-boost',
    brand: 'STEAM',
    name: 'Cola Boost',
    words: ['Cola', 'Boost'],
    badgeCopy: 'Made with Ginseng',
    tagline: 'Keep your spirits high. Live life full on.',
    statusLabel: 'Coming soon',
    description:
      'STEAM Cola Boost Energy Drink with Ginseng from Kenafric Beverages & Bottling Limited. 400 ml PET bottle.',
    themeColor: '#ed1e24',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.86)',
    accent: '#fef458',
    accentText: '#1b1d4c',
    pageBg: '#ed1e24',
    surface: 'rgba(122, 19, 21, 0.88)',
    surfaceBorder: 'rgba(254, 244, 88, 0.36)',
    surfaceInk: '#ffffff',
    surfaceInkSoft: 'rgba(255, 255, 255, 0.84)',
    backdropGradient:
      'radial-gradient(115% 90% at 70% 36%, #ff3b3f 0%, #ed1e24 44%, #a81216 78%, #5e0b0d 100%)',
    rimLightHex: 0xfef458,
    secondaryRimHex: 0x1b1d4c,
    keyLightHex: 0xfff5e8,
    hemiSkyHex: 0xffc6c8,
    hemiGroundHex: 0x5e0b0d,
    fogHex: 0xed1e24,
    capHex: 0x16161a,
    liquidHex: 0x220803,
    liquidAttenuationHex: 0x0e0201,
    labelUrl: '/textures/steam-cola-boost-label.webp',
    labelPrimaryHex: '#ed1e24',
    labelSecondaryHex: '#7a1315',
    labelAccentHex: '#fef458',
    labelInkHex: '#ffffff',
    fizzDensity: 105,
    fizzSpeed: 1.4,
    fizzColorHex: 0xfef458,
    garnishType: 'cola',
    nameStyle: 'normal',
    nameCase: 'uppercase',
    iconLetter: 'C',
    iconBg: '#ed1e24',
    iconFg: '#fef458',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '183 kJ / 44 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Panax Ginseng Root',
    },
    nutrition: {
      energy: '183 kJ / 44 kcal',
      protein: '0.0 g',
      carbs: '11 g',
      sugars: '11 g',
      fat: '0.0 g',
      b3: '8.0 mg',
      b5: '2.0 mg',
      b6: '2.0 mg',
      b12: '2.0 µg',
    },
    story: [
      {
        index: '01',
        label: 'Functional Blend',
        heading: 'With Ginseng & B Vitamins',
        body: 'Infused with ginseng, a root traditionally valued for vitality, and B vitamins that help the body turn food into energy to keep you moving full on.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: 'Panax Ginseng + B3/B5/B6/B12',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Bold crimson shell with dark cola pour',
        body: 'A contoured 400 ml PET bottle topped with a crimson screw cap reveals deep sparkling cola inside, wrapped in red, navy, and electric yellow.',
        align: 'right',
        detailLabel: 'Caffeine & Taurine',
        detailValue: '30 mg/100 ml · 0.03% Taurine',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Chilled kick crafted in Kenya',
        body: 'Best served ice cold. Recommended serving up to 3 bottles per day. Bottled by Kenafric Beverages & Bottling Limited, Ruaraka, Nairobi.',
        align: 'left',
        detailLabel: 'Per 100 ml',
        detailValue: '183 kJ / 44 kcal · 11 g carbs',
      },
    ],
    launchDate: '',
  },
  refresh: {
    slug: 'refresh',
    brand: 'STEAM',
    name: 'Refresh',
    words: ['Refresh'],
    badgeCopy: 'Made with Electrolytes',
    tagline: 'Stay fresh. Keep moving. Make the most of your day.',
    statusLabel: 'Coming soon',
    description:
      'STEAM Refresh Energy Drink with Electrolytes from Kenafric Beverages & Bottling Limited. 400 ml PET bottle.',
    themeColor: '#f9dd4d',
    ink: '#231f20',
    inkSoft: 'rgba(35, 31, 32, 0.80)',
    accent: '#231f20',
    accentText: '#f9dd4d',
    pageBg: '#f9dd4d',
    surface: 'rgba(35, 31, 32, 0.92)',
    surfaceBorder: 'rgba(35, 31, 32, 0.24)',
    surfaceInk: '#fffef2',
    surfaceInkSoft: 'rgba(255, 254, 242, 0.82)',
    backdropGradient:
      'radial-gradient(115% 92% at 70% 38%, #fff69e 0%, #f9dd4d 42%, #ebc31e 78%, #d4a60a 100%)',
    rimLightHex: 0xffe97a,
    secondaryRimHex: 0x231f20,
    keyLightHex: 0xfff8dc,
    hemiSkyHex: 0xfff0a3,
    hemiGroundHex: 0xa67c00,
    fogHex: 0xf9dd4d,
    capHex: 0x141418,
    liquidHex: 0xbf7000,
    liquidAttenuationHex: 0x703f00,
    labelUrl: '/textures/steam-refresh-label.webp',
    labelPrimaryHex: '#f9dd4d',
    labelSecondaryHex: '#231f20',
    labelAccentHex: '#231f20',
    labelInkHex: '#231f20',
    fizzDensity: 46,
    fizzSpeed: 0.72,
    fizzColorHex: 0xffffff,
    garnishType: 'refresh',
    nameStyle: 'normal',
    nameCase: 'uppercase',
    iconLetter: 'R',
    iconBg: '#f9dd4d',
    iconFg: '#231f20',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '176 kJ / 42 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Himalayan Salt Electrolytes',
    },
    nutrition: {
      energy: '176 kJ / 42 kcal',
      protein: '0.0 g',
      carbs: '10.5 g',
      sugars: '10.5 g',
      fat: '0.0 g',
      b3: '8.0 mg',
      b5: '2.0 mg',
      b6: '2.0 mg',
      b12: '2.0 µg',
    },
    story: [
      {
        index: '01',
        label: 'Functional Blend',
        heading: 'With Electrolytes & Himalayan Salt',
        body: 'Infused with Himalayan salt, which contains sodium—an essential electrolyte that helps maintain the body’s fluid balance while keeping you moving.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: 'Himalayan Salt + B3/B5/B6/B12',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Radiant yellow & matte charcoal 400 ml PET',
        body: 'Capped with a matte black ribbed screw lid over glowing citrus-gold liquid, wrapped cleanly in the bold volt yellow and charcoal STEAM Refresh label.',
        align: 'right',
        detailLabel: 'Caffeine & Taurine',
        detailValue: '30 mg/100 ml · 0.03% Taurine',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Lighter calories, crisp hydration energy',
        body: 'Store in a cool dry place and enjoy chilled. Up to 3 bottles per day. Product of Kenya by Kenafric Beverages & Bottling Limited.',
        align: 'left',
        detailLabel: 'Per 100 ml',
        detailValue: '176 kJ / 42 kcal · 10.5 g carbs',
      },
    ],
    launchDate: '',
  },
  power: {
    slug: 'power',
    brand: 'STEAM',
    name: 'Power',
    words: ['Power'],
    badgeCopy: 'With Extra Taurine',
    tagline: 'Energize your potential with extra taurine & B vitamins.',
    statusLabel: 'Available now',
    description:
      'STEAM Power Energy Drink with Extra Taurine and B Vitamins from Kenafric Beverages & Bottling Limited. 400 ml PET bottle.',
    themeColor: '#1c1d18',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.84)',
    accent: '#fef458',
    accentText: '#141417',
    pageBg: '#1c1d18',
    surface: 'rgba(24, 24, 22, 0.92)',
    surfaceBorder: 'rgba(254, 244, 88, 0.34)',
    surfaceInk: '#ffffff',
    surfaceInkSoft: 'rgba(255, 255, 255, 0.82)',
    backdropGradient:
      'radial-gradient(115% 92% at 68% 38%, #3c3d38 0%, #232420 46%, #141412 80%, #09090a 100%)',
    rimLightHex: 0xfef458,
    secondaryRimHex: 0xc47b16,
    keyLightHex: 0xfff5de,
    hemiSkyHex: 0xffecc2,
    hemiGroundHex: 0x161412,
    fogHex: 0x1c1d18,
    capHex: 0x141416,
    liquidHex: 0xb86f0e,
    liquidAttenuationHex: 0x5c3404,
    labelUrl: '/textures/steam-power-label.webp',
    labelPrimaryHex: '#1c1d18',
    labelSecondaryHex: '#3c3d38',
    labelAccentHex: '#fef458',
    labelInkHex: '#ffffff',
    fizzDensity: 78,
    fizzSpeed: 1.2,
    fizzColorHex: 0xfef458,
    garnishType: 'power',
    nameStyle: 'italic',
    nameCase: 'uppercase',
    iconLetter: 'P',
    iconBg: '#1c1d18',
    iconFg: '#fef458',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '240 kJ / 57 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Extra Taurine (0.2%)',
    },
    nutrition: {
      energy: '240 kJ / 57 kcal',
      protein: '0.0 g',
      carbs: '10.23 g',
      sugars: '10 g',
      fat: '0.0 g',
      b3: '3.2 mg',
      b5: '—',
      b6: '0.3 mg',
      b12: '—',
    },
    story: [
      {
        index: '01',
        label: 'Core Formula',
        heading: 'With Extra Taurine',
        body: 'Energize your potential with STEAM Power, packed with B vitamins and extra taurine (0.2%)—a complete source of vitality to awaken your senses.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: '0.2% Taurine + B3 & B6 + Inositol',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Carbon black sleeve & golden-amber pour',
        body: 'The tall, slender 400 ml PET bottle with a glossy black screw cap wraps matte black graphics and silver trim around rich golden-amber liquid.',
        align: 'right',
        detailLabel: 'Format',
        detailValue: '400 ml Resealable PET',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Kenyan favorite served ice cold',
        body: 'Part of the core STEAM lineup from Kenafric Beverages & Bottling Limited. Store in a cool dry place and enjoy chilled.',
        align: 'left',
        detailLabel: 'Origin',
        detailValue: 'Nairobi, Kenya · Available now',
      },
    ],
    launchDate: '',
  },
  recharge: {
    slug: 'recharge',
    brand: 'STEAM',
    name: 'Recharge',
    words: ['Recharge'],
    badgeCopy: 'Vitamins and Magnesium',
    tagline: 'Unlock your potential with vitamins and magnesium.',
    statusLabel: 'Available now',
    description:
      'STEAM Recharge Energy Drink with Vitamins and Magnesium from Kenafric Beverages & Bottling Limited. 400 ml PET bottle.',
    themeColor: '#d9451c',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.88)',
    accent: '#fef458',
    accentText: '#1b1d4c',
    pageBg: '#c93c16',
    surface: 'rgba(92, 24, 9, 0.88)',
    surfaceBorder: 'rgba(254, 244, 88, 0.36)',
    surfaceInk: '#ffffff',
    surfaceInkSoft: 'rgba(255, 255, 255, 0.84)',
    backdropGradient:
      'radial-gradient(115% 92% at 68% 38%, #f0602b 0%, #c93c16 44%, #8d2409 78%, #4d1204 100%)',
    rimLightHex: 0xfef458,
    secondaryRimHex: 0x1b1d4c,
    keyLightHex: 0xfff0e0,
    hemiSkyHex: 0xffc6a8,
    hemiGroundHex: 0x4d1204,
    fogHex: 0xc93c16,
    capHex: 0x141416,
    liquidHex: 0xc44e10,
    liquidAttenuationHex: 0x6b2504,
    labelUrl: 'procedural',
    labelPrimaryHex: '#e04a1f',
    labelSecondaryHex: '#1b1d4c',
    labelAccentHex: '#fef458',
    labelInkHex: '#ffffff',
    fizzDensity: 74,
    fizzSpeed: 1.12,
    fizzColorHex: 0xffd28a,
    garnishType: 'recharge',
    nameStyle: 'italic',
    nameCase: 'uppercase',
    iconLetter: 'R',
    iconBg: '#d9451c',
    iconFg: '#fef458',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '182 kJ / 43 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Vitamins & Magnesium',
    },
    nutrition: {
      energy: '182 kJ / 43 kcal',
      protein: '0.0 g',
      carbs: '11 g',
      sugars: '11 g',
      fat: '0.0 g',
      b3: '8.0 mg',
      b5: '2.0 mg',
      b6: '2.0 mg',
      b12: '2.0 µg',
    },
    story: [
      {
        index: '01',
        label: 'Functional Blend',
        heading: 'With Vitamins and Magnesium',
        body: 'Formulated with added vitamins and magnesium to help recharge your body, restore energy levels, and keep you sharp throughout demanding days.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: 'Magnesium + Vitamin C + B Vitamins',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Fiery orange-red sleeve & amber liquid',
        body: 'Glossy black ribbed cap over clear condensed headspace and rich amber-orange liquid, wrapped in bold fiery red-orange and deep navy STEAM branding.',
        align: 'right',
        detailLabel: 'Format',
        detailValue: '400 ml Resealable PET',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Crisp lift crafted in Nairobi',
        body: 'Part of the core STEAM 400 ml energy range by Kenafric Beverages & Bottling Limited. Store cool and serve chilled.',
        align: 'left',
        detailLabel: 'Origin',
        detailValue: 'Nairobi, Kenya · Available now',
      },
    ],
    launchDate: '',
  },
  original: {
    slug: 'original',
    brand: 'STEAM',
    name: 'Original',
    words: ['Original'],
    badgeCopy: 'Classic Energy Formula',
    tagline: 'The unmistakable chilled blue classic that started it all.',
    statusLabel: 'Available now',
    description:
      'STEAM Original Energy Drink from Kenafric Beverages & Bottling Limited. Iconic cobalt blue 400 ml PET bottle.',
    themeColor: '#1689cb',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.88)',
    accent: '#fef458',
    accentText: '#1b1d4c',
    pageBg: '#0f6db0',
    surface: 'rgba(13, 66, 118, 0.9)',
    surfaceBorder: 'rgba(254, 244, 88, 0.34)',
    surfaceInk: '#ffffff',
    surfaceInkSoft: 'rgba(255, 255, 255, 0.84)',
    backdropGradient:
      'radial-gradient(115% 92% at 68% 38%, #2faae0 0%, #1689cb 44%, #0d5894 78%, #07315c 100%)',
    rimLightHex: 0x7be0ff,
    secondaryRimHex: 0x1b1d4c,
    keyLightHex: 0xf2faff,
    hemiSkyHex: 0xbfefff,
    hemiGroundHex: 0x07315c,
    fogHex: 0x0f6db0,
    capHex: 0x1b4fae,
    liquidHex: 0x0b1f75,
    liquidAttenuationHex: 0x040b30,
    labelUrl: '/textures/steam-original-label.webp',
    labelPrimaryHex: '#1689cb',
    labelSecondaryHex: '#124266',
    labelAccentHex: '#fef458',
    labelInkHex: '#ffffff',
    fizzDensity: 84,
    fizzSpeed: 1.15,
    fizzColorHex: 0xaef2ff,
    garnishType: 'original',
    nameStyle: 'italic',
    nameCase: 'uppercase',
    iconLetter: 'O',
    iconBg: '#1689cb',
    iconFg: '#fef458',
    specs: {
      volume: '400 ml PET Bottle',
      energy: '204 kJ / 49 kcal',
      caffeine: '120 mg / 400 ml',
      keyBoost: 'Tutti Frutti & B Vitamins',
    },
    nutrition: {
      energy: '204 kJ / 49 kcal',
      protein: '0.0 g',
      carbs: '10.23 g',
      sugars: '10 g',
      fat: '0.0 g',
      b3: '8.0 mg',
      b5: '2.0 mg',
      b6: '2.0 mg',
      b12: '2.0 µg',
    },
    story: [
      {
        index: '01',
        label: 'Iconic Original',
        heading: 'The signature STEAM Energy Drink',
        body: 'The original chilled blue energy classic combining tutti frutti flavor, caffeine, taurine (0.03%), and B3/B5/B6/B12 vitamins.',
        align: 'left',
        detailLabel: 'Active Formula',
        detailValue: 'Caffeine + Taurine + B3/B5/B6/B12',
      },
      {
        index: '02',
        label: 'PET Bottle',
        heading: 'Deep cobalt bottle & halftone cerulean sleeve',
        body: 'Topped with a matching cobalt blue ribbed screw cap and wrapped in the bold halftone cerulean-blue STEAM Original artwork.',
        align: 'right',
        detailLabel: 'Format',
        detailValue: '400 ml Resealable PET',
      },
      {
        index: '03',
        label: 'Energy Profile',
        heading: 'Built cold for Kenya since day one',
        body: 'Crafted by Kenafric Beverages & Bottling Limited (ISO 22000 Certified). Store in a cool dry place and enjoy ice cold.',
        align: 'left',
        detailLabel: 'Origin',
        detailValue: 'Nairobi, Kenya · Available now',
      },
    ],
    launchDate: '',
  },
};

export function isFlavorSlug(value: string): value is FlavorSlug {
  return (
    value === 'burst' ||
    value === 'cola-boost' ||
    value === 'refresh' ||
    value === 'power' ||
    value === 'recharge' ||
    value === 'original'
  );
}

/**
 * Resolves a URL pathname such as "/", "/cola-boost/", or "/refresh?foo=1"
 * to a valid FlavorSlug, defaulting to "burst".
 */
export function resolveFlavorFromPath(pathname: string): FlavorSlug {
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/^\/+|\/+$/g, '').toLowerCase();
  if (isFlavorSlug(cleaned)) {
    return cleaned;
  }
  const firstSegment = cleaned.split('/')[0];
  if (isFlavorSlug(firstSegment)) {
    return firstSegment;
  }
  return 'burst';
}

export function getAdjacentFlavor(current: FlavorSlug, direction: 1 | -1): FlavorSlug {
  const idx = FLAVOR_ORDER.indexOf(current);
  const nextIdx = (idx + direction + FLAVOR_ORDER.length) % FLAVOR_ORDER.length;
  return FLAVOR_ORDER[nextIdx];
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Steps a damped harmonic spring toward `target` using frame-rate-independent dt.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  const displacement = state.value - target;
  const force = -stiffness * displacement - damping * state.velocity;
  const velocity = state.velocity + force * clampedDt;
  const value = state.value + velocity * clampedDt;
  return { value, velocity };
}

export interface CountdownParts {
  active: boolean;
  expired: boolean;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Computes formatted countdown values for an optional ISO launch timestamp.
 */
export function computeCountdown(launchIso: string, nowMs: number): CountdownParts {
  const trimmed = launchIso.trim();
  if (!trimmed) {
    return { active: false, expired: false, days: '0', hours: '00', minutes: '00', seconds: '00' };
  }
  const targetMs = Date.parse(trimmed);
  if (Number.isNaN(targetMs)) {
    return { active: false, expired: false, days: '0', hours: '00', minutes: '00', seconds: '00' };
  }
  const leftMs = targetMs - nowMs;
  if (leftMs <= 0) {
    return { active: false, expired: true, days: '0', hours: '00', minutes: '00', seconds: '00' };
  }
  const totalSec = Math.floor(leftMs / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    active: true,
    expired: false,
    days: String(d),
    hours: padTwo(h),
    minutes: padTwo(m),
    seconds: padTwo(s),
  };
}

/**
 * Computes squash-and-stretch scale factors while the user presses and holds
 * the 3D bottle to build fizz pressure (`charge` in [0, 1]).
 */
export function computePressureScale(charge: number): { sx: number; sy: number; sz: number } {
  const c = Math.max(0, Math.min(1, charge));
  const squashY = 1 - c * 0.085;
  const bulgeXZ = 1 + c * 0.05;
  return { sx: bulgeXZ, sy: squashY, sz: bulgeXZ };
}

/**
 * Computes scroll-choreographed 3D bottle transforms across the hero and story bands.
 */
export function computeScrollPose(progress: number, isNarrow: boolean): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotZ: number;
  rotX: number;
} {
  const p = Math.max(0, Math.min(1, progress));
  const xAmp = isNarrow ? 0.16 : 1.08;

  let x = 0;
  if (p < 0.28) {
    const t = p / 0.28;
    const ease = t * t * (3 - 2 * t);
    x = (isNarrow ? 0 : 0.72) + (xAmp - (isNarrow ? 0 : 0.72)) * ease;
  } else if (p < 0.62) {
    const t = (p - 0.28) / 0.34;
    const ease = t * t * (3 - 2 * t);
    x = xAmp * (1 - 2 * ease);
  } else if (p < 0.88) {
    const t = (p - 0.62) / 0.26;
    const ease = t * t * (3 - 2 * t);
    x = -xAmp + 2 * xAmp * ease;
  } else {
    const t = (p - 0.88) / 0.12;
    const ease = t * t * (3 - 2 * t);
    x = xAmp * (1 - ease);
  }

  const baseHeroY = isNarrow ? 1.32 * (1 - Math.min(1, p * 4)) : 0.14;
  const y = baseHeroY + Math.sin(p * Math.PI * 2) * 0.06;
  const z = Math.sin(p * Math.PI) * 0.32;
  const rotY = p * Math.PI * 1.15; // reveals back dark functional/nutrition panels cleanly mid-scroll
  const rotZ = Math.sin(p * Math.PI * 2.0) * -0.11;
  const rotX = Math.sin(p * Math.PI) * 0.08;

  return { x, y, z, rotY, rotZ, rotX };
}
