import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Maximize2,
  Clock,
  UserCheck,
  Compass,
  PlayCircle,
  ArrowRight,
} from 'lucide-react';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import BeforeAfterSlider from '../components/BeforeAfterSlider';

const STAGES = [
  { key: 'foundation', label: 'Foundation' },
  { key: 'structure', label: 'Structure' },
  { key: 'finishing', label: 'Finishing' },
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [activeStage, setActiveStage] = useState('foundation');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    publicApi
      .getProject(id)
      .then((res) => setProject(res.project))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container-site py-20">
        <div className="h-96 animate-pulse rounded-sm bg-[#F4F6F8]" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container-site py-20 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#101C35]">Project Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">{error || 'This project record does not exist.'}</p>
        <Link to="/projects" className="btn-navy mt-6">
          Back to Portfolio
        </Link>
      </div>
    );
  }

  const stageImages = project.stageGallery?.[activeStage] || [];
  const beforeImg = project.beforeImageUrl || '/images/stage-structure.webp';
  const afterImg = project.afterImageUrl || project.thumbnailUrl;

  return (
    <>
      <PageMeta title={project.title} description={project.summary} />

      {/* Header */}
      <section className="bg-[#101C35] py-14 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B82E] hover:underline mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Projects
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="rounded-sm bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              {project.category}
            </span>
            <span className="rounded-sm bg-[#F5B82E] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#101C35]">
              {project.status}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold sm:text-5xl">{project.title}</h1>
          <p className="mt-3 max-w-3xl text-base text-gray-300">{project.summary}</p>
        </div>
      </section>

      {/* Specs Grid + Overview */}
      <section className="py-12 bg-[#F4F6F8] border-b border-gray-200">
        <div className="container-site grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Location', value: project.location, Icon: MapPin },
            { label: 'Total Area', value: project.totalAreaSqFt, Icon: Maximize2 },
            { label: 'Completion Time', value: project.completionTime, Icon: Clock },
            { label: 'Client Name', value: project.clientName, Icon: UserCheck },
            { label: 'Architect', value: project.architectName, Icon: Compass },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="rounded-sm border border-gray-200 bg-white p-5 shadow-card">
              <Icon className="h-5 w-5 text-[#F5B82E] mb-2" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{label}</p>
              <p className="mt-1 font-heading text-sm font-bold text-[#101C35]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-site space-y-16">
          {/* Overview + Main Image */}
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Project Overview
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] mb-4">
                Architectural &amp; Structural Execution
              </h2>
              <p className="text-base leading-relaxed text-gray-700 mb-6">{project.description}</p>
              <Link to="/contact" className="btn-primary">
                Discuss a Similar Build <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="lg:col-span-6">
              <img
                src={project.thumbnailUrl}
                alt={project.title}
                className="w-full rounded-sm border border-gray-200 object-cover shadow-card aspect-[16/10]"
              />
            </div>
          </div>

          {/* Before & After Comparison Slider */}
          <div>
            <div className="mb-6">
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Transformation View
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-[#101C35]">
                Before &amp; After Interactive Comparison
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Drag the handle across the frame to compare structural stage execution against finished delivery.
              </p>
            </div>
            <BeforeAfterSlider beforeSrc={beforeImg} afterSrc={afterImg} title={project.title} />
          </div>

          {/* Construction Stage Gallery */}
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-6">
              <div>
                <span className="section-eyebrow">
                  <span className="h-0.5 w-6 bg-[#F5B82E]" />
                  Milestone Documentation
                </span>
                <h2 className="mt-2 font-heading text-2xl font-bold text-[#101C35]">
                  Construction Stage Gallery
                </h2>
              </div>

              <div className="flex gap-2">
                {STAGES.map((stage) => (
                  <button
                    key={stage.key}
                    type="button"
                    onClick={() => setActiveStage(stage.key)}
                    className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                      activeStage === stage.key
                        ? 'bg-[#101C35] text-[#F5B82E]'
                        : 'border border-gray-300 bg-[#F4F6F8] text-[#252A34] hover:border-[#101C35]'
                    }`}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
            </div>

            {stageImages.length === 0 ? (
              <div className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-10 text-center text-sm text-gray-600">
                No images uploaded yet for the {activeStage} stage. Add images in the Admin CMS.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {stageImages.map((imgUrl, idx) => (
                  <div key={idx} className="overflow-hidden rounded-sm border border-gray-200 bg-[#F4F6F8]">
                    <img
                      src={imgUrl}
                      alt={`${project.title} - ${activeStage} stage ${idx + 1}`}
                      loading="lazy"
                      className="h-72 w-full object-cover"
                    />
                    <div className="px-4 py-2.5 text-xs font-semibold text-[#101C35] uppercase tracking-wider">
                      Stage: {activeStage} — Photo #{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video Walkthrough Section */}
          <div>
            <div className="mb-6">
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Site Walkthrough
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-[#101C35]">Video Walkthrough</h2>
            </div>

            {project.videoWalkthroughUrl ? (
              <div className="aspect-video w-full overflow-hidden rounded-sm border border-gray-200 bg-[#101C35]">
                <iframe
                  title={`${project.title} Video Walkthrough`}
                  src={project.videoWalkthroughUrl}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-sm border border-gray-200 bg-[#F4F6F8] p-12 text-center">
                <PlayCircle className="h-12 w-12 text-[#101C35] mb-3" />
                <p className="font-heading text-base font-bold text-[#101C35]">
                  Walkthrough Video Available On Request
                </p>
                <p className="mt-1 text-sm text-gray-600 max-w-md">
                  An embedded walkthrough URL can be attached to this project from the Admin Dashboard.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
