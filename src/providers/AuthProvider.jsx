import { useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebase.config";
import { AuthContext } from "./AuthContext";

const googleProvider = new GoogleAuthProvider();

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
    setLoading(false);
  }), []);

  const value = useMemo(() => ({
    user,
    loading,
    setLoading,
    setUser,
    createUser: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    signInUser: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signInWithGoogle: () => signInWithPopup(auth, googleProvider),
    updateUser: (name, photoURL) => updateProfile(auth.currentUser, { displayName: name, photoURL }),
    logOut: () => signOut(auth),
    logout: () => signOut(auth),
    deleteAccount: () => auth.currentUser ? deleteUser(auth.currentUser) : Promise.resolve(),
  }), [user, loading]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
