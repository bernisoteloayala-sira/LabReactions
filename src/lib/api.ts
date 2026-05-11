import type { Folder, Molecule } from '@/types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API error ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

// Folders
export const getFolders = () => request<Folder[]>('/folders')

export const createFolder = (name: string, parentId?: number | null) =>
  request<Folder>('/folders', {
    method: 'POST',
    body: JSON.stringify({ name, parentId: parentId ?? null }),
  })

export const renameFolder = (id: number, name: string) =>
  request<Folder>(`/folders/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  })

export const deleteFolder = (id: number) =>
  request<{ ok: boolean }>(`/folders/${id}`, { method: 'DELETE' })

// Molecules
export const getMolecules = (folderId: number) =>
  request<Molecule[]>(`/folders/${folderId}/molecules`)

export const createMolecule = (folderId: number, name: string, smiles: string) =>
  request<Molecule>('/molecules', {
    method: 'POST',
    body: JSON.stringify({ folderId, name, smiles }),
  })

export const updateMolecule = (id: number, data: { name?: string; smiles?: string }) =>
  request<Molecule>(`/molecules/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })

export const deleteMolecule = (id: number) =>
  request<{ ok: boolean }>(`/molecules/${id}`, { method: 'DELETE' })
