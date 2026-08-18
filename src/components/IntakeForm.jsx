import React, { useState } from 'react';
import { 
  blankStudent, 
  SOURCES, 
  ROLES, 
  FUNDING, 
  PACKAGES, 
  COUNTRIES 
} from '../constants/crmConstants';
import { Field } from './Common';

export default function IntakeForm({ role, onCancel, onCreate }) {
  const [d, setD] = useState(blankStudent("draft"));
  const set = (k, v) => setD((s) => ({ ...s, [k]: v }));
  const toggleCountry = (c) =>
    setD((s) => ({ 
      ...s, 
      targetCountries: s.targetCountries.includes(c) 
        ? s.targetCountries.filter((x) => x !== c) 
        : [...s.targetCountries, c] 
    }));

  function submit() {
    if (!d.fullName.trim()) { 
      alert("Add the student's name to create the case."); 
      return; 
    }
    const { id, createdAt, updatedAt, notes, ...rest } = d;
    onCreate(rest);
  }

  return (
    <div className="page">
      <header className="phead">
        <div><h1>New case</h1><p className="sub">The intake. A case ID is assigned automatically.</p></div>
        <div className="row-btn">
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn primary" onClick={submit}>Create case</button>
        </div>
      </header>

      <section className="card">
        <h2 className="card-h">Contact</h2>
        <div className="grid3">
          <Field label="Full name"><input value={d.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="e.g. Kaleab Tesfaye" /></Field>
          <Field label="Phone"><input value={d.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
          <Field label="Email"><input value={d.email} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="Lead source">
            <select value={d.source} onChange={(e) => set("source", e.target.value)}>
              <option value="">Select…</option>
              {SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Assign officer">
            <select value={d.officer} onChange={(e) => set("officer", e.target.value)}>
              <option value="">Unassigned</option>
              {ROLES.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Intended intake"><input value={d.intendedIntake} onChange={(e) => set("intendedIntake", e.target.value)} placeholder="e.g. Sept 2026" /></Field>
          <Field label="Funding">
            <div className="seg">
              {FUNDING.map((f) => (
                <button key={f.key} type="button" className={`segbtn ${d.sponsorType === f.key ? "on" : ""}`}
                  onClick={() => set("sponsorType", d.sponsorType === f.key ? "" : f.key)}>{f.label}</button>
              ))}
            </div>
          </Field>
          <Field label="Package">
            <div className="seg">
              {PACKAGES.map((p) => (
                <button key={p.key} type="button" className={`segbtn ${d.packageType === p.key ? "on" : ""}`}
                  title={p.desc} onClick={() => set("packageType", d.packageType === p.key ? "" : p.key)}>{p.label}</button>
              ))}
            </div>
          </Field>
        </div>
      </section>

      <section className="card">
        <h2 className="card-h">Academic profile</h2>
        <div className="grid3">
          <Field label="Age"><input value={d.age} onChange={(e) => set("age", e.target.value)} /></Field>
          <Field label="Highest education"><input value={d.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. BSc" /></Field>
          <Field label="GPA / grade"><input value={d.gpa} onChange={(e) => set("gpa", e.target.value)} /></Field>
          <Field label="Graduation year"><input value={d.graduationYear} onChange={(e) => set("graduationYear", e.target.value)} /></Field>
          <Field label="Field of study"><input value={d.fieldOfStudy} onChange={(e) => set("fieldOfStudy", e.target.value)} /></Field>
          <Field label="Study level sought"><input value={d.studyLevel} onChange={(e) => set("studyLevel", e.target.value)} placeholder="Bachelor / Master / PhD" /></Field>
          <Field label="English proficiency"><input value={d.englishProficiency} onChange={(e) => set("englishProficiency", e.target.value)} placeholder="IELTS 6.5 / none yet" /></Field>
          <Field label="Work experience"><input value={d.workExperience} onChange={(e) => set("workExperience", e.target.value)} /></Field>
        </div>
      </section>

      <section className="card">
        <h2 className="card-h">Target & funding</h2>
        <Field label="Target countries">
          <div className="chips">
            {COUNTRIES.map((c) => (
              <button key={c} type="button" className={`chip ${d.targetCountries.includes(c) ? "on" : ""}`} onClick={() => toggleCountry(c)}>{c}</button>
            ))}
          </div>
        </Field>
        <div className="grid3">
          <Field label="Budget"><input value={d.budget} onChange={(e) => set("budget", e.target.value)} placeholder="e.g. $15,000 / year" /></Field>
          <Field label="Sponsor"><input value={d.sponsor} onChange={(e) => set("sponsor", e.target.value)} placeholder="Self / parent / relative" /></Field>
          <Field label="Sponsor relationship"><input value={d.sponsorRelationship} onChange={(e) => set("sponsorRelationship", e.target.value)} /></Field>
          <Field label="Passport status"><input value={d.passportStatus} onChange={(e) => set("passportStatus", e.target.value)} placeholder="Valid / applying" /></Field>
          <Field label="Previous visa history"><input value={d.previousVisaHistory} onChange={(e) => set("previousVisaHistory", e.target.value)} /></Field>
          <Field label="Previous refusals"><input value={d.previousRefusals} onChange={(e) => set("previousRefusals", e.target.value)} placeholder="None / country + year" /></Field>
        </div>
      </section>
    </div>
  );
}
