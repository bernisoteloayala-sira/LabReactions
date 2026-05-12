export interface Folder {
  id: number
  name: string
  parentId: number | null
  createdAt: string
  updatedAt: string
}

export interface Molecule {
  id: number
  folderId: number
  name: string
  smiles: string
  createdAt: string
  updatedAt: string
}
