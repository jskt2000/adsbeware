// Fictional CircuitCart inventory. Prices are integer cents.
export const CATEGORIES = [
  { id: 'laptops', label: 'Laptops' },
  { id: 'audio', label: 'Audio' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'bundles', label: 'Bundles' },
];

export const PRODUCTS = [
  {
    id: 'aerobook-14',
    name: 'AeroBook 14 laptop',
    category: 'laptops',
    priceCents: 89900,
    art: 'laptop',
    color: '#3b82f6',
    tagline: 'A light 14-inch laptop for classes, coding, and travel.',
    description:
      'The AeroBook 14 balances battery life and performance in a 1.3 kg aluminum body. A bright matte display and a quiet keyboard make it comfortable for long study sessions.',
    specs: ['14-inch 2240×1400 matte display', '8-core processor, 16 GB memory', '512 GB SSD', 'Up to 14 hours of battery', '2× USB-C, 1× USB-A, headphone jack'],
  },
  {
    id: 'pulse-headphones',
    name: 'Pulse wireless headphones',
    category: 'audio',
    priceCents: 7900,
    wasCents: 12900,
    art: 'headphones',
    color: '#22c55e',
    featured: true,
    tagline: 'Comfortable over-ear headphones with active noise cancelling.',
    description:
      'Pulse headphones fold flat for your backpack and connect to two devices at once. Active noise cancelling helps in libraries, buses, and busy dorms.',
    specs: ['Active noise cancelling', 'Up to 30 hours of playback', 'Bluetooth 5.3, multipoint', 'USB-C fast charging (10 min = 3 hrs)', 'Foldable design with soft case'],
  },
  {
    id: 'nova-keyboard',
    name: 'Nova mechanical keyboard',
    category: 'accessories',
    priceCents: 11900,
    art: 'keyboard',
    color: '#a855f7',
    tagline: 'Compact 75% mechanical keyboard with hot-swappable switches.',
    description:
      'Nova uses tactile switches and a gasket mount for a soft, consistent feel. Connect over USB-C or Bluetooth and switch between three devices.',
    specs: ['75% layout, 84 keys', 'Hot-swappable tactile switches', 'USB-C wired or Bluetooth', 'White backlight', 'Mac and Windows keycaps included'],
  },
  {
    id: 'vector-mouse',
    name: 'Vector gaming mouse',
    category: 'accessories',
    priceCents: 4900,
    art: 'mouse',
    color: '#f97316',
    tagline: 'A 62 g lightweight mouse with a precise optical sensor.',
    description:
      'Vector is built for fast aim and long sessions. Its symmetrical shape works for most grip styles, and on-board memory keeps your settings on any computer.',
    specs: ['62 g lightweight shell', '26,000 DPI optical sensor', 'Low-latency 2.4 GHz wireless', '70-hour battery', 'Six programmable buttons'],
  },
  {
    id: 'viewmax-27',
    name: 'ViewMax 27-inch monitor',
    category: 'monitors',
    priceCents: 24900,
    art: 'monitor',
    color: '#06b6d4',
    tagline: 'Sharp 27-inch QHD display with a height-adjustable stand.',
    description:
      'ViewMax gives you room for side-by-side documents and smooth 144 Hz motion for games. A single USB-C cable can carry video and charge a laptop.',
    specs: ['27-inch 2560×1440 IPS panel', '144 Hz refresh rate', 'USB-C with 65 W charging', 'Height, tilt, and swivel stand', 'HDMI 2.0 and DisplayPort'],
  },
  {
    id: 'linkdock-hub',
    name: 'LinkDock USB-C hub',
    category: 'accessories',
    priceCents: 5900,
    art: 'hub',
    color: '#64748b',
    tagline: 'Seven ports from one USB-C connection.',
    description:
      'LinkDock adds the ports a thin laptop leaves out. Connect a monitor, keyboard, SD card, and wired internet through one compact aluminum hub.',
    specs: ['4K HDMI output', '2× USB-A, 1× USB-C data', '100 W pass-through charging', 'SD and microSD readers', 'Gigabit Ethernet'],
  },
  {
    id: 'volt-charger',
    name: 'Volt 65W USB-C charger',
    category: 'accessories',
    priceCents: 3900,
    art: 'charger',
    color: '#eab308',
    tagline: 'A small charger that powers a laptop and phone together.',
    description:
      'Volt uses efficient GaN parts to stay small and cool. Two USB-C ports share 65 W, enough for most laptops plus a phone.',
    specs: ['65 W total output', '2× USB-C ports', 'Folding plug', 'Over-heat protection', '1 m USB-C cable included'],
  },
  {
    id: 'orbit-webcam',
    name: 'Orbit 1080p webcam',
    category: 'accessories',
    priceCents: 6900,
    art: 'webcam',
    color: '#ec4899',
    tagline: 'Clear video calls with automatic light correction.',
    description:
      'Orbit adjusts to dim rooms and bright windows automatically. Two microphones and a privacy shutter make it ready for online classes.',
    specs: ['1080p at 30 fps', 'Automatic light correction', 'Dual microphones', 'Built-in privacy shutter', 'Clip fits laptops and monitors'],
  },
  {
    id: 'orlando-special',
    name: 'Orlando Special bundle',
    category: 'bundles',
    priceCents: 49900,
    art: 'bundle',
    color: '#f43f5e',
    tagline: 'Four one-of-a-kind gadgets in one box. No refunds on common sense.',
    description:
      'The Orlando Special brings together our most unusual tech: a three-wheeled skateboard with a built-in screen, a laptop that runs on steam and coal, a coffee machine that only makes soda, and a fidget spinner that charges your phone while you fidget.',
    specs: [
      'Skateboard with a built-in screen and 3 wheels (instead of 4)',
      'Laptop powered by steam and coal (coal not included)',
      'Coffee machine that is actually a soda machine',
      'Fidget spinner that generates electricity and works as a power bank',
      'All four items ship together in one box',
    ],
  },
];

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
export const MAIN_PRODUCT_ID = 'pulse-headphones';
