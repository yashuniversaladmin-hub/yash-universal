import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { IntroVideoGate } from '@/components/IntroVideoGate';

export const metadata: Metadata = {
  title: 'Yash Universal | Daily Essentials in Asir',
  description: 'Own-stock daily essentials delivered in 30–45 minutes across Abha, Khamis Mushait & Sarat Abidah.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <StoreProvider>
          <IntroVideoGate>
            <Header />
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">{children}</main>
            <Footer />
          </IntroVideoGate>
        </StoreProvider>
      </body>
    </html>
  );
}
