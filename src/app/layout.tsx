import './globals.css';
import type { Metadata } from 'next';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { UrgencyBanner } from '@/components/urgency-banner';

export const metadata: Metadata = {
  title: 'Freedom Era Insurance',
  description: 'If your paycheck stopped today, would your family be okay? Get life insurance guidance and licensed-agent support before tomorrow becomes too late.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <UrgencyBanner />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
