'use client';

import { useEffect, useId, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X } from 'lucide-react';
import type { UnfilteredEpisode } from '@/data/tribeData';
import { EditorialImage } from './EditorialImage';
import { NativeDialog } from './NativeDialog';

interface VideoModalProps {
  episode: UnfilteredEpisode | null;
  onClose: () => void;
}

/**
 * Video modal that shows only the poster image initially and mounts the
 * `<video>` element strictly after the user explicitly taps Play.
 */
export function VideoModal({ episode, onClose }: VideoModalProps) {
  const titleId = useId();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [episode?.id]);

  const hasVideo = Boolean(episode?.videoUrl);

  return (
    <NativeDialog
      open={Boolean(episode)}
      onClose={onClose}
      ariaLabelledBy={titleId}
      variant="modal"
    >
      {episode && (
        <motion.div
          data-dialog-panel
          initial={{ opacity: 0, y: 12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full max-w-[920px] flex-col overflow-hidden rounded-xl border border-[#242424] bg-[#0A0A0A]"
        >
          <div className="flex items-center justify-between border-b border-[#242424] px-5 py-4">
            <h2 id={titleId} className="font-display text-lg font-bold text-[#F5F3EF]">
              {episode.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close video player"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#242424] bg-[#141414] text-[#F5F3EF] hover:border-[#F5C518]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative aspect-video w-full bg-[#0A0A0A]">
            {hasVideo && loaded ? (
              <video
                src={episode.videoUrl}
                poster={episode.posterUrl}
                controls
                autoPlay
                playsInline
                preload="none"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="relative h-full w-full">
                <EditorialImage
                  src={episode.posterUrl}
                  alt={episode.posterAlt}
                  fallbackTitle={episode.title}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A0A0A]/65 p-6 text-center">
                  {hasVideo ? (
                    <button
                      type="button"
                      onClick={() => setLoaded(true)}
                      className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-[#F5C518] px-7 text-sm font-semibold text-[#0A0A0A]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Tap to load &amp; play
                    </button>
                  ) : (
                    <>
                      <p className="font-display text-2xl font-bold text-[#F5F3EF]">
                        To be announced
                      </p>
                      <p className="mt-2 max-w-md text-sm text-[#D6D4CF]">
                        This video has not been published yet. Once uploaded, add the video
                        URL in src/data/tribeData.ts.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </NativeDialog>
  );
}
