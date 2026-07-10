import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import { join } from 'path';

export const runtime = 'nodejs';

export const alt = 'Palani Bed House - Authorised Kurl-on Mattress Dealers in Chennai';
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function Image() {
  // Read logo from public directory
  const logoData = await readFile(join(process.cwd(), 'public', 'logo.jpeg'));
  const logoBase64 = `data:image/jpeg;base64,${logoData.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          background: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Left red accent bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '8px',
            height: '100%',
            background: '#e11d48',
          }}
        />

        {/* Red gradient background on right */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: '420px',
            height: '100%',
            background: 'linear-gradient(135deg, #fff5f5 0%, #ffe4e6 100%)',
          }}
        />

        {/* Logo image on the right */}
        <div
          style={{
            position: 'absolute',
            right: '40px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '340px',
            height: '340px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoBase64}
            width={300}
            height={300}
            style={{ objectFit: 'contain' }}
            alt="Palani Bed House Logo"
          />
        </div>

        {/* Left text content */}
        <div
          style={{
            position: 'absolute',
            left: '60px',
            top: '0',
            width: '680px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            paddingRight: '40px',
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#fff1f2',
              border: '1px solid #fecdd3',
              borderRadius: '100px',
              padding: '8px 20px',
              marginBottom: '28px',
              width: 'fit-content',
              color: '#e11d48',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.05em',
            }}
          >
            ✓ Authorised Kurl-on Wholesaler
          </div>

          {/* Business Name */}
          <div
            style={{
              fontSize: '68px',
              fontWeight: 900,
              color: '#111827',
              lineHeight: 1.05,
              marginBottom: '20px',
              letterSpacing: '-0.02em',
            }}
          >
            Palani{' '}
            <span style={{ color: '#e11d48' }}>Bed</span>{' '}
            House
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize: '26px',
              color: '#6b7280',
              fontWeight: 500,
              lineHeight: 1.4,
              marginBottom: '36px',
            }}
          >
            Premium Kurl-on Mattresses at Wholesale Prices.
            Same-Day Delivery in Chennai.
          </div>

          {/* URL pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: '#e11d48',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#e11d48',
              }}
            />
            palanibedhouse.in
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
