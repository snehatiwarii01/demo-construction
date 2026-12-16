const express = require('express');
const { getRepo } = require('../repositories/dataStore');
const { docUpload } = require('../middleware/upload');
const { createSpamChallenge, verifySpamProtection } = require('../middleware/spamCheck');
const { sendLeadNotification } = require('../utils/mailer');
const { generateCompanyBrochurePdf } = require('../utils/pdfBrochure');

const router = express.Router();

router.get('/spam-challenge', (req, res) => {
  res.json(createSpamChallenge());
});

router.get('/bootstrap', async (req, res, next) => {
  try {
    const [settings, services, projects, testimonials] = await Promise.all([
      getRepo('SiteSettings').findOne({ key: 'main' }),
      getRepo('Service').find({ active: true }, { order: 1 }),
      getRepo('Project').find({}, { createdAt: -1 }),
      getRepo('Testimonial').find({ active: true }, { createdAt: -1 }),
    ]);

    const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
    res.json({
      settings,
      services,
      featuredProjects: featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4),
      testimonials,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/projects', async (req, res, next) => {
  try {
    const { category, status, search } = req.query;
    let projects = await getRepo('Project').find({}, { createdAt: -1 });

    if (category && category !== 'All' && category !== 'All Projects') {
      projects = projects.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
    }
    if (status && status !== 'All') {
      projects = projects.filter((p) => p.status.toLowerCase() === String(status).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const repo = getRepo('Project');
    let project = await repo.findOne({ slug: idOrSlug });
    if (!project) {
      project = await repo.findById(idOrSlug);
    }
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (req, res, next) => {
  try {
    const services = await getRepo('Service').find({ active: true }, { order: 1 });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.get('/services/:slug', async (req, res, next) => {
  try {
    const service = await getRepo('Service').findOne({ slug: req.params.slug });
    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await getRepo('JobOpening').find({ active: true }, { createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

router.get('/brochure', async (req, res, next) => {
  try {
    const [settings, services] = await Promise.all([
      getRepo('SiteSettings').findOne({ key: 'main' }),
      getRepo('Service').find({ active: true }, { order: 1 }),
    ]);
    const pdfBuffer = generateCompanyBrochurePdf(settings || {}, services);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="ApexBuild-Company-Brochure.pdf"');
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

router.post('/inquiries', verifySpamProtection, async (req, res, next) => {
  try {
    const {
      source = 'contact',
      fullName,
      phone,
      email = '',
      projectType,
      plotLocation = '',
      plotSize = '',
      estimatedBudget = '',
      description = '',
    } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full Name is required.' });
    }
    if (!phone || String(phone).replace(/\D/g, '').length < 7) {
      return res.status(400).json({ error: 'A valid Phone Number is required.' });
    }
    if (!projectType) {
      return res.status(400).json({ error: 'Project Type is required.' });
    }

    const inquiry = await getRepo('Inquiry').create({
      source: ['quick', 'contact', 'consultation'].includes(source) ? source : 'contact',
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim(),
      projectType: String(projectType).trim(),
      plotLocation: String(plotLocation).trim(),
      plotSize: String(plotSize).trim(),
      estimatedBudget: String(estimatedBudget).trim(),
      description: String(description).trim(),
      status: 'New',
    });

    await sendLeadNotification({
      subject: `New ${inquiry.source.toUpperCase()} Inquiry: ${inquiry.fullName}`,
      text: `${inquiry.fullName} (${inquiry.phone}) requested ${inquiry.projectType}. Location: ${inquiry.plotLocation}`,
    });

    res.status(201).json({
      message: 'Your inquiry has been submitted successfully. Our engineering team will reach out shortly.',
      inquiry,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/calculator', verifySpamProtection, async (req, res, next) => {
  try {
    const { fullName, mobile, whatsapp, plotAreaSqFt, floors, quality } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full Name is required to unlock your cost estimate.' });
    }
    if (!mobile || String(mobile).replace(/\D/g, '').length < 7) {
      return res.status(400).json({ error: 'A valid Mobile Number is required.' });
    }
    if (!whatsapp || String(whatsapp).replace(/\D/g, '').length < 7) {
      return res.status(400).json({ error: 'A valid WhatsApp Number is required.' });
    }

    const area = Number(plotAreaSqFt);
    const numFloors = Number(floors);
    if (!Number.isFinite(area) || area < 100 || area > 500000) {
      return res.status(400).json({ error: 'Plot Area must be between 100 and 500,000 Sq. Ft.' });
    }
    if (!Number.isInteger(numFloors) || numFloors < 1 || numFloors > 50) {
      return res.status(400).json({ error: 'Number of Floors must be an integer between 1 and 50.' });
    }
    if (!['Basic', 'Premium', 'Luxury'].includes(quality)) {
      return res.status(400).json({ error: 'Construction Quality must be Basic, Premium, or Luxury.' });
    }

    const settings = await getRepo('SiteSettings').findOne({ key: 'main' });
    const rates = settings?.calculatorRates || { Basic: 1750, Premium: 2250, Luxury: 2950 };
    const ratePerSqFt = Number(rates[quality] || 1750);
    const totalBuiltUpSqFt = Math.round(area * numFloors);
    const estimatedCost = Math.round(totalBuiltUpSqFt * ratePerSqFt);

    const lead = await getRepo('CalculatorLead').create({
      fullName: String(fullName).trim(),
      mobile: String(mobile).trim(),
      whatsapp: String(whatsapp).trim(),
      plotAreaSqFt: area,
      floors: numFloors,
      quality,
      totalBuiltUpSqFt,
      ratePerSqFt,
      estimatedCost,
      status: 'New',
    });

    await sendLeadNotification({
      subject: `Cost Calculator Lead: ${lead.fullName} (${quality})`,
      text: `${lead.fullName} | Mobile: ${lead.mobile} | ${totalBuiltUpSqFt} Sq.Ft. | Est: ${estimatedCost}`,
    });

    res.status(201).json({
      lead,
      disclaimer:
        'This is an approximate estimate. Final costs depend on site conditions, design, materials, and project requirements.',
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/careers/apply',
  docUpload.single('resume'),
  verifySpamProtection,
  async (req, res, next) => {
    try {
      const { jobId = '', jobTitle, fullName, email, phone, experienceYears = '', currentLocation = '', coverNote = '' } =
        req.body;

      if (!fullName || !email || !phone || !jobTitle) {
        return res.status(400).json({ error: 'Full Name, Email, Phone, and Position are required.' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'Please attach your resume (PDF, DOC, or DOCX).' });
      }

      const application = await getRepo('JobApplication').create({
        jobId: String(jobId),
        jobTitle: String(jobTitle).trim(),
        fullName: String(fullName).trim(),
        email: String(email).trim(),
        phone: String(phone).trim(),
        experienceYears: String(experienceYears).trim(),
        currentLocation: String(currentLocation).trim(),
        coverNote: String(coverNote).trim(),
        resumeUrl: `/uploads/docs/${req.file.filename}`,
        status: 'New',
      });

      await sendLeadNotification({
        subject: `New Job Application: ${application.jobTitle} - ${application.fullName}`,
        text: `${application.fullName} applied for ${application.jobTitle}. Email: ${application.email}`,
      });

      res.status(201).json({
        message: 'Application submitted successfully. Our HR and engineering leadership will review your resume.',
        application,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/vendors/register',
  docUpload.single('document'),
  verifySpamProtection,
  async (req, res, next) => {
    try {
      const { vendorType, companyName, contactPerson, phone, email, businessCategory, address } = req.body;

      if (!['Material Supplier', 'Contractor', 'Subcontractor'].includes(vendorType)) {
        return res.status(400).json({ error: 'Valid Vendor Type is required.' });
      }
      if (!companyName || !contactPerson || !phone || !email || !businessCategory || !address) {
        return res.status(400).json({ error: 'All required company and contact fields must be completed.' });
      }

      const vendor = await getRepo('Vendor').create({
        vendorType,
        companyName: String(companyName).trim(),
        contactPerson: String(contactPerson).trim(),
        phone: String(phone).trim(),
        email: String(email).trim(),
        businessCategory: String(businessCategory).trim(),
        address: String(address).trim(),
        documentUrl: req.file ? `/uploads/docs/${req.file.filename}` : '',
        status: 'Pending',
      });

      await sendLeadNotification({
        subject: `New Vendor Registration: ${vendor.companyName} (${vendor.vendorType})`,
        text: `${vendor.companyName} - Contact: ${vendor.contactPerson} (${vendor.phone})`,
      });

      res.status(201).json({
        message: 'Vendor registration submitted. Our procurement team will verify your credentials.',
        vendor,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
