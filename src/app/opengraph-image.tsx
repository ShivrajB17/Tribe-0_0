import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'TRIBE — Mumbai Social Community';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0A0A0A',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          color: '#F5F3EF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-0.04em' }}>
            TRIBE
          </span>
          <span style={{ fontSize: 22, color: '#A1A09C' }}>Mumbai • 21+</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: '-0.04em',
              maxWidth: 960,
            }}
          >
            The experience is only as good as the people in the room.
          </div>
          <div style={{ fontSize: 28, color: '#A1A09C', maxWidth: 820 }}>
            Social sports, intimate rooms, and unscripted nights in Mumbai.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #242424',
            paddingTop: 28,
          }}
        >
          <span style={{ fontSize: 24, color: '#F5C518', fontWeight: 600 }}>
            tribeyours.com
          </span>
          <span style={{ fontSize: 22, color: '#A1A09C' }}>@tribe.yours</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
