import React, { useEffect, useRef } from 'react';

/** Full-screen screenshot viewer: the picture fills 80% of the screen; arrows and Esc work from the keyboard. */
export default function Lightbox({ shots, index, onChange, onClose }) {
  const close = useRef(null);
  const step = (d) => onChange((index + d + shots.length) % shots.length);

  useEffect(() => {
    const before = document.activeElement;
    close.current.focus();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; before?.focus(); };
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const shot = shots[index];
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Screenshot viewer" onClick={onClose}>
      <button ref={close} className="lb-btn lb-close" onClick={onClose} aria-label="Close">✕</button>
      {shots.length > 1 && <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous">‹</button>}
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={shot.src} alt={shot.caption} />
        <figcaption>{shot.caption} · {index + 1} / {shots.length}</figcaption>
      </figure>
      {shots.length > 1 && <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next">›</button>}
    </div>
  );
}
