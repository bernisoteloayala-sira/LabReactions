import { useState } from 'react'
import { FolderPlus, Pencil, Trash2, ChevronRight, ChevronDown, Folder as FolderIcon } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import type { Folder } from '@/types'
import { createFolder, renameFolder, deleteFolder } from '@/lib/api'
import { toast } from 'sonner'

interface FoldersSidebarProps {
  folders: Folder[]
  selectedFolderId: number | null
  onSelectFolder: (id: number) => void
  onFoldersChange: () => void
}

function buildTree(folders: Folder[], parentId: number | null = null): (Folder & { children: ReturnType<typeof buildTree> })[] {
  return folders
    .filter((f) => f.parentId === parentId)
    .map((f) => ({ ...f, children: buildTree(folders, f.id) }))
}

type TreeFolder = Folder & { children: TreeFolder[] }

function FolderNode({
  folder,
  level,
  selectedId,
  onSelect,
  onEdit,
  onDelete,
  onCreateChild,
}: {
  folder: TreeFolder
  level: number
  selectedId: number | null
  onSelect: (id: number) => void
  onEdit: (f: Folder) => void
  onDelete: (f: Folder) => void
  onCreateChild: (parentId: number) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = folder.children.length > 0
  const isSelected = selectedId === folder.id

  return (
    <div>
      <div
        className={`group flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer hover:bg-gray-100 ${isSelected ? 'bg-blue-50 text-blue-700' : ''}`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => onSelect(folder.id)}
      >
        <button
          className="p-0.5 hover:bg-gray-200 rounded"
          onClick={(e) => {
            e.stopPropagation()
            setExpanded(!expanded)
          }}
        >
          {hasChildren ? (
            expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <span className="w-3.5" />
          )}
        </button>
        <FolderIcon className="h-4 w-4 text-yellow-500 shrink-0" />
        <span className="text-sm truncate flex-1">{folder.name}</span>
        <div className="hidden group-hover:flex items-center gap-0.5">
          <button
            className="p-0.5 hover:bg-gray-200 rounded"
            onClick={(e) => { e.stopPropagation(); onCreateChild(folder.id) }}
            title="Nueva subcarpeta"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            className="p-0.5 hover:bg-gray-200 rounded"
            onClick={(e) => { e.stopPropagation(); onEdit(folder) }}
            title="Renombrar"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            className="p-0.5 hover:bg-red-100 rounded text-red-500"
            onClick={(e) => { e.stopPropagation(); onDelete(folder) }}
            title="Eliminar"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {expanded &&
        folder.children.map((child) => (
          <FolderNode
            key={child.id}
            folder={child}
            level={level + 1}
            selectedId={selectedId}
            onSelect={onSelect}
            onEdit={onEdit}
            onDelete={onDelete}
            onCreateChild={onCreateChild}
          />
        ))}
    </div>
  )
}

export function FoldersSidebar({ folders, selectedFolderId, onSelectFolder, onFoldersChange }: FoldersSidebarProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'rename' | 'delete'>('create')
  const [dialogParentId, setDialogParentId] = useState<number | null>(null)
  const [dialogFolder, setDialogFolder] = useState<Folder | null>(null)
  const [folderName, setFolderName] = useState('')

  const tree = buildTree(folders)

  const openCreate = (parentId: number | null = null) => {
    setDialogMode('create')
    setDialogParentId(parentId)
    setFolderName('')
    setDialogOpen(true)
  }

  const openRename = (folder: Folder) => {
    setDialogMode('rename')
    setDialogFolder(folder)
    setFolderName(folder.name)
    setDialogOpen(true)
  }

  const openDelete = (folder: Folder) => {
    setDialogMode('delete')
    setDialogFolder(folder)
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    try {
      if (dialogMode === 'create') {
        await createFolder(folderName, dialogParentId)
        toast.success('Carpeta creada')
      } else if (dialogMode === 'rename' && dialogFolder) {
        await renameFolder(dialogFolder.id, folderName)
        toast.success('Carpeta renombrada')
      } else if (dialogMode === 'delete' && dialogFolder) {
        await deleteFolder(dialogFolder.id)
        toast.success('Carpeta eliminada')
      }
      setDialogOpen(false)
      onFoldersChange()
    } catch (err) {
      toast.error(`Error: ${err instanceof Error ? err.message : 'desconocido'}`)
    }
  }

  return (
    <div className="flex flex-col h-full border-r bg-gray-50/50">
      <div className="flex items-center justify-between p-3 border-b">
        <h2 className="text-sm font-semibold">Carpetas</h2>
        <Button variant="ghost" size="icon" onClick={() => openCreate(null)} title="Nueva carpeta">
          <FolderPlus className="h-4 w-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {tree.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4">No hay carpetas. Crea una para empezar.</p>
          )}
          {tree.map((folder) => (
            <FolderNode
              key={folder.id}
              folder={folder}
              level={0}
              selectedId={selectedFolderId}
              onSelect={onSelectFolder}
              onEdit={openRename}
              onDelete={openDelete}
              onCreateChild={(parentId) => openCreate(parentId)}
            />
          ))}
        </div>
      </ScrollArea>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'create' && 'Nueva carpeta'}
              {dialogMode === 'rename' && 'Renombrar carpeta'}
              {dialogMode === 'delete' && 'Eliminar carpeta'}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === 'create' && 'Ingresa el nombre de la nueva carpeta.'}
              {dialogMode === 'rename' && 'Ingresa el nuevo nombre para la carpeta.'}
              {dialogMode === 'delete' && `¿Estás seguro de eliminar "${dialogFolder?.name}"? Se eliminarán todas las moléculas y subcarpetas.`}
            </DialogDescription>
          </DialogHeader>
          {dialogMode !== 'delete' && (
            <Input
              placeholder="Nombre de carpeta"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && folderName.trim() && handleSubmit()}
              autoFocus
            />
          )}
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant={dialogMode === 'delete' ? 'destructive' : 'default'}
              onClick={handleSubmit}
              disabled={dialogMode !== 'delete' && !folderName.trim()}
            >
              {dialogMode === 'create' && 'Crear'}
              {dialogMode === 'rename' && 'Renombrar'}
              {dialogMode === 'delete' && 'Eliminar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
