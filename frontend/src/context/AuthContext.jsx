
import { createContext, useContext, useEffect, useState } from "react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, googleProvider, db } from "../config/firebase";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const ADMIN_EMAIL = "admin@zara.com";

  // Register User
  const registerUser = async (name, email, password, phone = "") => {
    const res = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(res.user, {
      displayName: name,
    });

    await sendEmailVerification(res.user);

    const assignedRole =
      email.toLowerCase() === ADMIN_EMAIL
        ? "admin"
        : "customer";

    await setDoc(doc(db, "users", res.user.uid), {
      uid: res.user.uid,
      name,
      email,
      phone,
      role: assignedRole,
      createdAt: serverTimestamp(),
    });

    setUserRole(assignedRole);

    return res.user;
  };

  // Login User
  const loginUser = async (email, password) => {
    return await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
  };

  // Google Login
  const loginWithGoogle = async () => {
    const res = await signInWithPopup(auth, googleProvider);

    const userRef = doc(db, "users", res.user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const assignedRole =
        res.user.email?.toLowerCase() === ADMIN_EMAIL
          ? "admin"
          : "customer";

      await setDoc(userRef, {
        uid: res.user.uid,
        name: res.user.displayName || "Zara Client",
        email: res.user.email,
        phone: res.user.phoneNumber || "",
        role: assignedRole,
        createdAt: serverTimestamp(),
      });

      setUserRole(assignedRole);
    } else {
      setUserRole(snap.data().role);
    }

    return res.user;
  };

  // Logout
  const logoutUser = () => signOut(auth);

  // Reset Password
  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Delete Account
  const deleteAccount = async () => {
    if (!auth.currentUser) return;

    const uid = auth.currentUser.uid;

    await deleteDoc(doc(db, "users", uid));
    await deleteUser(auth.currentUser);

    setUser(null);
    setUserRole(null);
  };

  // Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        try {
          setUser(currentUser);

          if (currentUser) {
            const snap = await getDoc(
              doc(db, "users", currentUser.uid)
            );

            if (snap.exists()) {
              setUserRole(snap.data().role);
            } else {
              setUserRole("customer");
            }
          } else {
            setUserRole(null);
          }
        } catch (error) {
          console.error("Authentication Error:", error);
          setUserRole(null);
        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        loading,
        registerUser,
        loginUser,
        loginWithGoogle,
        logoutUser,
        resetPassword,
        deleteAccount,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
