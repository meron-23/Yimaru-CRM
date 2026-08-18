import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  updatePassword 
} from 'firebase/auth';
import { auth, db } from './config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { USERS_COLL } from './dbService';

export const ROLES = ["Owner", "Admin", "Admission Officer"];

/**
 * Sign in user with email and password
 */
export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const user = userCredential.user;

    // Fetch user role profile from Firestore
    let role = "Owner";
    let displayName = user.displayName || email.split('@')[0];

    try {
      const userDocRef = doc(db, USERS_COLL, user.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const data = userDoc.data();
        role = data.role || role;
        displayName = data.name || displayName;
      } else {
        // Create initial profile if missing
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          name: displayName,
          role: role,
          createdAt: new Date().toISOString()
        });
      }
    } catch (profileErr) {
      console.warn("Could not fetch/create Firestore user profile:", profileErr.message);
    }

    return { user, role, displayName, success: true };
  } catch (error) {
    console.error('Firebase auth error:', error);
    let message = error.message;
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
      message = "Invalid email or password. Please check your credentials.";
    } else if (error.code === 'auth/too-many-requests') {
      message = "Too many failed attempts. Access temporarily disabled. Please try again later.";
    }
    return { success: false, error: message };
  }
}

/**
 * Sign out current user
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Change current user password
 */
export async function changeUserPassword(newPassword) {
  try {
    if (!auth.currentUser) throw new Error('No active user logged in');
    await updatePassword(auth.currentUser, newPassword);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Register a new staff user (Owner only)
 */
export async function registerStaffUser(email, password, name, role) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const user = userCredential.user;

    const userDocRef = doc(db, USERS_COLL, user.uid);
    await setDoc(userDocRef, {
      uid: user.uid,
      email: email.trim(),
      name: name.trim(),
      role: role || "Admission Officer",
      createdAt: new Date().toISOString()
    });

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Update user display profile name
 */
export async function updateUserProfile(uid, name) {
  try {
    const userDocRef = doc(db, USERS_COLL, uid);
    await setDoc(userDocRef, { name: name.trim() }, { merge: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Listen to auth state changes in real-time
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        const userDocRef = doc(db, USERS_COLL, user.uid);
        const userDoc = await getDoc(userDocRef);
        let role = "Owner";
        let name = user.displayName || user.email.split('@')[0];
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          role = data.role || role;
          name = data.name || name;
        }
        callback({ user, role, name });
      } catch (e) {
        callback({ user, role: "Owner", name: user.email });
      }
    } else {
      callback(null);
    }
  });
}
