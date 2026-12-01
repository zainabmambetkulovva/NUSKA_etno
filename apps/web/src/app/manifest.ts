import type { MetadataRoute } from 'next';

/** Lets the site be installed on a phone or computer like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NUSKA_etno',
    short_name: 'NUSKA',
    description: 'Кыргызстандын улуттук азыктары — онлайн дүкөн',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F7F1E3',
    theme_color: '#1E3A23',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
