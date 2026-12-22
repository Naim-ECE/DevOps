import './globals.css';
import './extra.css';
import Providers from '@/components/Providers';
import Background from '@/components/Background';
import Navbar from '@/components/Navbar';
import Loader from '@/components/Loader';

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';
export const metadata = {
  metadataBase: new URL(site),
  title: 'Solo Squad',
  description: 'Eight multiplayer games. Play friends, share a room code, or train against bots.',
  openGraph: { title: 'Solo Squad', description: 'Eight multiplayer games. Friends, room codes and bots.', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#12041f' };

// Runs before first paint: flags phones, touch screens, reduced-motion and low-end devices so CSS/JS can use lighter effects.
const LITE = `(function(){try{var q=function(s){return matchMedia(s).matches};var lo=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4);if(q('(max-width:820px)')||q('(pointer:coarse)')||q('(prefers-reduced-motion:reduce)')||lo)document.documentElement.dataset.lite='1'}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LITE }} />
        <link rel="preload" as="image" href="/logo/emblem-512.webp" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <Loader />
        <Background />
        <Providers>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
