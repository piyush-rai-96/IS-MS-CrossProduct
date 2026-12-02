import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../store.jsx';
import { cartSummary } from '../data.js';
import { EASE, Icon, P } from './ui.jsx';

export const DEMO_STEPS = [
  'Open the alert on Iris Home',
  'Read the overview and open the decision workspace',
  'Choose what to release (try a preset or Solo)',
  'Finalize the selection',
  'Watch stock commit and sell-through recompute',
  'Review the finalization report',
  'Send the alert to MarkSmart',
  'Open MarkSmart and read the alert',
  'Review in the canvas and select style-colors',
  'Send to the markdown owner',
  'Owner approves',
  'Choose what happens to old strategies and publish',
  'Return to Iris: strategies updated',
];

const text = (el) => (el.textContent || '').replace(/\s+/g, ' ');
const scoped = (sel, t) => { const r = document.querySelector(sel); return r ? btn(t, r) : undefined; };
const btn = (t, root) => [...(root || document).querySelectorAll('button')].find((b) => text(b).includes(t) && !b.disabled && b.offsetParent !== null);

/* where the demo is right now (1 to 13, 14 = finished) */
function progress(S, D) {
  const R = D.relState();
  if (S.step === 8) return 14;
  if (S.pub) return 13;
  if (S.sent) return Object.values(S.oa || {}).some((v) => v === true) ? 12 : 11;
  if (S.step >= 6) return S.msView === 'chat' && S.msCanvas ? 9 : 8;
  if (S.step === 5) return D.sndStage() >= 3 ? 8 : 7;
  if (S.step === 4) return R.done ? (S.rep === 'ready' ? 7 : 6) : 5;
  if (S.step === 3) return S.approved ? 5 : 3;
  if (S.step === 2) return S.approved ? 5 : S.manifest ? 4 : S.wsOpen ? 3 : 2;
  return (S.hi || 1) >= 5 ? 7 : (S.hi || 1) >= 4 ? 5 : 1;
}

/* the one thing to click next */
function cueFor(S, D) {
  const R = D.relState(), sd = D.sndStage();
  if (S.step === 1) {
    if ((S.hi || 1) < 4) return { label: 'Click Review & Decide to open the alert', find: () => document.querySelector('.card.l1 .l1foot button') };
    return { label: 'Follow the progress of what you finalized', find: () => btn('Review remaining') || btn('View progress') };
  }
  if (S.step === 2) {
    if (!S.entryLoaded) return null;
    if (S.manifest) return { label: 'Confirm what goes out and what is held', find: () => btn('Confirm & Finalize') };
    if (!S.wsOpen) return { label: 'Open the decision workspace', find: () => document.querySelector('.rcard-cta button') };
    if (!cartSummary(S).any) return { label: 'Stage a plan: pick a preset', find: () => btn('Full Optimal') };
    return { n: 4, label: 'Optional: try a preset or Solo. Then finalize', find: () => document.querySelector('.fin4 .osf button') };
  }
  if (S.step === 4) {
    if (S.rep === 'ready') return { label: 'Send the alert to MarkSmart', find: () => scoped('.rp', 'Send alert to MarkSmart') };
    if (!R.done) return { label: 'Optional: skip ahead instead of waiting', find: () => scoped('.rp', 'Skip ahead'), soft: true };
    return null;
  }
  if (S.step === 5) return sd >= 3 ? { n: 8, label: 'Open the alert in MarkSmart', find: () => scoped('.rp', 'Open in MarkSmart') } : null;
  if (S.step === 6) {
    if (S.msView === 'home') return { label: 'Click Review & Decide on the MarkSmart alert', find: () => document.querySelector('.mshome .l1foot button') };
    if (!S.msLoaded) return null;
    if (!S.msCanvas) return { label: 'Open the review canvas', find: () => document.querySelector('.msalert-act button') };
    return { n: 10, label: 'Select all, or only some, then send for owner approval', find: () => scoped('.mscanvas', 'for owner approval') };
  }
  if (S.step === 7) {
    if (S.pub) return { label: 'Return to Iris', find: () => scoped('.mscanvas', 'Return to Iris') };
    if (S.affOpen) return { label: 'Pick an action per strategy, then publish', find: () => scoped('.mscanvas', 'Publish strategies') };
    const n = Object.values(S.oa || {}).filter((v) => v === true).length;
    return n ? { label: 'Review the strategies this will change', find: () => scoped('.mscanvas', 'Review affected strategies') } : { label: 'Approve as the markdown owner', find: () => scoped('.mscanvas', 'Approve all') };
  }
  return null;
}

function Spot({ cue, idx }) {
  const [r, setR] = useState(null);
  const last = useRef('');
  useEffect(() => {
    const tick = () => {
      const el = cue.find();
      if (!el) { setR(null); return; }
      const b = el.getBoundingClientRect();
      if ((b.top < 70 || b.bottom > window.innerHeight - 20) && last.current !== cue.label) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      last.current = cue.label;
      setR((p) => (p && Math.abs(p.top - b.top) < 1 && Math.abs(p.left - b.left) < 1 && Math.abs(p.width - b.width) < 1 && Math.abs(p.height - b.height) < 1 ? p : { top: b.top, left: b.left, width: b.width, height: b.height }));
    };
    tick(); const id = setInterval(tick, 220);
    return () => clearInterval(id);
  }, [cue]);
  if (!r) return null;
  const below = r.top < 150, tipW = 270;
  const left = Math.max(12, Math.min(window.innerWidth - tipW - 12, r.left + r.width / 2 - tipW / 2));
  return (
    <>
      <div className={`dg-ring${cue.soft ? ' soft' : ''}`} style={{ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 }} />
      <motion.div className={`dg-tip${below ? ' below' : ''}`} key={cue.label} initial={{ opacity: 0, y: below ? -6 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}
        style={{ left, width: tipW, ...(below ? { top: r.top + r.height + 14 } : { top: r.top - 14, transform: 'translateY(-100%)' }) }}>
        <small>{cue.soft ? 'OPTIONAL' : `DEMO · STEP ${cue.n || Math.min(idx, 13)} OF 13`}</small>
        <b>{cue.label}</b>
      </motion.div>
    </>
  );
}

/* the pill that lives in the top flow bar, so it never covers the screen */
export function DemoPill() {
  const { S, D, A, demo, setDemo } = useApp();
  const idx = progress(S, D), done = idx > 13, pct = Math.min(1, (idx - 1) / 13);
  const C = 2 * Math.PI * 9;
  useEffect(() => {
    if (!demo.open) return undefined;
    const off = (e) => { if (!e.target.closest('.dgp-wrap')) setDemo((d) => ({ ...d, open: false })); };
    document.addEventListener('mousedown', off);
    return () => document.removeEventListener('mousedown', off);
  }, [demo.open, setDemo]);
  return (
    <div className="dgp-wrap">
      <button className={`dgp${demo.open ? ' open' : ''}`} onClick={() => setDemo({ ...demo, open: !demo.open })} aria-expanded={demo.open} aria-label="Demo guide">
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="9" fill="none" stroke="rgba(120,113,108,.25)" strokeWidth="3" /><motion.circle cx="13" cy="13" r="9" fill="none" stroke={done ? '#16A34A' : '#F59E0B'} strokeWidth="3" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - (done ? 1 : pct)) }} transition={{ duration: 0.6 }} transform="rotate(-90 13 13)" /></svg>
        <span><b>Demo guide</b><small>{done ? 'Complete' : `Step ${idx} of 13`}</small></span>
      </button>
      <AnimatePresence>
        {demo.open && (
          <motion.div className="dg-panel" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE }}>
            <div className="dg-h"><b>Demo guide</b><button className={`dg-sw${demo.on ? ' on' : ''}`} role="switch" aria-checked={demo.on} onClick={() => setDemo({ ...demo, on: !demo.on })}><i /><span>Highlights</span></button></div>
            <ol>
              {DEMO_STEPS.map((s, i) => { const n = i + 1, st = n < idx ? 'done' : n === idx ? 'now' : ''; return (
                <li key={s} className={st}><span>{st === 'done' ? <Icon d={P.check} size={11} sw={3.4} /> : n}</span>{s}</li>); })}
            </ol>
            {done && <div className="dg-done">Demo complete. <button onClick={() => { setDemo({ ...demo, open: false }); A.replay(); }}>Start again</button></div>}
          </motion.div>)}
      </AnimatePresence>
    </div>
  );
}

/* the highlight on the next click */
export default function DemoGuide() {
  const { S, D, demo } = useApp();
  const idx = progress(S, D), cue = demo.on ? cueFor(S, D) : null;
  return cue ? <Spot cue={cue} idx={idx} /> : null;
}
