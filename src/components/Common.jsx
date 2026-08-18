import React from 'react';
import { STAGES, STAGE_INDEX } from '../constants/crmConstants';

export function Icon({ name }) {
  const p = {
    search: "M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z",
    plus: "M12 5v14M5 12h14",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm14 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    board: "M3 3h7v18H3zM14 3h7v11h-7zM14 17h7v4h-7z",
    dash: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
    book: "M4 19.5A2.5 2.5 0 016.5 17H20M4 4.5A2.5 2.5 0 016.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15z",
    check: "M20 6L9 17l-5-5",
    right: "M9 18l6-6-6-6",
    back: "M15 18l-6-6 6-6",
    trash: "M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2",
    flag: "M5 21V4M5 4h11l-2 4 2 4H5",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 13a7.5 7.5 0 000-2l2-1.5-2-3.5-2.4 1a7.5 7.5 0 00-1.7-1L14.5 3h-4l-.4 2.5a7.5 7.5 0 00-1.7 1l-2.4-1-2 3.5L6.6 11a7.5 7.5 0 000 2l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 001.7 1l.4 2.5h4l.4-2.5a7.5 7.5 0 001.7-1l2.4 1 2-3.5z",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
    lock: "M6 10V7a6 6 0 1112 0v3M5 10h14v11H5z",
  }[name];
  return (
    <svg viewBox="0 0 24 24" className="ic" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={p} />
    </svg>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field-lbl">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Badge({ cls, children }) {
  return <span className={`badge ${cls}`}>{children}</span>;
}

export function StageTracker({ stage, onJump }) {
  const cur = STAGE_INDEX[stage];
  return (
    <div className="tracker" role="list">
      {STAGES.map((s, i) => {
        const state = i < cur ? "done" : i === cur ? "cur" : "todo";
        return (
          <button key={s.key} role="listitem"
            type="button"
            className={`trk trk-${state}`} title={s.hint || s.label}
            onClick={() => onJump(s.key)}
            style={i === cur ? { "--c": s.color } : {}}>
            <span className="trk-dot">{i < cur ? "✓" : i + 1}</span>
            <span className="trk-lbl">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FontStyles() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap');
:root{
  --canvas:#F5F5F5; --panel:#FFFFFF; --ink:#26141F; --ink-soft:#6E5E68; --ink-faint:#A296A0;
  --line:#E9E5E8; --line-soft:#F1EDF0;
  --magenta:#9A288D; --magenta-dark:#7C1F72; --magenta-soft:#F6E6F3; --purple:#6A1B9A;
  --yellow:#FFD23F; --yellow-soft:#FFF6DC; --yellow-ink:#7A5B00;
  --teal:#0E9384; --teal-soft:#DEF5F0; --amber:#B7791F; --amber-soft:#FBF0D8;
  --red:#C43D3D; --red-soft:#FBE6E6; --green:#227A54; --green-soft:#DDF3E8;
  --shadow:0 1px 2px rgba(38,20,31,.05),0 8px 24px rgba(38,20,31,.05);
  --r:14px;
}
*{box-sizing:border-box}
body{margin:0}
.app{font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--canvas);
  display:flex;min-height:100vh;-webkit-font-smoothing:antialiased;font-size:14px;line-height:1.45}
button{font-family:inherit;cursor:pointer}
input,select,textarea{font-family:inherit;font-size:14px;color:var(--ink)}
:focus-visible{outline:2px solid var(--magenta);outline-offset:2px;border-radius:6px}
.mono{font-variant-numeric:tabular-nums;font-feature-settings:"tnum"}

/* -------- sidebar -------- */
.sidebar{width:236px;flex:0 0 236px;background:var(--panel);border-right:1px solid var(--line);
  color:var(--ink);display:flex;flex-direction:column;padding:20px 14px;position:sticky;top:0;height:100vh}
.brand{display:flex;align-items:center;gap:11px;padding:2px 6px 22px}
.brand-logo{width:38px;height:38px;object-fit:contain}
.brand-txt{display:flex;flex-direction:column;line-height:1.15}
.brand-txt b{font-family:'Space Grotesk';font-size:16px;letter-spacing:-.01em;color:var(--magenta)}
.brand-txt span{font-size:10.5px;color:var(--ink-faint);letter-spacing:.03em;text-transform:uppercase}
.nav{display:flex;flex-direction:column;gap:3px;flex:1}
.nav-btn{display:flex;align-items:center;gap:11px;padding:10px 12px;border:0;border-radius:10px;background:transparent;
  color:var(--ink-soft);font-size:14px;font-weight:500;text-align:left;transition:.15s}
.nav-btn:hover{background:var(--line-soft);color:var(--ink)}
.nav-btn.on{background:var(--magenta-soft);color:var(--magenta);font-weight:600}
.nav-btn .ic{width:19px;height:19px;flex:0 0 19px}
.nav-add{margin-top:10px;background:var(--magenta);color:#fff}
.nav-add:hover{background:var(--magenta-dark);color:#fff}
.nav-add .ic{width:18px;height:18px}
.who{margin-top:auto;padding-top:14px;display:flex;gap:8px;align-items:stretch}
.who-chip{display:flex;align-items:center;gap:10px;flex:1;min-width:0;padding:9px 10px;border:1px solid var(--line);border-radius:11px;
  background:var(--canvas);color:var(--ink-soft);font-size:13px}
.who-chip:hover{border-color:#D9CFE0}
.who-av{width:30px;height:30px;border-radius:9px;background:var(--magenta);display:grid;place-items:center;color:#fff;font-weight:700;flex:0 0 30px}
.who-meta{display:flex;flex-direction:column;line-height:1.2;text-align:left;min-width:0}
.who-meta b{color:var(--ink);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.who-meta i{font-style:normal;font-size:11px;color:var(--ink-faint)}
.logout{border:1px solid var(--line);background:var(--canvas);border-radius:11px;padding:0 11px;color:var(--ink-faint);display:grid;place-items:center}
.logout:hover{color:var(--red);border-color:#F1CFCF}
.logout .ic{width:17px;height:17px}

/* -------- login -------- */
.login-app{display:block;background:var(--canvas)}
.login{min-height:100vh;display:grid;place-items:center;padding:24px;
  background:radial-gradient(1200px 500px at 50% -10%, var(--magenta-soft), transparent), var(--canvas)}
.login-card{background:var(--panel);border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow);
  padding:34px 30px;width:100%;max-width:380px;text-align:center}
.login-logo{width:230px;max-width:80%;height:auto;margin:0 auto 4px;display:block}
.login-tag{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-faint);margin:0 0 22px;font-weight:600}
.login-roles{display:flex;gap:6px;margin-bottom:16px}
.login-role{flex:1;border:1.5px solid var(--line);background:var(--panel);border-radius:10px;padding:9px 6px;font-size:12px;font-weight:600;color:var(--ink-soft)}
.login-role.on{border-color:var(--magenta);background:var(--magenta-soft);color:var(--magenta)}
.login-pw{display:flex;align-items:center;gap:9px;border:1px solid var(--line);border-radius:11px;padding:0 13px;background:#fff;margin-bottom:10px}
.login-pw:focus-within{border-color:var(--magenta);box-shadow:0 0 0 3px var(--magenta-soft)}
.login-pw .ic{width:17px;height:17px;color:var(--ink-faint)}
.login-pw input{border:0;outline:none;padding:12px 0;flex:1;background:transparent}
.login-btn{width:100%;justify-content:center;margin-top:14px;padding:12px}
.login-err{color:var(--red);font-size:12.5px;font-weight:600;margin:12px 0 0}
.login-note{font-size:12px;color:var(--ink-faint);margin:14px 0 0}
.login-note b{color:var(--magenta)}

.ic{width:18px;height:18px}

/* -------- main -------- */
.main{flex:1;min-width:0;overflow-x:hidden}
.banner{background:var(--amber-soft);color:var(--amber);padding:10px 20px;font-size:13px;font-weight:500;border-bottom:1px solid #EEDFC0}
.banner-online{background:var(--teal-soft);color:var(--teal);padding:8px 20px;font-size:12px;font-weight:600;border-bottom:1px solid #C4EAE2;display:flex;align-items:center;gap:8px}
.banner-online .adot{width:7px;height:7px;border-radius:50%;background:var(--teal)}
.page{padding:28px 32px 80px;max-width:1180px}
.page.nopad{padding-bottom:0}
.phead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:22px;flex-wrap:wrap}
.phead.pad{padding:28px 32px 18px;margin:0}
.phead h1{font-family:'Space Grotesk';font-size:26px;margin:0;letter-spacing:-.02em}
.sub{margin:4px 0 0;color:var(--ink-soft);font-size:13.5px;max-width:60ch}

/* -------- buttons -------- */
.btn{display:inline-flex;align-items:center;gap:7px;padding:10px 16px;border-radius:10px;border:1px solid transparent;
  font-weight:600;font-size:13.5px;transition:.15s;white-space:nowrap}
.btn .ic{width:16px;height:16px}
.btn.primary{background:var(--magenta);color:#fff}
.btn.primary:hover{background:#851f7a}
.btn.ghost{background:var(--panel);border-color:var(--line);color:var(--ink)}
.btn.ghost:hover{border-color:#D9CFE0;background:#fff}
.btn.sm{padding:7px 12px;font-size:12.5px}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn.danger-btn{background:var(--red-soft);color:var(--red);border-color:#F1CFCF}
.btn.danger-btn:hover{background:#F7DADA}
.row-btn{display:flex;gap:9px}.row-btn.end{justify-content:flex-end;margin-top:8px}
.iconbtn{border:0;background:transparent;color:var(--ink-faint);padding:6px;border-radius:8px}
.iconbtn:hover{background:var(--line-soft);color:var(--red)}

/* -------- tiles -------- */
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
.tile{border:1px solid var(--line);border-radius:var(--r);background:var(--panel);padding:18px;text-align:left;
  display:flex;flex-direction:column;gap:2px;box-shadow:var(--shadow);transition:.15s;border-left-width:4px}
.tile:hover:not(:disabled){transform:translateY(-2px)}
.tile b{font-family:'Space Grotesk';font-size:30px;letter-spacing:-.02em}
.tile span{font-size:13px;color:var(--ink-soft);font-weight:500}
.tile i{font-style:normal;font-size:11.5px;color:var(--ink-faint);margin-top:2px}
.t-magenta{border-left-color:var(--magenta)}.t-magenta b{color:var(--magenta)}
.t-purple{border-left-color:var(--purple)}.t-purple b{color:var(--purple)}
.t-green{border-left-color:var(--green)}.t-green b{color:var(--green)}
.t-teal{border-left-color:var(--teal)}.t-teal b{color:var(--teal)}
.t-amber{border-left-color:var(--amber)}.t-amber b{color:var(--amber)}

/* -------- cards -------- */
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:20px;box-shadow:var(--shadow);margin-bottom:16px}
.card-h{font-family:'Space Grotesk';font-size:15px;margin:0 0 14px;letter-spacing:-.01em}
.card-h-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap}
.card-h-row .card-h{margin:0}
.card-note{color:var(--ink-soft);font-size:12.5px;margin:-6px 0 14px}
.dash-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}

.grouprows{display:flex;flex-direction:column;gap:9px;margin-bottom:16px}
.grouprow{display:grid;grid-template-columns:12px 96px 1fr 28px;align-items:center;gap:10px;font-size:13px}
.gdot{width:9px;height:9px;border-radius:50%}
.gname{color:var(--ink-soft);font-weight:500}
.gbar{height:7px;background:var(--line-soft);border-radius:5px;overflow:hidden}
.gbar span{display:block;height:100%;border-radius:5px;transition:width .5s}
.gn{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.riskrow{border-top:1px solid var(--line);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;color:var(--ink-soft)}
.riskpills{display:flex;gap:6px;flex-wrap:wrap}

.attn{margin-bottom:14px}
.attn-h{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px}
.adot{width:8px;height:8px;border-radius:50%}
.acount{margin-left:auto;background:var(--line-soft);padding:1px 8px;border-radius:20px;font-size:11px}
.attn-empty{font-size:12.5px;color:var(--ink-faint);margin:0 0 4px 16px}
.attn-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.attn-list button{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--panel);text-align:left}
.attn-list button:hover{border-color:var(--magenta);background:var(--magenta-soft)}
.attn-list b{font-size:13px}.attn-list span{font-size:11px;color:var(--ink-faint)}
.attn-list i{margin-left:auto;font-style:normal;font-size:11.5px;color:var(--ink-soft)}

.firstrun{text-align:center;padding:40px;border:1px dashed var(--line);border-radius:var(--r);margin-top:6px}
.firstrun p{color:var(--ink-soft);max-width:52ch;margin:0 auto 16px}

/* -------- board -------- */
.board{display:flex;gap:12px;overflow-x:auto;padding:4px 32px 32px;scroll-snap-type:x proximity}
.col{flex:0 0 244px;background:#F4F0F7;border-radius:12px;padding:8px;display:flex;flex-direction:column;max-height:calc(100vh - 140px)}
.col-h{display:flex;align-items:center;gap:8px;padding:6px 8px 10px;border-bottom:2px solid var(--c);margin-bottom:8px}
.col-name{font-weight:700;font-size:12.5px;color:var(--c)}
.col-n{margin-left:auto;background:#fff;color:var(--ink-soft);font-size:11px;font-weight:700;padding:1px 8px;border-radius:20px}
.col-body{overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}
.col-empty{text-align:center;color:var(--ink-faint);font-size:18px;padding:6px}
.kcard{background:#fff;border:1px solid var(--line);border-left:3px solid;border-radius:10px;overflow:hidden}
.kcard-main{display:block;width:100%;text-align:left;border:0;background:transparent;padding:10px 11px 6px}
.kcard-main b{font-size:13.5px;display:block}
.kmeta{font-size:11px;color:var(--ink-faint);font-variant-numeric:tabular-nums}
.kbadges{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;align-items:center}
.kof{font-size:10.5px;color:var(--ink-soft);background:var(--line-soft);padding:1px 7px;border-radius:20px}
.kmove{display:flex;border-top:1px solid var(--line-soft)}
.kmove button{flex:1;border:0;background:transparent;padding:5px;color:var(--ink-faint)}
.kmove button:first-child{border-right:1px solid var(--line-soft)}
.kmove button:hover:not(:disabled){background:var(--magenta-soft);color:var(--magenta)}
.kmove button:disabled{opacity:.25}
.kmove .ic{width:15px;height:15px}

/* -------- search / filters -------- */
.search{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:0 12px;min-width:220px}
.search .ic{width:16px;height:16px;color:var(--ink-faint)}
.search input{border:0;background:transparent;padding:10px 0;flex:1;outline:none}
.filters{display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap}
.filters select{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--panel)}

/* -------- table -------- */
.table{border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background:var(--panel);box-shadow:var(--shadow)}
.tr{display:grid;grid-template-columns:1.5fr .9fr 1.2fr 1fr 1fr 1fr .8fr;gap:12px;align-items:center;padding:13px 16px;
  border:0;border-bottom:1px solid var(--line-soft);background:transparent;width:100%;text-align:left;font-size:13px}
.tr:last-child{border-bottom:0}
button.tr:hover{background:var(--magenta-soft)}
.th{background:#F6F2F8;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);font-weight:700;cursor:default}
.td-name b{font-size:13.5px}.td-name i{font-style:normal;font-size:11px;color:var(--ink-faint);display:block}
.stagechip{font-size:11.5px;font-weight:600;color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);padding:3px 9px;border-radius:20px}
.dash{color:var(--ink-faint)}

/* -------- badges -------- */
.badge{font-size:11px;font-weight:700;padding:2px 9px;border-radius:20px;white-space:nowrap;letter-spacing:.01em}
.b-teal{background:var(--teal-soft);color:var(--teal)}
.b-amber{background:var(--amber-soft);color:var(--amber)}
.b-red{background:var(--red-soft);color:var(--red)}
.b-green{background:var(--green-soft);color:var(--green)}
.minchip{font-size:11px;background:var(--line-soft);color:var(--ink-soft);padding:2px 9px;border-radius:20px;font-weight:600}

/* -------- forms -------- */
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 14px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
.field{display:flex;flex-direction:column;gap:5px;margin-bottom:12px}
.field:last-child{margin-bottom:0}
.field-lbl{font-size:11.5px;font-weight:600;color:var(--ink-soft);letter-spacing:.01em}
.field-hint{font-size:11px;color:var(--ink-faint)}
.field input,.field select,.field textarea,.modal input,.modal select{
  border:1px solid var(--line);border-radius:9px;padding:9px 11px;background:#fff;width:100%;outline:none;transition:.15s}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--magenta);box-shadow:0 0 0 3px var(--magenta-soft)}
.field textarea{min-height:74px;resize:vertical;line-height:1.5}
.chips,.decision-pick,.riskpicker{display:flex;flex-wrap:wrap;gap:7px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}
.segbtn{border:0;background:transparent;padding:9px 16px;font-size:12.5px;font-weight:600;color:var(--ink-soft);border-right:1px solid var(--line)}
.segbtn:last-child{border-right:0}
.segbtn.on{background:var(--magenta);color:#fff}
.chip{border:1px solid var(--line);background:#fff;border-radius:20px;padding:6px 13px;font-size:12.5px;font-weight:500;color:var(--ink-soft)}
.chip.on{background:var(--magenta);border-color:var(--magenta);color:#fff}
.chip:hover:not(.on){border-color:var(--magenta)}

/* -------- case detail -------- */
.linkback{display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;color:var(--ink-soft);font-size:13px;font-weight:600;padding:2px 0;margin-bottom:14px}
.linkback:hover{color:var(--magenta)}.linkback .ic{width:16px;height:16px}
.case-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.cid{font-size:12px;color:var(--magenta);font-weight:700;letter-spacing:.03em}
.case-id h1{font-family:'Space Grotesk';font-size:25px;margin:3px 0 8px;letter-spacing:-.02em}
.case-badges{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.case-assign label{font-size:11.5px;font-weight:600;color:var(--ink-soft);display:flex;flex-direction:column;gap:5px}
.case-assign select{border:1px solid var(--line);border-radius:9px;padding:8px 11px;background:#fff;min-width:170px}

/* stage tracker */
.tracker{display:flex;gap:2px;overflow-x:auto;padding:4px 2px 10px;margin-bottom:6px}
.trk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:transparent;padding:2px 6px;min-width:58px}
.trk-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;
  background:#EFEAF3;color:var(--ink-faint);transition:.2s;border:2px solid transparent}
.trk-lbl{font-size:9.5px;color:var(--ink-faint);text-align:center;line-height:1.15;max-width:64px}
.trk-done .trk-dot{background:var(--green-soft);color:var(--green)}
.trk-done .trk-lbl{color:var(--ink-soft)}
.trk-cur .trk-dot{background:var(--c);color:#fff;box-shadow:0 0 0 3px var(--yellow);transform:scale(1.12)}
.trk-cur .trk-lbl{color:var(--ink);font-weight:700}
.trk:hover .trk-dot{border-color:var(--magenta)}

.stage-move{display:flex;align-items:center;justify-content:center;gap:14px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:18px;box-shadow:var(--shadow)}
.cur-stage{font-family:'Space Grotesk';font-weight:600;font-size:14px}

.tabs{display:flex;gap:2px;overflow-x:auto;border-bottom:1px solid var(--line);margin-bottom:18px}
.tab{border:0;background:transparent;padding:11px 15px;font-size:13px;font-weight:600;color:var(--ink-soft);border-bottom:2px solid transparent;white-space:nowrap}
.tab:hover{color:var(--ink)}
.tab.on{color:var(--magenta);border-bottom-color:var(--magenta)}

/* checklist */
.checklist{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.checklist.inline{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.chk{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fff;text-align:left;font-size:13px;color:var(--ink-soft);font-weight:500}
.chk:hover{border-color:#D9CFE0}
.chk-box{width:20px;height:20px;border-radius:6px;border:1.6px solid #D2C6DC;display:grid;place-items:center;flex:0 0 20px;transition:.15s}
.chk-box .ic{width:13px;height:13px;color:#fff;opacity:0}
.chk.done{background:var(--green-soft);border-color:#BFE6D2;color:var(--ink)}
.chk.done .chk-box{background:var(--green);border-color:var(--green)}
.chk.done .chk-box .ic{opacity:1}
.progresspill{font-size:12px;font-weight:700;color:var(--purple);background:var(--magenta-soft);padding:3px 11px;border-radius:20px}

.qc-card{border-color:#E4D3EE;background:linear-gradient(180deg,#FCFAFD,#fff)}
.qc-state{font-size:12px;font-weight:700;padding:3px 11px;border-radius:20px}
.qc-state.pass{background:var(--green-soft);color:var(--green)}
.qc-state.wait{background:var(--amber-soft);color:var(--amber)}

.riskpicker .rp,.decision-pick .dp{border:1.5px solid var(--line);background:#fff;border-radius:9px;padding:7px 13px;font-size:12.5px;font-weight:600;color:var(--ink-soft)}
.rp.on.b-teal,.dp.on.b-green{background:var(--teal-soft);border-color:var(--teal);color:var(--teal)}
.rp.on.b-amber,.dp.on.b-amber{background:var(--amber-soft);border-color:var(--amber);color:var(--amber)}
.rp.on.b-red,.dp.on.b-red{background:var(--red-soft);border-color:var(--red);color:var(--red)}

.apps{display:flex;flex-direction:column;gap:12px}
.appcard{border:1px solid var(--line);border-radius:12px;padding:14px;background:#FCFBFD}
.appcard-h{display:flex;gap:10px;align-items:center;margin-bottom:12px}
.app-title{flex:1;font-weight:600;border:1px solid var(--line);border-radius:9px;padding:8px 11px}
.app-status{border:1px solid var(--line);border-radius:9px;padding:8px 10px;background:#fff}

.notebox{display:flex;gap:10px;margin-bottom:16px;align-items:flex-start}
.notebox textarea{flex:1;min-height:52px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;resize:vertical;outline:none}
.notebox textarea:focus{border-color:var(--magenta);box-shadow:0 0 0 3px var(--magenta-soft)}
.timeline{list-style:none;margin:0;padding:0;position:relative}
.timeline:before{content:'';position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:var(--line)}
.tl{display:flex;gap:14px;padding:0 0 16px 0;position:relative}
.tl-dot{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--magenta);flex:0 0 14px;margin-top:2px;z-index:1}
.tl-stage .tl-dot{border-color:var(--purple)}
.tl p{margin:0;font-size:13.5px}
.tl-meta{font-size:11px;color:var(--ink-faint)}
.tl-empty{color:var(--ink-faint);font-size:13px}
.postvisa{border-top:1px solid var(--line);margin-top:16px;padding-top:14px}
.postvisa h3{font-size:13px;margin:0 0 10px;font-family:'Space Grotesk'}

.danger{margin-top:22px;padding-top:18px;border-top:1px solid var(--line)}
.danger-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.danger-note{font-size:11.5px;color:var(--ink-faint);margin:10px 0 0}
.confirm{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--red);font-weight:600}
.archtoggle{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ink-soft);font-weight:500;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);cursor:pointer}
.archtoggle input{width:15px;height:15px;accent-color:var(--magenta)}
.minchip.arch{background:#EDE9F0;color:var(--ink-soft);margin-left:8px;vertical-align:middle}
.minchip.pkg{background:var(--yellow-soft);color:var(--yellow-ink);margin-left:8px;vertical-align:middle;font-weight:700}
.gate-note{display:flex;align-items:center;gap:8px;background:#FBEAF6;color:#9A1F86;border:1px solid #F0CDE8;border-radius:11px;padding:10px 14px;font-size:12.5px;font-weight:600;margin:-8px 0 18px}
.gate-note .ic{width:15px;height:15px;flex:0 0 15px}
.gate-note b{font-weight:800}
.paylist{display:flex;flex-direction:column;gap:9px;margin:14px 0 0}
.payrow{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;flex-wrap:wrap}
.payrow.paid{background:var(--green-soft);border-color:#BFE6D2}
.payrow.due{border-color:var(--amber);background:var(--amber-soft)}
.payrow .chk{border:0;background:transparent;padding:0;flex:1;min-width:180px}
.payname{display:flex;flex-direction:column;text-align:left;line-height:1.3}
.payname i{font-style:normal;font-size:11px;color:var(--ink-faint);font-weight:500}
.payrow.due .payname i{color:var(--amber);font-weight:700}
.payfields{display:flex;gap:8px}
.payfields input{border:1px solid var(--line);border-radius:9px;padding:8px 10px;background:#fff;width:120px}
.payfields input:focus{border-color:var(--magenta);box-shadow:0 0 0 3px var(--magenta-soft);outline:none}
.pay-warn{display:flex;align-items:center;gap:7px;color:var(--amber);font-size:12px;font-weight:600;margin:14px 0 0}
.pay-warn .ic{width:14px;height:14px}

/* kb */
.kbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.kbcard{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px;box-shadow:var(--shadow)}
.kbcard-h{display:flex;gap:8px;margin-bottom:12px}
.kb-country{flex:1;font-family:'Space Grotesk';font-weight:600;font-size:16px;border:0;border-bottom:2px solid var(--line);padding:4px 2px;outline:none}
.kb-country:focus{border-color:var(--magenta)}
.kb-warn{display:flex;align-items:center;gap:6px;color:var(--amber);font-size:11.5px;font-weight:600;margin:10px 0 0}
.kb-warn .ic{width:14px;height:14px}

/* misc */
.empty{text-align:center;padding:60px 20px;color:var(--ink-soft)}
.spinner{width:30px;height:30px;border:3px solid var(--line);border-top-color:var(--magenta);border-radius:50%;margin:0 auto 12px;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:11px 20px;border-radius:11px;font-size:13px;font-weight:600;box-shadow:0 8px 30px rgba(0,0,0,.25);z-index:50;animation:pop .2s}
@keyframes pop{from{opacity:0;transform:translate(-50%,8px)}}

.modal-wrap{position:fixed;inset:0;background:rgba(46,11,65,.4);backdrop-filter:blur(3px);display:grid;place-items:center;z-index:60;padding:20px}
.modal{background:#fff;border-radius:16px;padding:26px;max-width:400px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.modal h2{font-family:'Space Grotesk';margin:0 0 6px;font-size:19px}
.modal-sub{color:var(--ink-soft);font-size:13px;margin:0 0 18px}

/* -------- responsive -------- */
@media(max-width:860px){
  .app{flex-direction:column}
  .sidebar{position:fixed;bottom:0;left:0;right:0;top:auto;width:100%;height:auto;flex-direction:row;
    padding:6px 6px calc(6px + env(safe-area-inset-bottom));z-index:40;border-right:0;border-top:1px solid var(--line);box-shadow:0 -2px 12px rgba(38,20,31,.05)}
  .brand,.who{display:none}
  .nav{flex-direction:row;justify-content:space-around;gap:0;width:100%}
  .nav-btn{flex-direction:column;gap:3px;padding:6px 4px;font-size:10px;flex:1;border-radius:9px}
  .nav-btn span{font-size:10px}
  .nav-btn .ic{width:20px;height:20px}
  .nav-add{margin-top:0;background:var(--magenta);color:#fff}
  .nav-add.on,.nav-add:hover{color:#fff}
  .main{padding-bottom:74px}
  .page{padding:18px 16px 30px}
  .phead.pad{padding:18px 16px 12px}
  .board{padding:4px 16px 24px}
  .tiles{grid-template-columns:1fr;gap:10px}
  .dash-grid{grid-template-columns:1fr}
  .grid3,.grid2{grid-template-columns:1fr}
  .checklist{grid-template-columns:1fr}
  .phead h1,.case-id h1{font-size:22px}
  /* table -> cards */
  .table{border:0;background:transparent;box-shadow:none;display:flex;flex-direction:column;gap:10px}
  .th{display:none}
  .tr{grid-template-columns:1fr 1fr;gap:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--panel);box-shadow:var(--shadow)}
  .tr span{display:flex;flex-direction:column;gap:2px}
  .tr span:before{content:attr(data-l);font-size:9.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);font-weight:700}
  .td-name{grid-column:1 / -1}
  .td-name:before{display:none}
  .col{flex:0 0 82vw}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
    `}</style>
  );
}
