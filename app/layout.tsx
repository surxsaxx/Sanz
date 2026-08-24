import type {Metadata} from 'next';
import { Outfit, Manrope } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Config Brazil Freestyle',
  description: 'Repository Config Android - ModDroid',
  openGraph: {
    title: 'Config Brazil Freestyle',
    description: 'Repository Config Android - ModDroid',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Config Brazil Freestyle',
    description: 'Repository Config Android - ModDroid',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="id">
      <body className={`${outfit.variable} ${manrope.variable} font-body antialiased`} suppressHydrationWarning>{children}</body>
    </html>
  );
}
