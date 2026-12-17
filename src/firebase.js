import { initializeApp } from "firebase/app";
import {
    getFirestore,
    initializeFirestore,
    doc,
    getDoc,
    setDoc,
    deleteDoc,
    collection,
    query,
    where,
    getDocs,
    serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

/* =========================================================
   FIREBASE CONFIG
   ========================================================= */

const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const validEnvApiKey =
    typeof envApiKey === "string" && envApiKey.trim().startsWith("AIza")
        ? envApiKey.trim()
        : null;

const firebaseConfig = {
    apiKey: validEnvApiKey || "AIzaSyDRsYErchS7fa53_sM3qkxQy9v-d6FqT5k",
    authDomain: "cgskendraa.firebaseapp.com",
    projectId: "cgskendraa",
    storageBucket: "cgskendraa.firebasestorage.app",
    messagingSenderId: "186359422429",
    appId: "1:186359422429:web:6891ec21f40a4b5afeaa34",
    measurementId: "G-4PDN6PQE7T"
};

export const OWNER_EMAIL = "rakeshbhardwajtech@gmail.com";
export const OWNER_NAME = "Rakesh Bhardwaj";

export function isOwnerEmail(email) {
    return typeof email === "string" && email.trim().toLowerCase() === OWNER_EMAIL;
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

let firestoreInstance;
try {
    firestoreInstance = initializeFirestore(app, {
        experimentalForceLongPolling: true
    });
} catch {
    firestoreInstance = getFirestore(app);
}

export const db = firestoreInstance;
export const auth = getAuth(app);
export let analytics = null;

export function isFirestoreUnavailable(error) {
    const code = error?.code || "";
    const message = error?.message || "";
    return (
        code === "unavailable" ||
        code === "permission-denied" ||
        code === "failed-precondition" ||
        /offline|unavailable|permission/i.test(message)
    );
}

export async function safeGetDoc(docRef) {
    try {
        return await getDoc(docRef);
    } catch (error) {
        if (isFirestoreUnavailable(error)) {
            return null;
        }
        throw error;
    }
}

export async function ensureUserDocument(user, options = {}) {
    if (!user?.uid) return null;

    const { fallbackName, createIfMissing = false } = options;
    const owner = isOwnerEmail(user.email);
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await safeGetDoc(userDocRef);

    if (userDocSnap && userDocSnap.exists()) {
        const existing = userDocSnap.data();
        if (owner) {
            const desiredName = existing.name || user.displayName || OWNER_NAME;
            const desiredEmail = existing.email || user.email || OWNER_EMAIL;
            const needsOwnerSync =
                existing.role !== "admin" ||
                existing.owner !== true ||
                existing.name !== desiredName ||
                existing.email !== desiredEmail;

            if (needsOwnerSync) {
                try {
                    await setDoc(
                        userDocRef,
                        {
                            name: desiredName,
                            email: desiredEmail,
                            role: "admin",
                            owner: true,
                            createdAt: existing.createdAt || serverTimestamp()
                        },
                        { merge: true }
                    );
                } catch (err) {
                    console.warn("Unable to sync owner user doc:", err?.message);
                }
            }

            return {
                ...existing,
                name: desiredName,
                email: desiredEmail,
                role: "admin",
                owner: true
            };
        }

        return existing;
    }

    // Check if an admin pre-created a matching user doc by email in Firestore
    let preCreatedData = null;
    let preCreatedDocId = null;
    if (user.email) {
        try {
            const q = query(
                collection(db, "users"),
                where("email", "==", user.email.trim().toLowerCase())
            );
            const snap = await getDocs(q);
            if (!snap.empty) {
                preCreatedDocId = snap.docs[0].id;
                preCreatedData = snap.docs[0].data();
            }
        } catch {
            preCreatedData = null;
        }
    }

    if (owner) {
        const ownerPayload = {
            name: fallbackName || preCreatedData?.name || user.displayName || OWNER_NAME,
            email: user.email || OWNER_EMAIL,
            role: "admin",
            owner: true,
            createdAt: preCreatedData?.createdAt || serverTimestamp()
        };
        try {
            await setDoc(userDocRef, ownerPayload, { merge: true });
            if (preCreatedDocId && preCreatedDocId !== user.uid) {
                await deleteDoc(doc(db, "users", preCreatedDocId));
            }
        } catch (err) {
            console.warn("Unable to create owner user doc:", err?.message);
        }
        return ownerPayload;
    }

    if (createIfMissing || preCreatedData) {
        const userPayload = {
            name: fallbackName || preCreatedData?.name || user.displayName || "User",
            email: user.email || "",
            role: preCreatedData?.role || "user",
            owner: Boolean(preCreatedData?.owner),
            createdAt: preCreatedData?.createdAt || serverTimestamp()
        };
        try {
            await setDoc(userDocRef, userPayload, { merge: true });
            if (preCreatedDocId && preCreatedDocId !== user.uid) {
                await deleteDoc(doc(db, "users", preCreatedDocId));
            }
        } catch (err) {
            console.warn("Unable to create user doc:", err?.message);
        }
        return userPayload;
    }

    return null;
}

if (typeof window !== "undefined") {
    isSupported()
        .then((supported) => {
            if (supported) {
                analytics = getAnalytics(app);
            }
        })
        .catch(() => {
            analytics = null;
        });
}
