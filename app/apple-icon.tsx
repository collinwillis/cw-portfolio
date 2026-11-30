import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// CW in Mona Sans, outlined: the same path as app/icon.svg.
const monogram = [
  'M18.17 40.26C16.56 40.26 15.1 40.02 13.8 39.56C12.51 39.09 11.4 38.41 10.48 37.52',
  'C9.55 36.63 8.85 35.55 8.36 34.28C7.87 33.01 7.63 31.59 7.63 29.99C7.63 28.4 7.87 26.97 8.36 25.71',
  'C8.85 24.44 9.56 23.37 10.48 22.48C11.4 21.6 12.51 20.92 13.8 20.45C15.1 19.98 16.56 19.75 18.17 19.75',
  'C20 19.75 21.62 20.05 23.02 20.64C24.42 21.24 25.55 22.07 26.41 23.13C27.26 24.2 27.78 25.45 27.96 26.89',
  'L23.44 26.89C23.27 26.2 22.95 25.6 22.46 25.09C21.97 24.57 21.37 24.17 20.64 23.89',
  'C19.92 23.6 19.09 23.46 18.17 23.46C16.96 23.46 15.91 23.7 15.02 24.19C14.12 24.67 13.43 25.4 12.94 26.37',
  'C12.45 27.34 12.2 28.55 12.2 29.99C12.2 31.08 12.35 32.03 12.63 32.85C12.91 33.67 13.31 34.35 13.83 34.9',
  'C14.35 35.44 14.98 35.85 15.71 36.13C16.44 36.41 17.26 36.54 18.17 36.54C19.08 36.54 19.9 36.4 20.64 36.11',
  'C21.37 35.82 21.99 35.42 22.49 34.9C22.98 34.38 23.3 33.77 23.46 33.07L27.96 33.07',
  'C27.8 34.51 27.27 35.77 26.39 36.85C25.51 37.94 24.36 38.77 22.95 39.37C21.53 39.96 19.94 40.26 18.17 40.26Z',
  'M32.96 40L27.97 20L32.89 20L35.15 30.62L36.04 35.72L36.28 35.72L37.27 30.63L39.62 20L44.85 20L47.19 30.38',
  'L48.24 35.77L48.46 35.77L49.36 30.34L51.51 20L56.37 20L51.43 40L45.45 40L43.33 30.56L42.3 25.22L42.1 25.22',
  'L41.06 30.56L38.95 40L32.96 40Z',
].join('');

// The site icon drawn full-bleed, since iOS rounds the corners itself. The sky and sun match
// app/icon.svg; the monogram sits a touch smaller, because the favicon needs every pixel at 16px
// and a home screen icon wants more air.
const artwork = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#1b57de"/>
      <stop offset="1" stop-color="#3a8cff"/>
    </linearGradient>
    <radialGradient id="air" cx="66" cy="70" r="33" gradientUnits="userSpaceOnUse">
      <stop offset="0.727" stop-color="#cce3ff" stop-opacity="0.95"/>
      <stop offset="0.795" stop-color="#cce3ff" stop-opacity="0.8"/>
      <stop offset="0.864" stop-color="#cce3ff" stop-opacity="0.475"/>
      <stop offset="0.932" stop-color="#cce3ff" stop-opacity="0.15"/>
      <stop offset="1" stop-color="#cce3ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="horizon" cx="66" cy="70" r="28" gradientUnits="userSpaceOnUse">
      <stop offset="0.72" stop-color="#fff1df"/>
      <stop offset="0.79" stop-color="#fff1df" stop-opacity="0.84"/>
      <stop offset="0.86" stop-color="#fff1df" stop-opacity="0.5"/>
      <stop offset="0.93" stop-color="#fff1df" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#fff1df" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sun" cx="66" cy="70" r="20" gradientUnits="userSpaceOnUse">
      <stop offset="0.55" stop-color="#ffc351"/>
      <stop offset="1" stop-color="#ffc351" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blush" cx="66" cy="59" r="10" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ff9668" stop-opacity="0.8"/>
      <stop offset="1" stop-color="#ff9668" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" fill="url(#sky)"/>
  <rect width="64" height="64" fill="url(#air)"/>
  <rect width="64" height="64" fill="url(#horizon)"/>
  <rect width="64" height="64" fill="url(#sun)"/>
  <rect width="64" height="64" fill="url(#blush)"/>
  <path fill="#fff" transform="translate(32 31) scale(0.86) translate(-32 -30)" d="${monogram}"/>
</svg>`;

export default function AppleIcon() {
  return new ImageResponse(
    <img src={`data:image/svg+xml,${encodeURIComponent(artwork)}`} width={180} height={180} alt="" />,
    size
  );
}
