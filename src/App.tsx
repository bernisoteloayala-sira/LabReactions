import { useState, useCallback } from 'react'
import { Toaster, toast } from 'sonner'
import { FoldersSidebar } from '@/components/FoldersSidebar'
import { MoleculesList } from '@/components/MoleculesList'
import { getFolders, getMolecules } from '@/lib/api'
import type { Folder, Molecule } from '@/types'

function App() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null)
  const [molecules, setMolecules] = useState<Molecule[]>([])
  const [foldersLoaded, setFoldersLoaded] = useState(false)

  const loadFolders = useCallback(async () => {
    try {
      const data = await getFolders()
      setFolders(data)
    } catch (err) {
      toast.error(`Error al cargar carpetas: ${err instanceof Error ? err.message : 'desconocido'}`)
    }
  }, [])

  const loadMolecules = useCallback(async (folderId: number) => {
    try {
      const data = await getMolecules(folderId)
      setMolecules(data)
    } catch (err) {
      toast.error(`Error al cargar moléculas: ${err instanceof Error ? err.message : 'desconocido'}`)
    }
  }, [])

  if (!foldersLoaded) {
    setFoldersLoaded(true)
    loadFolders()
  }

  const handleSelectFolder = useCallback((id: number) => {
    setSelectedFolderId(id)
    loadMolecules(id)
  }, [loadMolecules])

  const handleMoleculesChange = useCallback(() => {
    if (selectedFolderId !== null) {
      loadMolecules(selectedFolderId)
    }
  }, [selectedFolderId, loadMolecules])

  const selectedFolder = folders.find((f) => f.id === selectedFolderId) ?? null

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="h-12 border-b bg-white flex items-center px-4 shrink-0">
        <h1 className="text-lg font-bold text-gray-800">
          🧪 ChemLab Notebook
        </h1>
      </header>

      <div className="flex-1 flex min-h-0">
        <aside className="w-72 shrink-0">
          <FoldersSidebar
            folders={folders}
            selectedFolderId={selectedFolderId}
            onSelectFolder={handleSelectFolder}
            onFoldersChange={loadFolders}
          />
        </aside>

        <MoleculesList
          molecules={molecules}
          folder={selectedFolder}
          onMoleculesChange={handleMoleculesChange}
        />
      </div>

      <Toaster position="bottom-right" richColors />
    </div>
  )
}

export default App
