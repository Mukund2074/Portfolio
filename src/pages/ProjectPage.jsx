import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Lightbox from '../components/Lightbox';
import { PROJECTS } from '../projects';
import './ProjectPage.css';

const Guitar = lazy(() => import('../components/Guitar'));

function Model({ src, name }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { import('@google/model-viewer').then(() => setReady(true)); }, []);
  if (!ready) return <p>Loading the 3D model…</p>;
  return <model-viewer src={src} alt={`3D model of ${name}`} camera-controls="" auto-rotate="" shadow-intensity="1" touch-action="pan-y" />;
}

export default function ProjectPage() {
  const { id } = useParams();
  const [open, setOpen] = useState(null);
  const i = PROJECTS.findIndex((p) => p.id === id);
  const p = PROJECTS[i];

  useEffect(() => { window.scrollTo(0, 0); setOpen(null); document.title = p ? `${p.name} — Mukund Hadiya` : 'Project not found'; }, [id, p]);

  if (!p) return <main className="pj"><h1>Project not found</h1><Link to="/">← Back home</Link></main>;
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <main className="pj">
      <Link to="/">← Back to portfolio</Link>
      <p className="pj-cat">{p.cat}</p>
      <h1>{p.name}</h1>
      <p className="pj-sub">{p.sub}</p>
      {p.to && <a className="pj-visit" href={p.to} target="_blank" rel="noopener noreferrer">{p.model ? 'Play the live web demo →' : 'Visit project →'}</a>}
      <p className="pj-about">{p.about}</p>

      {p.model && <section><h2>Meet him in 3D</h2><p>Drag to turn him around, scroll to zoom. The desktop app adds his fur and animation.</p><Model src={p.model} name={p.name} /></section>}

      {p.guitar && <section><h2>Play the guitar</h2><p>Click once to switch on sound, then sweep across the strings. Drag to turn it around.</p><Suspense fallback={<p>Loading the 3D guitar…</p>}><Guitar src={p.guitar} /></Suspense></section>}

      {p.shots.length > 0 && (
        <section>
          <h2>Screenshots</h2>
          <div className="pj-shots">
            {p.shots.map((s, n) => (
              <button key={s.src} onClick={() => setOpen(n)}><img src={s.src} alt={s.caption} loading="lazy" /><span>{s.caption}</span></button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>About the project</h2>
        {p.story.map((t) => <p className="pj-story" key={t}>{t}</p>)}
      </section>

      <section>
        <h2>What I built</h2>
        <div className="pj-grid">
          {p.sections.map((s) => <article key={s.title}><h3>{s.title}</h3><ul>{s.items.map((t) => <li key={t}>{t}</li>)}</ul></article>)}
        </div>
      </section>

      <section>
        <h2>Built with</h2>
        <ul className="pj-tags">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <nav className="pj-nav" aria-label="Other projects">
        <Link to={`/project/${prev.id}`}>← {prev.name}</Link>
        <Link to={`/project/${next.id}`}>{next.name} →</Link>
      </nav>

      {open !== null && <Lightbox shots={p.shots} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </main>
  );
}
