import './globals.css';
import './extra.css';
import Providers from '@/components/Providers';
import Background from '@/components/Background';
import Navbar from '@/components/Navbar';

export const metadata = { title: 'Solo Squad', description: 'Eight multiplayer games. Play friends, share a room code, or train against bots.' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Background />
        <Providers>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
