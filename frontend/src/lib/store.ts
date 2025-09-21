import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MessageSummary, EmailMessage } from './types';

interface InboxStore {
  currentAddress: string | null;
  currentAddressExpiresAt: string | null;
  messages: MessageSummary[];
  selectedMessage: EmailMessage | null;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
  
  // Actions
  setCurrentAddress: (address: string | null, expiresAt?: string | null) => void;
  setMessages: (messages: MessageSummary[]) => void;
  addMessage: (message: MessageSummary) => void;
  setSelectedMessage: (message: EmailMessage | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setConnected: (connected: boolean) => void;
  clearInbox: () => void;
  isAddressExpired: () => boolean;
}

export const useInboxStore = create<InboxStore>()(
  persist(
    (set, get) => ({
      currentAddress: null,
      currentAddressExpiresAt: null,
      messages: [],
      selectedMessage: null,
      isLoading: false,
      error: null,
      isConnected: false,

      setCurrentAddress: (address, expiresAt) => set({ 
        currentAddress: address,
        currentAddressExpiresAt: expiresAt || null
      }),
      
      setMessages: (messages) => set({ messages }),
      
      addMessage: (message) => set((state) => ({
        messages: [message, ...state.messages]
      })),
      
      setSelectedMessage: (message) => set({ selectedMessage: message }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      setError: (error) => set({ error }),
      
      setConnected: (connected) => set({ isConnected: connected }),
      
      clearInbox: () => set({
        currentAddress: null,
        currentAddressExpiresAt: null,
        messages: [],
        selectedMessage: null,
        error: null
      }),

      isAddressExpired: () => {
        const state = get();
        if (!state.currentAddressExpiresAt) return false;
        return new Date() > new Date(state.currentAddressExpiresAt);
      }
    }),
    {
      name: 'inbox-storage',
      partialize: (state) => ({ 
        currentAddress: state.currentAddress,
        currentAddressExpiresAt: state.currentAddressExpiresAt,
        messages: state.messages 
      }),
    }
  )
);