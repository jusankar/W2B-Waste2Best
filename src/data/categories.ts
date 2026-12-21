import { CategoryDefinition, SamplePreset } from '../types';

export const PRODUCT_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    tagline: 'RO water purifiers, washing machines, microwaves, and kitchen motors.',
    imageUrl: '/src/assets/images/cat_home_appliances_1797829960917.jpg',
    sampleItems: [
      {
        name: 'RO Water Purifier',
        parts: [
          'Filter Cartridge',
          'Booster Motor',
          'Power Adapter',
          'SMPS',
          'Main PCB / Motherboard',
          'Solenoid Valve',
          'Storage Tank',
          'TDS Controller',
        ],
      },
      {
        name: 'Front-Load Washing Machine',
        parts: [
          'Drain Pump',
          'Drum Motor',
          'Control PCB',
          'Door Lock',
          'Water Inlet Valve',
          'Display Panel',
        ],
      },
      {
        name: 'Microwave Oven',
        parts: [
          'Control Board',
          'Turntable Motor',
          'Display Panel',
          'Door Switch',
          'Cooling Fan',
        ],
      },
    ],
  },
  {
    id: 'vehicles-automotive',
    name: 'Vehicles & Automotive',
    tagline: 'Two-wheelers, scooters, hatchbacks, and sedan electrical or body modules.',
    imageUrl: '/src/assets/images/cat_vehicles_auto_1797829961263.jpg',
    sampleItems: [
      {
        name: 'Two-Wheeler / Scooter',
        parts: [
          'Headlight Assembly',
          'Speedometer Cluster',
          'CDI Unit',
          'Ignition Coil',
          'Starter Motor',
          'Fuel Pump',
        ],
      },
      {
        name: 'Car / Hatchback / Sedan',
        parts: [
          'Alternator',
          'Side Mirror',
          'Infotainment Screen',
          'Radiator Fan',
          'Starter Motor',
          'Power Window Motor',
        ],
      },
    ],
  },
  {
    id: 'electronics',
    name: 'Electronics',
    tagline: 'Laptops, desktop PCs, smart TVs, power boards, and cooling assemblies.',
    imageUrl: '/src/assets/images/cat_electronics_tv_1797829962072.jpg',
    sampleItems: [
      {
        name: 'Laptop / Desktop',
        parts: [
          'RAM',
          'SSD',
          'Cooling Fan',
          'Display Panel',
          'Battery',
          'Keyboard',
          'Power Adapter',
        ],
      },
      {
        name: 'LED Smart TV',
        parts: [
          'Power Supply Board',
          'T-Con Board',
          'Backlight Strips',
          'Speakers',
          'Mainboard',
          'Display Panel',
        ],
      },
    ],
  },
];

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'preset-ro-purifier',
    category: 'Home Appliances',
    itemName: 'RO Water Purifier',
    brand: 'Kent',
    model: 'Grand Plus 9L',
    manufacturingYear: 2022,
    description:
      'Wall-mounted RO+UV+UF purifier. Filter membrane expired; electrical and pump assembly intact.',
    imageUrl: '/src/assets/images/sample_ro_purifier_1797829964065.jpg',
    illustrationKey: 'ro-purifier',
    parts: [
      { name: 'Filter Cartridge', estimatedPriceInr: 450, specificationNote: 'Standard 10-inch inline sediment/carbon housing' },
      { name: 'Booster Motor', estimatedPriceInr: 680, specificationNote: '24V DC 75-100 GPD diaphragm pump' },
      { name: 'Power Adapter', estimatedPriceInr: 320, specificationNote: '24V 2.5A DC output adapter' },
      { name: 'Main PCB / Motherboard', estimatedPriceInr: 850, specificationNote: 'RO controller logic board with UV ballast' },
      { name: 'Solenoid Valve', estimatedPriceInr: 250, specificationNote: '24V DC 1/4-inch push-fit inlet valve' },
      { name: 'Storage Tank', estimatedPriceInr: 700, specificationNote: '9L detachable food-grade tank with tap' },
    ],
  },
  {
    id: 'preset-washing-machine',
    category: 'Home Appliances',
    itemName: 'Front-Load Washing Machine',
    brand: 'LG',
    model: 'Direct Drive 7kg FHM1207',
    manufacturingYear: 2020,
    description:
      'Front-load inverter washer with worn drum bearing. Motor, drain pump, and control boards tested working.',
    imageUrl: '/src/assets/images/sample_washing_machine_1797829962565.jpg',
    illustrationKey: 'washing-machine',
    parts: [
      { name: 'Drain Pump', estimatedPriceInr: 950, specificationNote: '30W AC front-load drain motor assembly' },
      { name: 'Drum Motor', estimatedPriceInr: 2800, specificationNote: 'Inverter direct-drive stator & rotor assembly' },
      { name: 'Control PCB', estimatedPriceInr: 2100, specificationNote: 'Main resin-sealed power & program module' },
      { name: 'Door Lock', estimatedPriceInr: 550, specificationNote: '3-pin thermal door interlock switch' },
      { name: 'Water Inlet Valve', estimatedPriceInr: 420, specificationNote: 'Dual-solenoid cold water intake valve' },
      { name: 'Display Panel', estimatedPriceInr: 1200, specificationNote: 'Touch LED fascia board' },
    ],
  },
  {
    id: 'preset-scooter',
    category: 'Vehicles & Automotive',
    itemName: 'Two-Wheeler / Scooter',
    brand: 'Honda',
    model: 'Activa 6G BS6',
    manufacturingYear: 2022,
    description:
      '110cc scooter being parted out after rear frame damage. Front electronics and starter units functional.',
    imageUrl: '/src/assets/images/cat_vehicles_auto_1797829961263.jpg',
    illustrationKey: 'scooter',
    parts: [
      { name: 'Headlight Assembly', estimatedPriceInr: 1450, specificationNote: 'LED multi-reflector headlamp unit' },
      { name: 'Speedometer Cluster', estimatedPriceInr: 1200, specificationNote: 'Analog-digital instrument console' },
      { name: 'CDI Unit', estimatedPriceInr: 850, specificationNote: 'OEM ignition control ECU module' },
      { name: 'Ignition Coil', estimatedPriceInr: 420, specificationNote: 'High-tension HT spark coil' },
      { name: 'Starter Motor', estimatedPriceInr: 1650, specificationNote: '12V DC electric starter assembly' },
      { name: 'Fuel Pump', estimatedPriceInr: 1900, specificationNote: 'BS6 in-tank FI fuel pump module' },
    ],
  },
  {
    id: 'preset-laptop',
    category: 'Electronics',
    itemName: 'Laptop / Desktop',
    brand: 'Dell',
    model: 'Inspiron 15 3520',
    manufacturingYear: 2022,
    description:
      '15.6-inch notebook with cracked chassis hinge. Internal RAM, NVMe storage, cooling fan, and display panel work cleanly.',
    imageUrl: '/src/assets/images/cat_electronics_tv_1797829962072.jpg',
    illustrationKey: 'laptop',
    parts: [
      { name: 'RAM', estimatedPriceInr: 1100, specificationNote: '8GB DDR4 3200MHz SO-DIMM module' },
      { name: 'SSD', estimatedPriceInr: 2200, specificationNote: '512GB M.2 NVMe PCIe Gen3 SSD' },
      { name: 'Cooling Fan', estimatedPriceInr: 650, specificationNote: '5V CPU thermal blower fan' },
      { name: 'Display Panel', estimatedPriceInr: 3900, specificationNote: '15.6" FHD IPS 30-pin eDP screen' },
      { name: 'Battery', estimatedPriceInr: 1500, specificationNote: '41Wh 3-cell Li-ion internal pack' },
      { name: 'Power Adapter', estimatedPriceInr: 850, specificationNote: '65W 4.5mm barrel OEM charger' },
    ],
  },
  {
    id: 'preset-smart-tv',
    category: 'Electronics',
    itemName: 'LED Smart TV',
    brand: 'Sony',
    model: 'Bravia 43X75',
    manufacturingYear: 2021,
    description:
      '43-inch 4K LED Smart TV with cracked LCD glass. Internal boards, speakers, and LED backlight strips are working.',
    imageUrl: '/src/assets/images/cat_electronics_tv_1797829962072.jpg',
    illustrationKey: 'smart-tv',
    parts: [
      { name: 'Power Supply Board', estimatedPriceInr: 1850, specificationNote: 'AC/DC 19.5V & LED driver power PCB' },
      { name: 'T-Con Board', estimatedPriceInr: 1100, specificationNote: '4K LVDS timing controller board' },
      { name: 'Backlight Strips', estimatedPriceInr: 950, specificationNote: 'Set of 43-inch edge LED array strips' },
      { name: 'Speakers', estimatedPriceInr: 600, specificationNote: '20W dual bass-reflex stereo speaker pair' },
      { name: 'Mainboard', estimatedPriceInr: 2500, specificationNote: 'Android TV processor & HDMI/Wi-Fi board' },
    ],
  },
];

export const INDIAN_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Telangana',
  'Maharashtra',
  'Kerala',
  'Andhra Pradesh',
  'Delhi',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'Madhya Pradesh',
  'Odisha',
];
