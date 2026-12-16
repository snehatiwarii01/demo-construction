import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';

export default function ProjectCard({ project }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#101C35]">
        <img
          src={project.thumbnailUrl}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-sm bg-[#101C35]/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {project.category}
          </span>
          <span
            className={`rounded-sm px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
              project.status === 'Completed'
                ? 'bg-[#F5B82E] text-[#101C35]'
                : 'bg-white/95 text-[#101C35]'
            }`}
          >
            {project.status}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-2">
          <MapPin className="h-3.5 w-3.5 text-[#F5B82E]" />
          <span>{project.location}</span>
        </div>
        <h3 className="font-heading text-lg font-bold text-[#101C35] group-hover:text-[#192A4D] mb-2">
          {project.title}
        </h3>
        <p className="text-sm leading-relaxed text-gray-600 line-clamp-2 mb-5 flex-1">
          {project.summary}
        </p>

        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-xs font-semibold text-gray-500">{project.totalAreaSqFt}</span>
          <Link
            to={`/projects/${project.slug || project._id}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#101C35] hover:text-[#E0A31C] transition"
          >
            <span>View Details</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
