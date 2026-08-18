import React from 'react';
import { STAGES, STAGE_INDEX } from '../constants/crmConstants';
import { Badge, Icon } from './Common';

export default function Dashboard({ list, go }) {
  const active = list.filter((s) => !s.archived);
  const atQc = active.filter((s) => s.stage === "visafile" && !s.qcPassed);
  const awaiting = active.filter((s) => s.stage === "submitted");
  const highRisk = active.filter((s) => s.risk === "high");
  const regDue = active.filter((s) => s.stage === "registration" && !s.payments?.registration?.paid);
  const payDue = active.filter((s) => {
    const i = STAGE_INDEX[s.stage];
    const p1 = i >= STAGE_INDEX["admission"] && !s.payments?.payment1?.paid;
    const p2 = s.packageType === "p2" && i >= STAGE_INDEX["outcome"] && !s.payments?.payment2?.paid;
    return p1 || p2;
  });
  const attnCount = new Set([...atQc, ...awaiting, ...highRisk, ...regDue, ...payDue].map((s) => s.id)).size;
  const approved = list.filter((s) => s.decision === "approved").length;
  const risk = { strong: 0, improve: 0, high: 0 };
  active.forEach((s) => { if (risk[s.risk] != null) risk[s.risk]++; });
  const fund = { scholarship: 0, self: 0 };
  active.forEach((s) => { if (fund[s.sponsorType] != null) fund[s.sponsorType]++; });

  return (
    <div className="page">
      <header className="phead">
        <div><h1>Dashboard</h1><p className="sub">Everything that needs a hand today.</p></div>
      </header>

      <div className="tiles">
        <Tile big={active.length} label="Active cases" tone="magenta" onClick={() => go("students")} />
        <Tile big={attnCount} label="Need action" tone="amber" sub="QC, embassy or high-risk" />
        <Tile big={approved} label="Visas approved" tone="green" />
      </div>

      <div className="dash-grid">
        <section className="card">
          <h2 className="card-h">Where cases sit</h2>
          <div className="grouprows">
            {STAGES.map((st) => {
              const n = active.filter((s) => s.stage === st.key).length;
              return (
                <div key={st.key} className="grouprow">
                  <span className="gdot" style={{ background: st.color }} />
                  <span className="gname">{st.label}</span>
                  <div className="gbar"><span style={{ width: `${active.length ? (n / active.length) * 100 : 0}%`, background: st.color }} /></div>
                  <span className="gn">{n}</span>
                </div>
              );
            })}
          </div>
          <div className="riskrow">
            <span>Risk profile</span>
            <div className="riskpills">
              <Badge cls="b-teal">{risk.strong} strong</Badge>
              <Badge cls="b-amber">{risk.improve} to improve</Badge>
              <Badge cls="b-red">{risk.high} high risk</Badge>
            </div>
          </div>
          <div className="riskrow">
            <span>Funding</span>
            <div className="riskpills">
              <Badge cls="b-teal">{fund.scholarship} scholarship</Badge>
              <Badge cls="b-amber">{fund.self} self-sponsored</Badge>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="card-h">Needs attention</h2>
          <AttnBlock title="Registration fee due (work blocked)" tone="#C21FA6" items={regDue} go={go} empty="No cases waiting on registration." />
          <AttnBlock title="Payment due" tone="#B7791F" items={payDue} go={go} empty="No payments outstanding." />
          <AttnBlock title="Waiting on QC sign-off" tone="#4A1D6E" items={atQc} go={go} empty="No files waiting on QC." />
          <AttnBlock title="With the embassy" tone="#0E9384" items={awaiting} go={go} empty="Nothing lodged right now." />
          <AttnBlock title="High-risk, still open" tone="#C43D3D" items={highRisk} go={go} empty="No high-risk cases open." />
        </section>
      </div>

      {list.length === 0 && (
        <div className="firstrun">
          <p>No cases yet. Every student you take on gets a case file, a responsible officer, and a checklist at every stage.</p>
          <button className="btn primary" onClick={() => go("new")}><Icon name="plus" />Create your first case</button>
        </div>
      )}
    </div>
  );
}

function Tile({ big, label, tone, sub, onClick }) {
  return (
    <button className={`tile t-${tone}`} onClick={onClick} disabled={!onClick} style={!onClick ? { cursor: "default" } : {}}>
      <b>{big}</b><span>{label}</span>{sub && <i>{sub}</i>}
    </button>
  );
}

function AttnBlock({ title, tone, items, go, empty }) {
  return (
    <div className="attn">
      <div className="attn-h"><span className="adot" style={{ background: tone }} />{title}<span className="acount">{items.length}</span></div>
      {items.length === 0 ? <p className="attn-empty">{empty}</p> : (
        <ul className="attn-list">
          {items.slice(0, 5).map((s) => (
            <li key={s.id}><button type="button" onClick={() => go(null, s.id)}>
              <b>{s.fullName || "Unnamed"}</b><span>{s.id}</span>
              {s.targetCountries?.[0] && <i>{s.targetCountries[0]}</i>}
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
