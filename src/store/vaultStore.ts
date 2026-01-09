import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'

export interface PasswordEntry {
  id: string
  title: string
  username?: string
  password?: string
  url?: string
  notes?: string
  category?: string
  cardNumber?: string
  cardExpiry?: string
  cardCvv?: string
  createdAt: number
  updatedAt: number
}

interface VaultState {
  isUnlocked: boolean
  hasVault: boolean | null
  vault: PasswordEntry[]
  masterPassword: string | null
  overlayOpen: boolean
  overlayMessage: string
  overlayMinMs: number
  overlayStartedAt: number
  
  checkVault: () => Promise<void>
  createVault: (password: string) => Promise<void>
  unlock: (password: string) => Promise<void>
  lock: () => void
  showOverlay: (message?: string, minMs?: number) => void
  hideOverlay: () => void
  
  addEntry: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateEntry: (id: string, entry: Partial<PasswordEntry>) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
  purgeVault: () => Promise<void>
  purgeAll: () => Promise<void>
}

export const useVaultStore = create<VaultState>((set, get) => ({
  isUnlocked: false,
  hasVault: null,
  vault: [],
  masterPassword: null,
  overlayOpen: false,
  overlayMessage: '',
  overlayMinMs: 0,
  overlayStartedAt: 0,

  showOverlay: (message = 'Working…', minMs = 5000) => {
    set({ overlayOpen: true, overlayMessage: message, overlayMinMs: minMs, overlayStartedAt: Date.now() })
  },
  hideOverlay: () => {
    const { overlayStartedAt, overlayMinMs } = get()
    const elapsed = Date.now() - overlayStartedAt
    const remaining = Math.max(0, overlayMinMs - elapsed)
    if (remaining > 0) {
      setTimeout(() => set({ overlayOpen: false, overlayMessage: '', overlayMinMs: 0, overlayStartedAt: 0 }), remaining)
    } else {
      set({ overlayOpen: false, overlayMessage: '', overlayMinMs: 0, overlayStartedAt: 0 })
    }
  },

  checkVault: async () => {
    const exists = await window.electronAPI.checkVault()
    set({ hasVault: exists })
  },

  createVault: async (password: string) => {
    const start = Date.now()
    const initialData: PasswordEntry[] = []
    await window.electronAPI.createVault(password, initialData)
    const elapsed = Date.now() - start
    if (elapsed < 5000) await new Promise((resolve) => setTimeout(resolve, 5000 - elapsed))
    set({ hasVault: true, isUnlocked: true, vault: initialData, masterPassword: password })
  },

  unlock: async (password: string) => {
    try {
      const start = Date.now()
      const data = await window.electronAPI.unlockVault(password)
      const elapsed = Date.now() - start
      if (elapsed < 5000) await new Promise((resolve) => setTimeout(resolve, 5000 - elapsed))
      set({ isUnlocked: true, vault: data, masterPassword: password })
    } catch (error) {
      console.error(error)
      throw error
    }
  },

  lock: () => {
    set({ isUnlocked: false, vault: [], masterPassword: null })
  },

  addEntry: async (entry) => {
    const { vault, masterPassword } = get()
    if (!masterPassword) return

    const newEntry: PasswordEntry = {
      ...entry,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    const newVault = [...vault, newEntry]
    await window.electronAPI.saveVault(masterPassword, newVault)
    set({ vault: newVault })
  },

  updateEntry: async (id, updates) => {
    const { vault, masterPassword } = get()
    if (!masterPassword) return

    const newVault = vault.map((item) =>
      item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
    )

    await window.electronAPI.saveVault(masterPassword, newVault)
    set({ vault: newVault })
  },

  deleteEntry: async (id) => {
    const { vault, masterPassword } = get()
    if (!masterPassword) return

    const newVault = vault.filter((item) => item.id !== id)
    await window.electronAPI.saveVault(masterPassword, newVault)
    set({ vault: newVault })
  },
  
  purgeVault: async () => {
    const { masterPassword } = get()
    if (!masterPassword) return
    const start = Date.now()
    await window.electronAPI.saveVault(masterPassword, [])
    const elapsed = Date.now() - start
    if (elapsed < 5000) await new Promise((resolve) => setTimeout(resolve, 5000 - elapsed))
    set({ vault: [] })
  },
  
  purgeAll: async () => {
    const start = Date.now()
    await window.electronAPI.deleteVault()
    const elapsed = Date.now() - start
    if (elapsed < 5000) await new Promise((resolve) => setTimeout(resolve, 5000 - elapsed))
    set({ isUnlocked: false, hasVault: false, vault: [], masterPassword: null })
  },
})) 
