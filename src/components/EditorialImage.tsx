'use client';

import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

/**
 * Natural, real-photography image component with graceful fallback surface
 * so broken image icons never appear.
 */
export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  loading = 'lazy',
  fetchPriority = 'auto',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`poster-fallback flex h-full w-full items-end p-5 ${className}`}
      >
        <p className="font-display text-lg font-semibold text-[#F5F3EF]/80">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-center ${className}`}
    />
  );
}
