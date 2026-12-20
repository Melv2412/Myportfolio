import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
  title: "M'BO MELVIN - Portfolio Professionnel",
  description:
    "Portfolio de M'BO MELVIN, développeur full stack web et mobile, étudiant en Master 1 BIHAR à l'ESATIC (Abidjan).",
};

// Runs before first paint so the saved (or system) theme never flashes.
const themeScript = `(function(){var t;try{t=localStorage.getItem('selected-theme')}catch(e){}
document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={outfit.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Unicons Icons — self-hosted (the iconscout CDN serves corrupted woff2 files) */}
        <link rel="stylesheet" href="/vendor/unicons/css/line.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
