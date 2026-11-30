import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { meta, profile } from '@/src/content/site';

export const alt = meta.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The daybreak sky, laid out again for a 1200 x 630 card. The light meets the sky in the live
// wallpaper's order: a pale clear blue, then the horizon (#fff1df), then the sun's gold and coral,
// which stay inside the horizon. Warm light over blue turns grey or violet, so it never touches it.
// The first layer listed is on top.
const sky = [
  // A coral blush on the right edge
  'radial-gradient(18% 40% at 100% 60%, rgba(255, 150, 104, 0.62), rgba(255, 150, 104, 0))',
  // The sun, coming up in the corner
  'radial-gradient(22% 50% at 100% 100%, rgba(255, 195, 81, 0.95), rgba(255, 195, 81, 0.6) 50%, rgba(255, 195, 81, 0))',
  // The horizon, opaque wherever there is warm light, then easing out
  'radial-gradient(26% 84% at 100% 86%, #fff1df 75%, rgba(255, 241, 223, 0.84) 81%, rgba(255, 241, 223, 0.5) 87.5%, rgba(255, 241, 223, 0.16) 94%, rgba(255, 241, 223, 0))',
  // The pale clear blue around it, easing into the sky so there is no seam
  'radial-gradient(38% 108% at 100% 86%, rgba(204, 227, 255, 0.95) 66%, rgba(204, 227, 255, 0.8) 74.5%, rgba(204, 227, 255, 0.48) 83%, rgba(204, 227, 255, 0.15) 91.5%, rgba(204, 227, 255, 0))',
  // Lighter sky on the left
  'radial-gradient(55% 55% at 4% 62%, rgba(136, 198, 255, 0.9), rgba(136, 198, 255, 0))',
  // Deeper blue under the account, so its white type keeps its contrast
  'radial-gradient(44% 42% at 50% 86%, rgba(30, 88, 220, 0.62), rgba(30, 88, 220, 0))',
  'linear-gradient(180deg, #1b57de 0%, #3588ff 62%, #3a8cff 100%)',
].join(', ');

/** The account photo from /public as a data URL, or null when the lock screen shows initials. */
async function accountPhoto() {
  if (!profile.avatar) return null;
  const file = await readFile(join(process.cwd(), 'public', profile.avatar));
  const type = profile.avatar.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return `data:${type};base64,${file.toString('base64')}`;
}

/** The lock screen as a share card: the sky, the time and the account, nothing else. */
export default async function OpenGraphImage() {
  const photo = await accountPhoto();
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '84px 0 58px',
        backgroundColor: '#2f7bf6',
        backgroundImage: sky,
        color: '#fff',
      }}
    >
      {/* The default font has a single weight; a stroke gives the clock the lock screen's semibold.
          Its figures share one width, so the 1 carries spare room on its right and the time would
          sit 14px left of the account; it moves back to centre. */}
      <div
        style={{
          display: 'flex',
          position: 'relative',
          left: 14,
          fontSize: 168,
          lineHeight: 1,
          letterSpacing: '-0.01em',
          WebkitTextStroke: '3.5px #fff',
        }}
      >
        <span>9</span>
        {/* The font's colon sits low and leans toward the 4; a clock centres it between the digits. */}
        <span style={{ position: 'relative', top: -14, left: -3, margin: '0 -0.02em' }}>:</span>
        <span>41</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {photo ? (
          <img
            src={photo}
            alt=""
            width={96}
            height={96}
            style={{ borderRadius: 48, boxShadow: '0 12px 32px -10px rgba(10, 30, 90, 0.35)' }}
          />
        ) : (
          /* Frosted glass without a backdrop blur: a faint white fill and a bright inner edge */
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 96,
              height: 96,
              borderRadius: 48,
              border: '1px solid rgba(255, 255, 255, 0.45)',
              backgroundImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06))',
              boxShadow: '0 12px 32px -10px rgba(10, 30, 90, 0.35)',
              fontSize: 36,
              WebkitTextStroke: '0.6px #fff',
            }}
          >
            {profile.initials}
          </div>
        )}
        <div style={{ display: 'flex', marginTop: 16, fontSize: 26, WebkitTextStroke: '0.5px #fff' }}>
          {profile.name}
        </div>
      </div>
    </div>,
    size
  );
}
