import React from 'react';
import Link from 'next/link';
import '../blog/blog.css';
import { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Open Source',
  description: 'Open source packages, libraries, and generative video tools authored by Harshit Agarwal.',
  path: '/open-source',
});

export default function OpenSourcePage() {
  return (
    <div className="blog-outer">
      <nav className="blog-nav">
        <Link href="/" className="back-link">
          Back to Desktop
        </Link>
        <div className="nav-logo">OPEN_SOURCE</div>
      </nav>
      
      <main className="blog-content">
        <article className="article-card markdown-body">
          <h1>Open Source Contributions</h1>
          <p>Maintained libraries, packages, and custom workflow additions.</p>
          
          <h2>Bifrost</h2>
          <p>
            <a href="https://github.com/maximhq/bifrost" target="_blank" rel="noopener noreferrer">maximhq/bifrost</a> is an LLM gateway written in Go. My pull requests:
          </p>
          <ul>
            <li><strong><a href="https://github.com/maximhq/bifrost/pull/8528" target="_blank" rel="noopener noreferrer">#8528</a>:</strong> allowed-model lists, budgets and rate limits now apply when a request uses an alias of a model. Before this, a limit set on the real model name never matched the alias.</li>
            <li><strong><a href="https://github.com/maximhq/bifrost/pull/8492" target="_blank" rel="noopener noreferrer">#8492</a>:</strong> when several pricing rows map to the same model, one price is now picked the same way every time, so billed prices stop drifting between syncs.</li>
            <li><strong><a href="https://github.com/maximhq/bifrost/pull/10865" target="_blank" rel="noopener noreferrer">#10865</a>:</strong> inject only one prompt-cache marker for Gemini models on OpenRouter, which otherwise bills the prompt twice.</li>
            <li><strong><a href="https://github.com/maximhq/bifrost/pull/8443" target="_blank" rel="noopener noreferrer">#8443</a>:</strong> refuse a removed budget field with a clear error instead of silently ignoring it.</li>
          </ul>

          <h2>bitchat for Android</h2>
          <p>
            <a href="https://github.com/permissionlesstech/bitchat-android" target="_blank" rel="noopener noreferrer">permissionlesstech/bitchat-android</a> is a decentralised mesh chat app. My pull requests:
          </p>
          <ul>
            <li><strong><a href="https://github.com/permissionlesstech/bitchat-android/pull/743" target="_blank" rel="noopener noreferrer">#743</a>:</strong> added the missing Schnorr signature check on incoming location-channel messages, so forged events are rejected.</li>
            <li><strong><a href="https://github.com/permissionlesstech/bitchat-android/pull/744" target="_blank" rel="noopener noreferrer">#744</a>:</strong> filled in seven incomplete translations (Hebrew, Polish, Simplified and Traditional Chinese, Malay, Tamil, Ukrainian), machine-translated and flagged for native review.</li>
            <li><strong><a href="https://github.com/permissionlesstech/bitchat-android/pull/748" target="_blank" rel="noopener noreferrer">#748</a>:</strong> declare all 33 supported languages so Android can offer a per-app language setting.</li>
          </ul>

          <h2>Editor tooling</h2>
          <p>Two small language servers in Rust, each with a Zed extension, and pull requests to other tools.</p>
          <ul>
            <li><strong><a href="https://github.com/aharshit123456/alembic-lsp" target="_blank" rel="noopener noreferrer">alembic-lsp</a>:</strong> flags duplicate revisions, missing parents and multiple heads in Alembic migrations, and fixes a branched head in one click.</li>
            <li><strong><a href="https://github.com/aharshit123456/pubspec-lsp" target="_blank" rel="noopener noreferrer">pubspec-lsp</a>:</strong> flags outdated, discontinued and unknown packages in Flutter pubspec files, with one-click updates.</li>
            <li><strong><a href="https://github.com/alex-oleshkevich/sqlalchemy-lsp/pull/4" target="_blank" rel="noopener noreferrer">sqlalchemy-lsp #4</a>:</strong> warn when two migration files declare the same revision.</li>
            <li><strong><a href="https://github.com/alex-oleshkevich/sqlalchemy-lsp/pull/5" target="_blank" rel="noopener noreferrer">sqlalchemy-lsp #5</a>:</strong> a quick fix that re-points a branched migration onto the other head.</li>
            <li><strong><a href="https://github.com/zed-industries/extensions/pull/8628" target="_blank" rel="noopener noreferrer">Zed extensions #8628</a>:</strong> add my Sakura theme to the Zed editor.</li>
          </ul>

          <h2>gaitSetPy</h2>
          <p>
            An open-source Python library designed for clinical gait analysis. Features over 50 preprocessing utilities, signal filtering algorithms (butterworth, ICA), and models to predict freezing of gait and imbalance events.
          </p>
          <ul>
            <li><strong>Repository:</strong> <a href="https://github.com/Alohomora-Labs/gaitSetPy" target="_blank" rel="noopener noreferrer">github.com/Alohomora-Labs/gaitSetPy</a></li>
            <li><strong>Coverage:</strong> Validated on Daphnet and custom sensor logs with 97% accuracy.</li>
          </ul>

          <h2>ComfyUI Nodes</h2>
          <p>
            Custom node additions for ComfyUI toolchains to automate media rendering pipelines, supporting Wan 2.2/2.6 models and LatentSync voice/lip alignment.
          </p>

          <h2>PreviouslyOn TV Tracker</h2>
          <p>
            A fullstack social TV tracking platform utilizing Next.js, Supabase, and Gemini AI for review tracking and recommendation feeds.
          </p>
          <ul>
            <li><strong>Repository:</strong> <a href="https://github.com/aharshit123456/previouslyon" target="_blank" rel="noopener noreferrer">github.com/aharshit123456/previouslyon</a></li>
          </ul>
        </article>
      </main>

      <footer className="blog-footer">
        <p>© 2026 Harshit Agarwal. All rights reserved.</p>
      </footer>
    </div>
  );
}
