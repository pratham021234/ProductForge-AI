import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/providers/AppProviders';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ProductForge AI - AI Chief Product Officer for Startups',
  description: 'Autonomous multi-agent platform transforming raw startup ideas into market-validated products, technical roadmaps, architecture, and success predictions.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <AppProviders>
          <div id="main-content">
            {children}
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
