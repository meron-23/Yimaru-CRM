import React from 'react';
import { 
  STAGES, 
  STAGE_INDEX, 
  stageColor, 
  PACKAGES, 
  PACKAGE_LABEL, 
  RISK, 
  FUNDING, 
  FUNDING_LABEL 
} from '../constants/crmConstants';
import { Badge, Icon } from './Common';

export default function Students({ 
  list, 
  q, 
  setQ, 
  fStage, 
  setFStage, 
  fRisk, 
  setFRisk, 
  fFunding, 
  setFFunding, 
  fPackage, 
  setFPackage, 
  fArchived, 
  setFArchived, 
  open, 
  newCase, 
  total 
}) {
  return (
    <div className="page">
      <header className="phead">
        <div><h1>Students</h1><p className="sub">{total} active case{total === 1 ? "" : "s"}.</p></div>
        <button type="button" className="btn primary" onClick={newCase}><Icon name="plus" />New case</button>
      </header>
      <div className="filters">
        <div className="search"><Icon name="search" /><input placeholder="Name, case ID or country" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={fStage} onChange={(e) => setFStage(e.target.value)}>
          <option value="">All stages</option>
          {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <select value={fPackage} onChange={(e) => setFPackage(e.target.value)}>
          <option value="">All packages</option>
          {PACKAGES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
        <select value={fRisk} onChange={(e) => setFRisk(e.target.value)}>
          <option value="">All risk levels</option>
          <option value="strong">Strong</option>
          <option value="improve">Needs improvement</option>
          <option value="high">High risk</option>
        </select>
        <select value={fFunding} onChange={(e) => setFFunding(e.target.value)}>
          <option value="">All funding</option>
          {FUNDING.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
        </select>
        <label className="archtoggle"><input type="checkbox" checked={fArchived} onChange={(e) => setFArchived(e.target.checked)} />Show archived</label>
      </div>

      {list.length === 0 ? (
        <div className="empty"><p>No cases match. Adjust the filters or add a new student.</p></div>
      ) : (
        <div className="table">
          <div className="tr th">
            <span>Student</span><span>Case</span><span>Stage</span><span>Risk</span><span>Funding</span><span>Country</span><span>Officer</span>
          </div>
          {list.map((s) => (
            <button type="button" className="tr" key={s.id} onClick={() => open(s.id)}>
              <span className="td-name" data-l="Student">
                <b>{s.fullName || "Unnamed"}{s.packageType && <span className="minchip pkg">{PACKAGE_LABEL[s.packageType]}</span>}{s.archived && <span className="minchip arch">Archived</span>}</b>
                <i>{s.intendedIntake || ""}</i>
              </span>
              <span data-l="Case" className="mono">{s.id}</span>
              <span data-l="Stage"><span className="stagechip" style={{ "--c": stageColor(s.stage) }}>{STAGES[STAGE_INDEX[s.stage]]?.label || s.stage}</span></span>
              <span data-l="Risk">{s.risk && RISK[s.risk] ? <Badge cls={RISK[s.risk].cls}>{RISK[s.risk].label}</Badge> : <em className="dash">—</em>}</span>
              <span data-l="Funding">{s.sponsorType && FUNDING_LABEL[s.sponsorType] ? <Badge cls={FUNDING.find((f) => f.key === s.sponsorType)?.cls || "b-amber"}>{FUNDING_LABEL[s.sponsorType]}</Badge> : <em className="dash">—</em>}</span>
              <span data-l="Country">{s.strategy?.country || s.targetCountries?.[0] || <em className="dash">—</em>}</span>
              <span data-l="Officer">{s.officer || <em className="dash">—</em>}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
