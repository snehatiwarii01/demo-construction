const express = require('express');
const bcrypt = require('bcryptjs');
const { getRepo, getDbMode } = require('../repositories/dataStore');
const { signAdminToken, requireAdmin } = require('../middleware/auth');
const { imageUpload, saveOptimizedWebp } = require('../middleware/upload');
const { runBackup } = require('../../scripts/backup');

const router = express.Router();

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const admin = await getRepo('AdminUser').findOne({ email: String(email).toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(String(password), admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signAdminToken(admin);
    res.json({
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
});

// Protect all routes below
router.use(requireAdmin);

router.get('/me', (req, res) => {
  res.json({ admin: req.admin, dbMode: getDbMode() });
});

router.get('/overview', async (req, res, next) => {
  try {
    const [inquiries, calculatorLeads, projects, services, applications, vendors] = await Promise.all([
      getRepo('Inquiry').find({}, { createdAt: -1 }),
      getRepo('CalculatorLead').find({}, { createdAt: -1 }),
      getRepo('Project').find({}, { createdAt: -1 }),
      getRepo('Service').find({}, { order: 1 }),
      getRepo('JobApplication').find({}, { createdAt: -1 }),
      getRepo('Vendor').find({}, { createdAt: -1 }),
    ]);

    const newInquiries = inquiries.filter((i) => i.status === 'New').length;
    const newCalcLeads = calculatorLeads.filter((c) => c.status === 'New').length;

    res.json({
      dbMode: getDbMode(),
      metrics: {
        totalInquiries: inquiries.length + calculatorLeads.length,
        newLeads: newInquiries + newCalcLeads,
        contactInquiriesCount: inquiries.length,
        calculatorLeadsCount: calculatorLeads.length,
        projectsCount: projects.length,
        ongoingProjects: projects.filter((p) => p.status === 'Ongoing').length,
        servicesCount: services.length,
        applicationsCount: applications.length,
        vendorsCount: vendors.length,
      },
      recentInquiries: inquiries.slice(0, 5),
      recentCalculatorLeads: calculatorLeads.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/upload-image', imageUpload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file to upload.' });
    }
    const url = await saveOptimizedWebp(req.file.buffer, 'cms');
    res.status(201).json({ url });
  } catch (err) {
    next(err);
  }
});

// --- Projects CRUD ---
router.get('/projects', async (req, res, next) => {
  try {
    const projects = await getRepo('Project').find({}, { createdAt: -1 });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.post('/projects', async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.title || !payload.category || !payload.location) {
      return res.status(400).json({ error: 'Project title, category, and location are required.' });
    }
    payload.slug = payload.slug ? slugify(payload.slug) : `${slugify(payload.title)}-${Date.now().toString().slice(-4)}`;
    payload.thumbnailUrl = payload.thumbnailUrl || '/images/project-commercial.webp';
    const created = await getRepo('Project').create(payload);
    res.status(201).json({ project: created });
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('Project').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Project not found.' });
    res.json({ project: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('Project').findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Project not found.' });
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
});

// --- Services CRUD ---
router.get('/services', async (req, res, next) => {
  try {
    const services = await getRepo('Service').find({}, { order: 1 });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.post('/services', async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.title || !payload.shortDescription) {
      return res.status(400).json({ error: 'Service title and short description are required.' });
    }
    payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.title);
    payload.imageUrl = payload.imageUrl || '/images/project-residential.webp';
    const created = await getRepo('Service').create(payload);
    res.status(201).json({ service: created });
  } catch (err) {
    next(err);
  }
});

router.put('/services/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('Service').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Service not found.' });
    res.json({ service: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/services/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('Service').findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Service not found.' });
    res.json({ message: 'Service deleted.' });
  } catch (err) {
    next(err);
  }
});

// --- Testimonials CRUD ---
router.get('/testimonials', async (req, res, next) => {
  try {
    const testimonials = await getRepo('Testimonial').find({}, { createdAt: -1 });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

router.post('/testimonials', async (req, res, next) => {
  try {
    const created = await getRepo('Testimonial').create(req.body);
    res.status(201).json({ testimonial: created });
  } catch (err) {
    next(err);
  }
});

router.put('/testimonials/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('Testimonial').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Testimonial not found.' });
    res.json({ testimonial: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/testimonials/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('Testimonial').findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Testimonial not found.' });
    res.json({ message: 'Testimonial deleted.' });
  } catch (err) {
    next(err);
  }
});

// --- Inquiries ---
router.get('/inquiries', async (req, res, next) => {
  try {
    const inquiries = await getRepo('Inquiry').find({}, { createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/inquiries/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('Inquiry').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ inquiry: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/inquiries/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('Inquiry').findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ message: 'Inquiry deleted.' });
  } catch (err) {
    next(err);
  }
});

// --- Calculator Leads ---
router.get('/calculator-leads', async (req, res, next) => {
  try {
    const leads = await getRepo('CalculatorLead').find({}, { createdAt: -1 });
    res.json({ leads });
  } catch (err) {
    next(err);
  }
});

router.patch('/calculator-leads/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('CalculatorLead').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Lead not found.' });
    res.json({ lead: updated });
  } catch (err) {
    next(err);
  }
});

// --- Jobs & Applications ---
router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await getRepo('JobOpening').find({}, { createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

router.post('/jobs', async (req, res, next) => {
  try {
    const created = await getRepo('JobOpening').create(req.body);
    res.status(201).json({ job: created });
  } catch (err) {
    next(err);
  }
});

router.put('/jobs/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('JobOpening').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Job not found.' });
    res.json({ job: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/jobs/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('JobOpening').findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Job not found.' });
    res.json({ message: 'Job removed.' });
  } catch (err) {
    next(err);
  }
});

router.get('/applications', async (req, res, next) => {
  try {
    const applications = await getRepo('JobApplication').find({}, { createdAt: -1 });
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

router.patch('/applications/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('JobApplication').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Application not found.' });
    res.json({ application: updated });
  } catch (err) {
    next(err);
  }
});

// --- Vendors ---
router.get('/vendors', async (req, res, next) => {
  try {
    const vendors = await getRepo('Vendor').find({}, { createdAt: -1 });
    res.json({ vendors });
  } catch (err) {
    next(err);
  }
});

router.patch('/vendors/:id', async (req, res, next) => {
  try {
    const updated = await getRepo('Vendor').findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Vendor not found.' });
    res.json({ vendor: updated });
  } catch (err) {
    next(err);
  }
});

// --- Company Settings & Calculator Rates ---
router.get('/settings', async (req, res, next) => {
  try {
    const settings = await getRepo('SiteSettings').findOne({ key: 'main' });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const updated = await getRepo('SiteSettings').findOneAndUpdate(
      { key: 'main' },
      req.body,
      { upsert: true }
    );
    res.json({ settings: updated });
  } catch (err) {
    next(err);
  }
});

// --- Database Backup ---
router.post('/backup', async (req, res, next) => {
  try {
    const result = await runBackup();
    res.json({ message: 'Backup snapshot created.', ...result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
