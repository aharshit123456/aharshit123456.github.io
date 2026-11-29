import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// page.tsx is a client component and can't export metadata, so it lives here.
// Without this, /about inherits the root layout's canonical (the homepage).
export const metadata: Metadata = pageMetadata({
  title: 'About',
  description:
    'About Harshit Agarwal (aharshit123456): CSE student at KIIT, Lead Full-Stack Architect & Engineering Lead at FamCare, and Research Lead at Alohomora Labs, working across fullstack engineering, AI systems and research.',
  path: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
