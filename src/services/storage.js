import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { profileConfig } from "../config/profile.js";
import { auth, db } from "./firebase.js";

const themes = {
  velvet: {
    id: "velvet",
    name: "Velvet Glow",
    primary: "#c6bfff",
    primaryStrong: "#6c5ce7",
    secondary: "#65d9ff",
    accent: "#ffb77d",
    background: "#13121b",
  },
  neon: {
    id: "neon",
    name: "Creator Neon",
    primary: "#f0abfc",
    primaryStrong: "#d946ef",
    secondary: "#22d3ee",
    accent: "#facc15",
    background: "#111018",
  },
  studio: {
    id: "studio",
    name: "Deep Studio",
    primary: "#d0bcff",
    primaryStrong: "#5847d2",
    secondary: "#ffb77d",
    accent: "#65d9ff",
    background: "#0f1118",
  },
  canvas: {
    id: "canvas",
    name: "Clean Canvas",
    primary: "#111827",
    primaryStrong: "#2563eb",
    secondary: "#14b8a6",
    accent: "#f59e0b",
    background: "#f8fafc",
  },
};

const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_]{3,24}$/;
const phonePattern = /^\+?[0-9\s().-]{7,20}$/;

function sanitizeText(value) {
  return String(value ?? "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
}

function sanitizeLongText(value) {
  return sanitizeText(value).slice(0, 240);
}

function normalizeEmail(value) {
  return sanitizeText(value).toLowerCase();
}

function normalizeUsername(value) {
  return sanitizeText(value).toLowerCase();
}

function isStrongPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function normalizeSafeUrl(value) {
  const raw = sanitizeText(value);
  if (!raw) return "";

  if (emailPattern.test(raw)) {
    return `mailto:${raw.toLowerCase()}`;
  }

  if (phonePattern.test(raw) && raw.replace(/\D/g, "").length >= 7) {
    return `tel:${raw.replace(/[^\d+]/g, "")}`;
  }

  if (/^wa\.me\//i.test(raw) || /^api\.whatsapp\.com\//i.test(raw)) {
    return `https://${raw}`;
  }

  try {
    const url = new URL(raw);
    const protocol = url.protocol.toLowerCase();

    if (protocol === "https:") {
      return url.toString();
    }

    if (protocol === "mailto:") {
      const email = url.pathname || raw.replace(/^mailto:/i, "");
      if (!emailPattern.test(email)) return "";
      return `mailto:${email.toLowerCase()}`;
    }

    if (protocol === "tel:") {
      const phone = raw.replace(/^tel:/i, "");
      if (!phonePattern.test(phone)) return "";
      return `tel:${phone.replace(/[^\d+]/g, "")}`;
    }

    if (protocol === "whatsapp:" && raw.startsWith("whatsapp://send")) {
      return raw;
    }
  } catch {
    return "";
  }

  return "";
}

function assertSafeUrl(value) {
  const normalized = normalizeSafeUrl(value);
  if (!normalized) {
    throw new Error("Invalid URL. Use https://, mailto:, tel:, or a WhatsApp link.");
  }
  return normalized;
}

function sanitizeProfile(profile) {
  return {
    ...profile,
    name: sanitizeText(profile.name).slice(0, 80) || "Lalit Shinde",
    verified: Boolean(profile.verified ?? true),
    bio: sanitizeLongText(profile.bio) || "AI Creator | YouTube Tutorials | Tech Content",
    avatar: normalizeSafeUrl(profile.avatar) || "/assets/lalit-profile.svg",
    socials: (profile.socials || []).map((social) => ({
      ...social,
      label: sanitizeText(social.label).slice(0, 40),
      icon: sanitizeText(social.icon).slice(0, 40),
      url: normalizeSafeUrl(social.url) || "#",
    })),
    latestVideo: {
      ...(profile.latestVideo || {}),
      eyebrow: sanitizeText(profile.latestVideo?.eyebrow || "Latest Video").slice(0, 40),
      title: sanitizeText(profile.latestVideo?.title || "").slice(0, 120),
      thumbnail: normalizeSafeUrl(profile.latestVideo?.thumbnail || "") || "/assets/video-thumbnail.svg",
      url: normalizeSafeUrl(profile.latestVideo?.url || "") || "",
    },
    footer: {
      ...(profile.footer || {}),
      copyright: sanitizeText(profile.footer?.copyright || "").slice(0, 120),
    },
    updatedAt: sanitizeText(profile.updatedAt || now()),
  };
}

function sanitizeLink(link, index = 0) {
  return {
    ...link,
    id: sanitizeText(link.id || uid("link")),
    title: sanitizeText(link.title).slice(0, 80),
    icon: sanitizeText(link.icon || "Link2").slice(0, 40),
    url: assertSafeUrl(link.url),
    active: Boolean(link.active),
    featured: Boolean(link.featured),
    order: Number.isFinite(link.order) ? link.order : index,
    createdAt: sanitizeText(link.createdAt || now()),
    updatedAt: sanitizeText(link.updatedAt || now()),
  };
}

function sanitizeAppearance(appearance) {
  return {
    ...appearance,
    themeId: themes[appearance.themeId] ? appearance.themeId : "velvet",
    buttonStyle: ["glass", "solid", "wire", "soft"].includes(appearance.buttonStyle) ? appearance.buttonStyle : "glass",
    cardOpacity: Math.max(35, Math.min(85, Number(appearance.cardOpacity) || 54)),
    profileLayout: ["center", "compact"].includes(appearance.profileLayout) ? appearance.profileLayout : "center",
    customCssNote: sanitizeLongText(appearance.customCssNote || ""),
    themes,
    updatedAt: sanitizeText(appearance.updatedAt || now()),
  };
}

function sanitizeAnalytics(analytics) {
  return {
    totalViews: Math.max(0, Number(analytics?.totalViews) || 0),
    linkClicks: analytics?.linkClicks || {},
    events: Array.isArray(analytics?.events) ? analytics.events.slice(0, 200) : [],
    lastViewedAt: analytics?.lastViewedAt || null,
  };
}

function sanitizeQrSettings(qrSettings) {
  return {
    ...qrSettings,
    profileUrl: normalizeSafeUrl(qrSettings.profileUrl) || window.location.origin,
    foreground: /^#[0-9a-f]{6}$/i.test(qrSettings.foreground) ? qrSettings.foreground : "#13121b",
    background: /^#[0-9a-f]{6}$/i.test(qrSettings.background) ? qrSettings.background : "#ffffff",
    margin: Math.max(0, Math.min(8, Number(qrSettings.margin) || 2)),
    width: Math.max(180, Math.min(420, Number(qrSettings.width) || 280)),
    updatedAt: sanitizeText(qrSettings.updatedAt || now()),
  };
}

function requiredDefaults() {
  const links = profileConfig.links.map((link, index) => ({
    id: uid("link"),
    title: link.title,
    icon: link.icon,
    url: link.url,
    active: true,
    featured: Boolean(link.featured),
    order: index,
    createdAt: now(),
    updatedAt: now(),
  }));

  return {
    currentUser: null,
    ownerId: null,
    profile: sanitizeProfile({
      ...profileConfig.profile,
      socials: profileConfig.socials,
      latestVideo: profileConfig.latestVideo,
      footer: profileConfig.footer,
      updatedAt: now(),
    }),
    links,
    analytics: {
      totalViews: 0,
      linkClicks: {},
      events: [],
      lastViewedAt: null,
    },
    appearance: {
      themeId: "velvet",
      buttonStyle: "glass",
      cardOpacity: 54,
      profileLayout: "center",
      customCssNote: "",
      themes,
      updatedAt: now(),
    },
    qrSettings: {
      profileUrl: window.location.origin,
      foreground: "#13121b",
      background: "#ffffff",
      margin: 2,
      width: 280,
      updatedAt: now(),
    },
  };
}

let appData = requiredDefaults();

function authUserOnce() {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      () => {
        unsubscribe();
        resolve(null);
      }
    );
  });
}

function userSummary(firebaseUser, userDoc = {}) {
  return {
    id: firebaseUser.uid,
    name: sanitizeText(userDoc.name || firebaseUser.displayName || "Lalit Shinde"),
    username: normalizeUsername(userDoc.username || ""),
    email: normalizeEmail(userDoc.email || firebaseUser.email || ""),
  };
}

async function getDocData(path, fallback) {
  const snapshot = await getDoc(doc(db, ...path));
  return snapshot.exists() ? snapshot.data() : fallback;
}

async function writeDefaultDocuments(firebaseUser, userDoc = {}) {
  const defaults = requiredDefaults();
  const userRef = doc(db, "users", firebaseUser.uid);
  const userSnap = await getDoc(userRef);
  const profileSnap = await getDoc(doc(db, "profiles", firebaseUser.uid));
  const analyticsSnap = await getDoc(doc(db, "analytics", firebaseUser.uid));
  const appearanceSnap = await getDoc(doc(db, "appearance", firebaseUser.uid));
  const qrSnap = await getDoc(doc(db, "qrSettings", firebaseUser.uid));
  const linksSnap = await getDocs(collection(db, "links", firebaseUser.uid, "items"));

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      name: sanitizeText(userDoc.name || firebaseUser.displayName || "Lalit Shinde"),
      username: normalizeUsername(userDoc.username || ""),
      email: normalizeEmail(firebaseUser.email || userDoc.email || ""),
      createdAt: now(),
      updatedAt: now(),
    });
  }

  if (!profileSnap.exists()) {
    await setDoc(doc(db, "profiles", firebaseUser.uid), {
      ...defaults.profile,
      name: sanitizeText(userDoc.name || firebaseUser.displayName || defaults.profile.name),
      updatedAt: now(),
    });
  }
  if (!analyticsSnap.exists()) await setDoc(doc(db, "analytics", firebaseUser.uid), defaults.analytics);
  if (!appearanceSnap.exists()) await setDoc(doc(db, "appearance", firebaseUser.uid), defaults.appearance);
  if (!qrSnap.exists()) await setDoc(doc(db, "qrSettings", firebaseUser.uid), defaults.qrSettings);

  if (linksSnap.empty) {
    const batch = writeBatch(db);
    defaults.links.forEach((link, index) => {
      const cleanLink = sanitizeLink({ ...link, order: index }, index);
      batch.set(doc(db, "links", firebaseUser.uid, "items", cleanLink.id), cleanLink);
    });
    await batch.commit();
  }
}

async function loadUserData(firebaseUser) {
  await writeDefaultDocuments(firebaseUser);
  const userDoc = await getDocData(["users", firebaseUser.uid], {});
  const profile = await getDocData(["profiles", firebaseUser.uid], requiredDefaults().profile);
  const analytics = await getDocData(["analytics", firebaseUser.uid], requiredDefaults().analytics);
  const appearance = await getDocData(["appearance", firebaseUser.uid], requiredDefaults().appearance);
  const qrSettings = await getDocData(["qrSettings", firebaseUser.uid], requiredDefaults().qrSettings);
  const linksSnapshot = await getDocs(collection(db, "links", firebaseUser.uid, "items"));
  const links = linksSnapshot.docs
    .map((item, index) => {
      try {
        return sanitizeLink({ id: item.id, ...item.data() }, index);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.order - b.order);

  appData = {
    ...requiredDefaults(),
    ownerId: firebaseUser.uid,
    currentUser: userSummary(firebaseUser, userDoc),
    profile: sanitizeProfile(profile),
    links,
    analytics: sanitizeAnalytics(analytics),
    appearance: sanitizeAppearance(appearance),
    qrSettings: sanitizeQrSettings(qrSettings),
  };

  return appData;
}

async function loadPublicData() {
  try {
    const site = await getDocData(["site", "main"], null);
    if (!site?.ownerId) {
      appData = requiredDefaults();
      return appData;
    }

    const ownerId = sanitizeText(site.ownerId);
    const profile = await getDocData(["profiles", ownerId], requiredDefaults().profile);
    const appearance = await getDocData(["appearance", ownerId], requiredDefaults().appearance);
    const qrSettings = await getDocData(["qrSettings", ownerId], requiredDefaults().qrSettings);
    const linksSnapshot = await getDocs(collection(db, "links", ownerId, "items"));
    const links = linksSnapshot.docs
      .map((item, index) => {
        try {
          return sanitizeLink({ id: item.id, ...item.data() }, index);
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => a.order - b.order);

    appData = {
      ...requiredDefaults(),
      ownerId,
      currentUser: null,
      profile: sanitizeProfile(profile),
      links,
      analytics: requiredDefaults().analytics,
      appearance: sanitizeAppearance(appearance),
      qrSettings: sanitizeQrSettings(qrSettings),
    };

    return appData;
  } catch (error) {
    if (error?.code !== "permission-denied") throw error;
    appData = requiredDefaults();
    return appData;
  }
}

function currentOwnerId() {
  return appData.currentUser?.id || appData.ownerId;
}

function firebaseAuthErrorMessage(error) {
  const code = error?.code || "";
  if (code === "permission-denied" || error?.message?.includes("Missing or insufficient permissions")) {
    return "Firestore rules are blocking this action. Publish the firestore.rules file in Firebase Console, then refresh.";
  }
  if (code === "auth/email-already-in-use") return "This email is already registered.";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password.";
  }
  if (code === "auth/weak-password") return "Weak password. Use 8+ chars with uppercase, lowercase, number, and symbol.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please wait a moment and try again.";
  return error?.message || "Something went wrong.";
}

export const storage = {
  async initialize() {
    const firebaseUser = await authUserOnce();
    if (!firebaseUser) return loadPublicData();
    try {
      return await loadUserData(firebaseUser);
    } catch (error) {
      if (error?.code === "permission-denied" || error?.message?.includes("Missing or insufficient permissions")) {
        await signOut(auth).catch(() => {});
        return loadPublicData();
      }
      throw error;
    }
  },
  getAppData() {
    return appData;
  },
  async setResource(name, value) {
    const ownerId = currentOwnerId();
    if (!ownerId) throw new Error("Please login first.");

    if (name === "profile") {
      const clean = sanitizeProfile(value);
      await setDoc(doc(db, "profiles", ownerId), clean, { merge: true });
      appData = { ...appData, profile: clean };
      return clean;
    }

    if (name === "links") {
      const cleanLinks = value.map((link, index) => sanitizeLink({ ...link, order: index }, index));
      const batch = writeBatch(db);
      const current = await getDocs(collection(db, "links", ownerId, "items"));
      const nextIds = new Set(cleanLinks.map((link) => link.id));

      current.docs.forEach((item) => {
        if (!nextIds.has(item.id)) batch.delete(doc(db, "links", ownerId, "items", item.id));
      });
      cleanLinks.forEach((link) => batch.set(doc(db, "links", ownerId, "items", link.id), link));

      await batch.commit();
      appData = { ...appData, links: cleanLinks };
      return cleanLinks;
    }

    if (name === "appearance") {
      const clean = sanitizeAppearance(value);
      await setDoc(doc(db, "appearance", ownerId), clean, { merge: true });
      appData = { ...appData, appearance: clean };
      return clean;
    }

    if (name === "qrSettings") {
      const clean = sanitizeQrSettings(value);
      await setDoc(doc(db, "qrSettings", ownerId), clean, { merge: true });
      appData = { ...appData, qrSettings: clean };
      return clean;
    }

    throw new Error("Unknown resource.");
  },
  async signup({ name, username, email, password }) {
    const cleanName = sanitizeText(name).slice(0, 80);
    const normalizedUsername = normalizeUsername(username);
    const normalizedEmail = normalizeEmail(email);

    if (cleanName.length < 2) throw new Error("Please enter your name.");
    if (!usernamePattern.test(normalizedUsername)) {
      throw new Error("Username must be 3-24 characters and use only letters, numbers, or underscore.");
    }
    if (!emailPattern.test(normalizedEmail)) throw new Error("Please enter a valid email address.");
    if (!isStrongPassword(password)) {
      throw new Error("Weak password. Use 8+ chars with uppercase, lowercase, number, and symbol.");
    }
    let credential;
    try {
      credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      await runTransaction(db, async (transaction) => {
        const usernameRef = doc(db, "usernames", normalizedUsername);
        const usernameSnap = await transaction.get(usernameRef);
        if (usernameSnap.exists()) throw new Error("username-taken");
        transaction.set(usernameRef, {
          uid: credential.user.uid,
          username: normalizedUsername,
          createdAt: now(),
        });
      });
      await updateFirebaseProfile(credential.user, { displayName: cleanName });
      await writeDefaultDocuments(credential.user, { name: cleanName, username: normalizedUsername, email: normalizedEmail });
      await setDoc(
        doc(db, "users", credential.user.uid),
        { name: cleanName, username: normalizedUsername, email: normalizedEmail, updatedAt: now() },
        { merge: true }
      );
      await setDoc(doc(db, "site", "main"), {
        ownerId: credential.user.uid,
        username: normalizedUsername,
        updatedAt: now(),
      });
      return loadUserData(credential.user);
    } catch (error) {
      if (error?.message === "username-taken") {
        if (credential?.user) await deleteUser(credential.user).catch(() => {});
        await signOut(auth).catch(() => {});
        throw new Error("This username is already taken.");
      }
      if (credential?.user && (error?.code === "permission-denied" || error?.message?.includes("Missing or insufficient permissions"))) {
        await deleteUser(credential.user).catch(() => {});
        await signOut(auth).catch(() => {});
      }
      throw new Error(firebaseAuthErrorMessage(error));
    }
  },
  async login({ email, password }) {
    const normalizedEmail = normalizeEmail(email);
    if (!emailPattern.test(normalizedEmail)) throw new Error("Please enter a valid email address.");
    if (!password) throw new Error("Please enter your password.");

    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      return loadUserData(credential.user);
    } catch (error) {
      throw new Error(firebaseAuthErrorMessage(error));
    }
  },
  async logout() {
    await signOut(auth);
    return loadPublicData();
  },
  async recordView() {
    const ownerId = currentOwnerId();
    if (!ownerId) return;
    const analytics = sanitizeAnalytics(appData.analytics);
    const next = {
      ...analytics,
      totalViews: analytics.totalViews + 1,
      lastViewedAt: now(),
      events: [{ type: "view", createdAt: now() }, ...analytics.events].slice(0, 200),
    };
    await setDoc(doc(db, "analytics", ownerId), next, { merge: true });
    appData = { ...appData, analytics: next };
  },
  async recordLinkClick(link) {
    const ownerId = currentOwnerId();
    if (!ownerId) return;
    const analytics = sanitizeAnalytics(appData.analytics);
    const next = {
      ...analytics,
      linkClicks: {
        ...analytics.linkClicks,
        [link.id]: (analytics.linkClicks[link.id] || 0) + 1,
      },
      events: [{ type: "click", linkId: link.id, title: link.title, createdAt: now() }, ...analytics.events].slice(0, 200),
    };
    await setDoc(doc(db, "analytics", ownerId), next, { merge: true });
    appData = { ...appData, analytics: next };
  },
};

export const security = {
  sanitizeText,
  sanitizeLongText,
  normalizeSafeUrl,
  assertSafeUrl,
  emailPattern,
  usernamePattern,
  isStrongPassword,
};
