import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { createInitialState } from '@/data/seed';
import {
  AppSettings,
  AppState,
  Enquiry,
  EnquiryStatus,
  ListingStatus,
  Message,
  NotificationItem,
  NotificationType,
  Property,
  User,
  UserRole,
  Visit,
  VisitStatus,
} from '@/types/models';
import { createId, makeConversationId } from '@/utils/format';

const STORAGE_KEY = 'HOUSEE_APP_STATE_V1';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: User;
}

interface AppContextValue {
  state: AppState;
  isHydrated: boolean;
  currentUser: User | null;
  toast: ToastMessage | null;
  showToast: (text: string, type?: ToastMessage['type']) => void;
  clearToast: () => void;

  // Entry & Auth
  completeOnboarding: () => void;
  setSelectedRole: (role: UserRole) => void;
  loginWithEmail: (email: string, password: string, role: UserRole) => AuthResult;
  loginWithPhone: (phone: string, role: UserRole) => AuthResult;
  registerUser: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }) => AuthResult;
  resetPasswordByContact: (contact: string, newPassword: string) => AuthResult;
  updateProfile: (patch: Partial<Pick<User, 'fullName' | 'email' | 'phone' | 'preferredLocation' | 'address' | 'profileImage'>>) => void;
  logout: () => void;
  switchRoleQuickDemo: (role: UserRole) => void;

  // Preferences & Search
  setSelectedCity: (city: string) => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;

  // Wishlist
  isSaved: (propertyId: string) => boolean;
  toggleWishlist: (propertyId: string) => void;

  // Property Management
  createProperty: (input: Omit<Property, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'popularity'>) => Property | null;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  updateListingStatus: (id: string, status: ListingStatus) => void;
  deleteProperty: (id: string) => void;

  // Enquiries
  submitEnquiry: (input: {
    propertyId: string;
    fullName: string;
    phone: string;
    email: string;
    moveInDate: string;
    occupants: number;
    message: string;
  }) => { ok: boolean; error?: string; enquiry?: Enquiry };
  respondToEnquiry: (enquiryId: string, response: string, nextStatus: EnquiryStatus) => void;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus) => void;

  // Visits
  requestVisit: (input: {
    propertyId: string;
    requestedDate: string;
    requestedTime: string;
    message?: string;
  }) => { ok: boolean; error?: string; visit?: Visit };
  updateVisitStatus: (
    visitId: string,
    status: VisitStatus,
    options?: { confirmedDate?: string; confirmedTime?: string; ownerNote?: string }
  ) => { ok: boolean; error?: string };

  // Messaging
  sendMessage: (input: {
    propertyId: string;
    receiverId: string;
    content: string;
  }) => Message | null;
  markConversationRead: (conversationId: string) => void;
  getUnreadMessageCount: () => number;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  getUnreadNotificationCount: () => number;

  // Demo helper
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [isHydrated, setIsHydrated] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: createId('toast'), text, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Load persisted state from AsyncStorage on startup
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<AppState>;
          const fallback = createInitialState();
          setState({
            ...fallback,
            ...parsed,
            users: parsed.users && parsed.users.length > 0 ? parsed.users : fallback.users,
            properties: parsed.properties && parsed.properties.length > 0 ? parsed.properties : fallback.properties,
            settings: {
              ...fallback.settings,
              ...(parsed.settings ?? {}),
              notifications: {
                ...fallback.settings.notifications,
                ...(parsed.settings?.notifications ?? {}),
              },
            },
          });
        }
      } catch (e) {
        console.warn('HOUSEE failed to load state:', e);
      } finally {
        if (active) setIsHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist every update after hydration
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((e) => {
      console.warn('HOUSEE failed to persist state:', e);
    });
  }, [state, isHydrated]);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.currentUserId, state.users]);

  const pushNotification = useCallback(
    (
      prev: AppState,
      userId: string,
      title: string,
      message: string,
      type: NotificationType,
      relatedId?: string
    ): NotificationItem[] => {
      const notif: NotificationItem = {
        id: createId('notif'),
        userId,
        title,
        message,
        type,
        relatedId,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      return [notif, ...prev.notifications];
    },
    []
  );

  // Entry & Auth
  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const setSelectedRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, selectedRole: role }));
  }, []);

  const loginWithEmail = useCallback(
    (email: string, password: string, role: UserRole): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No account found with this email. Please register first.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Demo accounts use: password123' };
      }
      if (found.role !== role) {
        return {
          ok: false,
          error: `This email is registered as ${found.role === 'owner' ? 'Property Owner' : 'Tenant'}. Please switch role to sign in.`,
        };
      }
      setState((prev) => ({
        ...prev,
        currentUserId: found.id,
        selectedRole: found.role,
        hasCompletedOnboarding: true,
      }));
      return { ok: true, user: found };
    },
    [state.users]
  );

  const loginWithPhone = useCallback(
    (phone: string, role: UserRole): AuthResult => {
      const digits = phone.replace(/\D/g, '').slice(-10);
      const existing = state.users.find((u) => u.phone.replace(/\D/g, '').slice(-10) === digits && u.role === role);
      if (existing) {
        setState((prev) => ({
          ...prev,
          currentUserId: existing.id,
          selectedRole: existing.role,
          hasCompletedOnboarding: true,
        }));
        return { ok: true, user: existing };
      }
      // Demo OTP auto-provisions a profile linked to the selected role
      const newUser: User = {
        id: createId('user'),
        fullName: role === 'owner' ? 'Vikram Menon' : 'Ananya Rajesh',
        email: `${role}.${digits.slice(-4)}@housee.in`,
        phone: digits,
        password: 'password123',
        role,
        preferredLocation: 'Chennai',
        isVerified: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        selectedRole: role,
        hasCompletedOnboarding: true,
      }));
      return { ok: true, user: newUser };
    },
    [state.users]
  );

  const registerUser = useCallback(
    (input: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
      role: UserRole;
    }): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser: User = {
        id: createId('user'),
        fullName: input.fullName.trim(),
        email: normalized,
        phone: input.phone.replace(/\D/g, '').slice(-10),
        password: input.password,
        role: input.role,
        preferredLocation: 'Chennai',
        isVerified: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        selectedRole: input.role,
        hasCompletedOnboarding: true,
        notifications: pushNotification(
          prev,
          newUser.id,
          'Welcome to HOUSEE',
          input.role === 'owner'
            ? 'Start by listing your first rental property to connect with tenants.'
            : 'Explore curated homes across Chennai, Coimbatore, Bengaluru, Hyderabad, and Mumbai.',
          'recommendation'
        ),
      }));
      return { ok: true, user: newUser };
    },
    [state.users, pushNotification]
  );

  const resetPasswordByContact = useCallback(
    (contact: string, newPassword: string): AuthResult => {
      const clean = contact.trim().toLowerCase();
      const digits = clean.replace(/\D/g, '').slice(-10);
      const found = state.users.find(
        (u) => u.email.toLowerCase() === clean || (digits.length === 10 && u.phone === digits)
      );
      if (!found) {
        return { ok: false, error: 'No matching account found for this email or phone.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === found.id ? { ...u, password: newPassword } : u)),
      }));
      return { ok: true, user: found };
    },
    [state.users]
  );

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, 'fullName' | 'email' | 'phone' | 'preferredLocation' | 'address' | 'profileImage'>>) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
        };
      });
    },
    []
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const switchRoleQuickDemo = useCallback((role: UserRole) => {
    const targetId = role === 'owner' ? 'user_owner_1' : 'user_tenant_1';
    setState((prev) => ({
      ...prev,
      selectedRole: role,
      currentUserId: prev.users.some((u) => u.id === targetId) ? targetId : prev.currentUserId,
      hasCompletedOnboarding: true,
    }));
  }, []);

  // Preferences
  const setSelectedCity = useCallback((city: string) => {
    setState((prev) => ({ ...prev, selectedCity: city }));
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [clean, ...prev.recentSearches.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6),
    }));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        notifications: {
          ...prev.settings.notifications,
          ...(patch.notifications ?? {}),
        },
      },
    }));
  }, []);

  // Wishlist
  const isSaved = useCallback(
    (propertyId: string) => {
      if (!state.currentUserId) return false;
      return state.wishlist.some((w) => w.tenantId === state.currentUserId && w.propertyId === propertyId);
    },
    [state.wishlist, state.currentUserId]
  );

  const toggleWishlist = useCallback(
    (propertyId: string) => {
      if (!state.currentUserId) {
        showToast('Please sign in to save properties.', 'warning');
        return;
      }
      setState((prev) => {
        const exists = prev.wishlist.some(
          (w) => w.tenantId === prev.currentUserId && w.propertyId === propertyId
        );
        if (exists) {
          showToast('Removed from Saved Homes', 'info');
          return {
            ...prev,
            wishlist: prev.wishlist.filter(
              (w) => !(w.tenantId === prev.currentUserId && w.propertyId === propertyId)
            ),
          };
        }
        showToast('Saved to your Wishlist', 'success');
        return {
          ...prev,
          wishlist: [
            {
              id: createId('wish'),
              tenantId: prev.currentUserId!,
              propertyId,
              createdAt: new Date().toISOString(),
            },
            ...prev.wishlist,
          ],
        };
      });
    },
    [state.currentUserId, showToast]
  );

  // Properties CRUD
  const createProperty = useCallback(
    (input: Omit<Property, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'popularity'>): Property | null => {
      if (!state.currentUserId) return null;
      const now = new Date().toISOString();
      const newProp: Property = {
        ...input,
        id: createId('prop'),
        ownerId: state.currentUserId,
        popularity: 80,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        properties: [newProp, ...prev.properties],
        notifications: pushNotification(
          prev,
          state.currentUserId!,
          newProp.listingStatus === 'active' ? 'Property Published' : 'Draft Saved',
          newProp.listingStatus === 'active'
            ? `"${newProp.title}" is now live and visible to tenants.`
            : `"${newProp.title}" has been saved to your drafts.`,
          'listing_status',
          newProp.id
        ),
      }));
      return newProp;
    },
    [state.currentUserId, pushNotification]
  );

  const updateProperty = useCallback(
    (id: string, patch: Partial<Property>) => {
      setState((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
        ),
      }));
    },
    []
  );

  const updateListingStatus = useCallback(
    (id: string, status: ListingStatus) => {
      setState((prev) => {
        const target = prev.properties.find((p) => p.id === id);
        if (!target) return prev;
        const label =
          status === 'active'
            ? 'Active'
            : status === 'rented'
            ? 'Rented'
            : status === 'draft'
            ? 'Draft'
            : 'Inactive';
        return {
          ...prev,
          properties: prev.properties.map((p) =>
            p.id === id ? { ...p, listingStatus: status, updatedAt: new Date().toISOString() } : p
          ),
          notifications: pushNotification(
            prev,
            target.ownerId,
            'Listing Status Updated',
            `"${target.title}" is now marked as ${label}.`,
            'listing_status',
            id
          ),
        };
      });
    },
    [pushNotification]
  );

  const deleteProperty = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== id),
      wishlist: prev.wishlist.filter((w) => w.propertyId !== id),
      enquiries: prev.enquiries.filter((e) => e.propertyId !== id),
      visits: prev.visits.filter((v) => v.propertyId !== id),
    }));
  }, []);

  // Enquiries
  const submitEnquiry = useCallback(
    (input: {
      propertyId: string;
      fullName: string;
      phone: string;
      email: string;
      moveInDate: string;
      occupants: number;
      message: string;
    }) => {
      if (!state.currentUserId) return { ok: false, error: 'Please log in to send an enquiry.' };
      const prop = state.properties.find((p) => p.id === input.propertyId);
      if (!prop) return { ok: false, error: 'Property not found.' };

      // Duplicate guard: prevent identical open enquiry within last 5 minutes
      const recentDup = state.enquiries.find(
        (e) =>
          e.propertyId === input.propertyId &&
          e.tenantId === state.currentUserId &&
          e.status === 'pending' &&
          Date.now() - new Date(e.createdAt).getTime() < 5 * 60 * 1000
      );
      if (recentDup) {
        return {
          ok: false,
          error: 'You already submitted an enquiry for this property moments ago.',
        };
      }

      const now = new Date().toISOString();
      const enquiry: Enquiry = {
        id: createId('enq'),
        propertyId: prop.id,
        tenantId: state.currentUserId,
        ownerId: prop.ownerId,
        tenantName: input.fullName.trim(),
        tenantPhone: input.phone.trim(),
        tenantEmail: input.email.trim(),
        message: input.message.trim(),
        moveInDate: input.moveInDate,
        occupants: input.occupants,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => {
        let notifs = pushNotification(
          prev,
          prop.ownerId,
          'New Property Enquiry',
          `${enquiry.tenantName} enquired about "${prop.title}".`,
          'enquiry_submitted',
          enquiry.id
        );
        notifs = pushNotification(
          { ...prev, notifications: notifs },
          state.currentUserId!,
          'Enquiry Sent',
          `Your enquiry for "${prop.title}" has been sent to the owner.`,
          'enquiry_submitted',
          enquiry.id
        );
        return {
          ...prev,
          enquiries: [enquiry, ...prev.enquiries],
          notifications: notifs,
        };
      });

      return { ok: true, enquiry };
    },
    [state.currentUserId, state.properties, state.enquiries, pushNotification]
  );

  const respondToEnquiry = useCallback(
    (enquiryId: string, response: string, nextStatus: EnquiryStatus) => {
      setState((prev) => {
        const enq = prev.enquiries.find((e) => e.id === enquiryId);
        if (!enq) return prev;
        const prop = prev.properties.find((p) => p.id === enq.propertyId);
        return {
          ...prev,
          enquiries: prev.enquiries.map((e) =>
            e.id === enquiryId
              ? {
                  ...e,
                  ownerResponse: response.trim() || e.ownerResponse,
                  status: nextStatus,
                  updatedAt: new Date().toISOString(),
                }
              : e
          ),
          notifications: pushNotification(
            prev,
            enq.tenantId,
            'Owner Responded',
            `Your enquiry for "${prop?.title ?? 'your home'}" was updated to ${nextStatus.replace('_', ' ')}.`,
            'owner_response',
            enq.id
          ),
        };
      });
    },
    [pushNotification]
  );

  const updateEnquiryStatus = useCallback(
    (enquiryId: string, status: EnquiryStatus) => {
      setState((prev) => {
        const enq = prev.enquiries.find((e) => e.id === enquiryId);
        if (!enq) return prev;
        const prop = prev.properties.find((p) => p.id === enq.propertyId);
        return {
          ...prev,
          enquiries: prev.enquiries.map((e) =>
            e.id === enquiryId ? { ...e, status, updatedAt: new Date().toISOString() } : e
          ),
          notifications: pushNotification(
            prev,
            enq.tenantId,
            'Enquiry Updated',
            `Status for "${prop?.title ?? 'property'}" changed to ${status.replace('_', ' ')}.`,
            'owner_response',
            enq.id
          ),
        };
      });
    },
    [pushNotification]
  );

  // Visits with conflict prevention
  const requestVisit = useCallback(
    (input: {
      propertyId: string;
      requestedDate: string;
      requestedTime: string;
      message?: string;
    }) => {
      if (!state.currentUserId) return { ok: false, error: 'Please sign in to schedule a visit.' };
      const prop = state.properties.find((p) => p.id === input.propertyId);
      if (!prop) return { ok: false, error: 'Property not found.' };

      const conflict = state.visits.find(
        (v) =>
          v.propertyId === input.propertyId &&
          (v.confirmedDate ?? v.requestedDate) === input.requestedDate &&
          (v.confirmedTime ?? v.requestedTime) === input.requestedTime &&
          (v.status === 'confirmed' || v.status === 'pending')
      );
      if (conflict) {
        return {
          ok: false,
          error: 'This date and time slot is already booked for this property. Please pick another slot.',
        };
      }

      const now = new Date().toISOString();
      const visit: Visit = {
        id: createId('visit'),
        propertyId: prop.id,
        tenantId: state.currentUserId,
        ownerId: prop.ownerId,
        requestedDate: input.requestedDate,
        requestedTime: input.requestedTime,
        status: 'pending',
        message: input.message?.trim(),
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => {
        const tenant = prev.users.find((u) => u.id === prev.currentUserId);
        // Link enquiry status if one exists
        const updatedEnquiries = prev.enquiries.map((e) =>
          e.propertyId === prop.id && e.tenantId === prev.currentUserId && e.status !== 'closed'
            ? { ...e, status: 'visit_requested' as EnquiryStatus, updatedAt: now }
            : e
        );
        return {
          ...prev,
          visits: [visit, ...prev.visits],
          enquiries: updatedEnquiries,
          notifications: pushNotification(
            prev,
            prop.ownerId,
            'New Visit Request',
            `${tenant?.fullName ?? 'A tenant'} requested to visit "${prop.title}" on ${input.requestedDate} at ${input.requestedTime}.`,
            'visit_requested',
            visit.id
          ),
        };
      });

      return { ok: true, visit };
    },
    [state.currentUserId, state.properties, state.visits, pushNotification]
  );

  const updateVisitStatus = useCallback(
    (
      visitId: string,
      status: VisitStatus,
      options?: { confirmedDate?: string; confirmedTime?: string; ownerNote?: string }
    ) => {
      const target = state.visits.find((v) => v.id === visitId);
      if (!target) return { ok: false, error: 'Visit not found.' };

      if (status === 'confirmed' || status === 'rescheduled') {
        const d = options?.confirmedDate ?? target.requestedDate;
        const t = options?.confirmedTime ?? target.requestedTime;
        const conflict = state.visits.find(
          (v) =>
            v.id !== visitId &&
            v.propertyId === target.propertyId &&
            v.status === 'confirmed' &&
            (v.confirmedDate ?? v.requestedDate) === d &&
            (v.confirmedTime ?? v.requestedTime) === t
        );
        if (conflict) {
          return {
            ok: false,
            error: 'Another confirmed visit exists for this property at that exact date and time.',
          };
        }
      }

      setState((prev) => {
        const prop = prev.properties.find((p) => p.id === target.propertyId);
        const now = new Date().toISOString();
        const notifyUserId = prev.currentUserId === target.ownerId ? target.tenantId : target.ownerId;
        const notifType: NotificationType =
          status === 'confirmed'
            ? 'visit_confirmed'
            : status === 'rejected'
            ? 'visit_rejected'
            : status === 'rescheduled'
            ? 'visit_rescheduled'
            : 'visit_requested';

        const updatedVisits = prev.visits.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status,
                confirmedDate: options?.confirmedDate ?? (status === 'confirmed' ? v.requestedDate : v.confirmedDate),
                confirmedTime: options?.confirmedTime ?? (status === 'confirmed' ? v.requestedTime : v.confirmedTime),
                requestedDate: status === 'rescheduled' && options?.confirmedDate ? options.confirmedDate : v.requestedDate,
                requestedTime: status === 'rescheduled' && options?.confirmedTime ? options.confirmedTime : v.requestedTime,
                ownerNote: options?.ownerNote ?? v.ownerNote,
                updatedAt: now,
              }
            : v
        );

        const updatedEnquiries =
          status === 'confirmed'
            ? prev.enquiries.map((e) =>
                e.propertyId === target.propertyId && e.tenantId === target.tenantId
                  ? { ...e, status: 'visit_confirmed' as EnquiryStatus, updatedAt: now }
                  : e
              )
            : prev.enquiries;

        return {
          ...prev,
          visits: updatedVisits,
          enquiries: updatedEnquiries,
          notifications: pushNotification(
            prev,
            notifyUserId,
            `Visit ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            `Visit for "${prop?.title ?? 'property'}" is now ${status}.`,
            notifType,
            visitId
          ),
        };
      });

      return { ok: true };
    },
    [state.visits, pushNotification]
  );

  // Messaging
  const sendMessage = useCallback(
    (input: { propertyId: string; receiverId: string; content: string }): Message | null => {
      if (!state.currentUserId || !input.content.trim()) return null;
      const prop = state.properties.find((p) => p.id === input.propertyId);
      const isOwner = state.currentUserId === prop?.ownerId;
      const tenantId = isOwner ? input.receiverId : state.currentUserId;
      const ownerId = isOwner ? state.currentUserId : input.receiverId;
      const conversationId = makeConversationId(tenantId, ownerId, input.propertyId);

      const msg: Message = {
        id: createId('msg'),
        conversationId,
        senderId: state.currentUserId,
        receiverId: input.receiverId,
        propertyId: input.propertyId,
        content: input.content.trim(),
        timestamp: new Date().toISOString(),
        readStatus: false,
      };

      setState((prev) => {
        const sender = prev.users.find((u) => u.id === prev.currentUserId);
        return {
          ...prev,
          messages: [...prev.messages, msg],
          notifications: pushNotification(
            prev,
            input.receiverId,
            `Message from ${sender?.fullName ?? 'HOUSEE User'}`,
            msg.content.slice(0, 80),
            'new_message',
            conversationId
          ),
        };
      });

      return msg;
    },
    [state.currentUserId, state.properties, pushNotification]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.conversationId === conversationId && m.receiverId === prev.currentUserId
            ? { ...m, readStatus: true }
            : m
        ),
      };
    });
  }, []);

  const getUnreadMessageCount = useCallback(() => {
    if (!state.currentUserId) return 0;
    return state.messages.filter((m) => m.receiverId === state.currentUserId && !m.readStatus).length;
  }, [state.messages, state.currentUserId]);

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.userId === prev.currentUserId ? { ...n, isRead: true } : n
        ),
      };
    });
  }, []);

  const getUnreadNotificationCount = useCallback(() => {
    if (!state.currentUserId) return 0;
    return state.notifications.filter((n) => n.userId === state.currentUserId && !n.isRead).length;
  }, [state.notifications, state.currentUserId]);

  const resetDemoData = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialState();
    setState(fresh);
    showToast('Demo data restored to default', 'info');
  }, [showToast]);

  const value: AppContextValue = useMemo(
    () => ({
      state,
      isHydrated,
      currentUser,
      toast,
      showToast,
      clearToast,
      completeOnboarding,
      setSelectedRole,
      loginWithEmail,
      loginWithPhone,
      registerUser,
      resetPasswordByContact,
      updateProfile,
      logout,
      switchRoleQuickDemo,
      setSelectedCity,
      addRecentSearch,
      clearRecentSearches,
      updateSettings,
      isSaved,
      toggleWishlist,
      createProperty,
      updateProperty,
      updateListingStatus,
      deleteProperty,
      submitEnquiry,
      respondToEnquiry,
      updateEnquiryStatus,
      requestVisit,
      updateVisitStatus,
      sendMessage,
      markConversationRead,
      getUnreadMessageCount,
      markNotificationRead,
      markAllNotificationsRead,
      getUnreadNotificationCount,
      resetDemoData,
    }),
    [
      state,
      isHydrated,
      currentUser,
      toast,
      showToast,
      clearToast,
      completeOnboarding,
      setSelectedRole,
      loginWithEmail,
      loginWithPhone,
      registerUser,
      resetPasswordByContact,
      updateProfile,
      logout,
      switchRoleQuickDemo,
      setSelectedCity,
      addRecentSearch,
      clearRecentSearches,
      updateSettings,
      isSaved,
      toggleWishlist,
      createProperty,
      updateProperty,
      updateListingStatus,
      deleteProperty,
      submitEnquiry,
      respondToEnquiry,
      updateEnquiryStatus,
      requestVisit,
      updateVisitStatus,
      sendMessage,
      markConversationRead,
      getUnreadMessageCount,
      markNotificationRead,
      markAllNotificationsRead,
      getUnreadNotificationCount,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
