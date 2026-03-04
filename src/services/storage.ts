/**
 * Abstração de storage — hoje usa localStorage,
 * no futuro pode ser trocado por Supabase sem alterar o resto do app.
 */

const STORAGE_KEY = 'finapp-state'

export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const localStorageAdapter: StorageAdapter = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
}

// Exporta a chave para o Zustand persist
export { STORAGE_KEY }
