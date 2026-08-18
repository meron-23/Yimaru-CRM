import React from 'react';
import { STAGES, STAGE_INDEX, RISK } from '../constants/crmConstants';
import { Badge, Icon } from './Common';

export default function Board({ list, q, setQ, open, move }) {
  const byStage = {};
  STAGES.forEach((s) => (byStage[s.key] = []));
  list.forEach((s) => { 
    if (byStage[s.stage]) {
      byStage[s.stage].push(s);
    } else {
      byStage.lead.push(s);
    }
  });

  return (
    <div className="page nopad">
      <header className="phead pad">
        <div><h1>Pipeline</h1><p className="sub">Drag through the stages by moving each card. QC is a mandatory gate.</p></div>
        <div className="search"><Icon name="search" /><input placeholder="Search cases" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </header>
      <div className="board">
        {STAGES.map((s) => (
          <div className="col" key={s.key}>
            <div className="col-h" style={{ "--c": s.color }} title={s.hint}>
              <span className="col-name">{s.label}</span>
              <span className="col-n">{byStage[s.key].length}</span>
            </div>
            <div className="col-body">
              {byStage[s.key].length === 0 && <div className="col-empty">—</div>}
              {byStage[s.key].map((stu) => (
                <div key={stu.id} className="kcard" style={{ borderLeftColor: s.color }}>
                  <button type="button" className="kcard-main" onClick={() => open(stu.id)}>
                    <b>{stu.fullName || "Unnamed"}</b>
                    <span className="kmeta">{stu.id}{stu.strategy?.country || stu.targetCountries?.[0] ? ` · ${stu.strategy?.country || stu.targetCountries[0]}` : ""}</span>
                    <div className="kbadges">
                      {stu.risk && <Badge cls={RISK[stu.risk]?.cls || "b-amber"}>{RISK[stu.risk]?.label || stu.risk}</Badge>}
                      {stu.officer && <span className="kof">{stu.officer}</span>}
                    </div>
                  </button>
                  <div className="kmove">
                    <button type="button" title="Back" disabled={STAGE_INDEX[s.key] === 0}
                      onClick={() => move(stu, STAGES[STAGE_INDEX[s.key] - 1].key)}><Icon name="back" /></button>
                    <button type="button" title="Forward" disabled={STAGE_INDEX[s.key] === STAGES.length - 1}
                      onClick={() => move(stu, STAGES[STAGE_INDEX[s.key] + 1].key)}><Icon name="right" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
