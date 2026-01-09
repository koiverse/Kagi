import type { PasswordEntry } from '../store/vaultStore'

declare global {
  interface Window {
    electronAPI: {
      checkVault: () => Promise<boolean>
      createVault: (password: string, initialData: PasswordEntry[]) => Promise<boolean>
      unlockVault: (password: string) => Promise<PasswordEntry[]>
      saveVault: (password: string, data: PasswordEntry[]) => Promise<boolean>
      deleteVault: () => Promise<boolean>
      windowMinimize: () => Promise<void>
      windowMaximize: () => Promise<void>
      windowUnmaximize: () => Promise<void>
      windowIsMaximized: () => Promise<boolean>
      windowToggleMaximize: () => Promise<boolean>
      windowClose: () => Promise<void>
    }
  }
}

export {}
