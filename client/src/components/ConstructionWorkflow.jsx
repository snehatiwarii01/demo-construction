import React from 'react';
import { Compass, Layers, FileCheck2, HardHat, KeyRound } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Site Visit & Soil Testing',
    desc: 'Contour mapping, geotechnical bearing capacity tests, and site feasibility audit.',
    Icon: Compass,
  },
  {
    step: '02',
    title: '2D/3D Design & BOQ',
    desc: 'Architectural floor plans, structural engineering drawings, and transparent itemized BOQ.',
    Icon: Layers,
  },
  {
    step: '03',
    title: 'Government Approvals',
    desc: 'Municipal plan sanction coordination, fire NOC, and utility connection clearances.',
    Icon: FileCheck2,
  },
  {
    step: '04',
    title: 'Construction Execution',
    desc: 'Foundation, RCC framing, MEP rough-ins, and 350+ point quality control inspections.',
    Icon: HardHat,
  },
  {
    step: '05',
    title: 'Final Handover',
    desc: 'Joint snag rectification, pressure/load tests, as-built manuals, and key handover.',
    Icon: KeyRound,
  },
];

export default function ConstructionWorkflow({ dark = false }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {STEPS.map(({ step, title, desc, Icon }) => (
        <div
          key={step}
          className={`relative flex flex-col rounded-sm border p-6 transition-all duration-200 ${
            dark
              ? 'border-white/15 bg-white/5 text-white hover:border-[#F5B82E]'
              : 'border-gray-200 bg-white text-[#252A34] shadow-card hover:border-[#101C35]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#F5B82E] text-[#101C35]">
              <Icon className="h-5 w-5" />
            </div>
            <span
              className={`font-heading text-2xl font-extrabold ${
                dark ? 'text-white/20' : 'text-[#101C35]/15'
              }`}
            >
              {step}
            </span>
          </div>
          <h3 className={`font-heading text-base font-bold mb-2 ${dark ? 'text-white' : 'text-[#101C35]'}`}>
            {title}
          </h3>
          <p className={`text-sm leading-relaxed ${dark ? 'text-gray-300' : 'text-gray-600'}`}>{desc}</p>
        </div>
      ))}
    </div>
  );
}
