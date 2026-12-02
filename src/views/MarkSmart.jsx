import { motion } from 'framer-motion';
import { useApp } from '../store.jsx';
import { DEC, NX, RSN, fmt, f1, msStatus, unreleasedGroups } from '../data.js';
import { Bar, Btn, Icon, P, Panel, Pill, RHead, Scroll, Th, Tile, Tiles, Tr } from '../components/ui.jsx';

const NEXT_BY = { delay: 'Replenish at full price', depth: 'Re-plan, check excess', keep: 'No change', cancel: 'Restore standard plan' };
const Cards2 = ({ a, b }) => <div className="cards2"><div>{a}</div><div>{b}</div></div>;
const Loop = () => <><b>Loop 1 this week.</b> Weekly cap is set per client.</>;
const Same = () => <><b>Same forecast on both sides.</b> ST% comes from the model MarkSmart already trusts, so the two products show the same number.</>;

/* ---- 5 · alert, shown from InventorySmart ---- */
export function MsAlert() {
  const { D, A } = useApp();
  const S2 = D.stAgg(), ap = S2.ap, sd = D.sndStage(), cols = 'minmax(0,1.7fr) 74px 74px 78px 70px 88px 124px';
  const nd = ap.filter((p) => p.rec === 'Delay markdown').length, nr = ap.length - nd;
  const L = ['Packaged', 'Sent', 'Delivered', 'Acknowledged'];
  return (
    <>
      <div className="rhead"><span className="tag">ALERT TO MARKSMART</span><h2>{ap.length} style-colors · strategy v3</h2>
        <span className="r" style={{ marginLeft: 'auto' }}>{sd >= 3 ? <span className="badge p-grn"><i />Acknowledged · evaluating</span> : <span className="badge p-blu"><i />{sd < 1 ? 'Packaging alert' : sd < 2 ? 'Sending to MarkSmart' : 'Delivered'}</span>}</span></div>
      <div className="banner" style={{ padding: '14px 18px' }}>
        <div className="dlv" style={{ width: '100%' }}>
          {L.map((l, i) => { const c = i < sd || sd >= 3 ? 'd' : i === sd ? 'r' : ''; return (
            <span key={l} style={{ display: 'contents' }}>
              {i > 0 && <span className="ln" style={{ position: 'relative', overflow: 'hidden' }}><motion.span style={{ position: 'absolute', inset: 0, background: 'var(--grn)', originX: 0 }} initial={false} animate={{ scaleX: i <= sd ? 1 : 0 }} transition={{ duration: 0.6 }} /></span>}
              <span className={`nd ${c}`}><i>{c === 'd' && <Icon d={P.check} size={12} sw={3} />}</i>{l}</span>
            </span>); })}
        </div>
      </div>
      <motion.div className="alertcard" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <div className="ahead"><span className="tag" style={{ background: 'var(--primary)' }}>STRATEGY REVIEW REQUESTED</span><h2>Updated ST% on finalized positions</h2><span className="src">InventorySmart · Auto Allocation run 30 Nov</span></div>
        <div className="funnel"><div className="f1"><span className="n">{ap.length}</span><span className="t">style-colors with a recomputed ST%</span></div><div className="f2"><span className="n">{nd}</span><span className="t">recommend delaying the markdown</span></div><div className="f3"><span className="n">{nr}</span><span className="t">recommend reducing depth</span></div></div>
        <Tiles>
          <Tile l="Average ST% lift" v={'+' + S2.lift.toFixed(1) + ' pts'} s="vs baseline" cls="g" /><Tile l="Units moved" num={S2.units} s="committed in stores" />
          <Tile l="High confidence" v={`${S2.hi} of ${ap.length}`} s={`${ap.length - S2.hi} medium`} /><Tile l="Strategy version" v="v3" s="read at 30 Nov run" />
        </Tiles>
        <Panel style={{ boxShadow: 'none' }}><Scroll min={760}>
          <Th cols={cols}><span>STYLE-COLOR</span><span>BASELINE</span><span>UPDATED</span><span>CHANGE</span><span>UNITS</span><span>CONFIDENCE</span><span>RECOMMENDS</span></Th>
          {ap.map((p) => <Tr key={p.id} cols={cols} h={48}><span className="nm">{p.n1} <small>· {p.n2}</small></span><span style={{ color: 'var(--muted)' }}>{p.from}%</span><span style={{ fontWeight: 700 }}>{p.to}%</span><span className="net">+{f1(p.to - p.from)} pts</span><span>{p.units}</span><span><Pill c={p.conf === 'High' ? 'p-grn' : 'p-amb'}>{p.conf}</Pill></span><span><Pill c="p-pur">{p.rec}</Pill></span></Tr>)}
        </Scroll></Panel>
        <div className="reasons">The recommendation is advisory. MarkSmart applies its own rules and the markdown owner approves any change.</div>
      </motion.div>
      <Cards2 a={<Same />} b={<Loop />} />
      <Bar>
        <div className="sum"><b>{sd >= 3 ? 'MarkSmart has the alert' : 'Delivering to MarkSmart'}</b><div>{sd >= 3 ? 'MarkSmart acknowledged receipt and is checking each style-color against its rules.' : 'MarkSmart acknowledges receipt, flags a stale strategy version, or answers with a revised version.'}</div></div>
        <Btn size="small" onClick={A.openMS} disabled={sd < 3}>Open in MarkSmart</Btn>
      </Bar>
    </>
  );
}

/* ---- 6 · MarkSmart inbox ---- */
export function MsInbox() {
  const { D, A } = useApp();
  const ap = D.approvedPlans(), cols = 'minmax(0,1.4fr) 112px 106px minmax(0,1.7fr) 112px 120px';
  return (
    <>
      <RHead tag="MARKSMART · STRATEGY WORKBENCH" title={`Incoming from InventorySmart · ${ap.length} alerts`} right="Received 30 Nov · strategy v3" />
      <div className="banner"><span style={{ color: 'var(--primary)' }}><Icon d={P.loop} size={22} /></span><div className="tx"><b>Advisory only. MarkSmart rules decide.</b><div>Each alert carries the updated baseline ST%, units moved, confidence and a recommendation. MarkSmart checks it against its own rules and proposes a change to the strategy. Nothing is published until the markdown owner approves.</div></div></div>
      <Panel><Scroll min={820}>
        <Th cols={cols}><span>STYLE-COLOR</span><span>IS RECOMMENDS</span><span>BASELINE ST%</span><span>MARKSMART RULE CHECK</span><span>PROPOSED</span><span>REVISED</span></Th>
        {ap.map((p, i) => { const r = RSN[p.id] || ['', '']; return (
          <motion.div key={p.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i, duration: 0.4 }}>
            <Tr cols={cols} h={60} style={{ paddingTop: 6, paddingBottom: 6 }}><span className="nm">{p.n1} <small>· {p.n2}</small></span><span><Pill c="p-pur">{p.rec}</Pill></span><span><span style={{ color: 'var(--muted)' }}>{p.from}%</span> → <b>{p.to}%</b></span>
              <span style={{ fontSize: 12.5, lineHeight: 1.4 }}><b>{r[0]}.</b> {r[1]}</span><span><Pill c={DEC[p.dec][1]}>{DEC[p.dec][0]}</Pill></span><span style={{ fontWeight: 600 }}>{p.rev}</span></Tr>
          </motion.div>); })}
      </Scroll></Panel>
      <Bar>
        <div className="sum"><b>Proposals ready for the markdown owner</b><div>MarkSmart differs from the IS recommendation on 2 style-colors: Coastal kept, Summit cancelled.</div></div>
        <Btn size="small" onClick={() => A.go(7)}>Send to owner approval</Btn>
      </Bar>
    </>
  );
}

/* ---- 7 · owner approval ---- */
export function MsOwner() {
  const { S, D, A } = useApp();
  const ap = D.approvedPlans(), oa = S.oa || {}, cols = 'minmax(0,1.4fr) 120px 120px 100px 190px';
  const n = ap.filter((p) => oa[p.id]).length;
  return (
    <>
      <RHead tag="MARKSMART · OWNER APPROVAL" title="Strategy v3 → v4" right={`${n} of ${ap.length} approved`} />
      <div className="filters" style={{ alignItems: 'center' }}>
        <span style={{ border: 0, background: 'transparent', padding: 0, color: 'var(--muted)' }}>Set all</span>
        <Btn kind="secondary" size="small" onClick={() => A.oaAll('1')}>Approve all</Btn><Btn kind="secondary" size="small" onClick={() => A.oaAll('0')}>Reject all</Btn><Btn kind="tertiary" size="small" onClick={() => A.oaAll('x')}>Clear all</Btn>
      </div>
      <Panel><Scroll min={700}>
        <Th cols={cols}><span>STYLE-COLOR</span><span>CURRENT</span><span>PROPOSED</span><span>STATUS</span><span>OWNER ACTION</span></Th>
        {ap.map((p) => { const v = oa[p.id]; return (
          <Tr key={p.id} cols={cols} h={52}><span className="nm">{p.n1} <small>· {p.n2}</small></span><span style={{ color: 'var(--muted)' }}>{p.orig}</span><span style={{ fontWeight: 600 }}>{p.rev}</span>
            <span><motion.span key={String(v)} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ display: 'inline-block' }}>{v === true ? <Pill c="p-grn">Approved</Pill> : v === false ? <Pill c="p-gry">Rejected</Pill> : <Pill c="p-amb">Pending</Pill>}</motion.span></span>
            <span style={{ display: 'flex', gap: 8 }}><Btn size="small" kind={v === true ? 'primary' : 'secondary'} onClick={() => A.oa(p.id, true)}>Approve</Btn><Btn size="small" kind={v === false ? 'primary' : 'secondary'} onClick={() => A.oa(p.id, false)}>Reject</Btn></span></Tr>); })}
      </Scroll></Panel>
      <Cards2 a={<><b>Only approved changes are published.</b> Pending or rejected style-colors keep their current strategy version.</>} b={<Loop />} />
      <Bar>
        <div className="sum"><b>{n ? `Publish strategy v4 with ${n} changes` : 'Approve at least one change'}</b><div>Iris reads the new version in the next daily Auto Allocation run.</div></div>
        <Btn size="small" onClick={A.publish} disabled={!n}>Publish v4</Btn>
      </Bar>
    </>
  );
}

/* ---- 8 · decision ---- */
export function MsDecision() {
  const { S, D, A } = useApp();
  const rem = unreleasedGroups(S);
  const ap = D.approvedPlans(), cols = 'minmax(0,1.2fr) 100px 112px 100px 104px minmax(0,1fr)';
  const st = (p) => msStatus(S, p), ok = ap.filter((p) => st(p) === 'ok');
  const cnt = { delay: 0, depth: 0, keep: 0, cancel: 0 }; ok.forEach((p) => { cnt[p.dec]++; });
  const OWN = { ok: ['p-grn', 'Approved'], unsent: ['p-gry', 'Not sent'], rej: ['p-gry', 'Rejected'], kept: ['p-gry', 'Kept at v3'], pend: ['p-amb', 'Awaiting'] };
  return (
    <>
      <RHead tag="MARKSMART RESPONSE" title="Strategy v3 → v4" right={`${ok.length} published · ${ap.length - ok.length} unchanged on v3`} />
      <div className="filters"><span className="pill p-blu" style={{ border: 0 }}>{cnt.delay} delayed</span><span className="pill p-pur" style={{ border: 0 }}>{cnt.depth} depth cuts</span><span className="pill p-gry" style={{ border: 0 }}>{cnt.keep} kept</span><span className="pill p-tea" style={{ border: 0 }}>{cnt.cancel} cancelled</span></div>
      <Panel><Scroll min={760}>
        <Th cols={cols}><span>STYLE-COLOR</span><span>ORIGINAL</span><span>DECISION</span><span>REVISED</span><span>OWNER</span><span>IRIS NEXT</span></Th>
        {ap.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <Tr cols={cols} h={52}><span className="nm">{p.n1} <small>· {p.n2}</small></span><span style={{ color: 'var(--muted)' }}>{p.orig}</span>
              <span>{st(p) === 'ok' ? <Pill c={DEC[p.dec][1]}>{DEC[p.dec][0]}</Pill> : <Pill c="p-gry">No change</Pill>}</span>
              <span style={st(p) === 'ok' ? { fontWeight: 600 } : { color: 'var(--muted)' }}>{st(p) === 'ok' ? p.rev : p.orig}</span>
              <span><Pill c={OWN[st(p)][0]}>{OWN[st(p)][1]}</Pill></span>
              <span className="nx"><i className="sdot" style={{ background: st(p) === 'ok' ? NX[p.nx] : 'var(--gry)' }} />{st(p) === 'ok' ? NEXT_BY[p.dec] : 'Continue on strategy v3'}</span></Tr>
          </motion.div>))}
      </Scroll></Panel>
      <div className="banner">
        <span style={{ color: 'var(--primary)' }}><Icon d={P.loop} size={22} /></span>
        <div className="tx"><b>Next daily Auto Allocation run reads strategy v4</b><div>Delayed styles get a longer full-price window, so replenishment can resume within capacity. Depth cuts are checked for excess left by today's plan. Cancelled markdowns return to the standard allocation. The loop counter and weekly cap decide whether another alert goes to MarkSmart.</div></div>
        <div className="tx" style={{ flex: '0 1 200px', borderLeft: '1px solid var(--line)', paddingLeft: 16 }}><b>Later</b><div>Realized ST% is compared with projected to confirm each revision, or restore the original.</div></div>
      </div>
      <Bar>
        {rem.length ? <div className="sum"><b>Strategy v4 published for {ok.length} of {ap.length} style-colors</b><div>{rem.map((g) => `${g.name} (+$${g.val.toFixed(1)}K)`).join(' · ')} still unreleased. Style-colors only in those tracks stay on Strategy v3.</div></div>
          : <div className="sum"><b>Loop 1 complete for this run</b><div>Every workstream is released. Replay the flow to try different selections.</div></div>}
        {rem.length > 0 && <Btn size="small" onClick={A.reviewRemaining}>Review Remaining Unreleased Track ({rem.map((g) => `${g.t === 's2s' ? 'S2S' : g.name} · +$${g.val.toFixed(1)}K`).join(', ')}) →</Btn>}
        <Btn size="small" kind={rem.length ? 'secondary' : 'primary'} onClick={() => A.go(1)}>Return to Ask Iris Home</Btn>
        {!rem.length && <Btn size="small" kind="secondary" onClick={A.replay}>Replay flow</Btn>}
      </Bar>
    </>
  );
}
void fmt;
