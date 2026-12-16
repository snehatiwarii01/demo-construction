const mongoose = require('mongoose');

const AdminUserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, enum: ['Residential', 'Commercial', 'Industrial'], required: true },
    status: { type: String, enum: ['Ongoing', 'Completed'], default: 'Ongoing' },
    location: { type: String, required: true },
    totalAreaSqFt: { type: String, required: true },
    completionTime: { type: String, required: true },
    clientName: { type: String, default: 'Confidential Client (Sample)' },
    architectName: { type: String, default: 'ApexBuild Design Studio' },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    beforeImageUrl: { type: String, default: '' },
    afterImageUrl: { type: String, default: '' },
    stageGallery: {
      foundation: [{ type: String }],
      structure: [{ type: String }],
      finishing: [{ type: String }],
    },
    videoWalkthroughUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ServiceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    benefits: [{ type: String }],
    methodology: [{ type: String }],
    qualityStandards: [{ type: String }],
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const TestimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true },
    roleOrCompany: { type: String, required: true },
    projectName: { type: String, default: '' },
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const InquirySchema = new mongoose.Schema(
  {
    source: { type: String, enum: ['quick', 'contact', 'consultation'], default: 'contact' },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    projectType: { type: String, required: true },
    plotLocation: { type: String, default: '' },
    plotSize: { type: String, default: '' },
    estimatedBudget: { type: String, default: '' },
    description: { type: String, default: '' },
    status: { type: String, enum: ['New', 'Contacted', 'Quoted', 'Closed'], default: 'New' },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

const CalculatorLeadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true, trim: true },
    plotAreaSqFt: { type: Number, required: true },
    floors: { type: Number, required: true },
    quality: { type: String, enum: ['Basic', 'Premium', 'Luxury'], required: true },
    totalBuiltUpSqFt: { type: Number, required: true },
    ratePerSqFt: { type: Number, required: true },
    estimatedCost: { type: Number, required: true },
    status: { type: String, enum: ['New', 'Follow-up', 'Converted'], default: 'New' },
  },
  { timestamps: true }
);

const JobOpeningSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    department: { type: String, required: true },
    location: { type: String, required: true },
    experience: { type: String, required: true },
    type: { type: String, default: 'Full-Time' },
    description: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const JobApplicationSchema = new mongoose.Schema(
  {
    jobId: { type: String, default: '' },
    jobTitle: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    experienceYears: { type: String, default: '' },
    currentLocation: { type: String, default: '' },
    coverNote: { type: String, default: '' },
    resumeUrl: { type: String, required: true },
    status: { type: String, enum: ['New', 'Shortlisted', 'Rejected'], default: 'New' },
  },
  { timestamps: true }
);

const VendorSchema = new mongoose.Schema(
  {
    vendorType: {
      type: String,
      enum: ['Material Supplier', 'Contractor', 'Subcontractor'],
      required: true,
    },
    companyName: { type: String, required: true },
    contactPerson: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    businessCategory: { type: String, required: true },
    address: { type: String, required: true },
    documentUrl: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    companyName: { type: String, required: true },
    tagline: { type: String, required: true },
    phone: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true },
    officeHours: { type: String, required: true },
    mapEmbedUrl: { type: String, default: '' },
    aboutIntro: { type: String, required: true },
    mission: { type: String, required: true },
    vision: { type: String, required: true },
    stats: [{ label: String, value: Number, suffix: String }],
    certifications: [{ code: String, title: String, detail: String }],
    leadership: [{ name: String, role: String, bio: String, experience: String }],
    engineers: [{ name: String, specialty: String, qualification: String, experience: String }],
    machinery: [{ name: String, capacity: String, count: String, description: String }],
    calculatorRates: {
      Basic: { type: Number, default: 1750 },
      Premium: { type: Number, default: 2250 },
      Luxury: { type: Number, default: 2950 },
    },
  },
  { timestamps: true }
);

module.exports = {
  AdminUser: mongoose.model('AdminUser', AdminUserSchema),
  Project: mongoose.model('Project', ProjectSchema),
  Service: mongoose.model('Service', ServiceSchema),
  Testimonial: mongoose.model('Testimonial', TestimonialSchema),
  Inquiry: mongoose.model('Inquiry', InquirySchema),
  CalculatorLead: mongoose.model('CalculatorLead', CalculatorLeadSchema),
  JobOpening: mongoose.model('JobOpening', JobOpeningSchema),
  JobApplication: mongoose.model('JobApplication', JobApplicationSchema),
  Vendor: mongoose.model('Vendor', VendorSchema),
  SiteSettings: mongoose.model('SiteSettings', SiteSettingsSchema),
};
