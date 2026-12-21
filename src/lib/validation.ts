import { z } from 'zod';
import { FRIDAY_VIBE_OPTIONS, NEIGHBORHOODS } from '../data/tribeData';

export function normalizeInstagramHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizeWhatsapp(raw: string): string {
  const cleaned = raw.trim().replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  // Default bare 10-digit Indian mobile numbers to +91
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
  return `+${cleaned}`;
}

export const instagramHandleSchema = z
  .string()
  .trim()
  .transform(normalizeInstagramHandle)
  .refine((val) => val.length >= 2 && val.length <= 30, {
    message: 'Enter a valid Instagram handle (2–30 characters).',
  })
  .refine((val) => /^[a-z0-9._]+$/.test(val), {
    message: 'Use only letters, numbers, dots, and underscores.',
  })
  .refine((val) => !val.startsWith('.') && !val.endsWith('.'), {
    message: 'Instagram handle cannot start or end with a dot.',
  });

const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val ? normalizeEmail(val) : ''))
  .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val), {
    message: 'Enter a valid email address.',
  });

const optionalWhatsappSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val ? normalizeWhatsapp(val) : ''))
  .refine((val) => val === '' || /^\+\d{8,15}$/.test(val), {
    message: 'Enter a valid WhatsApp number (e.g. +91 98765 43210).',
  });

export const applicationStep1Schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Enter your full name.')
      .max(80, 'Keep your name under 80 characters.'),
    age: z
      .number({ invalid_type_error: 'Enter your age as a number.' })
      .int('Enter a whole number.')
      .min(21, 'Applications are strictly 21+.')
      .max(99, 'Please check your age.'),
    neighborhood: z.enum(NEIGHBORHOODS, {
      errorMap: () => ({ message: 'Choose a Mumbai neighborhood.' }),
    }),
    igHandle: instagramHandleSchema,
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
  })
  .refine((data) => Boolean(data.email || data.whatsapp), {
    message: 'Add either an email address or a WhatsApp number so we can reach you.',
    path: ['email'],
  });

export const applicationStep2Schema = z.object({
  fridayVibe: z
    .array(z.enum(FRIDAY_VIBE_OPTIONS))
    .min(1, 'Pick at least one Friday option.'),
});

export const applicationServerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name.').max(80),
    age: z.coerce
      .number({ invalid_type_error: 'Enter your age as a number.' })
      .int('Enter a whole number.')
      .min(21, 'Applications are strictly 21+.')
      .max(99, 'Please check your age.'),
    neighborhood: z.enum(NEIGHBORHOODS),
    igHandle: instagramHandleSchema,
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
    fridayVibe: z.array(z.enum(FRIDAY_VIBE_OPTIONS)).min(1, 'Pick at least one vibe.'),
    referredBy: z
      .string()
      .trim()
      .max(40)
      .optional()
      .transform((val) => (val ? val.trim() : '')),
    consentAccepted: z.literal(true, {
      errorMap: () => ({
        message: 'Please agree to the Privacy Policy, Terms, and Code of Conduct.',
      }),
    }),
    // Spam protection fields
    website: z.string().optional().default(''),
    formStartedAt: z.number().optional(),
    turnstileToken: z.string().optional(),
  })
  .refine((data) => Boolean(data.email || data.whatsapp), {
    message: 'Add either an email address or a WhatsApp number so we can reach you.',
    path: ['email'],
  });

export const eventRsvpServerSchema = z
  .object({
    eventId: z.string().trim().min(1).max(80),
    memberHandle: instagramHandleSchema,
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
    consentAccepted: z.literal(true, {
      errorMap: () => ({
        message: 'Please agree to the Privacy Policy, Terms, and Code of Conduct.',
      }),
    }),
    website: z.string().optional().default(''),
    formStartedAt: z.number().optional(),
    turnstileToken: z.string().optional(),
  })
  .refine((data) => Boolean(data.email || data.whatsapp), {
    message: 'Add either an email or WhatsApp number so we can confirm your spot.',
    path: ['email'],
  });

export const rsvpCheckSchema = z
  .object({
    eventId: z.string().trim().min(1).max(80),
    memberHandle: instagramHandleSchema,
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
  })
  .refine((data) => Boolean(data.email || data.whatsapp), {
    message: 'Enter the email or WhatsApp number you used when RSVPing.',
    path: ['email'],
  });

export const episodeNotifyServerSchema = z
  .object({
    episodeId: z.string().trim().min(1).max(80),
    igHandle: instagramHandleSchema,
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: 'Please agree to the Privacy Policy.' }),
    }),
    website: z.string().optional().default(''),
  })
  .refine((data) => Boolean(data.email || data.whatsapp), {
    message: 'Add an email or WhatsApp number so we can notify you.',
    path: ['email'],
  });

export const dataRequestSchema = z
  .object({
    requestType: z.enum(['delete', 'access', 'correct']),
    igHandle: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val ? normalizeInstagramHandle(val) : '')),
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
    details: z.string().trim().max(1000).optional().default(''),
    website: z.string().optional().default(''),
  })
  .refine((data) => Boolean(data.igHandle || data.email || data.whatsapp), {
    message: 'Include your Instagram handle, email, or WhatsApp number so we can find your record.',
    path: ['igHandle'],
  });

export const analyticsEventSchema = z.object({
  sessionId: z.string().trim().min(6).max(80),
  eventName: z.enum([
    'page_visit',
    'application_start',
    'application_step',
    'application_submit',
    'application_duplicate',
    'pass_saved',
    'rsvp_confirmed',
    'rsvp_waitlisted',
  ]),
  step: z.number().int().min(1).max(3).optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export type ApplicationServerPayload = z.output<typeof applicationServerSchema>;
export type EventRsvpServerPayload = z.output<typeof eventRsvpServerSchema>;
