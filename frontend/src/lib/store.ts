import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MessageSummary, EmailMessage } from './types';

interface InboxStore {
  currentAddress: string | null;
  messages: MessageSummary[];
  selectedMessage: EmailMessage | null;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
  
  // Actions
  setCurrentAddress: (address: string | null) => void;
  setMessages: (messages: MessageSummary[]) => void;
  addMessage: (message: MessageSummary) => void;
  setSelectedMessage: (message: EmailMessage | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setConnected: (connected: boolean) => void;
  clearInbox: () => void;
}

export const useInboxStore = create<InboxStore>()(
  persist(
    (set) => ({
      currentAddress: null,
      messages: [],
      selectedMessage: null,
      isLoading: false,
      error: null,
      isConnected: false,

      setCurrentAddress: (address) => set({ currentAddress: address }),
      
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
        messages: [],
        selectedMessage: null,
        error: null
      })
    }),
    {
      name: 'inbox-storage',
      partialize: (state) => ({ 
        currentAddress: state.currentAddress,
        messages: state.messages 
      }),
    }
  )
);