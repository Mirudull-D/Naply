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
  const logoData = await readFile(join(process.cwd(), 'public', 'logo.jpeg'));
  const logoBase64 = `data:image/jpeg;base64,${logoData.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'row',
          background: '#ffffff',
          position: 'relative',
        }}
      >
        {/* Left red accent bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '8px',
            height: '630px',
            background: '#e11d48',
            display: 'flex',
          }}
        />

        {/* Left content column */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '60px 40px 60px 68px',
            width: '720px',
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#fff1f2',
              border: '1.5px solid #fecdd3',
              borderRadius: '100px',
              padding: '8px 20px',
              marginBottom: '28px',
              color: '#e11d48',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            <span>Authorised Kurl-on Wholesaler</span>
          </div>

          {/* Business name */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              marginBottom: '20px',
            }}
          >
            <span
              style={{
                fontSize: '72px',
                fontWeight: 900,
                color: '#111827',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                marginRight: '18px',
              }}
            >
              Palani
            </span>
            <span
              style={{
                fontSize: '72px',
                fontWeight: 900,
                color: '#e11d48',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                marginRight: '18px',
              }}
            >
              Bed
            </span>
            <span
              style={{
                fontSize: '72px',
                fontWeight: 900,
                color: '#111827',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
              }}
            >
              House
            </span>
          </div>

          {/* Tagline */}
          <div
            style={{
              display: 'flex',
              fontSize: '24px',
              color: '#6b7280',
              fontWeight: 500,
              lineHeight: 1.4,
              marginBottom: '36px',
            }}
          >
            Premium Kurl-on Mattresses at Wholesale Prices. Same-Day Delivery in Chennai.
          </div>

          {/* Domain */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#e11d48',
                display: 'flex',
              }}
            />
            <span
              style={{
                color: '#e11d48',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              palanibedhouse.in
            </span>
          </div>
        </div>

        {/* Right panel with logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            background: 'linear-gradient(135deg, #fff5f5 0%, #ffe4e6 100%)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoBase64}
            width={300}
            height={300}
            style={{ objectFit: 'contain' }}
            alt="Logo"
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
