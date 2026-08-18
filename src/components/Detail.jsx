import React, { useState, useEffect } from 'react';
import { 
  STAGES, 
  STAGE_INDEX, 
  ROLES, 
  FUNDING, 
  FUNDING_LABEL, 
  PACKAGES, 
  PACKAGE_LABEL, 
  PAYMENTS, 
  blankPayments,
  RISK, 
  DECISION, 
  FINANCIAL_ITEMS, 
  VISA_PRESETS, 
  INTERVIEW_STEPS,
  uid 
} from '../constants/crmConstants';
import { Badge, Icon, Field, StageTracker } from './Common';

export default function Detail({ stu, me, save, move, remove, addNote, back }) {
  const [tab, setTab] = useState("profile");
  const [noteText, setNoteText] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const patch = (fields, msg) => save({ ...stu, ...fields }, msg);

  const tabs = [
    ["profile", "Profile"], ["plan", "Plan"], ["payments", "Payments"], ["admission", "Admission"],
    ["visafile", "Visa file"], ["interview", "Interview"],
    ["outcome", "Outcome"], ["activity", "Activity"],
  ];

  return (
    <div className="page">
      <button type="button" className="linkback" onClick={back}><Icon name="back" />All students</button>

      <header className="case-head">
        <div className="case-id">
          <span className="mono cid">{stu.id}</span>
          <h1>{stu.fullName || "Unnamed student"}</h1>
          <div className="case-badges">
            {stu.archived && <span className="minchip arch">Archived</span>}
            {stu.packageType && <span className="minchip pkg">{PACKAGE_LABEL[stu.packageType]}</span>}
            {stu.risk && RISK[stu.risk] && <Badge cls={RISK[stu.risk].cls}>{RISK[stu.risk].label}</Badge>}
            {stu.sponsorType && FUNDING_LABEL[stu.sponsorType] && <Badge cls={FUNDING.find((f) => f.key === stu.sponsorType)?.cls || "b-amber"}>{FUNDING_LABEL[stu.sponsorType]}</Badge>}
            {stu.decision && DECISION[stu.decision] && <Badge cls={DECISION[stu.decision].cls}>{DECISION[stu.decision].label}</Badge>}
            {stu.targetCountries?.map((c) => <span key={c} className="minchip">{c}</span>)}
          </div>
        </div>
        <div className="case-assign">
          <label>Officer
            <select value={stu.officer} onChange={(e) => patch({ officer: e.target.value }, "Officer updated")}>
              <option value="">Unassigned</option>
              {ROLES.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label>Funding
            <select value={stu.sponsorType} onChange={(e) => patch({ sponsorType: e.target.value }, "Funding updated")}>
              <option value="">Not set</option>
              {FUNDING.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
            </select>
          </label>
          <label>Package
            <select value={stu.packageType} onChange={(e) => patch({ packageType: e.target.value }, "Package updated")}>
              <option value="">Not set</option>
              {PACKAGES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <StageTracker stage={stu.stage} onJump={(k) => move(stu, k)} />

      <div className="stage-move">
        <button type="button" className="btn ghost sm" disabled={STAGE_INDEX[stu.stage] === 0}
          onClick={() => move(stu, STAGES[STAGE_INDEX[stu.stage] - 1].key)}><Icon name="back" />Back a stage</button>
        <span className="cur-stage">{STAGES[STAGE_INDEX[stu.stage]]?.label || stu.stage}</span>
        <button type="button" className="btn primary sm" disabled={STAGE_INDEX[stu.stage] === STAGES.length - 1}
          onClick={() => move(stu, STAGES[STAGE_INDEX[stu.stage] + 1].key)}>Advance<Icon name="right" /></button>
      </div>
      {stu.stage === "registration" && !stu.payments?.registration?.paid && (
        <p className="gate-note"><Icon name="lock" />Registration fee not paid — mark it paid in the <b>Payments</b> tab before work can start.</p>
      )}

      <div className="tabs">
        {tabs.map(([k, l]) => <button type="button" key={k} className={`tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      <div className="tabbody">
        {tab === "profile" && <ProfileTab stu={stu} patch={patch} />}
        {tab === "plan" && <StrategyTab stu={stu} patch={patch} />}
        {tab === "payments" && <PaymentsTab stu={stu} patch={patch} />}
        {tab === "admission" && <AdmissionTab stu={stu} save={save} />}
        {tab === "visafile" && (<><FinancialTab stu={stu} patch={patch} /><VisaTab stu={stu} patch={patch} /></>)}
        {tab === "interview" && <InterviewTab stu={stu} patch={patch} />}
        {tab === "outcome" && <DecisionTab stu={stu} patch={patch} />}
        {tab === "activity" && (
          <div className="card">
            <h2 className="card-h">Activity & notes</h2>
            <div className="notebox">
              <textarea placeholder="Log a call, a document received, a decision…" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
              <button type="button" className="btn primary" disabled={!noteText.trim()}
                onClick={() => { save(addNote(stu, noteText.trim(), "note"), "Note added"); setNoteText(""); }}>Add note</button>
            </div>
            <ul className="timeline">
              {(stu.notes || []).length === 0 && <li className="tl-empty">No activity yet.</li>}
              {(stu.notes || []).map((n) => (
                <li key={n.id} className={`tl tl-${n.kind}`}>
                  <span className="tl-dot" />
                  <div><p>{n.text}</p><span className="tl-meta">{n.author} · {new Date(n.ts).toLocaleString()}</span></div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="danger">
        <div className="danger-row">
          <button type="button" className="btn ghost" onClick={() => patch({ archived: !stu.archived }, stu.archived ? "Case reopened" : "Case archived")}>
            {stu.archived ? "Reopen case" : "Archive case"}
          </button>
          {!confirmDel ? (
            <button type="button" className="btn danger-btn" onClick={() => setConfirmDel(true)}><Icon name="trash" />Delete case</button>
          ) : (
            <div className="confirm">
              <span>Delete {stu.id} permanently?</span>
              <button type="button" className="btn ghost sm" onClick={() => setConfirmDel(false)}>Keep</button>
              <button type="button" className="btn danger-btn sm" onClick={() => remove(stu.id)}>Delete</button>
            </div>
          )}
        </div>
        <p className="danger-note">Archiving hides the case from the board and active lists but keeps everything. Deleting removes it for good.</p>
      </div>
    </div>
  );
}

function ProfileTab({ stu, patch }) {
  const [d, setD] = useState(stu);
  useEffect(() => setD(stu), [stu.id]);
  const set = (k, v) => setD((s) => ({ ...s, [k]: v }));
  const rows = [
    ["fullName", "Full name"], ["phone", "Phone"], ["email", "Email"],
    ["age", "Age"], ["education", "Education"], ["gpa", "GPA / grade"],
    ["graduationYear", "Graduation year"], ["fieldOfStudy", "Field of study"],
    ["englishProficiency", "English proficiency"], ["workExperience", "Work experience"],
    ["studyLevel", "Study level"], ["budget", "Budget"], ["sponsor", "Sponsor"],
    ["sponsorRelationship", "Sponsor relationship"], ["passportStatus", "Passport status"],
    ["previousVisaHistory", "Previous visa history"], ["previousRefusals", "Previous refusals"],
    ["intendedIntake", "Intended intake"],
  ];
  return (
    <div className="card">
      <div className="card-h-row"><h2 className="card-h">Profile</h2>
        <RiskPicker value={d.risk} onChange={(r) => { set("risk", r); patch({ risk: r }, "Risk updated"); }} /></div>
      <div className="grid3">
        {rows.map(([k, l]) => (
          <Field key={k} label={l}><input value={d[k] || ""} onChange={(e) => set(k, e.target.value)} onBlur={() => patch({ [k]: d[k] })} /></Field>
        ))}
      </div>
      <Field label="Assessment notes (risk, not a promise)">
        <textarea value={d.assessmentNotes || ""} onChange={(e) => set("assessmentNotes", e.target.value)} onBlur={() => patch({ assessmentNotes: d.assessmentNotes })}
          placeholder="Academic + financial + visa profile + country suitability. Note the risks honestly." />
      </Field>
    </div>
  );
}

function RiskPicker({ value, onChange }) {
  return (
    <div className="riskpicker">
      {Object.entries(RISK).map(([k, r]) => (
        <button key={k} type="button" className={`rp ${r.cls} ${value === k ? "on" : ""}`} onClick={() => onChange(k)}>{r.label}</button>
      ))}
    </div>
  );
}

function StrategyTab({ stu, patch }) {
  const [s, setS] = useState(stu.strategy || {});
  useEffect(() => setS(stu.strategy || {}), [stu.id]);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const commit = () => patch({ strategy: s }, "Strategy saved");
  const F = [["country", "Country"], ["university", "University"], ["program", "Program"],
    ["admissionRoute", "Admission route"], ["funding", "Funding"], ["visaRoute", "Visa route"]];
  return (
    <div className="card">
      <h2 className="card-h">Study plan</h2>
      <p className="card-note">The pathway for this student: country → university → program → admission route → funding → visa type.</p>
      <div className="grid3">
        {F.map(([k, l]) => <Field key={k} label={l}><input value={s[k] || ""} onChange={(e) => set(k, e.target.value)} onBlur={commit} /></Field>)}
      </div>
    </div>
  );
}

function PaymentsTab({ stu, patch }) {
  const pkg = PACKAGES.find((p) => p.key === stu.packageType);
  const applicable = pkg ? pkg.pays : ["registration", "payment1", "payment2"];
  const pay = stu.payments || blankPayments();
  const setPay = (key, field, val, msg) => patch({ payments: { ...pay, [key]: { ...pay[key], [field]: val } } }, msg);
  const paidCount = applicable.filter((k) => pay[k]?.paid).length;
  const idx = STAGE_INDEX[stu.stage] || 0;
  const dueHint = (key) => {
    if (pay[key]?.paid) return null;
    if (key === "registration") return "Due now — blocks the start of work";
    if (key === "payment1" && idx >= STAGE_INDEX["admission"]) return "Due now — admission stage reached";
    if (key === "payment2" && idx >= STAGE_INDEX["outcome"]) return "Due now — case at visa outcome";
    return null;
  };
  return (
    <div className="card">
      <div className="card-h-row"><h2 className="card-h">Payments</h2>
        <span className="progresspill">{paidCount}/{applicable.length} paid</span></div>
      <Field label="Package">
        <div className="seg">
          {PACKAGES.map((p) => (
            <button key={p.key} type="button" className={`segbtn ${stu.packageType === p.key ? "on" : ""}`} title={p.desc}
              onClick={() => patch({ packageType: stu.packageType === p.key ? "" : p.key }, "Package updated")}>{p.label}</button>
          ))}
        </div>
      </Field>
      {pkg && <p className="card-note">{pkg.label}: {pkg.desc}.</p>}
      {!stu.packageType && <p className="card-note">Choose a package to set which payments apply.</p>}
      <div className="paylist">
        {PAYMENTS.filter((p) => applicable.includes(p.key)).map((p) => {
          const row = pay[p.key] || {};
          const due = dueHint(p.key);
          return (
            <div key={p.key} className={`payrow ${row.paid ? "paid" : ""} ${due ? "due" : ""}`}>
              <button type="button" className={`chk ${row.paid ? "done" : ""}`} onClick={() => setPay(p.key, "paid", !row.paid, row.paid ? "Payment reopened" : `${p.label} marked paid`)}>
                <span className="chk-box"><Icon name="check" /></span>
                <span className="payname">{p.label}<i>{due || p.when}</i></span>
              </button>
              <div className="payfields">
                <input placeholder="Amount" value={row.amount || ""} onChange={(e) => setPay(p.key, "amount", e.target.value)} />
                <input type="date" value={row.date || ""} onChange={(e) => setPay(p.key, "date", e.target.value)} />
              </div>
            </div>
          );
        })}
      </div>
      {stu.packageType && !pay.registration?.paid && (
        <p className="pay-warn"><Icon name="flag" />Registration fee unpaid — the case can’t move past the Registration stage until it’s marked paid.</p>
      )}
    </div>
  );
}

function AdmissionTab({ stu, save }) {
  const apps = stu.applications || [];
  const add = () => save({ ...stu, applications: [...apps, { id: uid(), university: "", program: "", portal: "", fee: "", deadline: "", appliedDate: "", status: "Planned", result: "", conditions: "" }] });
  const upd = (id, k, v) => save({ ...stu, applications: apps.map((a) => a.id === id ? { ...a, [k]: v } : a) });
  const del = (id) => save({ ...stu, applications: apps.filter((a) => a.id !== id) }, "Application removed");
  return (
    <div className="card">
      <div className="card-h-row"><h2 className="card-h">University applications</h2>
        <button type="button" className="btn ghost sm" onClick={add}><Icon name="plus" />Add university</button></div>
      {apps.length === 0 ? <p className="card-note">No applications tracked yet.</p> : (
        <div className="apps">
          {apps.map((a) => (
            <div className="appcard" key={a.id}>
              <div className="appcard-h">
                <input className="app-title" placeholder="University" value={a.university} onChange={(e) => upd(a.id, "university", e.target.value)} />
                <select value={a.status} onChange={(e) => upd(a.id, "status", e.target.value)} className="app-status">
                  {["Planned", "Applied", "In review", "Offer", "Rejected", "Enrolled"].map((s) => <option key={s}>{s}</option>)}
                </select>
                <button type="button" className="iconbtn" onClick={() => del(a.id)} title="Remove"><Icon name="trash" /></button>
              </div>
              <div className="grid3">
                <Field label="Program"><input value={a.program} onChange={(e) => upd(a.id, "program", e.target.value)} /></Field>
                <Field label="Portal"><input value={a.portal} onChange={(e) => upd(a.id, "portal", e.target.value)} /></Field>
                <Field label="Application fee"><input value={a.fee} onChange={(e) => upd(a.id, "fee", e.target.value)} /></Field>
                <Field label="Deadline"><input type="date" value={a.deadline} onChange={(e) => upd(a.id, "deadline", e.target.value)} /></Field>
                <Field label="Applied on"><input type="date" value={a.appliedDate} onChange={(e) => upd(a.id, "appliedDate", e.target.value)} /></Field>
                <Field label="Conditions"><input value={a.conditions} onChange={(e) => upd(a.id, "conditions", e.target.value)} /></Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FinancialTab({ stu, patch }) {
  const fin = stu.financial || {};
  const toggle = (item) => patch({ financial: { ...fin, [item]: !fin[item] } });
  const done = FINANCIAL_ITEMS.filter((i) => fin[i]).length;
  const [notes, setNotes] = useState(stu.financialNotes || "");
  useEffect(() => setNotes(stu.financialNotes || ""), [stu.id]);
  return (
    <div className="card">
      <div className="card-h-row"><h2 className="card-h">Financial file</h2>
        <span className="progresspill">{done}/{FINANCIAL_ITEMS.length} verified</span></div>
      <p className="card-note">Don’t just collect documents — build one coherent financial story.</p>
      <div className="checklist">
        {FINANCIAL_ITEMS.map((item) => (
          <button type="button" key={item} className={`chk ${fin[item] ? "done" : ""}`} onClick={() => toggle(item)}>
            <span className="chk-box"><Icon name="check" /></span>{item}
          </button>
        ))}
      </div>
      <Field label="Financial story & flags">
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => patch({ financialNotes: notes })}
          placeholder="Source of funds, consistency between documents, anything an officer would question." />
      </Field>
    </div>
  );
}

function VisaTab({ stu, patch }) {
  const country = stu.visaCountry || "";
  const items = VISA_PRESETS[country] || VISA_PRESETS.Default;
  const visa = stu.visa || {};
  const done = items.filter((i) => visa[i]).length;
  const setCountry = (c) => patch({ visaCountry: c }, "Checklist set for " + (c || "generic"));
  const toggle = (item) => patch({ visa: { ...visa, [item]: !visa[item] } });

  return (
    <>
      <div className="card">
        <div className="card-h-row"><h2 className="card-h">Visa document file</h2>
          <span className="progresspill">{done}/{items.length} ready</span></div>
        <Field label="Country checklist">
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Generic checklist</option>
            {Object.keys(VISA_PRESETS).filter((k) => k !== "Default").map((k) => <option key={k}>{k}</option>)}
          </select>
        </Field>
        <div className="checklist">
          {items.map((item) => (
            <button type="button" key={item} className={`chk ${visa[item] ? "done" : ""}`} onClick={() => toggle(item)}>
              <span className="chk-box"><Icon name="check" /></span>{item}
            </button>
          ))}
        </div>
      </div>

      <div className="card qc-card">
        <div className="card-h-row"><h2 className="card-h">Quality-control gate</h2>
          <span className={`qc-state ${stu.qcPassed ? "pass" : "wait"}`}>{stu.qcPassed ? "Passed" : "Not signed off"}</span></div>
        <p className="card-note">A second person reviews the file before submission: present? correct? consistent? authentic? translated/legalised? Matches other documents?</p>
        <QcNotes stu={stu} patch={patch} />
        <button type="button" className={`btn ${stu.qcPassed ? "ghost" : "primary"}`} onClick={() => patch({ qcPassed: !stu.qcPassed }, stu.qcPassed ? "QC reopened" : "QC signed off")}>
          {stu.qcPassed ? "Reopen file" : "Sign off — file is ready"}
        </button>
      </div>

      <div className="card">
        <h2 className="card-h">Appointment & submission</h2>
        <div className="checklist inline">
          {[["requested", "Appointment requested"], ["confirmed", "Appointment confirmed"], ["biometrics", "Biometrics done"], ["submitted", "File submitted"]].map(([k, l]) => (
            <button type="button" key={k} className={`chk ${stu.appointment?.[k] ? "done" : ""}`}
              onClick={() => patch({ appointment: { ...stu.appointment, [k]: !stu.appointment?.[k] } })}>
              <span className="chk-box"><Icon name="check" /></span>{l}
            </button>
          ))}
        </div>
        <Field label="Appointment date"><input type="date" value={stu.appointment?.date || ""} onChange={(e) => patch({ appointment: { ...stu.appointment, date: e.target.value } })} /></Field>
      </div>
    </>
  );
}

function QcNotes({ stu, patch }) {
  const [v, setV] = useState(stu.qcNotes || "");
  useEffect(() => setV(stu.qcNotes || ""), [stu.id]);
  return <Field label="QC notes"><textarea value={v} onChange={(e) => setV(e.target.value)} onBlur={() => patch({ qcNotes: v })} placeholder="What the reviewer checked and any fixes needed." /></Field>;
}

function InterviewTab({ stu, patch }) {
  const iv = stu.interview || {};
  const toggle = (k) => patch({ interview: { ...iv, [k]: !iv[k] } });
  return (
    <div className="card">
      <h2 className="card-h">Interview preparation</h2>
      <p className="card-note">Train the real story — study purpose, university, program, finances, sponsor, career plan, country knowledge. Never rehearsed fiction.</p>
      <div className="checklist inline">
        {INTERVIEW_STEPS.map(([k, l]) => (
          <button type="button" key={k} className={`chk ${iv[k] ? "done" : ""}`} onClick={() => toggle(k)}>
            <span className="chk-box"><Icon name="check" /></span>{l}
          </button>
        ))}
      </div>
    </div>
  );
}

function DecisionTab({ stu, patch }) {
  return (
    <div className="card">
      <h2 className="card-h">Visa decision</h2>
      <div className="decision-pick">
        {Object.entries(DECISION).map(([k, d]) => (
          <button type="button" key={k} className={`dp ${d.cls} ${stu.decision === k ? "on" : ""}`}
            onClick={() => patch({ decision: k }, "Decision: " + d.label)}>{d.label}</button>
        ))}
      </div>
      {stu.decision === "approved" && (
        <div className="postvisa">
          <h3>Post-visa checklist</h3>
          <div className="checklist inline">
            {["Flight planning", "Accommodation", "Travel checklist", "Airport guidance", "University registration", "Residence permit", "Arrival orientation", "Emergency contacts"].map((item) => (
              <button type="button" key={item} className={`chk ${stu.interview?.["pv_" + item] ? "done" : ""}`}
                onClick={() => patch({ interview: { ...stu.interview, ["pv_" + item]: !stu.interview?.["pv_" + item] } })}>
                <span className="chk-box"><Icon name="check" /></span>{item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
