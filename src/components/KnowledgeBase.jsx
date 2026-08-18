import React from 'react';
import { uid } from '../constants/crmConstants';
import { Icon, Field } from './Common';

export default function KnowledgeBase({ kb, save, remove }) {
  const add = () => {
    const newId = uid();
    const newCountry = { id: newId, country: "", verified: "", source: "", visaType: "", funds: "", risks: "", notes: "" };
    save([...kb, newCountry], "New country added");
  };

  const upd = (id, k, v) => {
    const updated = kb.map((c) => (c.id === id ? { ...c, [k]: v } : c));
    save(updated);
  };

  const del = (id) => {
    if (remove) {
      remove(id);
    } else {
      const filtered = kb.filter((c) => c.id !== id);
      save(filtered, "Country removed");
    }
  };

  return (
    <div className="page">
      <header className="phead">
        <div><h1>Country guide</h1><p className="sub">One source of truth. Keep a verified date so no one relies on an old WhatsApp post.</p></div>
        <button type="button" className="btn primary" onClick={add}><Icon name="plus" />Add country</button>
      </header>
      {kb.length === 0 ? (
        <div className="empty"><p>No countries yet. Add the destinations you work with.</p></div>
      ) : (
        <div className="kbgrid">
          {kb.map((c) => (
            <div className="kbcard" key={c.id}>
              <div className="kbcard-h">
                <input className="kb-country" placeholder="Country" value={c.country || ""} onChange={(e) => upd(c.id, "country", e.target.value)} />
                <button type="button" className="iconbtn" onClick={() => del(c.id)} title="Remove country"><Icon name="trash" /></button>
              </div>
              <Field label="Visa type"><input value={c.visaType || ""} onChange={(e) => upd(c.id, "visaType", e.target.value)} placeholder="e.g. National type-D study visa" /></Field>
              <Field label="Financial requirement"><textarea rows={2} value={c.funds || ""} onChange={(e) => upd(c.id, "funds", e.target.value)} placeholder="Proof of funds, blocked account, tuition…" /></Field>
              <Field label="Common refusal risks"><textarea rows={2} value={c.risks || ""} onChange={(e) => upd(c.id, "risks", e.target.value)} placeholder="What gets these files refused" /></Field>
              <Field label="Process notes"><textarea rows={2} value={c.notes || ""} onChange={(e) => upd(c.id, "notes", e.target.value)} /></Field>
              <div className="grid2">
                <Field label="Last verified"><input type="date" value={c.verified || ""} onChange={(e) => upd(c.id, "verified", e.target.value)} /></Field>
                <Field label="Official source"><input value={c.source || ""} onChange={(e) => upd(c.id, "source", e.target.value)} placeholder="https://…" /></Field>
              </div>
              {!c.verified && <p className="kb-warn"><Icon name="flag" />Not verified — confirm against the official source.</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
