import React, { useEffect, useState } from 'react';
import { Search, Building2 } from 'lucide-react';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import ProjectCard from '../components/ProjectCard';

const FILTERS = ['All Projects', 'Residential', 'Commercial', 'Industrial', 'Ongoing', 'Completed'];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All Projects');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = {};
    if (['Residential', 'Commercial', 'Industrial'].includes(activeFilter)) {
      params.category = activeFilter;
    } else if (['Ongoing', 'Completed'].includes(activeFilter)) {
      params.status = activeFilter;
    }
    if (search.trim()) params.search = search.trim();

    publicApi
      .getProjects(params)
      .then((res) => setProjects(res.projects || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [activeFilter, search]);

  return (
    <>
      <PageMeta
        title="Projects & Portfolio"
        description="Explore completed and ongoing residential, commercial, and industrial construction projects by ApexBuild Infrastructure."
      />

      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">Engineering Portfolio</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Completed &amp; Ongoing Projects
          </h1>
          <p className="mt-4 max-w-2xl text-base text-gray-300">
            Browse our residential developments, commercial towers, and industrial parks. Sample project entries are
            managed live through our Admin CMS.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F6F8] border-b border-gray-200 py-6">
        <div className="container-site flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive Filter Buttons */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Project filters">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  activeFilter === filter
                    ? 'bg-[#101C35] text-[#F5B82E]'
                    : 'border border-gray-300 bg-white text-[#252A34] hover:border-[#101C35]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project or city..."
              className="input-field pl-9 py-2"
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-site">
          {loading ? (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-sm border border-gray-200 bg-[#F4F6F8]" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-sm border border-red-200 bg-red-50 p-6 text-sm text-red-800">{error}</div>
          ) : projects.length === 0 ? (
            <div className="rounded-sm border border-gray-200 bg-[#F4F6F8] py-16 text-center px-6">
              <Building2 className="mx-auto h-10 w-10 text-gray-400 mb-3" />
              <h2 className="font-heading text-lg font-bold text-[#101C35]">No matching projects found</h2>
              <p className="mt-1 text-sm text-gray-600">
                Try switching filters or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All Projects');
                  setSearch('');
                }}
                className="btn-navy mt-5 text-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project._id || project.slug} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
