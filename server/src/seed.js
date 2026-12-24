const bcrypt = require('bcryptjs');
const { getRepo } = require('./repositories/dataStore');

const DEFAULT_SETTINGS = {
  key: 'main',
  companyName: 'ApexBuild Infrastructure',
  tagline: 'Building Tomorrow, Constructing Excellence Today.',
  phone: '+91 98000 12345',
  whatsappNumber: '919800012345',
  email: 'info@apexbuild.example.com',
  address: '402 Skyline Corporate Hub, Sector 18, Business District, Bengaluru 560001 (Sample Address)',
  officeHours: 'Mon - Sat: 9:00 AM - 6:30 PM',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Bengaluru,Karnataka,India&output=embed',
  aboutIntro:
    'ApexBuild Infrastructure is a full-service civil engineering and construction firm specializing in residential villas, commercial complexes, industrial facilities, and turnkey execution. All figures, profiles, and registration IDs displayed here are editable sample placeholders managed through the Admin CMS.',
  mission:
    'To deliver structurally sound, transparent, and timely construction projects driven by disciplined engineering standards, verified materials, and rigorous site safety.',
  vision:
    'To set the benchmark for modern regional infrastructure by combining digital project tracking, sustainable building practices, and client-first engineering.',
  stats: [
    { label: 'Years Experience', value: 15, suffix: '+' },
    { label: 'Projects Delivered', value: 50, suffix: '+' },
    { label: 'Sq. Ft. Built', value: 10, suffix: ' Lakh+' },
    { label: 'On-Time Delivery', value: 100, suffix: '%' },
  ],
  certifications: [
    {
      code: 'ISO 9001:2015 (Sample)',
      title: 'Quality Management System',
      detail: 'Placeholder registration: QMS-SAMPLE-2026 — editable in Admin CMS.',
    },
    {
      code: 'ISO 45001 (Sample)',
      title: 'Occupational Health & Safety',
      detail: 'Placeholder safety compliance standard — replace with verified certificate.',
    },
    {
      code: 'RERA Registered (Sample)',
      title: 'Real Estate Regulatory Compliance',
      detail: 'Placeholder ID: RERA-PRM-SAMPLE-001 — update with official state RERA number.',
    },
    {
      code: 'GSTIN Verified (Sample)',
      title: 'Tax & Corporate Registration',
      detail: 'Placeholder GSTIN: 29ABCDE1234F1Z5 — update with company GSTIN.',
    },
  ],
  leadership: [
    {
      name: 'Rajesh Verma (Sample Profile)',
      role: 'Founder & Managing Director',
      experience: '18+ Years in Civil & Structural Contracting',
      bio: 'Leads corporate strategy, turnkey infrastructure partnerships, and quality governance across commercial and residential divisions.',
    },
    {
      name: 'Ananya Deshmukh (Sample Profile)',
      role: 'Director of Operations & Planning',
      experience: '14+ Years in Project Controls & BOQ',
      bio: 'Oversees procurement, milestone scheduling, vendor compliance, and cost engineering for multi-site builds.',
    },
  ],
  engineers: [
    {
      name: 'Vikram Kulkarni (Sample)',
      specialty: 'Principal Structural Engineer',
      qualification: 'M.Tech Structural Engineering',
      experience: '12 Years',
    },
    {
      name: 'Meera Nair (Sample)',
      specialty: 'Lead MEP & Quality Assurance Engineer',
      qualification: 'B.E. Civil Engineering',
      experience: '9 Years',
    },
    {
      name: 'Karthik Rao (Sample)',
      specialty: 'Senior Site Execution Manager',
      qualification: 'B.Tech Civil, PMP Certified (Sample)',
      experience: '11 Years',
    },
  ],
  machinery: [
    {
      name: 'Tower Cranes & Material Hoists',
      capacity: '5–8 Ton Lifting Capacity',
      count: '4 Units (Sample)',
      description: 'Deployed for high-rise commercial and residential vertical framing cycles.',
    },
    {
      name: 'Transit Mixers & Boom Pumps',
      capacity: '6–7 Cum Drum / 36m Boom',
      count: '6 Units (Sample)',
      description: 'Ensures continuous monolithic RCC slab and foundation pours with zero cold joints.',
    },
    {
      name: 'Hydraulic Excavators & Soil Compactors',
      capacity: '20-Ton Class Earthmovers',
      count: '5 Units (Sample)',
      description: 'Precision deep basement excavation, trenching, and subgrade stabilization.',
    },
    {
      name: 'Digital Total Station & Cube Testing Lab',
      capacity: 'IS-Code Calibration',
      count: 'On-Site QA Kits',
      description: 'Laser layout surveying and 7/28-day concrete compressive strength testing.',
    },
  ],
  calculatorRates: {
    Basic: 1750,
    Premium: 2250,
    Luxury: 2950,
  },
};

const DEFAULT_SERVICES = [
  {
    title: 'Residential Construction',
    slug: 'residential-construction',
    shortDescription: 'Custom villas, duplex homes, and boutique apartment developments built with precision structural engineering.',
    description:
      'From soil investigation to key handover, we build custom modern residences engineered for structural longevity, natural ventilation, waterproofing resilience, and architectural elegance.',
    imageUrl: '/images/project-residential.webp',
    benefits: [
      'Fixed-milestone transparent BOQ with zero hidden escalations',
      'Earthquake-resistant RCC frame designed to IS-456 & IS-1893 standards',
      '10-year structural warranty & multi-stage waterproofing checks',
      'Dedicated site engineer with weekly photographic progress updates',
    ],
    methodology: [
      'Geotechnical soil investigation and contour surveying',
      'Architectural floor plans, 3D elevation & structural detailing',
      'Excavation, anti-termite treatment, and isolated/raft foundation',
      'Superstructure RCC framing, AAC/brick masonry, and MEP rough-ins',
      'Plastering, tiling, joinery, painting, and final snag-free handover',
    ],
    qualityStandards: [
      'Fe-550D primary TMT reinforcement steel and OPC 53 grade cement',
      '7-day and 28-day concrete cube compressive strength lab testing',
      'Pressure-tested concealed plumbing lines prior to tiling',
      'Double-coat crystalline waterproofing in wet areas and terraces',
    ],
    order: 1,
    active: true,
  },
  {
    title: 'Commercial Construction',
    slug: 'commercial-construction',
    shortDescription: 'Corporate offices, retail plazas, and mixed-use towers engineered for high footfall and operational efficiency.',
    description:
      'We execute commercial office buildings, IT parks, showrooms, and institutional structures featuring column-free spans, modern curtain-wall facades, fire-life-safety systems, and LEED-aligned energy efficiency.',
    imageUrl: '/images/project-commercial.webp',
    benefits: [
      'Fast-track critical path scheduling to accelerate commercial occupancy',
      'High-load floor slabs, basement parking ramps, and acoustic glazing',
      'Integrated HVAC, BMS, fire-fighting, and backup power infrastructure',
      'Strict OSHA-aligned site safety barriers and urban logistics management',
    ],
    methodology: [
      'Feasibility study, FSI/FAR zoning audit, and traffic circulation plan',
      'Deep shoring, piling, and multi-level basement waterproofing',
      'Post-tensioned or composite steel-concrete structural decks',
      'Curtain wall glazing, facade cladding, and MEP commissioning',
      'Fire NOC, occupancy readiness audit, and facility handover',
    ],
    qualityStandards: [
      'RMC batching plant grade M30–M45 concrete with slump testing',
      'UL-listed fire suppression risers and smoke extraction shafts',
      'Thermal-break double-glazed facade units for HVAC load reduction',
    ],
    order: 2,
    active: true,
  },
  {
    title: 'Industrial Construction',
    slug: 'industrial-construction',
    shortDescription: 'Pre-engineered warehouses, logistics hubs, and manufacturing plants built for heavy operational loads.',
    description:
      'Our industrial division delivers Pre-Engineered Buildings (PEB), factory floors, cold-storage envelopes, and high-bay logistics warehouses tailored for uninterrupted industrial workflows.',
    imageUrl: '/images/project-industrial.webp',
    benefits: [
      'Super-flat laser-screeded industrial flooring (FM2/FM3 tolerances)',
      'Wide clear-span steel portals maximizing racking and crane coverage',
      'Dock levelers, storm drainage, and heavy-duty rigid concrete aprons',
      'Compliance with industrial safety, ETP, and fire setback norms',
    ],
    methodology: [
      'Subgrade CBR testing and heavy-duty stone sub-base compaction',
      'Pedestal foundations, anchor-bolt templating, and PEB steel erection',
      'Fiber-reinforced trimix/laser-screed industrial slab casting',
      'Insulated standing-seam roofing, louvers, and dock bay fit-out',
    ],
    qualityStandards: [
      'Ultrasonic weld testing and torque checks on structural steel joints',
      'High-abrasion metallic floor hardeners and densifiers',
      'Zero-leak standing-seam roof profiles with wind-uplift certification',
    ],
    order: 3,
    active: true,
  },
  {
    title: 'Turnkey Projects',
    slug: 'turnkey-projects',
    shortDescription: 'Single-point accountability from architectural concept and statutory approvals to complete interior handover.',
    description:
      'Eliminate vendor fragmentation with our end-to-end turnkey delivery model. One contract, one schedule, and one dedicated engineering team handling design, approvals, civil works, MEP, and interiors.',
    imageUrl: '/images/hero-construction.webp',
    benefits: [
      'Single-window responsibility across architecture, civil, and MEP',
      'Locked budget milestones backed by detailed Itemized BOQ',
      'Streamlined municipal approvals and utility liaison support',
      'Guaranteed completion timeline with milestone penalty accountability',
    ],
    methodology: [
      'Requirement discovery, site feasibility, and preliminary budget lock',
      'Integrated 3D BIM clash detection across architectural and MEP models',
      'Statutory plan sanctions, material procurement, and civil execution',
      'Turnkey interior finishes, testing, commissioning, and key handover',
    ],
    qualityStandards: [
      '350+ point quality checklist across every stage gate',
      'Branded traceable material sourcing with test certificates',
      'Complete as-built drawings and maintenance manuals on handover',
    ],
    order: 4,
    active: true,
  },
  {
    title: 'Renovation',
    slug: 'renovation',
    shortDescription: 'Structural retrofitting, facade modernization, and complete commercial or residential transformations.',
    description:
      'We revitalize aging residences, corporate offices, and retail assets through structural strengthening, space reconfiguration, MEP upgrades, and contemporary facade overhauls.',
    imageUrl: '/images/stage-structure.webp',
    benefits: [
      'Non-destructive structural audit before any demolition begins',
      'Minimal disruption phased execution for occupied commercial spaces',
      'Modern electrical, smart lighting, and concealed plumbing upgrades',
      'Dramatic aesthetic and functional property value uplift',
    ],
    methodology: [
      'Rebound hammer / ultrasonic pulse velocity structural health check',
      'Selective dismantling, debris recycling, and steel/CFRP jacketing',
      'Layout reconfiguration, waterproofing renewal, and new MEP lines',
      'Contemporary facade cladding, flooring, and acoustic finishes',
    ],
    qualityStandards: [
      'Epoxy grouting and polymer-modified mortar for structural repairs',
      'Low-VOC paints and dust-contained site partitioning',
      'Full electrical load balancing and earthing certification',
    ],
    order: 5,
    active: true,
  },
  {
    title: 'Interior Design',
    slug: 'interior-design',
    shortDescription: 'Executive corporate lobbies, luxury residential interiors, custom millwork, and acoustic workspace fit-outs.',
    description:
      'Our interior architecture studio blends material craft with ergonomic planning—delivering bespoke corporate lobbies, boardrooms, retail flagships, and refined residential living spaces.',
    imageUrl: '/images/interior-design.webp',
    benefits: [
      'Photorealistic 3D renders and material mood-boards prior to execution',
      'Factory-finished modular and custom architectural millwork',
      'Integrated ambient, task, and architectural cove lighting design',
      'Synchronized HVAC, data cabling, and acoustic ceiling coordination',
    ],
    methodology: [
      'Spatial programming, zoning, and 3D visualization sign-off',
      'Shop drawings for stone cladding, joinery, and ceiling grids',
      'False ceiling, partition framing, and concealed automation wiring',
      'Italian/natural stone installation, veneers, lighting, and styling',
    ],
    qualityStandards: [
      'BWP marine-grade plywood and E1 low-emission engineered boards',
      'Soft-close European hardware and fire-retardant acoustic panels',
      'CRI 90+ flicker-free architectural LED lighting fixtures',
    ],
    order: 6,
    active: true,
  },
];

const DEFAULT_PROJECTS = [
  {
    title: 'Crestline Corporate Tower',
    slug: 'crestline-corporate-tower',
    category: 'Commercial',
    status: 'Completed',
    location: 'Financial District, Bengaluru',
    totalAreaSqFt: '1,45,000 Sq. Ft.',
    completionTime: '22 Months',
    clientName: 'Crestline Ventures (Sample Client)',
    architectName: 'ApexBuild Design & Studio K',
    summary: '11-story Grade-A commercial office complex with double-height travertine lobby and energy-efficient curtain wall.',
    description:
      'Crestline Corporate Tower is a flagship commercial workspace built with post-tensioned flat slabs for expansive column-free floor plates, two basement parking levels, rooftop solar array, and automated BMS climate control.',
    thumbnailUrl: '/images/project-commercial.webp',
    beforeImageUrl: '/images/stage-structure.webp',
    afterImageUrl: '/images/project-commercial.webp',
    stageGallery: {
      foundation: ['/images/stage-foundation.webp', '/images/machinery-site.webp'],
      structure: ['/images/stage-structure.webp', '/images/hero-construction.webp'],
      finishing: ['/images/project-commercial.webp', '/images/interior-design.webp'],
    },
    videoWalkthroughUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    featured: true,
  },
  {
    title: 'The Solitaire Courtyard Villa',
    slug: 'solitaire-courtyard-villa',
    category: 'Residential',
    status: 'Completed',
    location: 'Whitefield Enclave, Bengaluru',
    totalAreaSqFt: '7,800 Sq. Ft.',
    completionTime: '14 Months',
    clientName: 'Private Residence (Sample)',
    architectName: 'ApexBuild Residential Atelier',
    summary: 'Cantilevered contemporary G+1 luxury residence featuring exposed architectural concrete and landscaped courtyard.',
    description:
      'Designed around a central olive-tree courtyard, this turnkey luxury villa combines cantilevered RCC overhangs, floor-to-ceiling thermal aluminum glazing, rainwater harvesting, and bespoke oak-and-stone interiors.',
    thumbnailUrl: '/images/project-residential.webp',
    beforeImageUrl: '/images/stage-foundation.webp',
    afterImageUrl: '/images/project-residential.webp',
    stageGallery: {
      foundation: ['/images/stage-foundation.webp'],
      structure: ['/images/stage-structure.webp'],
      finishing: ['/images/project-residential.webp', '/images/interior-design.webp'],
    },
    videoWalkthroughUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    featured: true,
  },
  {
    title: 'Vanguard Logistics & PEB Park',
    slug: 'vanguard-logistics-peb-park',
    category: 'Industrial',
    status: 'Completed',
    location: 'Hosur Industrial Corridor',
    totalAreaSqFt: '2,10,000 Sq. Ft.',
    completionTime: '11 Months',
    clientName: 'Vanguard Supply Chain (Sample)',
    architectName: 'ApexBuild Industrial Engineering',
    summary: 'High-bay pre-engineered logistics hub with FM2 laser-screeded floor slab and 18 automated dock bays.',
    description:
      'Engineered for high-throughput warehousing, Vanguard Logistics Park features 12-meter clear height steel portals, insulated standing-seam roofing, fire-sprinkler ESFR network, and a 40-meter reinforced concrete truck marshaling apron.',
    thumbnailUrl: '/images/project-industrial.webp',
    beforeImageUrl: '/images/machinery-site.webp',
    afterImageUrl: '/images/project-industrial.webp',
    stageGallery: {
      foundation: ['/images/stage-foundation.webp', '/images/machinery-site.webp'],
      structure: ['/images/stage-structure.webp'],
      finishing: ['/images/project-industrial.webp'],
    },
    videoWalkthroughUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    featured: true,
  },
  {
    title: 'Skyline Mixed-Use Residency',
    slug: 'skyline-mixed-use-residency',
    category: 'Commercial',
    status: 'Ongoing',
    location: 'Outer Ring Road, Bengaluru',
    totalAreaSqFt: '1,80,000 Sq. Ft.',
    completionTime: '24 Months (Est.)',
    clientName: 'Skyline Urban Holdings (Sample)',
    architectName: 'ApexBuild Engineering Group',
    summary: '16-story urban mixed-use retail and executive tower currently in structural framing and curtain-wall phase.',
    description:
      'An active landmark development utilizing twin tower cranes, self-compacting concrete columns, and modular aluminum formwork to achieve rapid 10-day floor cycles with strict zero-incident safety governance.',
    thumbnailUrl: '/images/hero-construction.webp',
    beforeImageUrl: '/images/stage-foundation.webp',
    afterImageUrl: '/images/hero-construction.webp',
    stageGallery: {
      foundation: ['/images/stage-foundation.webp'],
      structure: ['/images/stage-structure.webp', '/images/hero-construction.webp'],
      finishing: ['/images/interior-design.webp'],
    },
    videoWalkthroughUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    featured: true,
  },
  {
    title: 'Meridian Executive Interiors',
    slug: 'meridian-executive-interiors',
    category: 'Residential',
    status: 'Ongoing',
    location: 'Indiranagar, Bengaluru',
    totalAreaSqFt: '12,400 Sq. Ft.',
    completionTime: '8 Months (Est.)',
    clientName: 'Meridian Hospitality (Sample)',
    architectName: 'ApexBuild Interiors',
    summary: 'Full structural renovation and luxury travertine-and-oak interior fit-out for a boutique corporate residence.',
    description:
      'Complete structural retrofitting paired with custom fluted oak wall paneling, acoustic ceiling baffles, smart KNX lighting automation, and natural travertine stone lobbies.',
    thumbnailUrl: '/images/interior-design.webp',
    beforeImageUrl: '/images/stage-structure.webp',
    afterImageUrl: '/images/interior-design.webp',
    stageGallery: {
      foundation: ['/images/stage-foundation.webp'],
      structure: ['/images/stage-structure.webp'],
      finishing: ['/images/interior-design.webp'],
    },
    videoWalkthroughUrl: '',
    featured: false,
  },
];

const DEFAULT_TESTIMONIALS = [
  {
    clientName: 'Sandeep Mehta (Sample Client)',
    roleOrCompany: 'Director, Crestline Ventures',
    projectName: 'Crestline Corporate Tower',
    quote:
      'ApexBuild delivered our 11-story commercial tower on schedule with transparent weekly BOQ reporting and zero compromise on structural concrete quality.',
    rating: 5,
    active: true,
  },
  {
    clientName: 'Dr. Kavita Subramanian (Sample Client)',
    roleOrCompany: 'Homeowner',
    projectName: 'The Solitaire Courtyard Villa',
    quote:
      'Their engineering team handled soil testing, approvals, structural framing, and turnkey interiors seamlessly. Every milestone matched the signed specification.',
    rating: 5,
    active: true,
  },
  {
    clientName: 'Rohan Malhotra (Sample Client)',
    roleOrCompany: 'VP Operations, Vanguard Logistics',
    projectName: 'Vanguard Logistics & PEB Park',
    quote:
      'The laser-screeded floor flatness and dock engineering exceeded our warehousing benchmarks. Site safety discipline was exemplary throughout.',
    rating: 5,
    active: true,
  },
];

const DEFAULT_JOBS = [
  {
    title: 'Senior Civil Engineer — Structural & Execution',
    department: 'Civil Engineering',
    location: 'Bengaluru (Site & HQ)',
    experience: '5–8 Years',
    type: 'Full-Time',
    description:
      'Lead RCC structural execution, bar bending schedules, BOQ reconciliation, IS-code quality audits, and client milestone coordination for commercial and residential sites.',
    active: true,
  },
  {
    title: 'Site Supervisor — RCC & Finishing Works',
    department: 'Site Operations',
    location: 'Bengaluru / Hosur',
    experience: '3–6 Years',
    type: 'Full-Time',
    description:
      'Manage daily subcontractor deployment, shuttering checks, concrete pouring supervision, material intake verification, and toolbox safety briefings.',
    active: true,
  },
  {
    title: 'Construction Project Manager',
    department: 'Project Management',
    location: 'Bengaluru',
    experience: '8–12 Years',
    type: 'Full-Time',
    description:
      'Own end-to-end delivery across multi-crore turnkey projects, MS Project/Primavera scheduling, cashflow tracking, statutory compliance, and stakeholder reporting.',
    active: true,
  },
];

async function seedDatabase() {
  const adminRepo = getRepo('AdminUser');
  const settingsRepo = getRepo('SiteSettings');
  const serviceRepo = getRepo('Service');
  const projectRepo = getRepo('Project');
  const testimonialRepo = getRepo('Testimonial');
  const jobRepo = getRepo('JobOpening');

  // Ensure default admin account
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@apexbuild.example.com').toLowerCase().trim();
  const existingAdmin = await adminRepo.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const rawPassword = process.env.ADMIN_PASSWORD;
    const isWeakOrMissing = !rawPassword || rawPassword === 'Admin@12345';
    if (process.env.NODE_ENV === 'production' && isWeakOrMissing) {
      if (process.env.VERCEL) {
        console.warn(
          '[SEED:WARN] ADMIN_PASSWORD is not set to a strong non-default password. Skipping default admin account creation until configured in Vercel Environment Variables.'
        );
      } else {
        throw new Error(
          'ADMIN_PASSWORD must be set to a strong, non-default password when NODE_ENV=production.'
        );
      }
    } else {
      const passwordHash = await bcrypt.hash(rawPassword || 'Admin@12345', 10);
      await adminRepo.create({
        email: adminEmail,
        passwordHash,
        name: 'System Administrator',
        role: 'superadmin',
      });
      console.log(`[SEED] Created default admin account: ${adminEmail}`);
    }
  }

  // Ensure settings
  const existingSettings = await settingsRepo.findOne({ key: 'main' });
  if (!existingSettings) {
    await settingsRepo.create(DEFAULT_SETTINGS);
    console.log('[SEED] Seeded default SiteSettings.');
  }

  // Seed services if empty
  if ((await serviceRepo.countDocuments()) === 0) {
    for (const s of DEFAULT_SERVICES) {
      await serviceRepo.create(s);
    }
    console.log(`[SEED] Seeded ${DEFAULT_SERVICES.length} services.`);
  }

  // Seed projects if empty
  if ((await projectRepo.countDocuments()) === 0) {
    for (const p of DEFAULT_PROJECTS) {
      await projectRepo.create(p);
    }
    console.log(`[SEED] Seeded ${DEFAULT_PROJECTS.length} sample projects.`);
  }

  // Seed testimonials if empty
  if ((await testimonialRepo.countDocuments()) === 0) {
    for (const t of DEFAULT_TESTIMONIALS) {
      await testimonialRepo.create(t);
    }
    console.log(`[SEED] Seeded ${DEFAULT_TESTIMONIALS.length} sample testimonials.`);
  }

  // Seed job openings if empty
  if ((await jobRepo.countDocuments()) === 0) {
    for (const j of DEFAULT_JOBS) {
      await jobRepo.create(j);
    }
    console.log(`[SEED] Seeded ${DEFAULT_JOBS.length} job openings.`);
  }
}

if (require.main === module) {
  require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
  const { connectDatabase } = require('./repositories/dataStore');
  connectDatabase()
    .then(() => seedDatabase())
    .then(() => {
      console.log('[SEED] Completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[SEED] Failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
