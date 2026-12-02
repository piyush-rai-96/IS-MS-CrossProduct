import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { Button, Checkbox } from 'impact-ui';

export const EASE = [0.22, 1, 0.36, 1];

export const P = {
  star: 'M12 2C12.6 7.8 16.2 11.4 22 12 16.2 12.6 12.6 16.2 12 22 11.4 16.2 7.8 12.6 2 12 7.8 11.4 11.4 7.8 12 2Z',
  plus: 'M12 5v14 M5 12h14', clip: 'M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.3 3.3 0 014.7 4.7L9.5 17a1.7 1.7 0 01-2.4-2.4L14 7.7',
  mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3z M6 11a6 6 0 0012 0 M12 17v4', send: 'M3 11l18-8-8 18-2-8z',
  chev: 'M9 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7', next: 'M5 12h14 M13 6l6 6-6 6', q: 'M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7 M12 17.5v.01',
  trend: 'M3 17l6-6 4 4 8-8 M15 7h6v6', coin: 'M12 21a9 9 0 100-18 9 9 0 000 18z M12 7v10 M15 9.5c-.5-1-1.6-1.5-3-1.5s-2.7.7-2.7 2 1.2 1.8 2.7 2 2.7.7 2.7 2-1.2 2-2.7 2-2.6-.6-3-1.6',
  tag: 'M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z M7.5 7.5h.01', warn: 'M12 3l10 18H2z M12 10v5 M12 18h.01',
  lock: 'M7 11h10v9H7z M9 11V8a3 3 0 016 0v3', loop: 'M4 4v6h6 M20 20v-6h-6 M5.6 15A8 8 0 0019 12 M18.4 9A8 8 0 005 12',
  arrow: 'M4 12h16 M14 6l6 6-6 6', swap: 'M7 7h13 M16 3l4 4-4 4 M17 17H4 M8 13l-4 4 4 4',
};

export const Icon = ({ d, size = 20, sw = 1.8, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={d} /></svg>
);

export const Pill = ({ c = 'p-gry', children, style }) => <span className={`pill ${c}`} style={style}>{children}</span>;
export const Html = ({ html, className, style, as: As = 'span' }) => <As className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />;

/* ---- animated number ---- */
export function Num({ value, format = (v) => Math.round(v).toLocaleString('en-US'), duration = 0.8 }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const ctl = animate(prev.current, value, { duration, ease: EASE, onUpdate: (v) => setShown(v) });
    prev.current = value;
    return () => ctl.stop();
  }, [value, duration]);
  return <>{format(shown)}</>;
}

/* ---- buttons / inputs from impact-ui ---- */
export const Btn = ({ kind = 'primary', size = 'medium', children, className = '', ...rest }) => (
  <Button variant={kind} size={size} className={`iris-btn ${className}`} {...rest}>{children}</Button>
);
export const Check = ({ checked, onChange, label, disabled }) => (
  <Checkbox withoutFormLabel checked={!!checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} inputProps={{ 'aria-label': label }} />
);

/* ---- chat ---- */
export const IrisAvatar = () => <div className="av"><Icon d={P.star} size={16} /></div>;
export const Typing = ({ label }) => (
  <motion.div className="msg" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
    <IrisAvatar />
    <div className="typing wide" aria-label="Iris is thinking"><i /><i /><i />{label && <span>{label}</span>}</div>
  </motion.div>
);
const rise = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: EASE } };
export const IrisMsg = ({ html, children, delay = 0 }) => (
  <motion.div className="msg" {...rise} transition={{ ...rise.transition, delay }}>
    <IrisAvatar />
    <div className="mtxt">{html ? <Html html={html} /> : children}</div>
  </motion.div>
);
export const UserMsg = ({ html, delay = 0 }) => (
  <motion.div className="umsg" initial={{ opacity: 0, x: 18, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 0.35, ease: EASE, delay }}>
    <Html html={html} />
  </motion.div>
);
export const InfoCard = ({ cls, h, html, children, delay = 0 }) => (
  <motion.div className={`info ${cls}`} {...rise} transition={{ ...rise.transition, delay }}>
    <b className="h">{h}</b>
    {html ? <Html as="div" html={html} /> : children}
  </motion.div>
);
export const Plain = ({ html, delay = 0 }) => <motion.div className="plain" {...rise} transition={{ ...rise.transition, delay }}><Html html={html} /></motion.div>;
export const DateChip = ({ children }) => <motion.div className="datechip" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>{children}</motion.div>;

/* ---- structure ---- */
export const Collapse = ({ open, children }) => (
  <AnimatePresence initial={false}>
    {open && (
      <motion.div key="c" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: EASE }} style={{ overflow: 'hidden' }}>
        {children}
      </motion.div>
    )}
  </AnimatePresence>
);

export const Tile = ({ l, v, s, cls, warn, num, fmtFn }) => (
  <motion.div className={`tile${warn ? ' warn' : ''}`} layout="position" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
    <div className="l">{l}</div>
    <div className={`v${cls ? ' ' + cls : ''}`}>{num !== undefined ? <Num value={num} format={fmtFn} /> : v}</div>
    <div className="s">{s}</div>
  </motion.div>
);
export const Tiles = ({ children }) => <div className="tiles">{children}</div>;

export const Panel = ({ children, dim, style }) => <div className="panel" style={{ ...(dim ? { opacity: 0.55 } : null), transition: 'opacity .25s', ...style }}>{children}</div>;
export const Scroll = ({ min, children }) => <div className="scroll"><div className="tbl" style={{ minWidth: min }}>{children}</div></div>;
export const Th = ({ cols, children }) => <div className="th" style={{ gridTemplateColumns: cols }}>{children}</div>;
export const Tr = ({ cols, h, style, children, className = '' }) => <div className={`tr ${className}`} style={{ gridTemplateColumns: cols, minHeight: h, ...style }}>{children}</div>;
export const RHead = ({ tag, title, right, tagStyle }) => (
  <motion.div className="rhead" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
    <span className="tag" style={tagStyle}>{tag}</span><h2>{title}</h2><span className="r">{right}</span>
  </motion.div>
);

export const Bar = ({ children }) => (
  <motion.div className="bar" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.15 }}>{children}</motion.div>
);

/* stagger wrapper for right-hand pages */
export const Stagger = ({ children, className, style, gap = 0.06 }) => (
  <motion.div className={className} style={style} initial="h" animate="s" variants={{ s: { transition: { staggerChildren: gap, delayChildren: 0.05 } } }}>{children}</motion.div>
);
export const Item = ({ children, style, className }) => (
  <motion.div className={className} style={style} variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}>{children}</motion.div>
);
