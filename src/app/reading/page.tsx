import React from 'react';
import Link from 'next/link';
import '../blog/blog.css';
import { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Reading',
  description: 'Book recommendations, reading logs, and notes by Harshit Agarwal.',
  path: '/reading',
});

// Published by the desktop reading widget; an empty or missing file just hides the lists.
const DATA_URL =
  process.env.READING_URL ??
  'https://gist.githubusercontent.com/aharshit123456/a0de703a88e6615439a0e3e2565334d1/raw/reading.json';

type Book = { title: string; author: string | null; kind: string };
type Watched = { title: string; channel: string; url: string; field: string; date: string; note: string };
type Shelf = { reading: (Book & { at: number; total: number | null; unit: string })[]; finished: Book[]; watched?: Watched[] };

async function getShelf(): Promise<Shelf | null> {
  if (!DATA_URL) return null;
  try {
    const res = await fetch(DATA_URL, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data?.reading) && Array.isArray(data?.finished) ? data : null;
  } catch {
    return null;
  }
}

const units: Record<string, string> = { p: 'page', vol: 'volume', ch: 'chapter' };

export default async function ReadingPage() {
  const shelf = await getShelf();

  return (
    <div className="blog-outer">
      <nav className="blog-nav">
        <Link href="/" className="back-link">
          Back to Desktop
        </Link>
        <div className="nav-logo">READING_LIST</div>
      </nav>
      
      <main className="blog-content">
        <article className="article-card markdown-body">
          <h1>Curated Reading List</h1>
          <p>Books, monographs, and articles on mathematics, system design, physics, and science.</p>
          
          {shelf && shelf.reading.length > 0 && (
            <>
              <h2>Current Reads</h2>
              <ul>
                {shelf.reading.map((book) => (
                  <li key={book.title}>
                    <strong>{book.title}</strong>
                    {book.author && `, ${book.author}`}
                    {book.at > 0 && ` · ${units[book.unit] ?? book.unit} ${book.at}${book.total ? ` of ${book.total}` : ''}`}
                  </li>
                ))}
              </ul>
            </>
          )}

          {shelf && shelf.finished.length > 0 && (
            <>
              <h2>Finished</h2>
              <ul>
                {shelf.finished.map((book) => (
                  <li key={book.title}>
                    <strong>{book.title}</strong>
                    {book.author && `, ${book.author}`}
                  </li>
                ))}
              </ul>
            </>
          )}

          {shelf?.watched && shelf.watched.length > 0 && (
            <>
              <h2>Watched</h2>
              <ul>
                {shelf.watched
                  .filter((video) => video.url.startsWith('https://www.youtube.com/'))
                  .map((video) => (
                    <li key={video.url}>
                      <a href={video.url} target="_blank" rel="noopener noreferrer">{video.title}</a>
                      {` · ${video.channel} · ${video.field} · ${video.date}`}
                      {video.note && <blockquote>{video.note}</blockquote>}
                    </li>
                  ))}
              </ul>
            </>
          )}

          <h2>Core Recommendations</h2>
          <ul>
            <li><strong>Goodreads Account:</strong> Check out my active shelf at <a href="https://www.goodreads.com/user/show/55541393-harshit-agarwal" target="_blank" rel="noopener noreferrer">Goodreads (Harshit Agarwal)</a></li>
          </ul>
        </article>
      </main>

      <footer className="blog-footer">
        <p>© 2026 Harshit Agarwal. All rights reserved.</p>
      </footer>
    </div>
  );
}
