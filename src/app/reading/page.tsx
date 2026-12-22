import React from 'react';
import Link from 'next/link';
import { La_Belle_Aurore, Reenie_Beanie } from 'next/font/google';
import styles from './reading.module.css';
import { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Reading',
  description: 'What Harshit Agarwal is reading and watching, kept like an old school notebook.',
  path: '/reading',
});

// Published by the desktop reading widget; an empty or missing file just hides the lists.
const DATA_URL =
  process.env.READING_URL ??
  'https://gist.githubusercontent.com/aharshit123456/a0de703a88e6615439a0e3e2565334d1/raw/reading.json';

type Note = { type: string; text: string; page: string; date: string };
type Book = { title: string; author: string | null; kind: string; notes?: Note[] };
type Watched = { title: string; channel: string; url: string; field: string; date: string; note: string };
type Shelf = {
  notebook?: Book[]; reading: (Book & { at: number; total: number | null; unit: string })[]; finished: Book[]; watched?: Watched[] };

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

const hand = La_Belle_Aurore({ subsets: ['latin'], weight: '400', variable: '--hand' });
const hurried = Reenie_Beanie({ subsets: ['latin'], weight: '400', variable: '--hurried' });

const units: Record<string, string> = { p: 'page', vol: 'volume', ch: 'chapter' };

// The same "random" number for the same word on every render, so the page does not reshuffle.
const jitter = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Writes text word by word, each a little off the line, like a hand in a hurry. */
function Ink({ children, seed = 1 }: { children: string; seed?: number }) {
  return (
    <>
      {children.split(' ').map((word, i) => {
        const r = (k: number) => jitter(seed * 97 + i * 13 + k);
        return (
          <React.Fragment key={i}>
            <span
              className={styles.word}
              style={{
                transform: `translateY(${(r(1) - 0.5) * 5}px) rotate(${(r(2) - 0.6) * 3.2}deg) skewX(${-r(3) * 9}deg)`,
                opacity: 0.74 + r(4) * 0.26,
                letterSpacing: `${(r(5) - 0.65) * 1.3}px`,
              }}
            >
              {word}
            </span>{' '}
          </React.Fragment>
        );
      })}
    </>
  );
}

/** A false start, scratched out. Decoration only. */
const Scratched = ({ children }: { children: string }) => (
  <>
    <s className={styles.scratch} aria-hidden="true">
      {children}
    </s>{' '}
  </>
);

/** What was copied out of a book, and what was thought about it. */
const Marginalia = ({ notes, seed }: { notes?: Note[]; seed: number }) => (
  <>
    {(notes ?? []).map((note, i) => (
      <span className={note.type === 'excerpt' ? styles.excerpt : styles.aside} key={i}>
        {`${note.type === 'excerpt' ? `“${note.text}”` : note.text}${note.page ? ` (p. ${note.page})` : ''}`.split('\n').map((line, n) => (
          <React.Fragment key={n}>
            {n > 0 && <br />}
            <Ink seed={seed + i * 7 + n}>{line}</Ink>
          </React.Fragment>
        ))}
      </span>
    ))}
  </>
);

const dated = (iso: string) =>
  new Date(`${iso}T12:00:00+05:30`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });

export default async function ReadingPage() {
  const shelf = await getShelf();
  // books and manga are kept apart
  const books = (list: Shelf['finished']) => list.filter((b) => b.kind !== 'manga');
  const reading = (shelf?.reading ?? []).filter((b) => b.kind !== 'manga');
  const finished = books(shelf?.finished ?? []);
  const manga = [...(shelf?.reading ?? []), ...(shelf?.finished ?? [])].filter((b) => b.kind === 'manga');
  const watched = (shelf?.watched ?? []).filter((video) => video.url.startsWith('https://www.youtube.com/'));
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const by = (author: string | null) => (author ? ` (${author})` : '');

  return (
    <div className={`${styles.desk} ${hand.variable} ${hurried.variable}`}>
      <Link href="/" className={styles.back}>
        ← shut the book
      </Link>

      <main className={styles.sheet}>
        <h1 className={styles.date}>
          <span className={styles.underline}>
            <Ink seed={2}>{`${dated(today)}.`}</Ink>
          </span>
          <span className={styles.year}>{today.slice(0, 4)}</span>
          <span className={styles.caret}>^</span>
        </h1>

        <p>
          <Ink seed={3}>Note here the books —</Ink>
          <Scratched>the whole lis</Scratched>
          <Ink seed={4}>only the ones actually opened, the rest being a queue of frightening length &amp; no business of this page.</Ink>
        </p>

        <p>
          {reading.length === 0 && <Ink seed={5}>Nothing open at present, which is suspicious.</Ink>}
          {reading.map((book, i) => (
            <React.Fragment key={book.title}>
              <Ink seed={10 + i}>{i === 0 ? 'At present on the table:' : '— also'}</Ink>
              <span className={styles.underline}>
                <Ink seed={30 + i}>{book.title}</Ink>
              </span>
              <Ink seed={50 + i}>
                {`${by(book.author)}${
                  book.at > 0 ? `, got as far as ${units[book.unit] ?? book.unit} ${book.at}${book.total ? ` of ${book.total}` : ''}` : ', hardly begun'
                }.`}
              </Ink>
              <Marginalia notes={book.notes} seed={200 + i} />
            </React.Fragment>
          ))}
        </p>

        {finished.length > 0 && (
          <p>
            <Ink seed={6}>Done with, &amp; not to be pretended otherwise:</Ink>
            {finished.map((book, i) => (
              <React.Fragment key={book.title}>
                <span className={i % 3 === 1 ? styles.hurried : undefined}>
                  <Ink seed={70 + i}>{`${book.title}${by(book.author)}${i < finished.length - 1 ? ';' : '.'}`}</Ink>
                </span>
                <Marginalia notes={book.notes} seed={300 + i * 20} />
              </React.Fragment>
            ))}
          </p>
        )}

        {(shelf?.notebook ?? []).length > 0 && (
          <section>
            <h2 className={styles.date}>
              <span className={styles.underline}>
                <Ink seed={13}>From the old notebooks.</Ink>
              </span>
            </h2>
            {shelf?.notebook?.map((book, i) => (
              <p key={book.title}>
                <Ink seed={500 + i}>{'On'}</Ink>
                <span className={styles.underline}>
                  <Ink seed={520 + i}>{book.title}</Ink>
                </span>
                <Ink seed={540 + i}>{`${by(book.author)}, not yet read through —`}</Ink>
                <Marginalia notes={book.notes} seed={600 + i * 40} />
              </p>
            ))}
          </section>
        )}

        {manga.length > 0 && (
          <section className={styles.manga}>
            <h2 className={styles.date}>
              <span className={styles.underline}>
                <Ink seed={12}>Manga, a separate matter.</Ink>
              </span>
            </h2>
            {manga.map((book, i) => (
              <p key={book.title}>
                <Ink seed={400 + i}>{`${book.title}${by(book.author)}`}</Ink>
                <Marginalia notes={book.notes} seed={450 + i * 20} />
              </p>
            ))}
          </section>
        )}

        {watched.length === 0 && (
          <p>
            <Scratched>lectures atten</Scratched>
            <Ink seed={7}>No lectures yet. Soon, soon.</Ink>
          </p>
        )}
        {watched.map((video, i) => (
          <section key={video.url}>
            <h2 className={styles.date}>
              <span className={styles.underline}>
                <Ink seed={90 + i}>{`${dated(video.date)}.`}</Ink>
              </span>
            </h2>
            <p>
              <Ink seed={110 + i}>Heard —</Ink>
              <a href={video.url} target="_blank" rel="noopener noreferrer">
                <Ink seed={130 + i}>{video.title}</Ink>
              </a>
              <Ink seed={150 + i}>{`(${video.channel}).`}</Ink>
              {video.note && (
                <span className={styles.red}>
                  <Ink seed={170 + i}>{video.note}</Ink>
                </span>
              )}
            </p>
          </section>
        ))}

        <p>
          <Ink seed={8}>The older shelf is kept at</Ink>
          <a href="https://www.goodreads.com/user/show/55541393-harshit-agarwal" target="_blank" rel="noopener noreferrer">
            <Ink seed={9}>Goodreads,</Ink>
          </a>
          <Scratched>xqzv mrrp</Scratched>
          <Ink seed={11}>— H. A.</Ink>
        </p>
      </main>
    </div>
  );
}
