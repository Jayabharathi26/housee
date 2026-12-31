import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';

import {
  Enquiry,
  Message,
  NotificationItem,
  Property,
  User,
  UserRole,
  Visit,
  WishlistItem,
} from '@/types/models';

import { db, handleFirestoreError, OperationType } from './firebase';

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export async function upsertCloudUser(params: {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  preferredLocation?: string;
  address?: string;
  isNew: boolean;
  createdAt: string;
}): Promise<void> {
  const pubRef = doc(db, 'users', params.uid);
  const privRef = doc(db, 'users_private', params.uid);
  try {
    if (params.isNew) {
      await setDoc(pubRef, {
        uid: params.uid,
        fullName: params.fullName.slice(0, 100),
        role: params.role,
        isVerified: false,
        createdAt: params.createdAt,
      });
      await setDoc(
        privRef,
        stripUndefined({
          uid: params.uid,
          email: params.email.slice(0, 320),
          phone: (params.phone ?? '').slice(0, 20),
          preferredLocation: params.preferredLocation?.slice(0, 100),
          address: params.address?.slice(0, 300),
          createdAt: params.createdAt,
        })
      );
    } else {
      await updateDoc(pubRef, {
        fullName: params.fullName.slice(0, 100),
      });
      await updateDoc(
        privRef,
        stripUndefined({
          email: params.email.slice(0, 320),
          phone: (params.phone ?? '').slice(0, 20),
          preferredLocation: params.preferredLocation?.slice(0, 100),
          address: params.address?.slice(0, 300),
        })
      );
    }
  } catch (err) {
    handleFirestoreError(err, params.isNew ? OperationType.CREATE : OperationType.UPDATE, `users/${params.uid}`);
  }
}

export async function saveCloudProperty(property: Property, isCreate: boolean): Promise<void> {
  const path = `properties/${property.id}`;
  try {
    const clean = stripUndefined({
      ...property,
      popularity: isCreate ? 0 : property.popularity,
    });
    if (isCreate) {
      await setDoc(doc(db, 'properties', property.id), clean);
    } else {
      const { id, ownerId, popularity, createdAt, ...mutable } = clean;
      void id;
      void ownerId;
      void popularity;
      void createdAt;
      await updateDoc(doc(db, 'properties', property.id), mutable);
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCloudProperty(propertyId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `properties/${propertyId}`);
  }
}

export async function createCloudEnquiry(enquiry: Enquiry): Promise<void> {
  try {
    await setDoc(doc(db, 'enquiries', enquiry.id), stripUndefined(enquiry));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `enquiries/${enquiry.id}`);
  }
}

export async function updateCloudEnquiry(
  enquiryId: string,
  patch: Partial<Pick<Enquiry, 'status' | 'ownerResponse' | 'updatedAt'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), stripUndefined(patch));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

export async function createCloudVisit(visit: Visit): Promise<void> {
  try {
    await setDoc(doc(db, 'visits', visit.id), stripUndefined(visit));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `visits/${visit.id}`);
  }
}

export async function updateCloudVisit(
  visitId: string,
  patch: Partial<
    Pick<
      Visit,
      'status' | 'confirmedDate' | 'confirmedTime' | 'requestedDate' | 'requestedTime' | 'message' | 'ownerNote' | 'updatedAt'
    >
  >
): Promise<void> {
  try {
    await updateDoc(doc(db, 'visits', visitId), stripUndefined(patch));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `visits/${visitId}`);
  }
}

export async function createCloudMessage(message: Message): Promise<void> {
  try {
    await setDoc(doc(db, 'messages', message.id), stripUndefined({ ...message, readStatus: false }));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `messages/${message.id}`);
  }
}

export async function markCloudMessageRead(messageId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'messages', messageId), { readStatus: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `messages/${messageId}`);
  }
}

export async function createCloudNotification(
  notif: NotificationItem,
  createdBy: string
): Promise<void> {
  try {
    await setDoc(
      doc(db, 'notifications', notif.id),
      stripUndefined({ ...notif, createdBy, isRead: false })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${notif.id}`);
  }
}

export async function markCloudNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function addCloudWishlist(item: WishlistItem): Promise<void> {
  try {
    await setDoc(doc(db, 'wishlists', item.id), stripUndefined(item));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `wishlists/${item.id}`);
  }
}

export async function removeCloudWishlist(wishId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'wishlists', wishId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `wishlists/${wishId}`);
  }
}

export interface CloudSnapshotHandlers {
  onPublicUsers: (users: Pick<User, 'id' | 'fullName' | 'role' | 'isVerified' | 'createdAt'>[]) => void;
  onProperties: (props: Property[]) => void;
  onEnquiries: (enquiries: Enquiry[]) => void;
  onVisits: (visits: Visit[]) => void;
  onMessages: (messages: Message[]) => void;
  onNotifications: (notifications: NotificationItem[]) => void;
  onWishlist: (wishlist: WishlistItem[]) => void;
}

/**
 * Attaches rule-aligned Firestore listeners scoped strictly to the signed-in uid.
 * Returns a single unsubscribe callback that tears down all listeners cleanly on sign-out.
 */
export function subscribeToCloudData(uid: string, handlers: CloudSnapshotHandlers): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  const mergeMap = <T extends { id: string }>(...lists: T[][]): T[] => {
    const map = new Map<string, T>();
    for (const list of lists) {
      for (const item of list) map.set(item.id, item);
    }
    return Array.from(map.values());
  };

  // Public PII-free users
  unsubs.push(
    onSnapshot(
      collection(db, 'users'),
      (snap) => {
        handlers.onPublicUsers(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: data.uid ?? d.id,
              fullName: data.fullName ?? 'HOUSEE Member',
              role: data.role ?? 'tenant',
              isVerified: Boolean(data.isVerified),
              createdAt: data.createdAt ?? new Date().toISOString(),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    )
  );

  // Properties: active + mine
  let activeProps: Property[] = [];
  let myProps: Property[] = [];
  unsubs.push(
    onSnapshot(
      query(collection(db, 'properties'), where('listingStatus', '==', 'active')),
      (snap) => {
        activeProps = snap.docs.map((d) => d.data() as Property);
        handlers.onProperties(mergeMap(activeProps, myProps));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'properties')
    )
  );
  unsubs.push(
    onSnapshot(
      query(collection(db, 'properties'), where('ownerId', '==', uid)),
      (snap) => {
        myProps = snap.docs.map((d) => d.data() as Property);
        handlers.onProperties(mergeMap(activeProps, myProps));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'properties')
    )
  );

  // Enquiries: tenant + owner
  let enqTenant: Enquiry[] = [];
  let enqOwner: Enquiry[] = [];
  unsubs.push(
    onSnapshot(
      query(collection(db, 'enquiries'), where('tenantId', '==', uid)),
      (snap) => {
        enqTenant = snap.docs.map((d) => d.data() as Enquiry);
        handlers.onEnquiries(mergeMap(enqTenant, enqOwner));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    )
  );
  unsubs.push(
    onSnapshot(
      query(collection(db, 'enquiries'), where('ownerId', '==', uid)),
      (snap) => {
        enqOwner = snap.docs.map((d) => d.data() as Enquiry);
        handlers.onEnquiries(mergeMap(enqTenant, enqOwner));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    )
  );

  // Visits: tenant + owner
  let visTenant: Visit[] = [];
  let visOwner: Visit[] = [];
  unsubs.push(
    onSnapshot(
      query(collection(db, 'visits'), where('tenantId', '==', uid)),
      (snap) => {
        visTenant = snap.docs.map((d) => d.data() as Visit);
        handlers.onVisits(mergeMap(visTenant, visOwner));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'visits')
    )
  );
  unsubs.push(
    onSnapshot(
      query(collection(db, 'visits'), where('ownerId', '==', uid)),
      (snap) => {
        visOwner = snap.docs.map((d) => d.data() as Visit);
        handlers.onVisits(mergeMap(visTenant, visOwner));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'visits')
    )
  );

  // Messages: sent + received
  let msgSent: Message[] = [];
  let msgRecv: Message[] = [];
  unsubs.push(
    onSnapshot(
      query(collection(db, 'messages'), where('senderId', '==', uid)),
      (snap) => {
        msgSent = snap.docs.map((d) => d.data() as Message);
        handlers.onMessages(mergeMap(msgSent, msgRecv));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'messages')
    )
  );
  unsubs.push(
    onSnapshot(
      query(collection(db, 'messages'), where('receiverId', '==', uid)),
      (snap) => {
        msgRecv = snap.docs.map((d) => d.data() as Message);
        handlers.onMessages(mergeMap(msgSent, msgRecv));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'messages')
    )
  );

  // Notifications
  unsubs.push(
    onSnapshot(
      query(collection(db, 'notifications'), where('userId', '==', uid)),
      (snap) => {
        handlers.onNotifications(snap.docs.map((d) => d.data() as NotificationItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    )
  );

  // Wishlists
  unsubs.push(
    onSnapshot(
      query(collection(db, 'wishlists'), where('tenantId', '==', uid)),
      (snap) => {
        handlers.onWishlist(snap.docs.map((d) => d.data() as WishlistItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'wishlists')
    )
  );

  return () => {
    for (const u of unsubs) u();
  };
}
