import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, Auth } from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  addDoc,
  collection,
  onSnapshot,
  DocumentData,
  QueryDocumentSnapshot,
  doc,
  query,
  where,
  orderBy,
  limit
} from 'firebase/firestore';
import { CreateSRMessage, SRNotification } from 'types/service-request';

// Firebase configuration
const firebaseConfig = {
  apiKey: `${process.env.FIREBASE_API_KEY}`,
  authDomain: `${process.env.FIREBASE_AUTH_DOMAIN}`,
  databaseURL: `${process.env.FIREBASE_DATABASE_URL}`,
  projectId: `${process.env.FIREBASE_PROJECT_ID}`,
  storageBucket: `${process.env.FIREBASE_STORAGE_BUCKET}`,
  messagingSenderId: `${process.env.FIREBASE_MESSAGING_SENDER_ID}`,
  appId: `${process.env.FIREBASE_APP_ID}`,
  measurementId: `${process.env.FIREBASE_MEASUREMENT_ID}`
};

// Initialize Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export const signInAndSubscribeToMessages = async (
  firebaseToken: string,
  groupId: string,
  onMessagesUpdate: (
    messages: Array<{
      comment: string;
      createdAt: string;
      createdBy: string;
      createdByName: string;
      createdByRole: string;
      resourceLink: string;
      thumbnailImage: string;
      resourceType: string;
      serviceRequestId: string;
    }>
  ) => void
): Promise<() => void> => {
  try {
    // Sign in using the Firebase custom token
    await signInWithCustomToken(auth, firebaseToken);

    // Reference to the messages collection
    const messagesRef = collection(db, `chat/${groupId}/messages`);

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const messages = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          comment: doc.data().comment,
          createdAt: doc.data().createdAt,
          createdBy: doc.data().createdBy,
          createdByName: doc.data().createdByName,
          createdByRole: doc.data().createdByRole,
          resourceLink: doc.data().resourceLink,
          thumbnailImage: doc.data().thumbnailImage,
          resourceType: doc.data().resourceType,
          serviceRequestId: doc.data().serviceRequestId
        }));

        // Invoke the callback with the updated messages
        onMessagesUpdate(messages);
      },
      (error) => {
        console.error('Error during subscription:', error);
      }
    );

    // Return the unsubscribe function
    return unsubscribe;
  } catch (error) {
    console.error('Error signing in or setting up subscription:', error);
    throw error; // Re-throw the error for the caller to handle
  }
};

export const signInAndSubscribeToNotifications = async (
  firebaseToken: string,
  groupId: string,
  onMessagesUpdate: (userNotifications: SRNotification[]) => void
): Promise<() => void> => {
  try {
    // Sign in using the provided Firebase token
    await signInWithCustomToken(auth, firebaseToken);

    // Reference to the Firestore collection with a query for unread notifications
    const messagesRef = query(collection(db, `Notifications/${groupId}/userNotifications`), where('isRead', '==', false));

    // Subscribe to the query and listen for updates
    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const userNotifications = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
          const data = doc.data() || {};
          const messageData = data.message || {};

          return {
            id: doc.id,
            body: data.body || null,
            channelId: data.channelId || null,
            createdAt: data.createdAt,
            isRead: data.isRead || null,
            media: data.media || null,
            description: messageData.description || null,
            title: messageData.title || null,
            srTitle: data.title || null,
            sentAt: data.sentAt,
            serviceRequestId: data.serviceRequestId || null,
            serviceRequestStatus: data.serviceRequestStatus || null,
            status: data.status || null,
            subtitle: data.subtitle || null,
            timingId: data.timingId || null,
            type: data.type || null,
            updatedAt: data.updatedAt,
            userId: data.userId || null,
            hostName: data.hostname || null
          };
        });

        onMessagesUpdate(userNotifications);
      },
      (error: any) => {
        if (error.code === 'failed-precondition') {
          console.error(
            'Firestore query requires a composite index. Please create the index via the provided Firebase Console URL in the error.'
          );
        } else {
          console.error('Error during subscription:', error);
        }
      }
    );

    // Return the unsubscribe function
    return unsubscribe;
  } catch (error) {
    console.error('Error signing in or setting up subscription:', error);
    throw error; // Re-throw the error for the caller to handle
  }
};

export const signInAndSubscribeToLastNotification = async (
  firebaseToken: string,
  groupId: string,
  onMessagesUpdate: (userNotification: SRNotification | null) => void
): Promise<() => void> => {
  try {
    await signInWithCustomToken(auth, firebaseToken);

    const messagesRef = query(
      collection(db, `Notifications/${groupId}/userNotifications`),
      where('isRead', '==', false),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const doc = snapshot.docs[0];

        if (!doc) {
          onMessagesUpdate(null);
          return;
        }

        const data = doc.data() || {};
        const messageData = data.message || {};

        const notification = {
          id: doc.id,
          body: data.body || null,
          channelId: data.channelId || null,
          createdAt: data.createdAt,
          isRead: data.isRead || null,
          media: data.media || null,
          description: messageData.description || null,
          title: messageData.title || null,
          srTitle: data.title || null,
          sentAt: data.sentAt,
          serviceRequestId: data.serviceRequestId || null,
          serviceRequestStatus: data.serviceRequestStatus || null,
          status: data.status || null,
          subtitle: data.subtitle || null,
          timingId: data.timingId || null,
          type: data.type || null,
          updatedAt: data.updatedAt,
          userId: data.userId || null,
          hostName: data.hostname || null
        };

        onMessagesUpdate(notification);
      },
      (error: any) => {
        if (error.code === 'failed-precondition') {
          console.error(
            'Firestore query requires a composite index. Please create the index via the provided Firebase Console URL in the error.'
          );
        } else {
          console.error('Error during subscription:', error);
        }
      }
    );

    return unsubscribe;
  } catch (error) {
    console.error('Error signing in or setting up subscription:', error);
    throw error;
  }
};

export const signInAndSubscribeToNotificationCount = async (
  firebaseToken: string,
  groupId: string,
  onMessagesUpdate: (messages: { createdAt: Date; totalUnreadCount: number; updatedAt: Date; userId: string }) => void
): Promise<() => void> => {
  try {
    await signInWithCustomToken(auth, firebaseToken);

    const messagesRef = doc(db, `UserNotificationCounter/${groupId}`);

    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const data = snapshot.data() || {};
        const messageData = data.message || {};

        const message = {
          createdAt: data.createdAt,
          totalUnreadCount: data.totalUnreadCount,
          updatedAt: messageData.updatedAt,
          userId: data.userId
        };

        onMessagesUpdate(message);
      },
      (error) => {
        if (error.code === 'failed-precondition') {
          console.error(
            'Firestore query requires a composite index. Please create the index via the provided Firebase Console URL in the error.'
          );
        } else {
          console.error('Error during subscription:', error);
        }
      }
    );

    // Return the unsubscribe function
    return unsubscribe;
  } catch (error) {
    console.error('Error signing in or setting up subscription:', error);
    throw error;
  }
};

export const createMessage = async (groupId: string, messageDto: CreateSRMessage): Promise<string> => {
  try {
    const messagesRef = collection(db, `chat/${groupId}/messages`);

    const message = {
      ...messageDto
    };

    const docRef = await addDoc(messagesRef, message);

    return docRef.id;
  } catch (error) {
    console.error('Error creating message:', error);
    throw error;
  }
};
