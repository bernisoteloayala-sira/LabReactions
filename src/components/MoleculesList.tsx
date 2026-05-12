import { useState } from 'react'
import { Plus, Pencil, Trash2, Copy, FlaskConical } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MoleculePreview } from '@/components/MoleculePreview'
import { KetcherEditor } from '@/components/KetcherEditor'
import type { Molecule, Folder } from '@/types'
import { createMolecule, updateMolecule, deleteMolecule } from '@/lib/api'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

interface MoleculesListProps {
  molecules: Molecule[]
  folder: Folder | null
  onMoleculesChange: () => void
}

export function MoleculesList({ molecules, folder, onMoleculesChange }: MoleculesListProps) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingMolecule, setEditingMolecule] = useState<Molecule | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [moleculeToDelete, setMoleculeToDelete] = useState<Molecule | null>(null)

  if (!folder) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <div className="text-center">
          <FlaskConical className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-lg font-medium">ChemLab Notebook</p>
          <p className="text-sm mt-1">Selecciona una carpeta para ver sus moléculas</p>
        </div>
      </div>
    )
  }

  const openNewMolecule = () => {
    setEditingMolecule(null)
    setEditorOpen(true)
  }

  const openEditMolecule = (mol: Molecule) => {
    setEditingMolecule(mol)
    setEditorOpen(true)
  }

  const handleSave = async (name: string, smiles: string) => {
    try {
      if (editingMolecule) {
        await updateMolecule(editingMolecule.id, { name, smiles })
        toast.success('Molécula actualizada')
      } else {
        await createMolecule(folder.id, name, smiles)
        toast.success('Molécula creada')
      }
      setEditorOpen(false)
      onMoleculesChange()
    } catch (err) {
      toast.error(`Error: ${err instanceof Error ? err.message : 'desconocido'}`)
    }
  }

  const handleDelete = async () => {
    if (!moleculeToDelete) return
    try {
      await deleteMolecule(moleculeToDelete.id)
      toast.success('Molécula eliminada')
      setDeleteDialogOpen(false)
      onMoleculesChange()
    } catch (err) {
      toast.error(`Error: ${err instanceof Error ? err.message : 'desconocido'}`)
    }
  }

  const copySMILES = (smiles: string) => {
    navigator.clipboard.writeText(smiles)
    toast.success('SMILES copiado al portapapeles')
  }

  return (
    <div className="flex-1 p-4 overflow-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold">{folder.name}</h2>
          <p className="text-sm text-gray-500">{molecules.length} molécula{molecules.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={openNewMolecule}>
          <Plus className="h-4 w-4 mr-1" />
          Nueva molécula
        </Button>
      </div>

      {molecules.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FlaskConical className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p>No hay moléculas en esta carpeta</p>
          <p className="text-xs mt-1">Haz clic en "Nueva molécula" para crear una</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {molecules.map((mol) => (
            <Card key={mol.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span className="truncate">{mol.name}</span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copySMILES(mol.smiles)} title="Copiar SMILES">
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditMolecule(mol)} title="Editar">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-500 hover:text-red-700"
                      onClick={() => { setMoleculeToDelete(mol); setDeleteDialogOpen(true) }}
                      title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-2">
                <MoleculePreview smiles={mol.smiles} />
                <p className="text-xs text-gray-500 font-mono truncate w-full text-center" title={mol.smiles}>
                  {mol.smiles}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <KetcherEditor
        key={editingMolecule?.id ?? 'new'}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        initialName={editingMolecule?.name ?? ''}
        initialSmiles={editingMolecule?.smiles ?? ''}
        onSave={handleSave}
      />

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar molécula</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de eliminar "{moleculeToDelete?.name}"? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
