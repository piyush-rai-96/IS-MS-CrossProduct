import { motion } from 'framer-motion';
import { useApp } from '../store.jsx';
import { anyReleased, committedNet, unreleasedGroups, COL1, COL2, COL3, PLANS, J, fmt, k, s2sCount, s2sNet, sum, s2sRows } from '../data.js';
import { Btn, EASE, Icon, Num, P, Pill } from '../components/ui.jsx';
import { Composer } from '../components/Chat.jsx';
import { XAlertCard } from './Excess.jsx';

const up = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay: d } });

function L1Card() {
  const { S, D, A } = useApp();
  const hi = S.hi || 1, life = hi >= 4;
  const status = hi >= 8 ? ['MarkSmart revised · replenishing at full price', 'p-grn'] : hi >= 5 ? ['Sent to MarkSmart · awaiting revision', 'p-blu'] : hi >= 4 ? [(S.ids.length || 7) + ' plans approved · stock moving', 'p-blu'] : ['9 plans ready · 1 style keeps standard allocation', 'p-grn'];
  const rem = unreleasedGroups(S), partial = anyReleased(S) && rem.length > 0;
  if (partial) { status[0] = `Partially Released (+$${committedNet(S).toFixed(1)}K committed · ${rem.map((g) => `+$${g.val.toFixed(1)}K ${g.t === 's2s' ? 'S2S' : g.name} pending`).join(' · ')})`; status[1] = 'p-amb'; }
  const lstep = hi >= 8 ? 8 : hi >= 5 ? 5 : 4;
  const npass = PLANS.filter((p) => !p.warn).length;
  const pn = sum(PLANS, D.pnet), sn = s2sNet();
  const sa = sum(PLANS, (p) => J[p.id].s2.length), sc = PLANS.filter((p) => J[p.id].s2.length).length, tc = s2sRows().length;
  const open = () => { if (!life) A.openEntry('all'); };

  if (S.dis) return (
    <motion.div className="card hl l1" layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="l1h"><span className="num">01</span><span className="l1c">Markdown-aware allocation</span></div>
      <div style={{ fontSize: 14 }}>Dismissed: <b>{S.dis}</b>. This feeds later tuning.</div>
      <div><Btn kind="secondary" size="small" onClick={A.restore}>Restore alert</Btn></div>
    </motion.div>
  );

  const Row = ({ onGo, col, t, sub, v }) => (
    <button className="l1row" onClick={(e) => { e.stopPropagation(); onGo(); }}>
      <i className="d" style={{ background: col }} />
      <span><b>{t}</b><small>{sub}</small></span><em>{v} →</em>
    </button>
  );
  return (
    <motion.div className="card hl l1 l1clean" data-card="l1" tabIndex={life ? undefined : 0} onClick={open}
      onKeyDown={(e) => { if (e.key === 'Enter' && !life) { e.preventDefault(); A.openEntry('all'); } }}
      layout initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EASE, delay: 0.55 }}
      whileHover={life ? undefined : { y: -3 }}>
      <div className="l1h">
        <span className="l1eye">01 · MARKDOWN PREVENTION</span>
        {life ? <Pill c={status[1]} style={{ marginLeft: 'auto' }}>{status[0]}</Pill> : <Pill c="p-amb" style={{ marginLeft: 'auto' }}>First MD in 13 days</Pill>}
      </div>
      <div>
        <h3 className="l1t">Protect Full-Price Selling</h3>
        <p className="l1sum"><b>12 style-colors</b> have upcoming markdowns (next 4–6 weeks). <b>9</b> are part of today’s Auto Allocation run, where Iris recommends MD-aware plans (3 outside AA scope / no stock to move).</p>
      </div>
      <div className="l1metric">
        <div className="hero"><Num value={38.4} format={(v) => '+$' + v.toFixed(1) + 'K'} duration={1.3} /></div>
        <span className="l1m">projected net benefit</span>
        <Pill c="p-grn" style={{ marginLeft: 'auto' }}>ST% 54% → 61% (+7 pts)</Pill>
      </div>
      <div className="l1rows">
        <Row onGo={() => (life ? A.doorAa('noext') : A.openEntry('noExt'))} col={COL1} t="MD-Aware Plans · No Store Extension" v="+$11.4K" sub="4 style-colors rebalanced strictly within existing eligible stores · 2,190 units · 1 capacity warning" />
        <Row onGo={() => (life ? A.doorAa('ext') : A.openEntry('withExt'))} col={COL2} t="MD-Aware Plans · With Store Extension" v="+$22.0K" sub="5 style-colors including 6 newly eligible stores matched on similar style-color ROS · 2,310 units · 1 capacity warning · Choose with or without extension in review" />
        <Row onGo={() => (life ? A.door('s2s') : A.openEntry('s2s'))} col={COL3} t="S2S Transfers Recommended" v="+$5.0K" sub="10 transfers across 4 style-colors moving trapped store stock to full-price stores · 360 units · Separate transfer approval" />
      </div>
      <div className="l1foot">
        {life ? <>{partial && <Btn onClick={(e) => { e.stopPropagation(); A.reviewRemaining(); }}>Review remaining →</Btn>}<Btn kind={partial ? 'secondary' : 'primary'} onClick={(e) => { e.stopPropagation(); A.go(lstep); }}>View progress</Btn></> : <Btn onClick={(e) => { e.stopPropagation(); A.openEntry('all'); }}>Review &amp; Decide →</Btn>}
        {!life && <div className="l1links" onClick={(e) => e.stopPropagation()} style={{ marginLeft: 'auto' }}><button onClick={A.snooze}>Snooze</button><span style={{ margin: 0 }}>·</span><button onClick={A.dismiss}>Dismiss</button></div>}
      </div>
      {S.disOpen && (
        <motion.div className="mini" style={{ margin: 0 }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} onClick={(e) => e.stopPropagation()}>
          <span style={{ fontSize: 12.5, color: 'var(--muted)', alignSelf: 'center' }}>Reason</span>
          {['Not relevant', 'Already handled', 'Plans look wrong'].map((r) => <button key={r} onClick={() => A.disR(r)}>{r}</button>)}
        </motion.div>)}
      {S.snz && <div style={{ fontSize: 12.5, color: 'var(--amb-fg)' }}>Snoozed until tomorrow's Auto Allocation run.</div>}
    </motion.div>
  );
}

export default function Home() {
  return (
    <div className="home">
      <div className="glow" />
      <motion.svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="url(#ig)" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"
        initial={{ opacity: 0, scale: 0.4, rotate: -90 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, ease: EASE }}>
        <defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3B82F6" /><stop offset=".55" stopColor="#8B5CF6" /><stop offset="1" stopColor="#F472B6" /></linearGradient></defs>
        <motion.path d="M12 1.5C12.6 7.8 16.2 11.4 22.5 12 16.2 12.6 12.6 16.2 12 22.5 11.4 16.2 7.8 12.6 1.5 12 7.8 11.4 11.4 7.8 12 1.5Z" animate={{ rotate: [0, 8, 0, -8, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '12px 12px' }} />
      </motion.svg>
      <motion.h1 {...up(0.15)}>
        <span>Good Afternoon <span className="grad">Chris!</span></span>
        <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="8" fill="#FBBF24" /><g stroke="#F59E0B" strokeWidth="3" strokeLinecap="round"><path d="M20 4v4 M20 32v4 M4 20h4 M32 20h4 M8.7 8.7l2.8 2.8 M28.5 28.5l2.8 2.8 M8.7 31.3l2.8-2.8 M28.5 11.5l2.8-2.8" /></g></svg>
      </motion.h1>
      <motion.p className="sub" {...up(0.25)}>I am Iris, how can I help you today?</motion.p>
      <motion.div style={{ width: 'min(740px,100%)', marginTop: 22 }} {...up(0.35)}><Composer big /></motion.div>
      <motion.div className="sect" {...up(0.45)}>
        <div className="sechead"><span className="l">A DAY IN YOUR ALLOCATION · IRIS HAS PREPARED</span><span className="num" style={{ fontSize: 12.5 }}>2 active</span><span className="rule" /><span className="hide">Hide</span></div>
        <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,520px))', alignItems: 'start' }}><L1Card /><XAlertCard /></div>
      </motion.div>
    </div>
  );
}
void fmt;
