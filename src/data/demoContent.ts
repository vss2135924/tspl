import type {
  Award,
  ClientLogo,
  CorporatePage,
  DownloadDocument,
  HeroSlide,
  JobOpening,
  Milestone,
  NetworkLocation,
  NewsEvent,
  Product,
  ProductCategory,
  SiteSettings,
  TeamMember,
} from '../types/cms';

export const IMG_HERO_CNC = '/src/assets/images/hero_cnc_fabrication_1796718185483.jpg';
export const IMG_HERO_CLEANROOM = '/src/assets/images/hero_cleanroom_facility_1796718184469.jpg';
export const IMG_HERO_DOORS = '/src/assets/images/hero_industrial_doors_1796718184326.jpg';
export const IMG_PROD_METAL = '/src/assets/images/product_sheet_metal_enclosures_1796718184174.jpg';
export const IMG_PROD_DOOR = '/src/assets/images/product_cleanroom_door_1796718184291.jpg';
export const IMG_QUALITY_LAB = '/src/assets/images/facility_quality_metrology_1796718185598.jpg';

export const DEMO_SITE_SETTINGS: SiteSettings = {
  companyName: 'TSPL',
  fullLegalName: 'TSPL Engineering & Manufacturing Pvt. Ltd.',
  tagline: 'Precision Sheet Metal Fabrication, Industrial Doors & Turnkey Cleanroom Solutions',
  phone: '+91 20 6712 4800',
  email: 'sales@tspl-manufacturing.com',
  address: 'Plot E-42, Chakan Industrial Area Phase II, Pune 410501, India',
  factoryAddress: 'Unit 1 & 2: Chakan MIDC Phase II, Pune · Unit 3: Sanand GIDC, Ahmedabad',
  linkedinUrl: 'https://www.linkedin.com',
  youtubeUrl: 'https://www.youtube.com',
  seoDescription:
    'TSPL delivers precision CNC sheet metal fabrication, fire-rated and high-speed industrial doors, and ISO Class 5-8 modular cleanroom enclosures worldwide.',
  stats: [
    { label: 'Years of Manufacturing Excellence', value: '24+', unit: 'Est. 2002' },
    { label: 'Turnkey Cleanroom Area Delivered', value: '1.8M', unit: 'Sq. Ft.' },
    { label: 'Export Destinations Worldwide', value: '28', unit: 'Countries' },
    { label: 'ISO & Fire-Rated Product Lines', value: '140+', unit: 'Certified SKUs' },
  ],
};

export const DEMO_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-cnc-fabrication',
    title: 'Precision Sheet Metal Engineering at Industrial Scale',
    subtitle:
      'Automated 6kW fiber laser cutting, 8-axis CNC bending, and IP66-rated enclosures manufactured to ±0.05 mm repeatability.',
    ctaText: 'Request Manufacturing Quote',
    ctaLink: 'contact',
    imageUrl: IMG_HERO_CNC,
    order: 1,
    published: true,
  },
  {
    id: 'slide-cleanroom-solutions',
    title: 'ISO Class 5–8 Modular Cleanroom Architecture',
    subtitle:
      'Flush pharmaceutical wall panels, walk-on ceilings, laminar air systems, and GMP-compliant interlocking doors.',
    ctaText: 'Explore Cleanroom Systems',
    ctaLink: 'products:cleanroom-solutions',
    imageUrl: IMG_HERO_CLEANROOM,
    order: 2,
    published: true,
  },
  {
    id: 'slide-industrial-doors',
    title: 'Heavy-Duty High-Speed & Fire-Rated Industrial Doors',
    subtitle:
      'Engineered for cleanrooms, cold chains, and automated logistics bays with UL/BS 2-hour fire certification.',
    ctaText: 'View Industrial Doors',
    ctaLink: 'products:industrial-doors',
    imageUrl: IMG_HERO_DOORS,
    order: 3,
    published: true,
  },
];

export const DEMO_CORPORATE_PAGES: CorporatePage[] = [
  {
    id: 'page-about-us',
    slug: 'about-us',
    title: 'About TSPL Engineering',
    sectionGroup: 'corporate',
    summary:
      'Founded in 2002, TSPL is an integrated OEM manufacturer specializing in precision sheet metal fabrication, industrial access doors, and turnkey cleanroom envelopes.',
    content:
      'TSPL Engineering & Manufacturing Pvt. Ltd. operates three automated production campuses spanning 280,000 sq. ft. Across two decades of industrial growth, we have partnered with pharmaceutical leaders, semiconductor fabs, EV powertrain plants, and automated logistics hubs.\n\nOur vertically integrated model spans 3D CAD/DFM simulation, CNC turret punching, high-wattage fiber laser cutting, robotic TIG/MIG welding, seven-tank automated powder coating, and cleanroom site commissioning. Every assembly undergoes CMM metrology inspection prior to dispatch.',
    highlights: [
      '280,000 sq. ft. automated manufacturing floor across Pune and Ahmedabad',
      'ISO 9001:2015, ISO 14001:2015, and ISO 45001:2018 certified operations',
      'Dedicated R&D and fire-endurance testing bay for industrial door hardware',
      'End-to-end export packaging and turnkey cleanroom validation support',
    ],
    imageUrl: IMG_HERO_CNC,
    published: true,
  },
  {
    id: 'page-vision-mission',
    slug: 'vision-mission',
    title: 'Vision, Mission & Core Values',
    sectionGroup: 'corporate',
    summary:
      'Engineering zero-defect industrial enclosures and contamination-controlled environments for critical global industries.',
    content:
      'Our Vision is to be the most trusted precision fabrication and cleanroom envelope partner across Asia, the Middle East, and Europe by combining Swiss-grade CNC accuracy with responsive turnkey execution.\n\nOur Mission is to deliver certified sheet metal assemblies, safe industrial door systems, and GMP-compliant cleanrooms on predictable lead times through continuous automation, workforce upskilling, and transparent quality documentation.',
    highlights: [
      'Vision: Global benchmark for zero-defect cleanroom envelopes and industrial enclosures',
      'Mission: 99.2% on-time delivery through digital MES production tracking',
      'Safety First: Zero lost-time injury culture across laser, press, and site teams',
      'Sustainability: Closed-loop powder recovery and solar-powered plant roofs',
    ],
    imageUrl: IMG_HERO_CLEANROOM,
    published: true,
  },
  {
    id: 'page-why-us',
    slug: 'why-us',
    title: 'Why Industry Leaders Choose TSPL',
    sectionGroup: 'corporate',
    summary:
      'Single-source accountability from CAD engineering and laser prototyping to UL-certified fabrication and cleanroom commissioning.',
    content:
      'Industrial procurement teams choose TSPL to eliminate multi-vendor handoff delays. Because we manufacture our own extruded aluminum profiles, galvanized/SS316L skins, PUF/rockwool core panels, and door hardware in-house, tolerances stay locked across every interface.\n\nOur rapid-response engineering desk turns STEP/IGES CAD models into production prototypes within 72 hours, backed by complete PPAP, material traceability certificates, and weld-penetration test reports.',
    highlights: [
      '72-hour rapid sheet metal prototyping and DFM manufacturability review',
      'Full material traceability with mill test certificates for SS304, SS316L, and GI',
      'In-house automated 7-tank nano-ceramic pre-treatment and epoxy-polyester coating',
      'Dedicated after-sales AMC and emergency spare-part dispatch within 24 hours',
    ],
    imageUrl: IMG_PROD_METAL,
    published: true,
  },
  {
    id: 'page-csr',
    slug: 'csr',
    title: 'Corporate Social Responsibility & Sustainability',
    sectionGroup: 'corporate',
    summary:
      'Committed to low-carbon steel fabrication, solar-assisted manufacturing, and technical apprenticeship programs.',
    content:
      'TSPL actively reduces industrial carbon intensity across all three manufacturing units. Over 62% of our daytime CNC and laser cutting power demand is offset by 1.4 MW of rooftop solar arrays.\n\nBeyond environmental stewardship, the TSPL Technical Academy trains 80+ ITI and diploma graduates annually in CNC press brake programming, robotic welding safety, and cleanroom HVAC installation.',
    highlights: [
      '1.4 MW captive rooftop solar generation eliminating 1,650 tonnes of CO2 yearly',
      'Zero-liquid-discharge (ZLD) water recycling across surface pre-treatment lines',
      '80+ annual apprentices trained at the TSPL Vocational Engineering Center',
      '100% recyclable steel and aluminum offcut scrap recovery program',
    ],
    imageUrl: IMG_QUALITY_LAB,
    published: true,
  },
  {
    id: 'page-infrastructure',
    slug: 'infrastructure',
    title: 'Manufacturing Infrastructure',
    sectionGroup: 'operations',
    summary:
      'High-speed German and Japanese CNC machinery engineered for continuous 24/7 precision production.',
    content:
      'TSPL’s machine park features automated material-tower-fed 6kW fiber laser cutters, servo-electric turret punch presses, 12-axis synchronized CNC press brakes, and automated panel bending cells.\n\nFor cleanroom and insulated door production, our continuous hydraulic lamination presses ensure void-free polyurethane and rockwool core bonding with uniform thermal and acoustic ratings.',
    highlights: [
      '6kW & 4kW Fiber Laser Cutters (up to 25mm MS / 16mm SS316L capacity)',
      'CNC Servo Turret Punch Presses with 58-station auto-index tooling',
      'Automated 3,200mm Panel Bender & 8-Axis Press Brakes (220 Ton)',
      'Continuous Hydraulic Sandwich Panel Press Line (150m/hr throughput)',
    ],
    imageUrl: IMG_HERO_CNC,
    published: true,
  },
  {
    id: 'page-facilities',
    slug: 'facilities',
    title: 'Production Facilities & Surface Finishing',
    sectionGroup: 'operations',
    summary:
      'Dedicated sheet metal, door assembly, and cleanroom fabrication bays with automated 7-tank powder coating.',
    content:
      'Each TSPL product division operates inside a segregated, climate-stabilized bay to prevent cross-contamination between carbon steel and food/pharma-grade stainless steel.\n\nOur automated conveyorized powder-coating line includes zirconium-based nano-ceramic conversion, anti-microbial silver-ion epoxy finishes for healthcare cleanrooms, and salt-spray tested C4/C5 marine-grade primers.',
    highlights: [
      'Segregated SS316L fabrication bay with non-ferrous tooling and glass-bead blasting',
      'Conveyorized 7-tank pre-treatment and dual-booth automated powder coating',
      'Robotic MIG/TIG welding cells for airtight IP66/NEMA 4X enclosure seams',
      'Dedicated pre-dispatch staging and cleanroom panel mock-up inspection bay',
    ],
    imageUrl: IMG_HERO_DOORS,
    published: true,
  },
  {
    id: 'page-quality',
    slug: 'quality',
    title: 'Quality Assurance & Certifications',
    sectionGroup: 'operations',
    summary:
      'Zero-defect quality architecture verified by CNC Coordinate Measuring Machines, salt-spray chambers, and fire-endurance audits.',
    content:
      'Quality at TSPL is engineered into every process step through statistical process control (SPC). Incoming coil thickness, chemical composition, and tensile strength are verified prior to release.\n\nIn-process laser optical scanning checks hole-to-hole pitch within ±0.05 mm, while finished enclosures undergo IP66 water-jet ingress validation, coating adhesion cross-hatch testing, and cleanroom air-leakage pressure decay tests.',
    highlights: [
      'ISO 9001:2015 Quality Management & ISO 13485 Medical Enclosure Readiness',
      'BS 476 Part 20/22 & UL 10C 120-Minute Fire Door Certification',
      'ISO 14644-1 Cleanroom Envelope Air-Tightness & Particle Validation',
      'Bridge-type CNC CMM & Digital Coating Thickness / Salt-Spray Lab',
    ],
    imageUrl: IMG_QUALITY_LAB,
    published: true,
  },
  {
    id: 'page-exports',
    slug: 'exports',
    title: 'Global Exports & Turnkey Logistics',
    sectionGroup: 'operations',
    summary:
      'Export-grade ISPM-15 packaging, modular containerization, and international compliance documentation across 28 countries.',
    content:
      'TSPL exports knocked-down and pre-assembled modular cleanroom systems, fire-rated doors, and telecom/EV enclosures to Europe, the GCC, Southeast Asia, and East Africa.\n\nOur export cell handles CE marking technical dossiers, SGS third-party pre-shipment inspections, heat-treated ISPM-15 crating, and container load optimization to minimize sea-freight volume.',
    highlights: [
      '28+ export markets across GCC, EU, ASEAN, and Africa',
      'CE, EN 13501, and RoHS compliant export documentation packages',
      'Flat-pack modular cleanroom containerization saving up to 38% freight cost',
      'On-site international commissioning supervisors for turnkey projects',
    ],
    imageUrl: IMG_HERO_CLEANROOM,
    published: true,
  },
];

export const DEMO_CATEGORIES: ProductCategory[] = [
  {
    id: 'cat-sheet-metal',
    name: 'Sheet Metal Fabrication',
    slug: 'sheet-metal-fabrication',
    description:
      'Precision CNC laser-cut enclosures, industrial control cabinets, server racks, and custom OEM stainless steel assemblies.',
    subcategories: ['Electrical Enclosures', 'CNC Laser Assemblies', 'EV & Telecom Cabinets'],
    imageUrl: IMG_PROD_METAL,
    order: 1,
    published: true,
  },
  {
    id: 'cat-industrial-doors',
    name: 'Industrial Doors',
    slug: 'industrial-doors',
    description:
      'High-speed PVC roll-up doors, insulated sectional overhead doors, and UL/BS certified fire-rated steel doors.',
    subcategories: ['High-Speed Roll-Up Doors', 'Fire-Rated Steel Doors', 'Sectional Overhead Doors'],
    imageUrl: IMG_HERO_DOORS,
    order: 2,
    published: true,
  },
  {
    id: 'cat-cleanroom',
    name: 'Cleanroom Solutions',
    slug: 'cleanroom-solutions',
    description:
      'Modular GMP wall panels, hermetically sealed cleanroom doors, dynamic pass boxes, and laminar airflow ceilings.',
    subcategories: ['Modular Wall Panels', 'Cleanroom Doors', 'Pass Boxes & Equipment'],
    imageUrl: IMG_PROD_DOOR,
    order: 3,
    published: true,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod-ip66-control-cabinet',
    name: 'TSPL-EN66 Modular IP66 Control Enclosure',
    slug: 'tspl-en66-modular-ip66-control-enclosure',
    categoryId: 'cat-sheet-metal',
    categoryName: 'Sheet Metal Fabrication',
    subcategory: 'Electrical Enclosures',
    shortDescription:
      'Bayable heavy-duty industrial PLC & switchgear cabinet with robotic polyurethane foam-in-place gasket.',
    description:
      'Engineered for harsh automation floors, the TSPL-EN66 cabinet combines a 9-fold cold-rolled steel frame with seam-welded side panels and zinc-plated mounting plates. Integrated plinths, concealed 130° hinges, and multi-point rod locks ensure IP66 dust and water protection.',
    specifications: [
      { label: 'Material', value: 'CRCA 1.6mm / 2.0mm or SS316L' },
      { label: 'Ingress Protection', value: 'IP66 / NEMA 4X Certified' },
      { label: 'Surface Finish', value: 'RAL 7035 Textured Epoxy-Polyester (80 µm)' },
      { label: 'Impact Rating', value: 'IK10 Mechanical Impact' },
      { label: 'Standard Sizes', value: '1800 / 2000 / 2200 mm (H) × 600–1200 mm (W)' },
    ],
    images: [IMG_PROD_METAL, IMG_HERO_CNC],
    brochureUrl: 'demo-pdf://tspl-en66-datasheet.pdf',
    brochureName: 'TSPL-EN66-Control-Enclosure-Datasheet.pdf',
    featured: true,
    published: true,
  },
  {
    id: 'prod-ev-battery-housing',
    name: 'Precision Laser-Welded EV & Power Electronics Chassis',
    slug: 'precision-laser-welded-ev-chassis',
    categoryId: 'cat-sheet-metal',
    categoryName: 'Sheet Metal Fabrication',
    subcategory: 'CNC Laser Assemblies',
    shortDescription:
      'High-tolerance aluminum and stainless steel thermal management enclosures for EV chargers and industrial inverters.',
    description:
      'Manufactured on 6kW fiber lasers and CNC panel benders, our OEM power electronics enclosures maintain ±0.05 mm connector cutout accuracy and EMI/RFI shielding continuity across mating flanges.',
    specifications: [
      { label: 'Material Options', value: 'AL 5052-H32 / GI / SS304' },
      { label: 'Dimensional Tolerance', value: '±0.05 mm (ISO 2768-f)' },
      { label: 'Shielding', value: 'Conductive Chromate + EMI Gasket' },
      { label: 'Thermal Prep', value: 'Integrated Louvers & Liquid Cold-Plate Mounts' },
    ],
    images: [IMG_HERO_CNC, IMG_PROD_METAL],
    brochureUrl: 'demo-pdf://tspl-oem-sheet-metal.pdf',
    brochureName: 'TSPL-OEM-Laser-Fabrication-Guide.pdf',
    featured: true,
    published: true,
  },
  {
    id: 'prod-rapid-roll-door',
    name: 'TSPL-HS2000 High-Speed Self-Repairing Roll-Up Door',
    slug: 'tspl-hs2000-high-speed-roll-up-door',
    categoryId: 'cat-industrial-doors',
    categoryName: 'Industrial Doors',
    subcategory: 'High-Speed Roll-Up Doors',
    shortDescription:
      '2.0 m/s motorized rapid-action door with zip-track self-reinsertion and airlock interlock support.',
    description:
      'Designed for high-traffic manufacturing corridors, pharmaceutical logistics, and cold-chain vestibules. The TSPL-HS2000 minimizes conditioned air loss and features dual safety light curtains plus soft-bottom breakaway protection.',
    specifications: [
      { label: 'Opening Speed', value: 'Up to 2.0 m/s (Inverter Driven)' },
      { label: 'Curtain Material', value: '900 gsm Tear-Resistant PVC + Vision Strip' },
      { label: 'Wind Resistance', value: 'Class 3 (EN 12424)' },
      { label: 'Safety', value: 'IP67 Dual Infrared Light Curtain + Wireless Edge' },
      { label: 'Cycles Rated', value: '1,000,000+ Heavy-Duty Cycles' },
    ],
    images: [IMG_HERO_DOORS],
    brochureUrl: 'demo-pdf://tspl-hs2000-brochure.pdf',
    brochureName: 'TSPL-HS2000-High-Speed-Door-Brochure.pdf',
    featured: true,
    published: true,
  },
  {
    id: 'prod-fire-rated-door',
    name: 'TSPL-FR120 UL/BS Certified 2-Hour Fire Steel Door',
    slug: 'tspl-fr120-fire-rated-steel-door',
    categoryId: 'cat-industrial-doors',
    categoryName: 'Industrial Doors',
    subcategory: 'Fire-Rated Steel Doors',
    shortDescription:
      '120-minute fire-rated hollow metal door with intumescent smoke seals and panic exit hardware.',
    description:
      'Tested to BS 476 Part 20/22 and UL 10C standards, TSPL-FR120 doors safeguard electrical substations, chemical warehouses, and industrial stairwells with honeycomb or mineral-wool insulated cores.',
    specifications: [
      { label: 'Fire Rating', value: '60 / 120 / 180 Minutes (UL 10C & BS 476)' },
      { label: 'Leaf Thickness', value: '46 mm Flush Lock-Seam Construction' },
      { label: 'Infill Core', value: 'High-Density Mineral Rockwool (120 kg/m³)' },
      { label: 'Hardware', value: 'EN 1125 Panic Bar, Door Closer & Vision Lite' },
    ],
    images: [IMG_HERO_DOORS, IMG_PROD_DOOR],
    brochureUrl: 'demo-pdf://tspl-fr120-fire-door.pdf',
    brochureName: 'TSPL-FR120-Fire-Door-Specifications.pdf',
    featured: false,
    published: true,
  },
  {
    id: 'prod-cleanroom-hermetic-door',
    name: 'TSPL-CRH Flush Hermetic Cleanroom Door',
    slug: 'tspl-crh-flush-hermetic-cleanroom-door',
    categoryId: 'cat-cleanroom',
    categoryName: 'Cleanroom Solutions',
    subcategory: 'Cleanroom Doors',
    shortDescription:
      'Zero-ledge flush cleanroom door with double-glazed desiccant vision panel and drop-down acoustic/air seal.',
    description:
      'Engineered specifically for ISO Class 5–8 pharmaceutical, biotech, and microelectronics suites. The TSPL-CRH sits completely flush with 50 mm or 80 mm modular wall panels, eliminating dust ledges and withstanding VHP bio-decontamination.',
    specifications: [
      { label: 'Skin Material', value: 'PPGI / SS304 / SS316L (0.8mm–1.0mm)' },
      { label: 'Panel Compatibility', value: '50 mm / 80 mm / 100 mm Flush Wall' },
      { label: 'Glazing', value: 'Double-Glazed Flush Toughened Glass' },
      { label: 'Interlocking', value: 'Electronic Airlock Interlock & Access Control Ready' },
    ],
    images: [IMG_PROD_DOOR, IMG_HERO_CLEANROOM],
    brochureUrl: 'demo-pdf://tspl-crh-cleanroom-door.pdf',
    brochureName: 'TSPL-CRH-Cleanroom-Door-Dossier.pdf',
    featured: true,
    published: true,
  },
  {
    id: 'prod-modular-wall-panel',
    name: 'TSPL-GMP50 Modular Cleanroom Wall & Ceiling System',
    slug: 'tspl-gmp50-modular-cleanroom-wall-system',
    categoryId: 'cat-cleanroom',
    categoryName: 'Cleanroom Solutions',
    subcategory: 'Modular Wall Panels',
    shortDescription:
      'Progressive tongue-and-groove modular sandwich panels with PUF, PIR, or Rockwool core and coving profiles.',
    description:
      'Rapid-install modular partition and walk-on ceiling panels with anti-microbial powder coating, integrated concealed electrical conduits, and pharma-grade silicone joint sealing.',
    specifications: [
      { label: 'Core Options', value: 'PUF (40 kg/m³), PIR, Rockwool (96–144 kg/m³)' },
      { label: 'Panel Thickness', value: '50 mm / 80 mm / 100 mm' },
      { label: 'Fire Classification', value: 'B-s1, d0 / A2-s1, d0 (EN 13501-1)' },
      { label: 'Joint System', value: 'Zero-Gap Aluminum Extrusion + Flush Coving' },
    ],
    images: [IMG_HERO_CLEANROOM, IMG_PROD_DOOR],
    brochureUrl: 'demo-pdf://tspl-gmp50-cleanroom-panels.pdf',
    brochureName: 'TSPL-GMP50-Modular-Cleanroom-Catalog.pdf',
    featured: false,
    published: true,
  },
];

export const DEMO_MILESTONES: Milestone[] = [
  {
    id: 'ms-2002',
    year: '2002',
    title: 'Foundation of TSPL Precision Sheet Metal Unit',
    description: 'Established initial 18,000 sq. ft. CNC punching and custom electrical enclosure shop in Pune.',
    metric: '18,000 Sq. Ft.',
    order: 1,
    published: true,
  },
  {
    id: 'ms-2007',
    year: '2007',
    title: 'ISO 9001 Certification & Automated Powder Coating',
    description: 'Commissioned a 7-tank conveyorized surface pre-treatment line and automated curing ovens.',
    metric: 'ISO 9001:2008',
    order: 2,
    published: true,
  },
  {
    id: 'ms-2012',
    year: '2012',
    title: 'Launch of Industrial & Fire-Rated Door Division',
    description: 'Introduced UL and BS 476 certified 2-hour fire doors and high-speed PVC logistics doors.',
    metric: '120-Min Fire Rated',
    order: 3,
    published: true,
  },
  {
    id: 'ms-2016',
    year: '2016',
    title: 'Turnkey Cleanroom Partition & HVAC Envelope Expansion',
    description: 'Added continuous hydraulic sandwich panel press line for pharmaceutical ISO Class 5–8 suites.',
    metric: 'Unit 2 Commissioned',
    order: 4,
    published: true,
  },
  {
    id: 'ms-2021',
    year: '2021',
    title: '6kW Fiber Laser & Robotic Welding Automation',
    description: 'Scaled precision OEM fabrication with tower-fed fiber lasers and robotic TIG/MIG enclosure cells.',
    metric: '±0.05 mm Accuracy',
    order: 5,
    published: true,
  },
  {
    id: 'ms-2025',
    year: '2025',
    title: 'Global Export Hub & 1.4 MW Solar Campus',
    description: 'Expanded exports to 28 countries with Ahmedabad Unit 3 and 62% captive solar energy generation.',
    metric: '28 Export Markets',
    order: 6,
    published: true,
  },
];

export const DEMO_TEAM: TeamMember[] = [
  {
    id: 'team-rajesh-deshmukh',
    name: 'Rajesh Deshmukh',
    designation: 'Managing Director & Co-Founder',
    department: 'Executive Leadership',
    bio: 'Mechanical engineer with 28 years in industrial sheet metal tooling, CNC factory automation, and global OEM partnerships.',
    order: 1,
    published: true,
  },
  {
    id: 'team-ananya-kulkarni',
    name: 'Ananya Kulkarni',
    designation: 'Director — Cleanroom Engineering',
    department: 'Cleanroom Solutions',
    bio: 'Leads turnkey pharmaceutical and semiconductor cleanroom envelope design, ISO 14644 validation, and GMP compliance.',
    order: 2,
    published: true,
  },
  {
    id: 'team-vikram-mehta',
    name: 'Vikram Mehta',
    designation: 'VP — Manufacturing & Quality Assurance',
    department: 'Operations & QA',
    bio: 'Oversees three manufacturing campuses, Six Sigma SPC quality labs, and robotic welding deployment.',
    order: 3,
    published: true,
  },
  {
    id: 'team-sanjay-nair',
    name: 'Sanjay Nair',
    designation: 'Head — Industrial Doors & Exports',
    department: 'Exports & Door Systems',
    bio: 'Directs UL/EN fire-door certification programs and international project execution across GCC, EU, and ASEAN.',
    order: 4,
    published: true,
  },
];

export const DEMO_CLIENTS: ClientLogo[] = [
  { id: 'cl-1', name: 'Cipla BioTech Labs', industry: 'Pharmaceuticals', order: 1, published: true },
  { id: 'cl-2', name: 'Bharat Forge Automation', industry: 'Automotive & EV', order: 2, published: true },
  { id: 'cl-3', name: 'Schneider Switchgear OEM', industry: 'Power & Energy', order: 3, published: true },
  { id: 'cl-4', name: 'Dr. Reddy Clean Facilities', industry: 'Biopharma', order: 4, published: true },
  { id: 'cl-5', name: 'Tata Semiconductor Fab', industry: 'Electronics', order: 5, published: true },
  { id: 'cl-6', name: 'Krones Cold-Chain Logistics', industry: 'Food & Beverage', order: 6, published: true },
  { id: 'cl-7', name: 'Siemens Mobility Systems', industry: 'Rail & Transit', order: 7, published: true },
  { id: 'cl-8', name: 'Gulf Sterile Pharma LLC', industry: 'Export Cleanrooms', order: 8, published: true },
];

export const DEMO_NETWORK: NetworkLocation[] = [
  {
    id: 'net-pune-hq',
    region: 'West India',
    city: 'Pune',
    country: 'India',
    officeType: 'Corporate HQ & Manufacturing Unit 1–2',
    address: 'Plot E-42, Chakan Industrial Area Phase II, Pune 410501',
    phone: '+91 20 6712 4800',
    email: 'pune@tspl-manufacturing.com',
    published: true,
  },
  {
    id: 'net-ahmedabad',
    region: 'West India',
    city: 'Ahmedabad',
    country: 'India',
    officeType: 'Cleanroom Panel Unit 3',
    address: 'Plot 118, Sanand GIDC Industrial Estate, Ahmedabad 382110',
    phone: '+91 79 4012 3100',
    email: 'gujarat@tspl-manufacturing.com',
    published: true,
  },
  {
    id: 'net-bengaluru',
    region: 'South India',
    city: 'Bengaluru',
    country: 'India',
    officeType: 'Regional Sales & Engineering Office',
    address: 'Peenya Industrial Area 3rd Phase, Bengaluru 560058',
    phone: '+91 80 4120 9900',
    email: 'south@tspl-manufacturing.com',
    published: true,
  },
  {
    id: 'net-dubai',
    region: 'Middle East (GCC)',
    city: 'Dubai',
    country: 'UAE',
    officeType: 'Export Hub & Project Desk',
    address: 'Jebel Ali Free Zone (JAFZA South), Dubai, UAE',
    phone: '+971 4 881 4420',
    email: 'mea@tspl-manufacturing.com',
    published: true,
  },
  {
    id: 'net-frankfurt',
    region: 'Europe',
    city: 'Frankfurt',
    country: 'Germany',
    officeType: 'EU Compliance & Distribution Desk',
    address: 'Hanauer Landstraße 291, 60314 Frankfurt am Main',
    phone: '+49 69 9074 2210',
    email: 'europe@tspl-manufacturing.com',
    published: true,
  },
];

export const DEMO_NEWS: NewsEvent[] = [
  {
    id: 'news-unit3-cleanroom',
    title: 'TSPL Commissions Automated Continuous Cleanroom Panel Line at Sanand Unit 3',
    slug: 'tspl-commissions-sanand-cleanroom-panel-line',
    category: 'Expansion',
    eventDate: '2026-10-18',
    summary:
      'New 150-meter-per-hour hydraulic sandwich panel line doubles annual modular cleanroom capacity for pharma and semiconductor clients.',
    content:
      'TSPL has officially commissioned its third manufacturing facility at Sanand GIDC, dedicated exclusively to PUF, PIR, and Rockwool modular cleanroom partitions and walk-on ceiling systems.\n\nThe facility integrates automated twin-belt lamination, CNC flush-window cutting, and inline flatness laser verification, reducing turnkey project delivery timelines by 35%.',
    imageUrl: IMG_HERO_CLEANROOM,
    published: true,
  },
  {
    id: 'news-ul-fire-door-audit',
    title: 'TSPL-FR120 Fire Door Series Achieves 180-Minute EN & UL Endurance Milestone',
    slug: 'tspl-fr120-fire-door-180-min-certification',
    category: 'Certification',
    eventDate: '2026-08-24',
    summary:
      'Independent furnace testing confirms structural integrity and smoke-containment performance up to 180 minutes.',
    content:
      'Following rigorous full-scale furnace testing at accredited European and Indian fire laboratories, TSPL’s upgraded mineral-core industrial steel doors now carry extended 180-minute integrity certification for high-hazard chemical and battery-storage facilities.',
    imageUrl: IMG_HERO_DOORS,
    published: true,
  },
  {
    id: 'news-pharma-expo',
    title: 'Exhibit With TSPL at CleanTech & PharmaMach Expo 2027',
    slug: 'tspl-at-cleantech-pharmamach-expo-2027',
    category: 'Trade Event',
    eventDate: '2027-01-14',
    summary:
      'Visit Hall 4, Booth B-18 to inspect live working models of our hermetic cleanroom doors and dynamic pass boxes.',
    content:
      'Our cleanroom engineering and industrial door specialists will showcase live airlock interlocking systems, flush double-glazed panels, and SS316L pass-through chambers at CleanTech & PharmaMach Expo.',
    imageUrl: IMG_PROD_DOOR,
    published: true,
  },
];

export const DEMO_AWARDS: Award[] = [
  {
    id: 'aw-1',
    title: 'National Excellence in Precision Sheet Metal Manufacturing',
    issuer: 'Indian Machine Tool & Fabrication Council',
    year: '2025',
    category: 'Manufacturing Excellence',
    description: 'Recognized for achieving 99.6% dimensional conformance across 1.2 million annual laser-cut OEM components.',
    imageUrl: IMG_HERO_CNC,
    published: true,
  },
  {
    id: 'aw-2',
    title: 'Best Cleanroom Envelope Partner — Biopharma Sector',
    issuer: 'Asia Pharma Engineering Forum',
    year: '2025',
    category: 'Cleanroom Innovation',
    description: 'Awarded for zero-rework delivery of 180,000 sq. ft. ISO Class 5 sterile injectable cleanroom suites.',
    imageUrl: IMG_HERO_CLEANROOM,
    published: true,
  },
  {
    id: 'aw-3',
    title: 'ISO 9001:2015, ISO 14001 & ISO 45001 Triple Integrated Certification',
    issuer: 'TÜV Rheinland Certification Body',
    year: '2024',
    category: 'Quality & Safety',
    description: 'Certified quality management, environmental sustainability, and occupational health across all three units.',
    imageUrl: IMG_QUALITY_LAB,
    published: true,
  },
  {
    id: 'aw-4',
    title: 'Top Export Performer — Industrial Building Enclosures',
    issuer: 'Engineering Export Promotion Council (EEPC)',
    year: '2024',
    category: 'Exports',
    description: 'Honored for 42% year-over-year export growth across GCC, European, and Southeast Asian industrial corridors.',
    imageUrl: IMG_HERO_DOORS,
    published: true,
  },
];

export const DEMO_DOWNLOADS: DownloadDocument[] = [
  {
    id: 'dl-corporate-profile',
    title: 'TSPL Corporate Profile & Manufacturing Capabilities 2026',
    category: 'Corporate Brochure',
    description: 'Complete overview of TSPL facilities, CNC machine list, quality labs, and global export credentials.',
    fileUrl: 'demo-pdf://TSPL-Corporate-Profile-2026.pdf',
    fileName: 'TSPL-Corporate-Profile-2026.pdf',
    fileSize: '3.4 MB',
    fileType: 'PDF',
    accessLevel: 'public',
    published: true,
  },
  {
    id: 'dl-cleanroom-catalog',
    title: 'Modular Cleanroom Panels & Hermetic Doors Catalog',
    category: 'Product Catalog',
    description: 'Architectural drawings, wall-to-floor coving details, and ISO Class 5–8 modular partition specs.',
    fileUrl: 'demo-pdf://TSPL-Cleanroom-Solutions-Catalog.pdf',
    fileName: 'TSPL-Cleanroom-Solutions-Catalog.pdf',
    fileSize: '4.1 MB',
    fileType: 'PDF',
    accessLevel: 'public',
    published: true,
  },
  {
    id: 'dl-doors-brochure',
    title: 'High-Speed & Fire-Rated Industrial Doors Selection Guide',
    category: 'Product Catalog',
    description: 'Wind load charts, motor cycle ratings, and UL/BS fire-door hardware schedules.',
    fileUrl: 'demo-pdf://TSPL-Industrial-Doors-Guide.pdf',
    fileName: 'TSPL-Industrial-Doors-Guide.pdf',
    fileSize: '2.8 MB',
    fileType: 'PDF',
    accessLevel: 'public',
    published: true,
  },
  {
    id: 'dl-cad-bim-pack',
    title: 'CAD/BIM Cleanroom Detail Drawings & Installation SOP (Client Portal)',
    category: 'Engineering & Compliance',
    description: 'Login-protected DWG/PDF architectural joint schematics, siliconing SOP, and cleanroom pressure test protocols.',
    fileUrl: 'demo-pdf://TSPL-Protected-CAD-Installation-SOP.pdf',
    fileName: 'TSPL-Protected-CAD-Installation-SOP.pdf',
    fileSize: '6.2 MB',
    fileType: 'PDF',
    accessLevel: 'protected',
    published: true,
  },
  {
    id: 'dl-fire-test-certs',
    title: 'UL 10C & BS 476 Fire Endurance Test Certificates Dossier',
    category: 'Compliance Certificates',
    description: 'Login-protected laboratory test reports and factory audit compliance certificates for tender submissions.',
    fileUrl: 'demo-pdf://TSPL-Protected-Fire-Test-Certificates.pdf',
    fileName: 'TSPL-Protected-Fire-Test-Certificates.pdf',
    fileSize: '2.1 MB',
    fileType: 'PDF',
    accessLevel: 'protected',
    published: true,
  },
];

export const DEMO_JOBS: JobOpening[] = [
  {
    id: 'job-cnc-lead',
    title: 'Senior CNC Laser & Press Brake Production Engineer',
    department: 'Sheet Metal Manufacturing',
    location: 'Chakan MIDC, Pune',
    experience: '4–7 Years',
    employmentType: 'Full-Time',
    deadline: '2027-02-28',
    description:
      'Lead nesting optimization, bend-allowance validation, and shift throughput across our 6kW fiber laser and 8-axis CNC press brake cells.',
    requirements: [
      'B.E. / Diploma in Mechanical or Production Engineering',
      'Hands-on experience with Trumpf/Amada laser & press brake CAM software',
      'Proficiency in GD&T, SolidWorks Sheet Metal, and ISO 2768 tolerances',
    ],
    status: 'open',
    published: true,
  },
  {
    id: 'job-cleanroom-pm',
    title: 'Project Manager — Turnkey Cleanroom Execution',
    department: 'Cleanroom Projects',
    location: 'Sanand, Ahmedabad / Pan-India',
    experience: '6–10 Years',
    employmentType: 'Full-Time',
    deadline: '2027-03-15',
    description:
      'Manage end-to-end site installation, HVAC interface coordination, and ISO 14644 qualification for pharmaceutical cleanroom projects.',
    requirements: [
      'Experience delivering modular GMP cleanroom envelopes for pharma/biotech',
      'Strong command of AutoCAD layout reviews and site safety compliance',
      'Willingness to travel across client project sites',
    ],
    status: 'open',
    published: true,
  },
  {
    id: 'job-qa-metrology',
    title: 'Quality Assurance & CMM Metrology Specialist',
    department: 'Quality Control',
    location: 'Chakan MIDC, Pune',
    experience: '3–5 Years',
    employmentType: 'Full-Time',
    deadline: '2027-02-20',
    description:
      'Execute first-article inspection (FAI), PPAP documentation, and CMM dimensional audits for export sheet metal and door hardware.',
    requirements: [
      'Experience operating bridge-type CNC CMM and optical vision systems',
      'Familiarity with ISO 9001:2015 QMS, 8D problem solving, and salt-spray testing',
    ],
    status: 'open',
    published: true,
  },
];

export const INDUSTRIES_WE_SERVE = [
  {
    name: 'Pharmaceuticals & Biopharma',
    detail: 'ISO Class 5–8 modular suites, SS316L pass boxes, and flush hermetic doors.',
  },
  {
    name: 'Semiconductor & Electronics',
    detail: 'Anti-static cleanroom envelopes, precision EMI-shielded racks, and airlocks.',
  },
  {
    name: 'Automotive & EV Powertrain',
    detail: 'Laser-welded battery housings, high-speed bay doors, and IP66 control panels.',
  },
  {
    name: 'Food, Beverage & Cold Chain',
    detail: 'Hygienic PUF insulated walls, rapid roll-up doors, and washdown SS enclosures.',
  },
  {
    name: 'Power & Industrial Automation',
    detail: 'UL/IP66 switchgear cabinets, substation fire-rated doors, and busbar enclosures.',
  },
  {
    name: 'Warehousing & Logistics Hubs',
    detail: 'High-cycle motorized sectional doors, dock shelters, and perimeter fire doors.',
  },
];
