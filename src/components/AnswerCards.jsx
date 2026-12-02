import { motion } from 'framer-motion';
import { useApp } from '../store.jsx';
import { J, est2, f1, k } from '../data.js';
import { useState } from 'react';
import { Btn, EASE, Icon, IrisAvatar, Num, P } from './ui.jsx';

const COL = { noExt: 'var(--primary)', withExt: 'var(--pur-solid)', s2s: '#0D9488' };
const up = (d = 0) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: EASE, delay: d } });

/* ---------- structured version of any written answer ---------- */
const RECO = /^(<b>)?(I would|I’d|I'd|My pick|I recommend|If you want|Start with|Treat them|Take my)/;
function parse(html) {
  const parts = html.split(/(?<=[.!?])\s+(?=[A-Z<“])/).map((s) => s.trim()).filter(Boolean);
  const head = parts.shift() || '';
  const reco = parts.filter((s) => RECO.test(s));
  const facts = parts.filter((s) => !RECO.test(s));
  const plain = html.replace(/<[^>]+>/g, '');
  const figs = [...new Set(plain.match(/[+−-]?\$\d+(?:\.\d+)?K|\d+(?:\.\d+)?%|\d[\d,]*\s?units/g) || [])].slice(0, 4);
  return { head, facts, reco, figs };
}

export function RichAnswer({ html }) {
  const { head, facts, reco, figs } = parse(html);
  return (
    <div className="rans">
      <motion.div className="rans-h" {...up(0)} dangerouslySetInnerHTML={{ __html: head }} />
      {figs.length > 0 && <motion.div className="rans-f" {...up(0.08)}>{figs.map((f) => <span key={f} className={/\$/.test(f) ? 'fg' : ''}>{f}</span>)}</motion.div>}
      {facts.length > 0 && (
        <ul className="rans-l">
          {facts.map((f, i) => <motion.li key={i} {...up(0.14 + i * 0.07)}><i /><span dangerouslySetInnerHTML={{ __html: f }} /></motion.li>)}
        </ul>)}
      {reco.length > 0 && (
        <motion.div className="rans-r" {...up(0.2 + facts.length * 0.07)}><b><Icon d={P.star} size={12} sw={2} />IRIS RECOMMENDS</b><span dangerouslySetInnerHTML={{ __html: reco.join(' ') }} /></motion.div>)}
    </div>
  );
}

/* ---------- scenario / selection reply ---------- */
export function ScenarioCard({ card }) {
  const { A } = useApp();
  const total = card.segs.reduce((a, s) => a + s.max, 0);
  return (
    <motion.div className="scard" {...up(0)}>
      <div className="scard-top"><span className="scard-eye"><i />{card.kind}</span><b>{card.title}</b></div>
      <p className="scard-lead">{card.lead}</p>

      <div className="scard-kpis">
        <div><small>STYLE-COLORS</small><b><Num value={card.unique} /> <em>of 12</em></b></div>
        <div><small>NET MARGIN</small><b className="g"><Num value={card.net} format={k} /></b><span>of {k(card.max)} possible</span></div>
        <div><small>SELL-THROUGH</small><b>54.0% <em>→</em> <Num value={card.st} format={(v) => v.toFixed(1) + '%'} /></b></div>
      </div>

      <div className="scard-bar" aria-label="How much of each group is included">
        {card.segs.map((s, i) => (
          <div key={s.t} className="sb" style={{ flex: s.max / total }}>
            <motion.i style={{ background: COL[s.t] }} initial={{ width: 0 }} animate={{ width: s.max ? Math.round((s.val / s.max) * 100) + '%' : 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.1 }} />
          </div>))}
      </div>

      <div className="scard-rows">
        {card.segs.map((s) => (
          <div key={s.t} className={`srow${s.on ? '' : ' off'}`}>
            <i style={{ background: COL[s.t] }} />
            <span><b>{s.name}</b><small>{s.on ? (s.full ? 'Goes out now' : 'Part of the group goes out') : 'Stays in the queue until the 6 PM cutoff'}</small></span>
            <em className={s.on ? 'g' : ''}>{s.on ? k(s.val) : '+$' + s.max.toFixed(1) + 'K held'}</em>
          </div>))}
      </div>

      {(card.watch.length > 0 || card.note) && (
        <div className="scard-watch">
          {card.watch.map((w) => <div key={w}><Icon d={P.warn} size={14} sw={2} />{w}</div>)}
          {card.note && <div className="n"><Icon d={P.star} size={14} sw={2} />{card.note}</div>}
        </div>)}

      <div className="scard-act">
        <Btn size="small" kind="secondary" onClick={A.openWorkspace}>Review details</Btn>
        <Btn size="small" onClick={A.release}>Finalize selection →</Btn>
      </div>
    </motion.div>
  );
}

export const IrisRich = ({ children }) => (
  <motion.div className="msg" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
    <IrisAvatar /><div className="mtxt" style={{ minWidth: 0 }}>{children}</div>
  </motion.div>
);

/* ---------- finalization summary ---------- */
export function FinalCard({ f }) {
  const total = f.segs.reduce((x, s) => x + s.max, 0);
  return (
    <motion.div className="fsum" {...up(0.15)}>
      <div className="fsum-h">
        <span className="fok"><svg width="16" height="16" viewBox="0 0 24 24"><motion.path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} /></svg></span>
        <b>Finalization summary</b>{f.pass > 1 && <span className="pill p-blu">Pass {f.pass}</span>}
      </div>
      <div className="scard-kpis">
        <div><small>STYLE-COLORS</small><b><Num value={f.unique} /> <em>of 12</em></b></div>
        <div><small>NET MARGIN</small><b className="g"><Num value={f.net} format={k} /></b></div>
        <div><small>SELL-THROUGH (EST.)</small><b>54.0% <em>→</em> <Num value={f.st} format={(v) => v.toFixed(1) + '%'} /></b></div>
      </div>
      <div className="scard-bar">{f.segs.map((s, i) => <div key={s.t} className="sb" style={{ flex: s.max / total }}><motion.i style={{ background: COL[s.t] }} initial={{ width: 0 }} animate={{ width: s.max ? Math.round((s.val / s.max) * 100) + '%' : 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.1 }} /></div>)}</div>
      <div className="fsum-l"><b>FINALIZED NOW</b>{f.items.map((x) => <div key={x.name}><span>✓ {x.name}<small>{x.detail}</small></span><em>{k(x.val)}</em></div>)}</div>
      {f.held.length > 0 && <div className="fsum-l held"><b>HELD IN THE QUEUE · UNTIL THE 6 PM CUTOFF</b>{f.held.map((x) => <div key={x.name}><span>⏸ {x.name}<small>{x.detail}</small></span><em>{k(x.val)}</em></div>)}</div>}
    </motion.div>
  );
}

/* ---------- what happens after finalizing: one connected path, no gaps ---------- */
export function usePipeline() {
  const { S, D } = useApp();
  const R = D.relState(), n = R.n, fin = D.approvedPlans().filter((p, i) => R.com(i)).length, sd = D.sndStage();
  const sent = S.step >= 5, acked = sd >= 3 || S.step >= 6;
  return [
    { t: 'Commit stock', short: 'Commit', s: R.allC ? 'done' : 'run', sub: R.allC ? `${n} style-colors committed` : `${fin} of ${n} committed`, pct: R.allC ? 100 : Math.round((fin / Math.max(n, 1)) * 100) },
    { t: 'Recompute avg sell-through', short: 'Recompute', s: R.done ? 'done' : R.allC ? 'run' : 'wait', sub: R.done ? 'Re-run on the final positions, with the model MarkSmart uses' : R.allC ? `${Math.round(R.pr * 100)}% complete` : 'Starts once stock is committed', pct: R.done ? 100 : Math.round(R.pr * 100) },
    { t: 'Generate report', short: 'Report', s: S.rep === 'ready' ? 'done' : S.rep === 'gen' ? 'run' : 'wait', sub: S.rep === 'ready' ? 'Finalization report is ready' : S.rep === 'gen' ? 'Compiling the results…' : 'Starts after the recompute', pct: S.rep === 'ready' ? 100 : S.rep === 'gen' ? 60 : 0 },
    { t: 'Alert MarkSmart', short: 'Alert MarkSmart', s: sent ? (acked ? 'done' : 'run') : S.rep === 'ready' ? 'ready' : 'wait', sub: sent ? (acked ? 'Delivered and acknowledged' : 'Sending the alerts…') : S.rep === 'ready' ? 'Ready to send, one alert per style-color' : 'Unlocks once the report is ready', pct: sent ? (acked ? 100 : 55) : 0 },
  ];
}

/* compact tracker for the top right of the release screen */
export function StepTrack() {
  const stages = usePipeline();
  return (
    <div className="stt" aria-label="Post-finalization steps">
      {stages.map((x, i) => (
        <div key={x.t} className="stt-i">
          {i > 0 && <span className={`stt-l${stages[i - 1].s === 'done' ? ' on' : ''}`} />}
          <div className={`sttp ${x.s}`}>
            <span className="sttd">{x.s === 'done' ? <Icon d={P.check} size={11} sw={3.4} /> : x.s === 'run' ? <i className="spin" /> : i + 1}</span>
            <b>{x.short}</b>
          </div>
        </div>))}
    </div>
  );
}

/* what happens next, one connected path with no gaps */
export function Pipeline() {
  const stages = usePipeline();
  return (
    <motion.div className="pipe4" {...up(0.25)}>
      <div className="pipe4-h"><b>What happens next</b><span>{stages.filter((x) => x.s === 'done').length} of 4 complete</span></div>
      {stages.map((x, i) => (
        <div key={x.t} className={`pst ${x.s}`}>
          <span className="pdot">{x.s === 'done' ? <Icon d={P.check} size={12} sw={3.4} /> : x.s === 'run' ? <i className="spin" /> : x.s === 'ready' ? <Icon d={P.next} size={12} sw={2.6} /> : i + 1}</span>
          <div className="pbody"><b>{x.t}</b><small>{x.sub}</small>{x.s === 'run' && <div className="pbar"><motion.i animate={{ width: x.pct + '%' }} transition={{ duration: 0.5 }} /></div>}</div>
        </div>))}
    </motion.div>
  );
}

/* ---------- finalization report ---------- */
export function downloadReport(D) {
  const A = D.stAgg();
  const rows = [['Style-color', 'Colorway', 'Baseline ST%', 'Recomputed ST%', 'Change (pts)', 'Vs plan-time estimate (pts)', 'Confidence', 'MarkSmart recommendation', 'Units']];
  A.ap.forEach((p) => { rows.push([p.n1, p.n2, p.from, p.to, f1(p.to - p.from), f1(p.to - est2(p)[1]), p.conf, p.rec, p.units]); });
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const el = document.createElement('a'); el.href = url; el.download = 'finalization-report-30-Nov.csv'; el.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/* store-level detail lives in the export; the screens stay at style-color level */
export function downloadStoreLevel(D) {
  const ap = D.approvedPlans();
  const rows = [['Style-color', 'Colorway', 'Store', 'Role', 'Selling rate (ROS)', 'Unit change', 'Baseline sell-through %', 'Recomputed sell-through %', 'Style-color avg baseline %', 'Style-color avg recomputed %']];
  ap.forEach((p) => {
    const add = (store, role, ros, units, kf) => { const n = parseInt(store, 10), base = f1(p.from + ((n % 7) - 3)), rec = f1(base + (p.to - p.from) * kf + ((n % 3) - 1) * 0.4); rows.push([p.n1, p.n2, 'Store ' + store, role, ros, units, base, rec, p.from, p.to]); };
    p.gains.forEach((g) => add(g[0], 'Receiving stock', g[1], g[2], 1.25));
    p.cuts.forEach((c) => add(c[0], 'Minimum reduced', c[1], c[2], 0.6));
    (J[p.id].s2 || []).forEach((x) => add(x[0], 'New store', x[1], x[2], 1.1));
  });
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const el = document.createElement('a'); el.href = url; el.download = 'store-level-sell-through-30-Nov.csv'; el.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function ReportDoc() {
  const { S, D, A } = useApp();
  const [all, setAll] = useState(false);
  const st = D.stAgg(), ap = st.ap, f = S.final;
  const rows = all ? ap : ap.slice(0, 4);
  return (
    <motion.div className="rdoc" {...up(0)}>
      <div className="rdoc-h">
        <span className="rdoc-ic"><Icon d="M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5" size={18} sw={1.8} /></span>
        <div><b>Pre-markdown finalization report</b><small>Auto Allocation run 30 Nov · generated just now</small></div>
        <span className="pill p-grn" style={{ marginLeft: 'auto' }}>Ready</span>
      </div>
      <div className="scard-kpis">
        <div><small>STYLE-COLORS FINALIZED</small><b>{ap.length}</b></div>
        <div><small>AVG SELL-THROUGH LIFT</small><b className="g">+{st.lift.toFixed(1)} pts</b><span>{(st.vs >= 0 ? '+' : '−') + Math.abs(st.vs).toFixed(1)} vs plan-time estimate</span></div>
        <div><small>NET MARGIN</small><b className="g">{f ? k(f.net) : '—'}</b></div>
      </div>
      <div className="rdoc-t">
        <div className="rdoc-r hd"><span>STYLE-COLOR</span><span>AVG BASELINE</span><span>AVG RECOMPUTED</span><span>MARKSMART WILL BE TOLD</span></div>
        {rows.map((p) => (
          <div className="rdoc-r" key={p.id}><span className="nm">{p.n1}</span><span>{p.from}%</span><span><b>{p.to}%</b> <em>+{f1(p.to - p.from)}</em></span><span>{p.rec}</span></div>))}
      </div>
      {ap.length > 4 && <button className="rmore" onClick={() => setAll(!all)}><Icon d={P.chev} size={13} sw={2.4} style={{ transform: all ? 'rotate(90deg)' : 'none', transition: 'transform .2s' }} />{all ? 'Show fewer' : `Show all ${ap.length} style-colors`}</button>}
      {f && f.held.length > 0 && <div className="rdoc-held">⏸ Still in the queue until the 6 PM cutoff: {f.held.map((x) => `${x.name} (${k(x.val)})`).join(', ')}</div>}
      <div className="scard-act">
        <Btn size="small" kind="secondary" onClick={() => downloadReport(D)}>Download report (CSV)</Btn>
        <Btn size="small" kind="secondary" onClick={() => downloadStoreLevel(D)}>Store-level export (CSV)</Btn>
        <Btn size="small" onClick={A.sendAlert}>Send alert to MarkSmart →</Btn>
      </div>
    </motion.div>
  );
}
