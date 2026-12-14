import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { FileUp } from 'lucide-react'

interface ModelUploaderProps {
  children: ReactNode
  isLoading: boolean
  onFiles: (files: File[]) => void
}

export function ModelUploader({ children, isLoading, onFiles }: ModelUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const dragDepth = useRef(0)

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (isLoading) return
    dragDepth.current += 1
    setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    dragDepth.current = 0
    setIsDragging(false)
    if (!isLoading) onFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div
      className="model-uploader"
      onDragEnter={handleDragEnter}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
      {isDragging && !isLoading && (
        <div className="drop-overlay">
          <div className="drop-card">
            <FileUp size={24} />
            <strong>Drop a 3D model to upload</strong>
            <span>GLB or GLTF, up to 100 MB</span>
          </div>
        </div>
      )}
    </div>
  )
}
