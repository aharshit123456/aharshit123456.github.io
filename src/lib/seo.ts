import type { Metadata } from 'next';

export const SITE_URL = 'https://www.aharshit123456.space';
export const SITE_NAME = 'Harshit Agarwal | The Space';
export const DEFAULT_OG_IMAGE = {
  url: '/profile_new.jpg',
  width: 1200,
  height: 630,
  alt: 'Harshit Agarwal - AI Researcher & Software Engineer',
};

type PageMetadataInput = {
  /** Short page title; the root layout template appends " | Harshit Agarwal". */
  title: string;
  description: string;
  /** Path of the page, e.g. "/research". Used for the canonical URL and og:url. */
  path: string;
  /** Extra `alternates` entries (e.g. an RSS feed); canonical is always set from `path`. */
  alternates?: Omit<NonNullable<Metadata['alternates']>, 'canonical'>;
};

/**
 * Metadata for a static page.
 *
 * Next merges metadata shallowly, so a page that sets only title/description
 * inherits the root layout's whole `openGraph` and `twitter` objects, including
 * og:url pointing at the homepage. This sets all three per page.
 */
export function pageMetadata({ title, description, path, alternates }: PageMetadataInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = `${title} | Harshit Agarwal`;
  return {
    title,
    description,
    alternates: { ...alternates, canonical: url },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      url,
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      creator: '@aharshit123456',
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}
