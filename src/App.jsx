import React, { useState, useEffect } from 'react';
import { 
  subscribeToAuthState, 
  logoutUser 
} from './firebase/authService';
import { 
  subscribeToStudents, 
  subscribeToKb, 
  saveStudentDoc, 
  deleteStudentDoc, 
  saveKbItemDoc, 
  deleteKbItemDoc,
  seedInitialKbIfEmpty 
} from './firebase/dbService';
import { 
  blankStudent, 
  nextCaseId, 
  migrateStudent, 
  STAGE_INDEX, 
  STAGES,
  LOGO_MARK 
} from './constants/crmConstants';
import { FontStyles, Icon } from './components/Common';
import Dashboard from './components/Dashboard';
import Board from './components/Board';
import Students from './components/Students';
import IntakeForm from './components/IntakeForm';
import Detail from './components/Detail';
import KnowledgeBase from './components/KnowledgeBase';
import Settings from './components/Settings';
import Login from './components/Login';

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState("Owner");
  const [currentUserName, setCurrentUserName] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  // App data state
  const [students, setStudents] = useState({});
  const [kb, setKb] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Navigation and filtering
  const [view, setView] = useState("dashboard");
  const [activeStudentId, setActiveStudentId] = useState(null);
  const [toast, setToast] = useState("");

  const [q, setQ] = useState("");
  const [fStage, setFStage] = useState("");
  const [fRisk, setFRisk] = useState("");
  const [fFunding, setFFunding] = useState("");
  const [fPackage, setFPackage] = useState("");
  const [fArchived, setFArchived] = useState(false);

  // Toast helper
  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // Auth subscription
  useEffect(() => {
    const unsub = subscribeToAuthState((authSession) => {
      if (authSession) {
        setCurrentUser(authSession.user);
        setCurrentUserRole(authSession.role);
        setCurrentUserName(authSession.name);
      } else {
        setCurrentUser(null);
        setCurrentUserRole("Owner");
        setCurrentUserName("");
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // Data subscriptions
  useEffect(() => {
    if (!currentUser) return;
    setLoadingData(true);

    // Initial seed of KB if empty
    seedInitialKbIfEmpty();

    const unsubStudents = subscribeToStudents((data) => {
      const migrated = {};
      Object.keys(data).forEach((id) => {
        migrated[id] = migrateStudent(data[id]);
      });
      setStudents(migrated);
      setLoadingData(false);
    });

    const unsubKb = subscribeToKb((data) => {
      setKb(data);
    });

    return () => {
      unsubStudents();
      unsubKb();
    };
  }, [currentUser]);

  // Logout helper
  const handleLogout = async () => {
    const res = await logoutUser();
    if (res.success) {
      setView("dashboard");
      setActiveStudentId(null);
    }
  };

  // Helper to append a history activity log note
  const addNote = (stuObj, text, kind = "note") => {
    const cleanNotes = stuObj.notes || [];
    const newNote = {
      id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      ts: new Date().toISOString(),
      author: `${currentUserName} (${currentUserRole})`,
      text,
      kind
    };
    return {
      ...stuObj,
      notes: [newNote, ...cleanNotes]
    };
  };

  // Create a new student case
  const handleCreateCase = async (newStudentData) => {
    const newId = nextCaseId(students);
    let freshCase = {
      ...blankStudent(newId),
      ...newStudentData
    };
    
    // Auto stamp initial log entry
    freshCase = addNote(freshCase, `Case created with initial intake details.`, "stage");

    const res = await saveStudentDoc(freshCase);
    if (res.success) {
      triggerToast(`Case ${newId} created successfully.`);
      setView("detail");
      setActiveStudentId(newId);
    } else {
      alert(`Error creating case: ${res.error}`);
    }
  };

  // Edit / Save case
  const handleSaveCase = async (updatedStu, optionalToastMsg) => {
    const res = await saveStudentDoc(updatedStu);
    if (res.success) {
      if (optionalToastMsg) triggerToast(optionalToastMsg);
    } else {
      alert(`Error updating case: ${res.error}`);
    }
  };

  // Move / Advance case stage
  const handleMoveCase = async (stuObj, targetStageKey) => {
    // 1. Validate registration fee block
    if (STAGE_INDEX[targetStageKey] > STAGE_INDEX["registration"]) {
      const isPaid = stuObj.payments?.registration?.paid;
      if (!isPaid) {
        alert(`Cannot advance past Registration stage. The Registration fee must be marked paid in the Payments tab.`);
        return;
      }
    }

    const currentStageName = (STAGES?.find(s => s.key === stuObj.stage)?.label) ?? stuObj.stage;
    const targetStageName = (STAGES?.find(s => s.key === targetStageKey)?.label) ?? targetStageKey;

    let updated = {
      ...stuObj,
      stage: targetStageKey
    };

    updated = addNote(updated, `Moved from ${currentStageName} to ${targetStageName}.`, "stage");

    const res = await saveStudentDoc(updated);
    if (res.success) {
      triggerToast(`Moved to ${targetStageName}`);
    } else {
      alert(`Error moving stage: ${res.error}`);
    }
  };

  // Delete case
  const handleDeleteCase = async (studentId) => {
    const res = await deleteStudentDoc(studentId);
    if (res.success) {
      triggerToast("Case deleted permanently.");
      setView("students");
      setActiveStudentId(null);
    } else {
      alert(`Error deleting case: ${res.error}`);
    }
  };

  // Save KB guide items
  const handleSaveKb = async (nextKbList, optionalToastMsg) => {
    // Find the changes and batch set them
    for (const item of nextKbList) {
      await saveKbItemDoc(item);
    }
    if (optionalToastMsg) triggerToast(optionalToastMsg);
  };

  // Delete KB guide item
  const handleDeleteKb = async (kbItemId) => {
    const res = await deleteKbItemDoc(kbItemId);
    if (res.success) {
      triggerToast("Country guidelines deleted.");
    } else {
      alert(`Error deleting country: ${res.error}`);
    }
  };

  // Filter lists based on UI controls
  const filteredStudents = Object.values(students).filter((s) => {
    const matchesQuery = !q.trim() || 
      (s.fullName || "").toLowerCase().includes(q.toLowerCase()) ||
      (s.id || "").toLowerCase().includes(q.toLowerCase()) ||
      (s.targetCountries || []).some(c => c.toLowerCase().includes(q.toLowerCase())) ||
      (s.strategy?.country || "").toLowerCase().includes(q.toLowerCase());

    const matchesStage = !fStage || s.stage === fStage;
    const matchesRisk = !fRisk || s.risk === fRisk;
    const matchesFunding = !fFunding || s.sponsorType === fFunding;
    const matchesPackage = !fPackage || s.packageType === fPackage;
    const matchesArchived = s.archived === fArchived;

    return matchesQuery && matchesStage && matchesRisk && matchesFunding && matchesPackage && matchesArchived;
  });

  if (authLoading) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', background: 'var(--canvas)' }}>
        <div>
          <div className="spinner"></div>
          <p style={{ textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 'bold' }}>Loading Yimaru CRM...</p>
        </div>
      </div>
    );
  }

  // Enforce authentication gate
  if (!currentUser) {
    return <Login onLogin={() => {}} />;
  }

  const activeStudentObj = activeStudentId ? students[activeStudentId] : null;

  return (
    <div className="app">
      <FontStyles />
      {toast && <div className="toast">{toast}</div>}

      <aside className="sidebar">
        <div className="brand">
          <img src={LOGO_MARK} alt="Yimaru Icon" className="brand-logo" />
          <div className="brand-txt">
            <b>Yimaru</b>
            <span>CRM SYSTEM</span>
          </div>
        </div>

        <nav className="nav">
          <button className={`nav-btn ${view === "dashboard" && !activeStudentId ? "on" : ""}`} onClick={() => { setView("dashboard"); setActiveStudentId(null); }}>
            <Icon name="dash" /><span>Dashboard</span>
          </button>
          <button className={`nav-btn ${view === "board" && !activeStudentId ? "on" : ""}`} onClick={() => { setView("board"); setActiveStudentId(null); }}>
            <Icon name="board" /><span>Pipeline</span>
          </button>
          <button className={`nav-btn ${view === "students" && !activeStudentId ? "on" : ""}`} onClick={() => { setView("students"); setActiveStudentId(null); }}>
            <Icon name="users" /><span>Students</span>
          </button>
          <button className={`nav-btn ${view === "kb" && !activeStudentId ? "on" : ""}`} onClick={() => { setView("kb"); setActiveStudentId(null); }}>
            <Icon name="book" /><span>Country guide</span>
          </button>
          <button className={`nav-btn ${view === "settings" && !activeStudentId ? "on" : ""}`} onClick={() => { setView("settings"); setActiveStudentId(null); }}>
            <Icon name="gear" /><span>Settings</span>
          </button>
          <button className="nav-btn nav-add" onClick={() => { setView("new"); setActiveStudentId(null); }}>
            <Icon name="plus" /><span>New intake</span>
          </button>
        </nav>

        <div className="who">
          <div className="who-chip">
            <span className="who-av">{currentUserName ? currentUserName[0].toUpperCase() : "U"}</span>
            <div className="who-meta">
              <b>{currentUserName || "Staff User"}</b>
              <i>{currentUserRole}</i>
            </div>
          </div>
          <button className="logout" title="Sign out" onClick={handleLogout}>
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      <main className="main">
        {loadingData && (
          <div className="banner-online">
            <div className="adot"></div>
            <span>Syncing database updates in real-time...</span>
          </div>
        )}

        {/* View Routing */}
        {activeStudentId && activeStudentObj ? (
          <Detail 
            stu={activeStudentObj}
            me={{ name: currentUserName, role: currentUserRole }}
            save={handleSaveCase}
            move={handleMoveCase}
            remove={handleDeleteCase}
            addNote={addNote}
            back={() => { setActiveStudentId(null); setView("students"); }}
          />
        ) : (
          <>
            {view === "dashboard" && <Dashboard list={Object.values(students)} go={(targetView, targetId) => {
              if (targetId) {
                setActiveStudentId(targetId);
                setView("detail");
              } else if (targetView) {
                setView(targetView);
              }
            }} />}

            {view === "board" && <Board 
              list={filteredStudents}
              q={q}
              setQ={setQ}
              open={(id) => { setActiveStudentId(id); setView("detail"); }}
              move={handleMoveCase}
            />}

            {view === "students" && <Students 
              list={filteredStudents}
              q={q}
              setQ={setQ}
              fStage={fStage}
              setFStage={setFStage}
              fRisk={fRisk}
              setFRisk={setFRisk}
              fFunding={fFunding}
              setFFunding={setFFunding}
              fPackage={fPackage}
              setFPackage={setFPackage}
              fArchived={fArchived}
              setFArchived={setFArchived}
              open={(id) => { setActiveStudentId(id); setView("detail"); }}
              newCase={() => setView("new")}
              total={filteredStudents.length}
            />}

            {view === "kb" && <KnowledgeBase 
              kb={kb}
              save={handleSaveKb}
              remove={handleDeleteKb}
            />}

            {view === "settings" && <Settings 
              user={currentUser}
              role={currentUserRole}
            />}

            {view === "new" && <IntakeForm 
              role={currentUserRole}
              onCancel={() => setView("students")}
              onCreate={handleCreateCase}
            />}
          </>
        )}
      </main>
    </div>
  );
}
