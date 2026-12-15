import { useState, useEffect, useRef } from 'react';

// Sticky in-page navigation for the long Resume and Academic pages; highlights the section in view.
export default function PageNav({ items, label }) {
  const [active, setActive] = useState(null);
  const bar = useRef(null);
  const ids = items.map(([id]) => id).join(' ');

  useEffect(() => {
    const headings = ids.split(' ').map((id) => document.getElementById(id)).filter(Boolean);
    const update = () => {
      const passed = headings.filter((h) => h.getBoundingClientRect().top < 180);
      setActive(passed.length ? passed[passed.length - 1].id : null);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [ids]);

  // On phones the bar scrolls sideways: keep the active link visible.
  useEffect(() => {
    const el = bar.current;
    const link = active && el.querySelector(`a[href="#${active}"]`);
    if (link) el.scrollLeft = link.offsetLeft - el.clientWidth / 2 + link.offsetWidth / 2;
  }, [active]);

  return (
    <nav className="page-nav" aria-label={label}>
      <div className="container page-nav-track" ref={bar}>
        {items.map(([id, text]) => (
          <a href={`#${id}`} className={id === active ? 'active' : ''} aria-current={id === active ? 'location' : undefined} key={id}>{text}</a>
        ))}
      </div>
    </nav>
  );
}
