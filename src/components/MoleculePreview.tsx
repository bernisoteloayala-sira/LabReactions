import { useEffect, useRef } from 'react'
import SmilesDrawer from 'smiles-drawer'

interface MoleculePreviewProps {
  smiles: string
  width?: number
  height?: number
}

const drawer = new SmilesDrawer.SmiDrawer({ width: 300, height: 300 })

export function MoleculePreview({ smiles, width = 150, height = 150 }: MoleculePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const errorRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !smiles) return

    errorRef.current = false
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    drawer.draw(
      smiles,
      canvas,
      'light',
      () => { errorRef.current = false },
      () => { errorRef.current = true }
    )
  }, [smiles])

  if (!smiles) {
    return (
      <div
        className="flex items-center justify-center bg-gray-50 rounded border text-xs text-gray-400"
        style={{ width, height }}
      >
        Sin SMILES
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded border bg-white"
    />
  )
}
