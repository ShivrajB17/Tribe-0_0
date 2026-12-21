'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Loader2, X } from 'lucide-react';
import { FRIDAY_VIBE_OPTIONS, NEIGHBORHOODS } from '@/data/tribeData';
import { trackEvent } from '@/lib/analytics';
import {
  applicationStep1Schema,
  applicationStep2Schema,
  normalizeInstagramHandle,
} from '@/lib/validation';
import { NativeDialog } from './NativeDialog';
import { TribePassCard, type TribePassData } from './TribePassCard';

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  initialVibes?: string[];
}

type FieldErrors = Record<string, string>;

export function ApplicationModal({
  open,
  onClose,
  initialVibes,
}: ApplicationModalProps) {
  const titleId = useId();
  const nameId = useId();
  const ageId = useId();
  const hoodId = useId();
  const igId = useId();
  const emailId = useId();
  const whatsappId = useId();
  const vouchId = useId();
  const consentId = useId();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [neighborhood, setNeighborhood] = useState<string>('Bandra');
  const [igHandle, setIgHandle] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [fridayVibe, setFridayVibe] = useState<string[]>([]);
  const [referredBy, setReferredBy] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Spam protection fields
  const [website, setWebsite] = useState('');
  const [formStartedAt, setFormStartedAt] = useState<number>(Date.now());

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pass, setPass] = useState<TribePassData | null>(null);

  useEffect(() => {
    if (open) {
      setFormStartedAt(Date.now());
      trackEvent('application_start');
      if (pass) {
        setStep(1);
        setName('');
        setAge('');
        setNeighborhood('Bandra');
        setIgHandle('');
        setEmail('');
        setWhatsapp('');
        setFridayVibe(initialVibes ?? []);
        setReferredBy('');
        setConsentAccepted(false);
        setWebsite('');
        setErrors({});
        setSubmitError(null);
        setPass(null);
      } else if (initialVibes && initialVibes.length > 0) {
        setFridayVibe(initialVibes);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialVibes]);

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (submitError) setSubmitError(null);
  };

  const toggleVibe = (option: string) => {
    clearError('fridayVibe');
    setFridayVibe((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleNextStep1 = () => {
    const parsed = applicationStep1Schema.safeParse({
      name,
      age: age.trim() === '' ? NaN : Number(age),
      neighborhood,
      igHandle,
      email,
      whatsapp,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setIgHandle(parsed.data.igHandle);
    setErrors({});
    trackEvent('application_step', { step: 1 });
    setStep(2);
  };

  const handleNextStep2 = () => {
    const parsed = applicationStep2Schema.safeParse({ fridayVibe });
    if (!parsed.success) {
      setErrors({
        fridayVibe: parsed.error.issues[0]?.message ?? 'Pick at least one option.',
      });
      return;
    }
    setErrors({});
    trackEvent('application_step', { step: 2 });
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!consentAccepted) {
      setErrors({
        consentAccepted: 'Please agree to the Privacy Policy, Terms, and Code of Conduct.',
      });
      return;
    }

    trackEvent('application_step', { step: 3 });
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          age: Number(age),
          neighborhood,
          igHandle,
          email,
          whatsapp,
          fridayVibe,
          referredBy,
          consentAccepted,
          website,
          formStartedAt,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        code?: string;
        fieldErrors?: FieldErrors;
        pass?: TribePassData;
      };

      if (!res.ok) {
        if (res.status === 409) {
          trackEvent('application_duplicate');
        }
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setSubmitError(data.error ?? 'Could not submit your application.');
        return;
      }

      if (data.pass) {
        setPass(data.pass);
        trackEvent('application_submit');
      }
    } catch {
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPct = pass ? 100 : (step / 3) * 100;

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      variant="modal"
    >
      <motion.div
        data-dialog-panel
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[94dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-2xl border border-[#242424] bg-[#141414] sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#242424] px-5 py-4 sm:px-7">
          <div>
            <h2 id={titleId} className="font-display text-xl font-bold text-[#F5F3EF]">
              {pass
                ? 'Your TRIBE pass'
                : step === 1
                  ? 'Apply for membership (21+)'
                  : step === 2
                    ? 'Your Friday night'
                    : 'Confirm and submit'}
            </h2>
            {!pass && (
              <p className="mt-0.5 text-xs text-[#A1A09C] tabular-nums">
                Step {step} of 3
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#242424] bg-[#0A0A0A] text-[#F5F3EF] hover:border-[#F5C518]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step bar */}
        <div className="h-[3px] w-full bg-[#242424]" aria-hidden="true">
          <div
            className="h-full bg-[#F5C518] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-6 sm:px-7">
          {pass ? (
            <TribePassCard pass={pass} onDone={onClose} />
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {/* Hidden honeypot for spam bots */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor={nameId} className="block text-sm text-[#D6D4CF]">
                      Full name
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      autoFocus
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearError('name');
                      }}
                      placeholder="Your name"
                      autoComplete="name"
                      className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-[15px] text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-xs text-[#F5C518]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                    <div className="sm:col-span-2">
                      <label htmlFor={ageId} className="block text-sm text-[#D6D4CF]">
                        Age (21+)
                      </label>
                      <input
                        id={ageId}
                        type="number"
                        inputMode="numeric"
                        min={21}
                        max={99}
                        value={age}
                        onChange={(e) => {
                          setAge(e.target.value);
                          clearError('age');
                        }}
                        placeholder="24"
                        className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-[15px] text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                      />
                      {errors.age && (
                        <p role="alert" className="mt-1 text-xs text-[#F5C518]">
                          {errors.age}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor={hoodId} className="block text-sm text-[#D6D4CF]">
                        Mumbai neighborhood
                      </label>
                      <select
                        id={hoodId}
                        value={neighborhood}
                        onChange={(e) => {
                          setNeighborhood(e.target.value);
                          clearError('neighborhood');
                        }}
                        className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-[15px] text-[#F5F3EF] focus:border-[#F5C518] focus:outline-none"
                      >
                        {NEIGHBORHOODS.map((hood) => (
                          <option key={hood} value={hood} className="bg-[#0A0A0A]">
                            {hood}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor={igId} className="block text-sm text-[#D6D4CF]">
                      Instagram handle
                    </label>
                    <div className="mt-1.5 flex items-stretch rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] focus-within:border-[#F5C518]">
                      <span className="flex items-center border-r border-[#242424] px-3.5 text-sm text-[#A1A09C]">
                        @
                      </span>
                      <input
                        id={igId}
                        type="text"
                        value={igHandle}
                        onChange={(e) => {
                          setIgHandle(e.target.value);
                          clearError('igHandle');
                        }}
                        onBlur={() => {
                          if (igHandle) setIgHandle(normalizeInstagramHandle(igHandle));
                        }}
                        placeholder="yourhandle"
                        autoCapitalize="none"
                        autoComplete="username"
                        spellCheck={false}
                        className="min-h-[48px] w-full bg-transparent px-3.5 text-[15px] text-[#F5F3EF] placeholder:text-[#73726E] focus:outline-none"
                      />
                    </div>
                    {errors.igHandle && (
                      <p role="alert" className="mt-1 text-xs text-[#F5C518]">
                        {errors.igHandle}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-[#242424] bg-[#0A0A0A]/60 p-3.5">
                    <p className="mb-3 text-xs text-[#A1A09C]">
                      Share an email address or WhatsApp number (at least one required) so
                      we can confirm your application and share event updates.
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={emailId} className="block text-xs text-[#D6D4CF]">
                          Email address
                        </label>
                        <input
                          id={emailId}
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearError('email');
                          }}
                          placeholder="you@example.com"
                          autoComplete="email"
                          className="mt-1 min-h-[44px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={whatsappId}
                          className="block text-xs text-[#D6D4CF]"
                        >
                          WhatsApp number
                        </label>
                        <input
                          id={whatsappId}
                          type="tel"
                          value={whatsapp}
                          onChange={(e) => {
                            setWhatsapp(e.target.value);
                            clearError('whatsapp');
                            clearError('email');
                          }}
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          className="mt-1 min-h-[44px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                        />
                      </div>
                    </div>
                    {(errors.email || errors.whatsapp) && (
                      <p role="alert" className="mt-2 text-xs text-[#F5C518]">
                        {errors.email ?? errors.whatsapp}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep1}
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] hover:bg-[#F5F3EF]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <p className="text-base text-[#D6D4CF]">
                    What sounds like your ideal Friday night? Pick one or more.
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    {FRIDAY_VIBE_OPTIONS.map((option) => {
                      const active = fridayVibe.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleVibe(option)}
                          className={`inline-flex min-h-[46px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                            active
                              ? 'border-[#F5C518] bg-[#F5C518] text-[#0A0A0A]'
                              : 'border-[#2A2A2A] bg-[#0A0A0A] text-[#F5F3EF] hover:border-[#4A4A4A]'
                          }`}
                        >
                          {active && <Check className="h-4 w-4" />}
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {errors.fridayVibe && (
                    <p role="alert" className="text-sm text-[#F5C518]">
                      {errors.fridayVibe}
                    </p>
                  )}

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#2A2A2A] px-5 text-sm font-medium text-[#F5F3EF]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep2}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] hover:bg-[#F5F3EF]"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#242424] bg-[#0A0A0A] p-4 text-sm">
                    <p className="font-semibold text-[#F5F3EF]">{name}</p>
                    <p className="mt-1 text-[#A1A09C]">
                      @{normalizeInstagramHandle(igHandle)} &middot; {neighborhood} &middot;{' '}
                      Age {age}
                    </p>
                    <p className="mt-1 text-[#A1A09C]">
                      {[email, whatsapp].filter(Boolean).join(' · ')}
                    </p>
                  </div>

                  <div>
                    <label htmlFor={vouchId} className="block text-sm text-[#D6D4CF]">
                      Referral or vouch (optional)
                    </label>
                    <input
                      id={vouchId}
                      type="text"
                      value={referredBy}
                      onChange={(e) => setReferredBy(e.target.value)}
                      placeholder="Friend's name, handle, or code"
                      className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                    />
                  </div>

                  <label
                    htmlFor={consentId}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#242424] bg-[#0A0A0A] p-3.5 text-xs leading-relaxed text-[#A1A09C]"
                  >
                    <input
                      id={consentId}
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => {
                        setConsentAccepted(e.target.checked);
                        clearError('consentAccepted');
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5C518]"
                    />
                    <span>
                      I confirm I am 21 or older, consent to TRIBE storing and reviewing my
                      application details to contact me about membership and events, and
                      agree to the{' '}
                      <Link href="/privacy" className="underline hover:text-[#F5F3EF]">
                        Privacy Policy
                      </Link>
                      ,{' '}
                      <Link href="/terms" className="underline hover:text-[#F5F3EF]">
                        Terms
                      </Link>
                      , and{' '}
                      <Link href="/conduct" className="underline hover:text-[#F5F3EF]">
                        Code of Conduct
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.consentAccepted && (
                    <p role="alert" className="text-xs text-[#F5C518]">
                      {errors.consentAccepted}
                    </p>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#F5C518]/50 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5C518]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      disabled={isSubmitting}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#2A2A2A] px-5 text-sm font-medium text-[#F5F3EF] disabled:opacity-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] hover:bg-[#F5F3EF] disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        'Submit application'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </motion.div>
    </NativeDialog>
  );
}
