const RESEND_ENDPOINT = 'https://api.resend.com/emails';

interface EmailParams {
  to: string;
  subject: string;
  text: string;
}

async function sendEmail(params: EmailParams): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL || 'TRIBE <door@tribeyours.com>';
  if (!apiKey) {
    console.info(`[TRIBE notify stub] Email to ${params.to} | ${params.subject}`);
    return false;
  }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: params.to,
        subject: params.subject,
        text: params.text,
      }),
      cache: 'no-store',
    });
    return res.ok;
  } catch (err) {
    console.error('[TRIBE notify] Resend error:', err);
    return false;
  }
}

async function sendTeamWebhook(message: string, payload: Record<string, unknown>): Promise<boolean> {
  const webhookUrl = process.env.TEAM_WEBHOOK_URL;
  if (!webhookUrl) return false;

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message, content: message, ...payload }),
      cache: 'no-store',
    });
    return res.ok;
  } catch (err) {
    console.error('[TRIBE notify] Webhook error:', err);
    return false;
  }
}

export async function notifyNewApplication(app: {
  name: string;
  age: number;
  neighborhood: string;
  igHandle: string;
  email: string | null;
  whatsapp: string | null;
  fridayVibe: string[];
  passId: string;
}): Promise<{ applicantNotified: boolean; teamNotified: boolean }> {
  const contactLine = [app.email, app.whatsapp].filter(Boolean).join(' / ');
  let applicantNotified = false;

  if (app.email) {
    applicantNotified = await sendEmail({
      to: app.email,
      subject: `TRIBE application received — ${app.passId}`,
      text: [
        `Hi ${app.name},`,
        '',
        `We've received your TRIBE application (${app.passId}) for @${app.igHandle}.`,
        `Our team reviews every application by hand and will reach out on ${app.whatsapp ? 'WhatsApp, ' : ''}email, or Instagram when a spot opens up.`,
        '',
        `Keep your details handy: ${app.passId}`,
        `Need your data removed? Visit ${process.env.NEXT_PUBLIC_SITE_URL || 'https://tribeyours.com'}/data-request`,
        '',
        '— TRIBE Mumbai',
      ].join('\n'),
    });
  }

  const teamSummary = [
    `New TRIBE application: ${app.name} (${app.age}, ${app.neighborhood})`,
    `Pass: ${app.passId} | IG: @${app.igHandle}`,
    `Contact: ${contactLine}`,
    `Vibe: ${app.fridayVibe.join(', ')}`,
  ].join('\n');

  let teamNotified = false;
  if (process.env.TEAM_NOTIFY_EMAIL) {
    teamNotified = await sendEmail({
      to: process.env.TEAM_NOTIFY_EMAIL,
      subject: `[TRIBE] New application — @${app.igHandle} (${app.neighborhood})`,
      text: teamSummary,
    });
  }

  const webhookOk = await sendTeamWebhook(teamSummary, {
    type: 'membership_application',
    passId: app.passId,
    igHandle: app.igHandle,
  });

  return {
    applicantNotified,
    teamNotified: teamNotified || webhookOk,
  };
}

export async function notifyNewRsvp(rsvp: {
  eventTitle: string;
  eventId: string;
  memberHandle: string;
  email: string | null;
  whatsapp: string | null;
  status: 'confirmed' | 'waitlisted';
  exactAddress: string | null;
}): Promise<void> {
  const contactLine = [rsvp.email, rsvp.whatsapp].filter(Boolean).join(' / ');

  if (rsvp.email) {
    const addressLine =
      rsvp.status === 'confirmed'
        ? rsvp.exactAddress
          ? `Exact venue address: ${rsvp.exactAddress}`
          : 'The exact venue address has not been announced yet — we will send it to you directly once locked.'
        : 'You are on the waitlist. Exact address is shared only if a confirmed spot opens up.';

    await sendEmail({
      to: rsvp.email,
      subject:
        rsvp.status === 'confirmed'
          ? `TRIBE RSVP confirmed — ${rsvp.eventTitle}`
          : `TRIBE waitlist — ${rsvp.eventTitle}`,
      text: [
        `Hi @${rsvp.memberHandle},`,
        '',
        rsvp.status === 'confirmed'
          ? `You're confirmed for ${rsvp.eventTitle}.`
          : `You're on the waitlist for ${rsvp.eventTitle}.`,
        addressLine,
        '',
        'Remember to carry valid government photo ID matching the venue entry age.',
        '',
        '— TRIBE Mumbai',
      ].join('\n'),
    });
  }

  const teamSummary = `[TRIBE RSVP] ${rsvp.status.toUpperCase()} — ${rsvp.eventTitle} (@${rsvp.memberHandle} | ${contactLine})`;
  if (process.env.TEAM_NOTIFY_EMAIL) {
    await sendEmail({
      to: process.env.TEAM_NOTIFY_EMAIL,
      subject: teamSummary,
      text: teamSummary,
    });
  }
  await sendTeamWebhook(teamSummary, {
    type: 'event_rsvp',
    eventId: rsvp.eventId,
    status: rsvp.status,
  });
}

export async function notifyDataRequest(req: {
  requestType: string;
  igHandle: string | null;
  email: string | null;
  whatsapp: string | null;
  details: string;
}): Promise<void> {
  const summary = [
    `[TRIBE Privacy Request] Type: ${req.requestType.toUpperCase()}`,
    `IG: ${req.igHandle ? `@${req.igHandle}` : 'none'}`,
    `Email: ${req.email ?? 'none'} | WhatsApp: ${req.whatsapp ?? 'none'}`,
    `Details: ${req.details || 'none'}`,
  ].join('\n');

  if (process.env.TEAM_NOTIFY_EMAIL) {
    await sendEmail({
      to: process.env.TEAM_NOTIFY_EMAIL,
      subject: `[TRIBE Privacy] ${req.requestType.toUpperCase()} request`,
      text: summary,
    });
  }
  await sendTeamWebhook(summary, { type: 'data_request', requestType: req.requestType });
}
