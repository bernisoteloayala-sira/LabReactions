import { useState, useRef, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MoleculePreview } from '@/components/MoleculePreview'
import { toast } from 'sonner'
import type { Ketcher } from 'ketcher-core'

interface KetcherEditorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialName: string
  initialSmiles: string
  onSave: (name: string, smiles: string) => void
}

export function KetcherEditor({
  open,
  onOpenChange,
  initialName,
  initialSmiles,
  onSave,
}: KetcherEditorProps) {
  const [name, setName] = useState(initialName)
  const [smiles, setSmiles] = useState(initialSmiles)
  const [ketcherLoaded, setKetcherLoaded] = useState(false)
  const [ketcherError, setKetcherError] = useState(false)
  const [loading, setLoading] = useState(true)
  const ketcherRef = useRef<Ketcher | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const initKetcher = useCallback(async () => {
    if (!containerRef.current) return

    setLoading(true)
    setKetcherError(false)
    setKetcherLoaded(false)

    try {
      const { Editor: KetcherEditorComponent } = await import('ketcher-react')
      const { StandaloneStructServiceProvider } = await import('ketcher-standalone')
      await import('ketcher-react/dist/index.css')
      const { createRoot } = await import('react-dom/client')
      const React = await import('react')

      const container = containerRef.current
      if (!container) return

      container.innerHTML = ''

      const structServiceProvider = new StandaloneStructServiceProvider()

      const editorRoot = createRoot(container)
      editorRoot.render(
        React.createElement(KetcherEditorComponent, {
          staticResourcesUrl: '',
          structServiceProvider,
          errorHandler: (message: string) => {
            console.error('Ketcher error:', message)
          },
          onInit: (ketcher: Ketcher) => {
            ketcherRef.current = ketcher
            setKetcherLoaded(true)
            setLoading(false)
            if (initialSmiles) {
              ketcher.setMolecule(initialSmiles).catch(() => {
                toast.error('No se pudo cargar el SMILES en el editor')
              })
            }
          },
        })
      )
    } catch (err) {
      console.error('Ketcher initialization error:', err)
      setKetcherError(true)
      setLoading(false)
    }
  }, [initialSmiles])

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      setTimeout(initKetcher, 100)
    } else {
      ketcherRef.current = null
      setKetcherLoaded(false)
      setKetcherError(false)
      setLoading(true)
    }
    onOpenChange(nextOpen)
  }, [initKetcher, onOpenChange])

  const handleGetSmiles = async () => {
    if (ketcherRef.current) {
      try {
        const smi = await ketcherRef.current.getSmiles()
        setSmiles(smi)
        toast.success('SMILES obtenido del editor')
      } catch {
        toast.error('Error al obtener SMILES del editor')
      }
    }
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Ingresa un nombre para la molécula')
      return
    }
    if (!smiles.trim()) {
      toast.error('Ingresa o dibuja un SMILES')
      return
    }

    if (ketcherRef.current && ketcherLoaded) {
      try {
        const smi = await ketcherRef.current.getSmiles()
        if (smi) {
          onSave(name.trim(), smi)
          return
        }
      } catch {
        // fall through to use the textarea SMILES
      }
    }
    onSave(name.trim(), smiles.trim())
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {initialSmiles ? 'Editar molécula' : 'Nueva molécula'}
          </DialogTitle>
          <DialogDescription>
            Dibuja la estructura molecular o ingresa el SMILES manualmente.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 mt-1">
          <label className="text-sm font-medium shrink-0">Nombre:</label>
          <Input
            placeholder="Nombre de la molécula"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <div className="flex-1 min-h-0 flex flex-col gap-3">
          <div className="flex-1 min-h-0 relative border rounded-lg overflow-hidden bg-white">
            {loading && !ketcherError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                <div className="text-center">
                  <div className="animate-spin h-8 w-8 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Cargando editor molecular...</p>
                </div>
              </div>
            )}
            {ketcherError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                <div className="text-center p-4 max-w-md">
                  <p className="text-sm text-red-500 mb-3">
                    No se pudo cargar el editor Ketcher. Usa el modo manual:
                  </p>
                </div>
              </div>
            )}
            <div
              ref={containerRef}
              className="w-full h-full"
              style={{ minHeight: '400px' }}
            />
          </div>

          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1 block">SMILES:</label>
              <div className="flex gap-2">
                <textarea
                  className="flex-1 min-h-[60px] rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm font-mono shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 resize-none"
                  placeholder="Ej: CCO, c1ccccc1, CC(=O)O"
                  value={smiles}
                  onChange={(e) => setSmiles(e.target.value)}
                />
                {ketcherLoaded && (
                  <Button variant="outline" onClick={handleGetSmiles} className="shrink-0">
                    Obtener del editor
                  </Button>
                )}
              </div>
            </div>
            {smiles && (
              <div className="shrink-0">
                <p className="text-xs text-gray-500 mb-1">Vista previa:</p>
                <MoleculePreview smiles={smiles} width={100} height={100} />
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!name.trim() || !smiles.trim()}>
            Guardar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
