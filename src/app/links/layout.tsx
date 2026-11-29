import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// page.tsx is a client component and can't export metadata, so it lives here.
// Without this, /links inherits the root layout's canonical (the homepage).
export const metadata: Metadata = pageMetadata({
  title: 'Links',
  description:
    "Harshit Agarwal's (aharshit123456) profiles and contact in one place: GitHub, LinkedIn, X, email, resume and academic CV.",
  path: '/links',
});

export default function LinksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
