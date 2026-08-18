import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from './config';

export const STUDENTS_COLL = 'students';
export const KB_COLL = 'country_guide';
export const USERS_COLL = 'users';

/**
 * 11 Seed Countries from Developer Specification
 */
export const INITIAL_COUNTRY_GUIDE = [
  {
    id: "kb-italy",
    country: "Italy",
    source: "https://vistoperitalia.esteri.it",
    visaType: "National type-D study visa",
    funds: "Proof of means of subsistence (amount set annually by the ministry — verify current figure). Sponsor bank statements + income.",
    risks: "Weak financial story or inconsistent sponsor documents; missing pre-enrolment on Universitaly; gaps in study history.",
    notes: "Pre-enrolment via Universitaly. Degree recognition through CIMEA / Declaration of Value. Book appointment early — slots fill fast.",
    verified: "2026-01-15"
  },
  {
    id: "kb-germany",
    country: "Germany",
    source: "https://www.germany.info",
    visaType: "National visa for study purposes",
    funds: "Blocked account (Sperrkonto) covering one year (amount reviewed annually — verify). Health insurance mandatory.",
    risks: "Blocked account not funded correctly; APS certificate missing; unclear study motivation.",
    notes: "APS certificate required for many applicants. Long appointment waits — apply as soon as admission is in hand.",
    verified: "2026-01-20"
  },
  {
    id: "kb-hungary",
    country: "Hungary",
    source: "https://konzuliszolgalat.kormany.hu",
    visaType: "National type-D residence permit for study",
    funds: "Proof of funds covering tuition + living; scholarship award letter accepted (e.g. Stipendium Hungaricum).",
    risks: "Insufficient living-cost proof; accommodation not evidenced.",
    notes: "Strong scholarship route via Stipendium Hungaricum. Residence permit collected after arrival.",
    verified: "2026-02-01"
  },
  {
    id: "kb-austria",
    country: "Austria",
    source: "https://www.migration.gv.at",
    visaType: "Student residence permit (Aufenthaltsbewilligung – Studierende)",
    funds: "Fixed monthly means requirement (set annually — verify); proof of accommodation.",
    risks: "Under-evidenced funds; incomplete accommodation proof; slow document legalisation.",
    notes: "Documents often need legalisation/apostille. Processing can be lengthy — start early.",
    verified: "2026-01-10"
  },
  {
    id: "kb-cyprus",
    country: "Cyprus",
    source: "https://www.moi.gov.cy",
    visaType: "Student entry permit / temporary residence",
    funds: "Tuition paid or guaranteed; bank statement showing living funds; sometimes a bank guarantee.",
    risks: "History of overstays in the region; weak ties; incomplete college registration.",
    notes: "Distinguish public universities vs private colleges. Some programs require a returnable guarantee deposit.",
    verified: "2026-01-05"
  },
  {
    id: "kb-china",
    country: "China",
    source: "https://www.visaforchina.cn",
    visaType: "X1 (long-term study) / X2 (short-term) visa",
    funds: "Admission (JW201/JW202) + proof of funds; many students are scholarship-funded (CSC).",
    risks: "Missing JW form; unclear funding; incomplete health/physical exam.",
    notes: "CSC scholarship is a major route. Foreigner physical examination required. Residence permit obtained after arrival.",
    verified: "2026-02-10"
  },
  {
    id: "kb-india",
    country: "India",
    source: "https://indianvisaonline.gov.in",
    visaType: "Student visa",
    funds: "Admission letter + proof of funds for tuition and living.",
    risks: "Vague course/institution details; thin financial proof.",
    notes: "ICCR scholarships available for some African students. Register with FRRO after arrival if required.",
    verified: "2026-01-18"
  },
  {
    id: "kb-canada",
    country: "Canada",
    source: "https://www.canada.ca/en/immigration-refugees-citizenship.html",
    visaType: "Study permit (+ temporary resident visa)",
    funds: "Tuition + one year living costs + travel; GIC common; strong, well-sourced funds essential.",
    risks: "Weak proof of funds or unclear source; weak home ties; unconvincing study plan / SOP.",
    notes: "Provincial Attestation Letter (PAL) now required for many applicants. Statement of Purpose weighs heavily.",
    verified: "2026-02-15"
  },
  {
    id: "kb-australia",
    country: "Australia",
    source: "https://immi.homeaffairs.gov.au",
    visaType: "Student visa (subclass 500)",
    funds: "Evidence of funds for tuition, living and travel; Genuine Student (GS) requirement.",
    risks: "Failing the Genuine Student test; inconsistent study progression; weak financial capacity.",
    notes: "OSHC health cover mandatory. GS statement replaced the old GTE — answer its questions carefully.",
    verified: "2026-02-12"
  },
  {
    id: "kb-usa",
    country: "USA",
    source: "https://travel.state.gov",
    visaType: "F-1 student visa",
    funds: "SEVIS-registered I-20 + proof of funds for the first year and evidence for subsequent years.",
    risks: "Failure to show non-immigrant intent / home ties; funding not credible; weak interview answers.",
    notes: "Pay SEVIS fee, complete DS-160, then interview. Interview preparation matters more here than almost anywhere.",
    verified: "2026-02-14"
  },
  {
    id: "kb-uk",
    country: "United Kingdom",
    source: "https://www.gov.uk/student-visa",
    visaType: "Student visa (points-based)",
    funds: "CAS from a licensed sponsor + funds for tuition and living held for 28 consecutive days.",
    risks: "28-day funds rule broken; CAS issues; incomplete credibility interview.",
    notes: "IHS surcharge payable. Funds must be held for the full 28-day period ending within 31 days of applying.",
    verified: "2026-02-18"
  }
];

/**
 * Seed initial Country Knowledge Base if collection is empty
 */
export async function seedInitialKbIfEmpty() {
  try {
    const collRef = collection(db, KB_COLL);
    const snapshot = await getDocs(collRef);
    if (snapshot.empty) {
      console.log('Seeding initial country guide knowledge base into Firestore...');
      const batch = writeBatch(db);
      INITIAL_COUNTRY_GUIDE.forEach((c) => {
        const docRef = doc(db, KB_COLL, c.id);
        batch.set(docRef, c);
      });
      await batch.commit();
      console.log('Country guide successfully seeded.');
      return true;
    }
    return false;
  } catch (error) {
    console.warn('Could not auto-seed KB (check Firestore permissions / rules):', error.message);
    return false;
  }
}

/**
 * Subscribe to real-time updates for students collection
 */
export function subscribeToStudents(onUpdate, onError) {
  const collRef = collection(db, STUDENTS_COLL);
  return onSnapshot(
    collRef,
    (snapshot) => {
      const studentsMap = {};
      snapshot.forEach((docSnap) => {
        studentsMap[docSnap.id] = { id: docSnap.id, ...docSnap.data() };
      });
      onUpdate(studentsMap);
    },
    (err) => {
      console.warn('Firestore students listener warning:', err.message);
      if (onError) onError(err);
    }
  );
}

/**
 * Fetch all students once
 */
export async function getStudentsOnce() {
  try {
    const collRef = collection(db, STUDENTS_COLL);
    const snapshot = await getDocs(collRef);
    const studentsMap = {};
    snapshot.forEach((docSnap) => {
      studentsMap[docSnap.id] = { id: docSnap.id, ...docSnap.data() };
    });
    return { data: studentsMap, success: true };
  } catch (error) {
    return { success: false, error: error.message, data: {} };
  }
}

/**
 * Save or update a single student case in Firestore (Atomic row update)
 */
export async function saveStudentDoc(student) {
  try {
    const docRef = doc(db, STUDENTS_COLL, student.id);
    const dataToSave = {
      ...student,
      updatedAt: new Date().toISOString()
    };
    await setDoc(docRef, dataToSave, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Error saving student doc:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete a student case from Firestore
 */
export async function deleteStudentDoc(studentId) {
  try {
    const docRef = doc(db, STUDENTS_COLL, studentId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting student doc:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Subscribe to real-time updates for Knowledge Base country guide
 */
export function subscribeToKb(onUpdate, onError) {
  const collRef = collection(db, KB_COLL);
  return onSnapshot(
    collRef,
    (snapshot) => {
      const kbList = [];
      snapshot.forEach((docSnap) => {
        kbList.push({ id: docSnap.id, ...docSnap.data() });
      });
      onUpdate(kbList);
    },
    (err) => {
      console.warn('Firestore KB listener warning:', err.message);
      if (onError) onError(err);
    }
  );
}

/**
 * Save or update Knowledge Base country entry
 */
export async function saveKbItemDoc(item) {
  try {
    const id = item.id || `kb-${item.country.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const docRef = doc(db, KB_COLL, id);
    await setDoc(docRef, { ...item, id }, { merge: true });
    return { success: true, id };
  } catch (error) {
    console.error('Error saving KB item:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete Knowledge Base country entry
 */
export async function deleteKbItemDoc(itemId) {
  try {
    const docRef = doc(db, KB_COLL, itemId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting KB item:', error);
    return { success: false, error: error.message };
  }
}
