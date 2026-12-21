'use client';

import { useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

export interface TribePassData {
  passId: string;
  name: string;
  igHandle: string;
  neighborhood: string;
  fridayVibe: string[];
  createdAt: string;
}

interface TribePassCardProps {
  pass: TribePassData;
  onDone: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a crisp 1080x1920 (9:16 Instagram Story ratio) PNG entirely on
 * a local HTML canvas so there are zero CORS issues and saving works cleanly
 * on iPhone Safari, Android Chrome, and desktop browsers.
 */
async function renderStoryPassBlob(pass: TribePassData): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Full matte obsidian canvas
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle warm vignette top accent line
  ctx.fillStyle = '#F5C518';
  ctx.fillRect(96, 150, 92, 10);

  // Brand header
  ctx.fillStyle = '#F5F3EF';
  ctx.font = '700 64px "Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('TRIBE', 96, 250);

  ctx.fillStyle = '#A1A09C';
  ctx.font = '400 32px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Mumbai • 21+', 96, 304);

  // Main pass card
  const cardX = 96;
  const cardY = 440;
  const cardW = 888;
  const cardH = 1040;

  ctx.fillStyle = '#141414';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fill();

  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.stroke();

  // Amber top ribbon inside card
  ctx.fillStyle = '#F5C518';
  drawRoundedRect(ctx, cardX, cardY, cardW, 20, 10);
  ctx.fill();

  // Pass status pill
  ctx.fillStyle = '#1F1F1F';
  drawRoundedRect(ctx, cardX + 64, cardY + 86, 270, 62, 31);
  ctx.fill();

  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(cardX + 104, cardY + 117, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5F3EF';
  ctx.font = '600 26px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Application in', cardX + 130, cardY + 126);

  // Pass ID
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F5C518';
  ctx.font = '600 30px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(pass.passId, cardX + cardW - 64, cardY + 126);
  ctx.textAlign = 'left';

  // Member name (wrapped gracefully if long)
  ctx.fillStyle = '#F5F3EF';
  ctx.font = '700 84px "Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif';
  const words = pass.name.split(/\s+/);
  let line = '';
  let y = cardY + 300;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > cardW - 128 && line) {
      ctx.fillText(line, cardX + 64, y);
      line = word;
      y += 96;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, cardX + 64, y);

  // Instagram handle
  ctx.fillStyle = '#F5C518';
  ctx.font = '500 44px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`@${pass.igHandle}`, cardX + 64, y + 72);

  // Divider
  ctx.strokeStyle = '#242424';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 64, cardY + 620);
  ctx.lineTo(cardX + cardW - 64, cardY + 620);
  ctx.stroke();

  // Neighborhood & Vibes
  ctx.fillStyle = '#A1A09C';
  ctx.font = '500 26px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Neighborhood', cardX + 64, cardY + 694);
  ctx.fillStyle = '#F5F3EF';
  ctx.font = '600 40px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(pass.neighborhood, cardX + 64, cardY + 750);

  ctx.fillStyle = '#A1A09C';
  ctx.font = '500 26px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Friday pick', cardX + 64, cardY + 840);
  ctx.fillStyle = '#F5F3EF';
  ctx.font = '600 34px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  const vibeSummary =
    pass.fridayVibe.slice(0, 2).join(', ') +
    (pass.fridayVibe.length > 2 ? ` +${pass.fridayVibe.length - 2}` : '');
  ctx.fillText(vibeSummary, cardX + 64, cardY + 894);

  // Footer inside card
  ctx.fillStyle = '#A1A09C';
  ctx.font = '400 28px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('The experience is only as good as the people in the room.', cardX + 64, cardY + 986);

  // Bottom story footer
  ctx.fillStyle = '#F5F3EF';
  ctx.font = '600 36px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('tribeyours.com', 96, 1690);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#A1A09C';
  ctx.font = '400 32px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('@tribe.yours', 984, 1690);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
}

export function TribePassCard({ pass, onDone }: TribePassCardProps) {
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSaveStory = async (preferShare: boolean) => {
    setBusy(true);
    setStatusMessage(null);
    const blob = await renderStoryPassBlob(pass);
    setBusy(false);

    if (!blob) {
      setStatusMessage('Could not generate image on this browser. Take a screenshot instead.');
      return;
    }

    const fileName = `tribe-pass-${pass.igHandle}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (preferShare && typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'My TRIBE Pass',
          text: 'Applied to TRIBE Mumbai (@tribe.yours).',
        });
        trackEvent('pass_saved', { metadata: { method: 'share' } });
        setStatusMessage('Ready to drop straight onto your Instagram Story.');
        return;
      } catch {
        // User cancelled share sheet or browser fell through — fallback to download
      }
    }

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    trackEvent('pass_saved', { metadata: { method: 'download' } });
    setStatusMessage('Saved as a 9:16 Instagram Story image.');
  };

  return (
    <div className="space-y-5">
      {/* Live Pass Preview */}
      <div className="overflow-hidden rounded-2xl border border-[#2B2B2B] bg-[#0A0A0A]">
        <div className="h-2 w-full bg-[#F5C518]" />
        <div className="p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] px-3 py-1 text-xs font-medium text-[#F5F3EF]">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
              Application received
            </span>
            <span className="text-sm font-semibold text-[#F5C518] tabular-nums">
              {pass.passId}
            </span>
          </div>

          <h3 className="font-display mt-6 text-3xl font-bold text-[#F5F3EF]">
            {pass.name}
          </h3>
          <p className="mt-1 text-base font-medium text-[#F5C518]">@{pass.igHandle}</p>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#242424] pt-5 text-sm">
            <div>
              <p className="text-xs text-[#A1A09C]">Neighborhood</p>
              <p className="mt-1 font-medium text-[#F5F3EF]">{pass.neighborhood}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1A09C]">Friday pick</p>
              <p className="mt-1 font-medium text-[#F5F3EF]">
                {pass.fridayVibe.slice(0, 2).join(', ')}
                {pass.fridayVibe.length > 2 ? ` +${pass.fridayVibe.length - 2}` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#A1A09C]">
        We&rsquo;ve sent your application to the team and logged a confirmation. Save your
        personalised TRIBE pass to share on your Instagram Story, tagging{' '}
        <span className="text-[#F5F3EF]">@tribe.yours</span>.
      </p>

      {statusMessage && (
        <p className="inline-flex items-center gap-2 text-sm text-[#22C55E]" role="status">
          <Check className="h-4 w-4 shrink-0" />
          {statusMessage}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => handleSaveStory(false)}
          disabled={busy}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF] disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {busy ? 'Creating image...' : 'Save for Instagram Story'}
        </button>
        <button
          type="button"
          onClick={() => handleSaveStory(true)}
          disabled={busy}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#2C2C2C] bg-[#0A0A0A] px-5 text-sm font-medium text-[#F5F3EF] transition-colors hover:border-[#F5C518] disabled:opacity-60"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="w-full py-2 text-center text-sm text-[#A1A09C] underline underline-offset-4 transition-colors hover:text-[#F5F3EF]"
      >
        Done — return to TRIBE
      </button>
    </div>
  );
}
