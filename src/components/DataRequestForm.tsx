'use client';

import { useId, useState } from 'react';
import { Check } from 'lucide-react';
import { normalizeInstagramHandle } from '@/lib/validation';

export function DataRequestForm() {
  const typeId = useId();
  const handleId = useId();
  const emailId = useId();
  const whatsappId = useId();
  const detailsId = useId();

  const [requestType, setRequestType] = useState<'delete' | 'access' | 'correct'>('delete');
  const [igHandle, setIgHandle] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [details, setDetails] = useState('');
  const [website, setWebsite] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/data-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType,
          igHandle,
          email,
          whatsapp,
          details,
          website,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not submit your request.');
        return;
      }
      setConfirmation(
        data.message ?? 'Your request has been received. We will follow up within 7 days.'
      );
      setIgHandle('');
      setEmail('');
      setWhatsapp('');
      setDetails('');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmation) {
    return (
      <div className="rounded-xl border border-[#22C55E]/40 bg-[#141414] p-6">
        <p className="flex items-center gap-2 font-medium text-[#22C55E]">
          <Check className="h-4 w-4" /> Request received
        </p>
        <p className="mt-2 text-sm text-[#D6D4CF]">{confirmation}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-[#242424] bg-[#141414] p-6"
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
      />

      <div>
        <label htmlFor={typeId} className="block text-sm text-[#D6D4CF]">
          Request type
        </label>
        <select
          id={typeId}
          value={requestType}
          onChange={(e) => setRequestType(e.target.value as 'delete' | 'access' | 'correct')}
          className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] focus:border-[#F5C518] focus:outline-none"
        >
          <option value="delete">Delete my data</option>
          <option value="access">Request a copy of my data</option>
          <option value="correct">Correct my details</option>
        </select>
      </div>

      <div>
        <label htmlFor={handleId} className="block text-sm text-[#D6D4CF]">
          Instagram handle
        </label>
        <input
          id={handleId}
          type="text"
          value={igHandle}
          onChange={(e) => setIgHandle(e.target.value)}
          onBlur={() => {
            if (igHandle) setIgHandle(normalizeInstagramHandle(igHandle));
          }}
          placeholder="yourhandle"
          autoCapitalize="none"
          className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={emailId} className="block text-sm text-[#D6D4CF]">
            Email
          </label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor={whatsappId} className="block text-sm text-[#D6D4CF]">
            WhatsApp number
          </label>
          <input
            id={whatsappId}
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor={detailsId} className="block text-sm text-[#D6D4CF]">
          Notes (optional)
        </label>
        <textarea
          id={detailsId}
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Let us know anything specific to delete or update."
          className="mt-1.5 w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] p-3.5 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-[#F5C518]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] disabled:opacity-60"
      >
        {loading ? 'Submitting...' : 'Submit request'}
      </button>
    </form>
  );
}
