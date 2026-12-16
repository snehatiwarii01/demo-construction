import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function BeforeAfterSlider({ beforeSrc, afterSrc, title }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const updateFromClientX = (clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, Math.round(pct))));
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        className="relative aspect-[16/9] w-full select-none overflow-hidden rounded-sm border border-gray-200 bg-[#101C35] cursor-ew-resize"
      >
        {/* After Image (Base Full Width) */}
        <img
          src={afterSrc}
          alt={`${title} - After completion`}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />

        {/* Before Image (Clipped) */}
        <div
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          className="absolute inset-0 h-full w-full"
        >
          <img
            src={beforeSrc}
            alt={`${title} - During construction`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Labels */}
        <span className="absolute left-3 top-3 rounded-sm bg-[#101C35]/85 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
          Before / Execution
        </span>
        <span className="absolute right-3 top-3 rounded-sm bg-[#F5B82E] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#101C35]">
          After / Completed
        </span>

        {/* Divider Line & Handle */}
        <div
          style={{ left: `${position}%` }}
          className="absolute inset-y-0 w-0.5 bg-[#F5B82E] shadow-lg"
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-sm bg-[#F5B82E] text-[#101C35] shadow-md border-2 border-[#101C35]">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-gray-500">Before</span>
        <input
          type="range"
          min="2"
          max="98"
          value={position}
          aria-label="Before and after comparison slider"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="w-full accent-[#F5B82E]"
        />
        <span className="text-xs font-medium text-gray-500">After</span>
      </div>
    </div>
  );
}
