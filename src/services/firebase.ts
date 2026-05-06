import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, where, onSnapshot, doc, getDocs, updateDoc, addDoc, serverTimestamp, deleteDoc, setDoc, getDoc, limit, orderBy } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import type { LiveBus, Ticket, Sale, TicketType, UserProfile, SiteSettings, Route, UserRole } from "@/data/mockData.ts";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export const subscribeToMovingBuses = (
  onUpdate: (buses: LiveBus[]) => void
) => {
  const busesRef = collection(db, "buses");
  const q = query(busesRef, where("isMoving", "==", true));

  return onSnapshot(q, (snapshot) => {
    const buses: LiveBus[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        routeId: data.routeId,
        routeNumber: data.routeNumber,
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
        speedKmh: data.speedKmh,
        nextStopAr: data.nextStopAr,
        nextStopFr: data.nextStopFr,
        etaMin: data.etaMin,
        occupancy: data.occupancy,
        segmentIndex: data.segmentIndex,
        direction: data.direction,
      };
    });
    onUpdate(buses);
  });
};

export const subscribeToAllBuses = (
  onUpdate: (buses: LiveBus[]) => void
) => {
  const busesRef = collection(db, "buses");

  return onSnapshot(busesRef, (snapshot) => {
    const buses: LiveBus[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        routeId: data.routeId,
        routeNumber: data.routeNumber,
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
        speedKmh: data.speedKmh,
        nextStopAr: data.nextStopAr,
        nextStopFr: data.nextStopFr,
        etaMin: data.etaMin,
        occupancy: data.occupancy,
        segmentIndex: data.segmentIndex,
        direction: data.direction,
      };
    });
    onUpdate(buses);
  });
};

export const updateBus = async (busId: string, data: Partial<LiveBus>) => {
  const busRef = doc(db, "buses", busId);
  await updateDoc(busRef, data);
};

export const purchaseTicket = async (
  userId: string,
  type: TicketType,
  routeId?: string,
  routeNumber?: string,
  prices?: {
    single?: number;
    monthly?: number;
    student?: number;
  }
) => {
  let price: number;
  if (type === "single") price = prices?.single ?? 1;
  else if (type === "student") price = prices?.student ?? 20;
  else price = prices?.monthly ?? 30;
  const purchaseDate = new Date();
  const validUntil = type === "single" 
    ? new Date(purchaseDate.getTime() + 24 * 60 * 60 * 1000) 
    : new Date(purchaseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  const ticketData = {
    userId,
    type,
    price,
    routeId: routeId || null,
    routeNumber: routeNumber || null,
    purchaseDate: serverTimestamp(),
    validUntil,
    isUsed: false,
  };

  const ticketRef = await addDoc(collection(db, "tickets"), ticketData);
  
  const saleData = {
    userId,
    ticketId: ticketRef.id,
    type,
    price,
    purchaseDate: serverTimestamp(),
  };
  await addDoc(collection(db, "sales"), saleData);

  return { ticketId: ticketRef.id, ...ticketData };
};

export const scanToPay = async (
  userId: string,
  busId: string,
  price: number
) => {
  const userRef = doc(db, "users", userId);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    throw new Error("User not found");
  }

  const userData = userDoc.data();
  if ((userData.mobileBalance || 0) < price) {
    throw new Error("Insufficient mobile balance");
  }

  const purchaseDate = new Date();
  const validUntil = new Date(purchaseDate.getTime() + 24 * 60 * 60 * 1000);

  const ticketData = {
    userId,
    type: "single" as TicketType,
    price,
    busId,
    purchaseDate: serverTimestamp(),
    validUntil,
    isUsed: false,
  };

  const ticketRef = await addDoc(collection(db, "tickets"), ticketData);
  
  await updateDoc(userRef, {
    mobileBalance: (userData.mobileBalance || 0) - price,
    updatedAt: serverTimestamp()
  });

  const saleData = {
    userId,
    ticketId: ticketRef.id,
    type: "single" as TicketType,
    price,
    purchaseDate: serverTimestamp(),
  };
  await addDoc(collection(db, "sales"), saleData);

  return { ticketId: ticketRef.id, ...ticketData };
};

export const subscribeToUserTickets = (
  userId: string,
  onUpdate: (tickets: Ticket[]) => void
) => {
  const q = query(collection(db, "tickets"), where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const tickets: Ticket[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        type: data.type,
        price: data.price,
        routeId: data.routeId,
        routeNumber: data.routeNumber,
        purchaseDate: data.purchaseDate?.toDate() || new Date(),
        validUntil: data.validUntil,
        isUsed: data.isUsed,
        usedDate: data.usedDate?.toDate(),
      };
    });
    onUpdate(tickets);
  });
};

export const getAllSales = async (limitCount: number = 20): Promise<Sale[]> => {
  const salesRef = collection(db, "sales");
  const q = query(salesRef, orderBy("purchaseDate", "desc"), limit(limitCount));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      userId: data.userId,
      ticketId: data.ticketId,
      type: data.type,
      price: data.price,
      purchaseDate: data.purchaseDate?.toDate() || new Date(),
      soldBy: data.soldBy,
    };
  });
};

export const subscribeToAllSales = (
  onUpdate: (sales: Sale[]) => void
) => {
  return onSnapshot(collection(db, "sales"), (snapshot) => {
    const sales: Sale[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        ticketId: data.ticketId,
        type: data.type,
        price: data.price,
        purchaseDate: data.purchaseDate?.toDate() || new Date(),
      };
    });
    onUpdate(sales);
  });
};

export const useTicket = async (ticketId: string) => {
  const ticketRef = doc(db, "tickets", ticketId);
  await updateDoc(ticketRef, {
    isUsed: true,
    usedDate: serverTimestamp(),
  });
};

export const createOrUpdateUserProfile = async (
  userId: string,
  data: Partial<UserProfile>
) => {
  const userRef = doc(db, "users", userId);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(userRef, {
      id: userId,
      role: "user" as UserRole,
      mobileBalance: 50,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ...data,
    });
  }
};

export const subscribeToUserProfile = (
  userId: string,
  onUpdate: (profile: UserProfile | null) => void,
  onError?: (error: Error) => void
) => {
  const userRef = doc(db, "users", userId);
  return onSnapshot(userRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      onUpdate({
        id: snapshot.id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: data.role,
        mobileBalance: data.mobileBalance || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      });
    } else {
      onUpdate(null);
    }
  }, (error) => {
    console.error("User profile subscription error:", error);
    if (onError) {
      onError(error);
    }
  });
};

export const getSiteSettings = async (): Promise<SiteSettings | null> => {
  const settingsRef = doc(db, "settings", "site");
  const snapshot = await getDoc(settingsRef);
  
  if (snapshot.exists()) {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      appName: data.appName,
      theme: data.theme,
      devoEnabled: data.devoEnabled,
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      singleTicketPrice: data.singleTicketPrice ?? 1,
      monthlySubscriptionPrice: data.monthlySubscriptionPrice ?? 30,
      studentSubscriptionPrice: data.studentSubscriptionPrice ?? 20,
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  }
  return null;
};

export const subscribeToSiteSettings = (
  onUpdate: (settings: SiteSettings | null) => void,
  onError?: (error: Error) => void
) => {
  const settingsRef = doc(db, "settings", "site");
  return onSnapshot(settingsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      onUpdate({
        id: snapshot.id,
        appName: data.appName,
        theme: data.theme,
        devoEnabled: data.devoEnabled,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        singleTicketPrice: data.singleTicketPrice ?? 1,
        monthlySubscriptionPrice: data.monthlySubscriptionPrice ?? 30,
        studentSubscriptionPrice: data.studentSubscriptionPrice ?? 20,
        updatedAt: data.updatedAt?.toDate() || new Date(),
      });
    } else {
      onUpdate(null);
    }
  }, (error) => {
    console.error("Site settings subscription error:", error);
    if (onError) {
      onError(error);
    }
  });
};

export const updateSiteSettings = async (data: Partial<SiteSettings>) => {
  const settingsRef = doc(db, "settings", "site");
  await setDoc(settingsRef, {
    ...data,
    updatedAt: serverTimestamp(),
  }, { merge: true });
};

export const getAllRoutes = async (limitCount: number = 20): Promise<Route[]> => {
  const routesRef = collection(db, "routes");
  const q = query(routesRef, limit(limitCount));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      number: data.number,
      nameAr: data.nameAr,
      nameFr: data.nameFr,
      color: data.color,
      fromAr: data.fromAr,
      fromFr: data.fromFr,
      toAr: data.toAr,
      toFr: data.toFr,
      frequencyMin: data.frequencyMin,
      activeBuses: data.activeBuses,
      isInterCity: data.isInterCity,
      isActive: data.isActive ?? true,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  });
};

export const subscribeToAllRoutes = (
  onUpdate: (routes: Route[]) => void
) => {
  return onSnapshot(collection(db, "routes"), (snapshot) => {
    const routes: Route[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        number: data.number,
        nameAr: data.nameAr,
        nameFr: data.nameFr,
        color: data.color,
        fromAr: data.fromAr,
        fromFr: data.fromFr,
        toAr: data.toAr,
        toFr: data.toFr,
        frequencyMin: data.frequencyMin,
        activeBuses: data.activeBuses,
        isInterCity: data.isInterCity,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    });
    onUpdate(routes);
  });
};

export const addRoute = async (route: Omit<Route, "id" | "createdAt" | "updatedAt">) => {
  const routeData = {
    ...route,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, "routes"), routeData);
  return docRef.id;
};

export const updateRoute = async (routeId: string, data: Partial<Route>) => {
  const routeRef = doc(db, "routes", routeId);
  await updateDoc(routeRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteRoute = async (routeId: string) => {
  await deleteDoc(doc(db, "routes", routeId));
};

export const issueTicket = async (
  userId: string,
  type: TicketType,
  adminId: string,
  routeId?: string,
  routeNumber?: string,
  prices?: {
    single?: number;
    monthly?: number;
    student?: number;
  }
) => {
  let price: number;
  if (type === "single") price = prices?.single ?? 1;
  else if (type === "student") price = prices?.student ?? 20;
  else price = prices?.monthly ?? 30;
  const purchaseDate = new Date();
  const validUntil = type === "single" 
    ? new Date(purchaseDate.getTime() + 24 * 60 * 60 * 1000) 
    : new Date(purchaseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  const ticketData = {
    userId,
    type,
    price,
    routeId: routeId || null,
    routeNumber: routeNumber || null,
    purchaseDate: serverTimestamp(),
    validUntil,
    isUsed: false,
    issuedBy: adminId,
  };

  const ticketRef = await addDoc(collection(db, "tickets"), ticketData);
  
  const saleData = {
    userId,
    ticketId: ticketRef.id,
    type,
    price,
    purchaseDate: serverTimestamp(),
    soldBy: adminId,
  };
  await addDoc(collection(db, "sales"), saleData);

  return { ticketId: ticketRef.id, ...ticketData };
};

export { db, auth };
