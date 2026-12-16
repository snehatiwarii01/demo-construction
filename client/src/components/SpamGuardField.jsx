import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { publicApi } from '../services/api';

export default function SpamGuardField({ value, onChange, onTokenChange, resetSignal }) {
  const [question, setQuestion] = useState('Security Check...');
  const [loading, setLoading] = useState(false);

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getSpamChallenge();
      setQuestion(res.question);
      onTokenChange(res.challengeToken);
      onChange('');
    } catch {
      setQuestion('Security check unavailable');
    } finally {
      setLoading(false);
    }
  }, [onChange, onTokenChange]);

  useEffect(() => {
    loadChallenge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  return (
    <div className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-3">
      {/* Invisible honeypot input for automated bot traps */}
      <input
        type="text"
        name="websiteHoneypot"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#101C35]">
          <ShieldCheck className="h-4 w-4 text-[#F5B82E]" />
          <span>{question}</span>
        </label>
        <button
          type="button"
          onClick={loadChallenge}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#101C35] hover:text-[#E0A31C]"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          New check
        </button>
      </div>
      <input
        type="number"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter the numeric answer"
        className="input-field bg-white py-2 text-sm"
      />
    </div>
  );
}
