import { motion } from 'framer-motion';
import { ProgressBar } from 'impact-ui';
import { useApp } from '../store.jsx';
import { StepTrack, downloadStoreLevel } from '../components/AnswerCards.jsx';
import { J, PLANS, f1, est2, fmt, sg } from '../data.js';
import { Btn, Bar, Html, Icon, Num, P, Panel, Pill, RHead, Scroll, Th, Tile, Tiles, Tr, Stagger, Item } from '../components/ui.jsx';

export function StepCell({ state, label }) {
  const c = state === 'done' ? 'var(--grn)' : state === 'run' ? 'var(--primary)' : 'var(--inp)';
  const col = state === 'done' ? 'var(--grn-fg)' : state === 'run' ? 'var(--blu-fg)' : 'var(--muted)';
  return (
    <span className="step" style={{ color: col }}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" style={state === 'run' ? { animation: 'spin 1.1s linear infinite' } : undefined}>
        <motion.circle cx="10" cy="10" r="8" fill={state === 'done' ? 'var(--grn)' : 'none'} stroke={c} strokeWidth="2" strokeDasharray={state === 'run' ? '26 24' : undefined}
          initial={false} animate={{ fill: state === 'done' ? '#16A34A' : 'rgba(0,0,0,0)' }} transition={{ duration: 0.3 }} />
        {state === 'done' && <motion.path d="M6 10.3l3 3 5-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.1 }} />}
      </svg>
      {label}
    </span>
  );
}

const ST = [
  ['Reading finalized positions', (u, s) => `${fmt(u)} units committed across ${s} store placements`],
  ['Rebuilding store-level demand', () => 'on the committed quantities, not the plan'],
  ['Applying the DC hold and release schedule', () => 'held stock only counts once it is released'],
  ['Re-running the sell-through forecast', () => 'to each markdown date, with the model MarkSmart uses'],
  ['Checking confidence', () => 'per style-color, flagging thin sell history'],
  ['Writing the revised ST%', () => 'to each strategy version'],
];

const SIM_STEPS = ['Reading final positions', 'Rebuilding store demand', 'Applying DC hold and release', 'Re-running the sell-through forecast', 'Checking confidence', 'Writing the new averages'];

function Ring({ value, pr, size = 150 }) {
  const r = 62, C = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 150 150" width={size} height={size}>
        <circle cx="75" cy="75" r={r} fill="none" stroke="var(--line)" strokeWidth="11" />
        <motion.circle cx="75" cy="75" r={r} fill="none" stroke="url(#rg)" strokeWidth="11" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - Math.min(1, pr)) }} transition={{ duration: 0.6, ease: 'easeOut' }} transform="rotate(-90 75 75)" />
        <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B4EDB" /><stop offset=".6" stopColor="#8B5CF6" /><stop offset="1" stopColor="#22C55E" /></linearGradient></defs>
      </svg>
      <div className="ring-c"><b>{value.toFixed(1)}%</b><small>avg sell-through</small></div>
    </div>
  );
}

function AgentPanel({ R }) {
  const { S, D } = useApp();
  const ap = D.approvedPlans(), A2 = D.stAgg(), units = ap.reduce((a, p) => a + p.units, 0) || 1;
  const base = 54.0, target = S.final ? S.final.st : base + A2.lift; void units;
  const cur = base + (target - base) * Math.min(1, R.pr * 1.05);
  const total = ap.reduce((a, p) => a + D.mx(p).stM, 0), simulated = Math.round(total * Math.min(1, R.pr));
  const step = R.done ? 6 : Math.min(5, Math.floor(R.pr * 6));
  const pairs = []; ap.forEach((p) => { p.gains.forEach((g) => pairs.push([g[0], p.n1, g[2]])); p.cuts.forEach((c) => pairs.push([c[0], p.n1, c[2]])); });
  const lines = R.done ? [] : [0, 1, 2, 3].map((i) => pairs[(S.t * 3 + (3 - i) * 2) % Math.max(pairs.length, 1)]).filter(Boolean);
  const done = ap.filter((p, i) => Math.max(0, Math.min(1, (R.pr * 1.2 - 0.3 - i * 0.04) / 0.55)) >= 1).length;
  return (
    <motion.div className="sim" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="sim-h"><span className="av" style={{ width: 30, height: 30 }}><Icon d={P.star} size={15} /></span>
        <div><b>{R.done ? 'Average sell-through recomputed' : 'Iris is recomputing average sell-through'}</b><small>At style-color level across all stores. Store-level detail is in the export.</small></div>
        <span className={`sim-p${R.done ? ' d' : ''}`}>{R.done ? 'Complete' : Math.round(R.pr * 100) + '%'}</span></div>
      <div className="sim-main">
        <Ring value={cur} pr={R.pr} />
        <div className="sim-mid">
          <div className="sim-kp"><div><small>BASELINE</small><b>{base.toFixed(1)}%</b></div><span>→</span><div><small>RECOMPUTED</small><b className="g">{cur.toFixed(1)}%</b></div><div className="lift"><small>LIFT</small><b>+{(cur - base).toFixed(1)} pts</b></div></div>
          <div className="sim-cnt"><div><b>{fmt(simulated)}</b><small>of {fmt(total)} stores simulated</small></div><div><b>{done}</b><small>of {ap.length} style-colors done</small></div></div>
          <div className="ticker" aria-hidden="true">
            {R.done ? <div className="tk ok">✓ Simulation finished across {fmt(total)} stores</div> : lines.map((l, i) => <div key={S.t + '-' + i} className="tk" style={{ opacity: 0.35 + i * 0.22 }}><i />Store {l[0]} · {l[1]} · demand re-run <b>{l[2]} units</b></div>)}
          </div>
        </div>
      </div>
      <div className="sim-steps">{SIM_STEPS.map((x, i) => <span key={x} className={i < step ? 'd' : i === step ? 'r' : ''}>{i < step ? '✓ ' : ''}{x}</span>)}</div>
      <div className="sim-grid">
        {ap.map((p, i) => { const q = Math.max(0, Math.min(1, (R.pr * 1.2 - 0.3 - i * 0.04) / 0.55)), val = p.from + (p.to - p.from) * q; return (
          <div key={p.id} className={`stile${q >= 1 ? ' fin' : q > 0 ? ' run' : ''}`}>
            <div className="stile-n"><b>{p.n1}</b><small>{p.n2}</small></div>
            <div className="stile-v"><span>{p.from}%</span><em>→</em><b>{q <= 0 ? '—' : val.toFixed(1) + '%'}</b></div>
            <div className="stile-b"><i style={{ width: Math.round(q * 100) + '%' }} /><u style={{ left: p.from + '%' }} /></div>
            <div className="stile-f">{q >= 1 ? <span className="up">+{f1(p.to - p.from)} pts</span> : <span>{q > 0 ? 'Simulating…' : 'Waiting'}</span>}<span className={`cf ${p.conf === 'High' ? 'h' : 'm'}`}>{p.conf}</span></div>
          </div>); })}
      </div>
    </motion.div>
  );
}

function StSummary() {
  const { D } = useApp();
  const A = D.stAgg(), ap = A.ap, C = 'minmax(0,1.5fr) 86px 112px 112px 96px 96px';
  return (
    <>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h4 style={{ margin: '0 0 8px', fontSize: 11.5, letterSpacing: '.4px', color: 'var(--muted)' }}>AVG SELL-THROUGH · STYLE-COLOR LEVEL · RECOMPUTED ON COMMITTED STOCK</h4>
        <Tiles>
          <Tile l="Style-colors recomputed" v={ap.length} s="on committed stock" />
          <Tile l="Avg sell-through lift" num={A.lift} fmtFn={(v) => '+' + v.toFixed(1) + ' pts'} s="weighted by units" cls="g" />
          <Tile l="Against plan-time estimate" v={sg(A.vs) + ' pts'} s="weighted by units" cls={A.vs >= 0 ? 'g' : ''} />
          <Tile l="High confidence" v={`${A.hi} of ${ap.length}`} s={`${ap.length - A.hi} medium`} />
        </Tiles>
      </motion.div>
      <Panel><Scroll min={640}>
        <Th cols={C}><span>STYLE-COLOR</span><span>AVG BASELINE</span><span>PLAN-TIME EST.</span><span>AVG RECOMPUTED</span><span>VS ESTIMATE</span><span>CONFIDENCE</span></Th>
        {ap.map((p) => { const e = est2(p)[1], d = p.to - e; return (
          <Tr key={p.id} cols={C} h={46}><span className="nm">{p.n1} <small>· {p.n2}</small></span><span style={{ color: 'var(--muted)' }}>{p.from}%</span><span style={{ color: 'var(--muted)' }}>{e}%</span><span><b>{p.to}%</b></span>
            <span className={d >= 0 ? 'net' : ''} style={d < 0 ? { color: 'var(--amb-fg)' } : undefined}>{d >= 0 ? '+' : '−'}{Math.abs(d)} {Math.abs(d) === 1 ? 'pt' : 'pts'}</span><span><Pill c={p.conf === 'High' ? 'p-grn' : 'p-amb'}>{p.conf}</Pill></span></Tr>); })}
      </Scroll></Panel>
    </>
  );
}

export default function Release() {
  const { S, D, A } = useApp();
  const R = D.relState(), ap = D.approvedPlans();
  const fin = ap.filter((p, i) => R.com(i)).length, pct = ap.length ? Math.round(fin / ap.length * 100) : 0;
  const editN = ap.filter((p) => S.warn[p.id] === 'fix').length, cols = 'minmax(0,1.7fr) repeat(5,minmax(0,1fr))';
  const held = PLANS.length - ap.length;
  const S2n = Object.entries(S.cart.s2s).filter(([, v]) => v).reduce((a, [id]) => a + (J[id] ? J[id].t.length : 0), 0);
  const ttl = R.ph === 0 ? 'Releasing and committing stock' : R.ph === 1 ? 'Iris is recomputing ST%' : 'ST% recomputed. Ready to alert MarkSmart';
  const sub = R.ph === 0 ? "ST% can only be recomputed once a style-color's stock is committed." : R.ph === 1 ? 'This is a full forecast re-run on the finalized positions, so it takes a moment.' : 'Review the summary below, then send the alert.';
  return (
    <>
      <RHead tag="RELEASE TRACKER" title={`${ap.length} style-colors released${editN ? ` · ${editN} edited` : ''}`} right={<StepTrack />} />
      <div className="banner">
        <span style={{ color: 'var(--primary)' }}><Icon d={P.lock} size={22} /></span>
        <div className="tx"><b>{ttl}</b><div>{sub}</div></div>
        <div style={{ width: 240 }}><ProgressBar value={pct} showTime={false} customLabel={`${fin} of ${ap.length} committed`} status={pct >= 100 ? 'completed' : 'remaining'} /></div>
      </div>
      <div className="pipes">
        {[['Eligibility', true, 'Committed', false], ['Allocation plans', (S.batch?.aa.n || 0) > 0, `${S.batch?.aa.n || 0} styles · ${fmt(S.batch?.aa.units || 0)}u`, Object.keys(S.released.noExt).length + Object.keys(S.released.withExt).length > 0], ['Store transfers', (S.batch?.s2s.n || 0) > 0, `${S.batch?.s2s.n || 0} transfers · ${fmt(S.batch?.s2s.units || 0)}u`, Object.keys(S.released.s2s).length > 0]].map(([n, inb, sub, earlier]) => (
          <div key={n} className={`pipe ${inb ? (R.allC ? 'd' : 'r') : earlier ? 'd' : 'x'}`}><b>{inb ? (R.allC ? '✓ ' : '… ') : earlier ? '✓ ' : '⏸ '}{n}</b><span>{inb ? sub : earlier ? 'Already released earlier in this run' : 'Deferred — Not in this release batch'}</span></div>))}
      </div>
      {R.allC && <AgentPanel R={R} />}
      {R.done && <StSummary />}
      {R.done && <div className="exp-note">Screens show average sell-through by style-color. Need more detail? <button onClick={() => downloadStoreLevel(D)}>Download the store-level export (CSV)</button></div>}
      <Panel><Scroll min={760}>
        <Th cols={cols}><span>STYLE-COLOR</span><span>APPROVED</span><span>RELEASED</span><span>COMMITTED</span><span>AVG SELL-THROUGH</span><span>MARKSMART ALERT</span></Th>
        {ap.map((p, i) => (
          <Tr key={p.id} cols={cols} h={48}>
            <span className="nm">{p.n1} <small>· {p.n2}</small>{S.warn[p.id] === 'fix' && <span className="ed">Edited</span>}</span>
            <StepCell state="done" label="Done" /><StepCell state="done" label="Done" />
            {R.com(i) ? <StepCell state="done" label="Done" /> : <StepCell state="run" label="In transit" />}
            {R.done ? <StepCell state="done" label="Done" /> : R.allC ? <StepCell state="run" label="Computing" /> : <StepCell state="wait" label="Locked" />}
            {R.done ? <StepCell state="wait" label="Ready to send" /> : <StepCell state="wait" label="Locked" />}
          </Tr>))}
      </Scroll></Panel>
      <div className="cards2">
        <div>{held ? <><b>{held} plans held in review.</b> They stay open until the next Auto Allocation run.</> : <><b>No plans held.</b> Everything was approved.</>}</div>
        <div>{S2n ? <><b>{S2n} S2S transfers approved.</b> Transfer orders run separately.</> : <><b>Loop 1 this week.</b> Weekly cap is set per client.</>}</div>
      </div>
      <Bar>
        <div className="sum"><b>{S.rep === 'ready' ? 'Report ready · send the alert' : R.done ? 'Generating the finalization report' : R.ph === 1 ? 'Recomputing ST%' : 'Stock is moving'}</b>
          <div>{S.rep === 'ready' ? 'One alert per style-color: baseline, recomputed ST%, units moved, confidence and a recommendation.' : R.done ? 'Compiling what was finalized, the recomputed ST% and what stays in the queue.' : 'The tracker advances on its own. You can also skip ahead.'}</div></div>
        {!R.done && <Btn kind="tertiary" size="small" onClick={A.skip}>Skip ahead</Btn>}
        <Btn size="small" onClick={A.sendAlert} disabled={S.rep !== 'ready'}>Send alert to MarkSmart</Btn>
      </Bar>
    </>
  );
}
void Html; void Num; void Stagger; void Item;
