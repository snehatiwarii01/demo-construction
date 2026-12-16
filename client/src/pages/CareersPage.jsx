import React, { useEffect, useState } from 'react';
import { Briefcase, MapPin, Clock, UploadCloud, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import SpamGuardField from '../components/SpamGuardField';

export default function CareersPage() {
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [form, setForm] = useState({
    jobTitle: '',
    fullName: '',
    email: '',
    phone: '',
    experienceYears: '',
    currentLocation: '',
    coverNote: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    publicApi
      .getJobs()
      .then((res) => {
        const list = res.jobs || [];
        setJobs(list);
        if (list.length > 0) {
          setSelectedJob(list[0]);
          setForm((f) => ({ ...f, jobTitle: list[0].title }));
        }
      })
      .finally(() => setLoadingJobs(false));
  }, []);

  const handleSelectJob = (job) => {
    setSelectedJob(job);
    setForm((f) => ({ ...f, jobTitle: job.title }));
    document.getElementById('job-application-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setFeedback({ type: 'error', message: 'Please attach your resume (PDF, DOC, or DOCX).' });
      return;
    }
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const fd = new FormData();
      fd.append('jobId', selectedJob?._id || '');
      fd.append('jobTitle', form.jobTitle || 'General Engineering Application');
      fd.append('fullName', form.fullName);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      fd.append('experienceYears', form.experienceYears);
      fd.append('currentLocation', form.currentLocation);
      fd.append('coverNote', form.coverNote);
      fd.append('resume', resumeFile);
      fd.append('websiteHoneypot', e.target.elements.websiteHoneypot?.value || '');
      fd.append('challengeToken', challengeToken);
      fd.append('challengeAnswer', challengeAnswer);

      const res = await publicApi.applyForJob(fd);
      setFeedback({ type: 'success', message: res.message });
      setForm({
        jobTitle: selectedJob?.title || '',
        fullName: '',
        email: '',
        phone: '',
        experienceYears: '',
        currentLocation: '',
        coverNote: '',
      });
      setResumeFile(null);
      e.target.reset();
      setResetSignal((n) => n + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Careers"
        description="Build your engineering career with ApexBuild Infrastructure. View Civil Engineer, Site Supervisor, and Project Manager openings."
      />

      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">Join Our Engineering Team</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">Careers &amp; Current Openings</h1>
          <p className="mt-4 max-w-2xl text-base text-gray-300">
            We hire civil engineers, site supervisors, quantity surveyors, and project managers committed to quality and
            structural precision.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#F4F6F8]">
        <div className="container-site grid gap-10 lg:grid-cols-12 items-start">
          {/* Job Openings List */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-heading text-2xl font-bold text-[#101C35]">Open Vacancies</h2>

            {loadingJobs ? (
              <div className="h-48 animate-pulse rounded-sm bg-white border border-gray-200" />
            ) : jobs.length === 0 ? (
              <div className="rounded-sm border border-gray-200 bg-white p-8 text-sm text-gray-600">
                No active vacancies listed at the moment. You can still submit your resume for future consideration.
              </div>
            ) : (
              jobs.map((job) => (
                <article
                  key={job._id}
                  className={`rounded-sm border bg-white p-6 shadow-card transition ${
                    selectedJob?._id === job._id ? 'border-[#101C35] ring-1 ring-[#101C35]' : 'border-gray-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="rounded-sm bg-[#FEF7E0] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#101C35]">
                      {job.department}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">{job.type}</span>
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#101C35] mb-2">{job.title}</h3>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-600 mb-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#F5B82E]" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#F5B82E]" />
                      Exp: {job.experience}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-gray-600 mb-5">{job.description}</p>
                  <button
                    type="button"
                    onClick={() => handleSelectJob(job)}
                    className="btn-navy text-xs py-2.5"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    Apply for This Role
                  </button>
                </article>
              ))
            )}
          </div>

          {/* Application Form */}
          <div id="job-application-form" className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-sm border border-gray-200 bg-white p-8 shadow-card space-y-4"
            >
              <h2 className="font-heading text-2xl font-bold text-[#101C35]">Job Application Form</h2>
              <p className="text-xs text-gray-500">
                Upload your CV/Resume in PDF or DOCX format (max 8MB). All applications are stored in our recruitment
                portal.
              </p>

              {feedback.message && (
                <div
                  className={`flex items-start gap-2.5 rounded-sm p-3.5 text-sm ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Position Applied For *
                </label>
                <input
                  type="text"
                  required
                  value={form.jobTitle}
                  onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                  placeholder="e.g. Civil Engineer, Site Supervisor, Project Manager"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Years of Experience
                  </label>
                  <input
                    type="text"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    placeholder="e.g. 5 Years"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Current City / Location
                </label>
                <input
                  type="text"
                  value={form.currentLocation}
                  onChange={(e) => setForm({ ...form, currentLocation: e.target.value })}
                  placeholder="e.g. Bengaluru"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Upload Resume (PDF, DOC, DOCX) *
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-dashed border-gray-300 bg-[#F4F6F8] p-4 hover:border-[#101C35]">
                  <UploadCloud className="h-6 w-6 text-[#101C35]" />
                  <div className="text-xs">
                    <p className="font-semibold text-[#101C35]">
                      {resumeFile ? resumeFile.name : 'Click to upload your resume'}
                    </p>
                    <p className="text-gray-500">PDF, DOC, DOCX up to 8MB</p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Cover Note / Key Projects Handled
                </label>
                <textarea
                  rows={3}
                  value={form.coverNote}
                  onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                  className="input-field"
                />
              </div>

              <SpamGuardField
                value={challengeAnswer}
                onChange={setChallengeAnswer}
                onTokenChange={setChallengeToken}
                resetSignal={resetSignal}
              />

              <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3.5">
                {submitting ? 'Submitting Application...' : 'Submit Job Application'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
