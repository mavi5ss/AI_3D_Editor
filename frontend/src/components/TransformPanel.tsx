import { useEffect, useState } from 'react'
import { useEditorStore } from '../store/editorStore'

type TransformProperty = 'position' | 'rotation' | 'scale'
type Axis = 'x' | 'y' | 'z'

function formatValue(value: number): string {
  return Number(value.toFixed(3)).toString()
}

interface AxisInputProps {
  property: TransformProperty
  axis: Axis
  value: number
  onValueChange: (property: TransformProperty, axis: Axis, value: number) => void
}

function AxisInput({ property, axis, value, onValueChange }: AxisInputProps) {
  const displayedValue = property === 'rotation' ? value * 180 / Math.PI : value
  const [draft, setDraft] = useState(formatValue(displayedValue))
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) setDraft(formatValue(displayedValue))
  }, [displayedValue, isFocused])

  function handleChange(nextValue: string) {
    setDraft(nextValue)
    if (nextValue.trim() === '' || nextValue === '-' || nextValue === '.' || nextValue === '-.') return
    const numericValue = Number(nextValue)
    if (Number.isFinite(numericValue)) onValueChange(property, axis, numericValue)
  }

  return (
    <label className="transform-axis">
      <span>{axis.toUpperCase()}</span>
      <input
        type="text"
        inputMode="decimal"
        aria-label={`${property} ${axis.toUpperCase()}`}
        value={draft}
        onFocus={() => setIsFocused(true)}
        onChange={(event) => handleChange(event.currentTarget.value)}
        onBlur={() => {
          setIsFocused(false)
          if (draft.trim() === '' || !Number.isFinite(Number(draft))) setDraft(formatValue(displayedValue))
        }}
      />
    </label>
  )
}

interface TransformRowProps {
  label: string
  property: TransformProperty
  values: { x: number; y: number; z: number }
  onValueChange: (property: TransformProperty, axis: Axis, value: number) => void
}

function TransformRow({ label, property, values, onValueChange }: TransformRowProps) {
  return (
    <div className="transform-row">
      <div className="transform-row-label">{label}</div>
      <div className="transform-axis-inputs">
        {(['x', 'y', 'z'] as const).map((axis) => (
          <AxisInput key={axis} property={property} axis={axis} value={values[axis]} onValueChange={onValueChange} />
        ))}
      </div>
    </div>
  )
}

export function TransformPanel() {
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const transformVersion = useEditorStore((state) => state.transformVersion)
  const notifyTransformChanged = useEditorStore((state) => state.notifyTransformChanged)

  function updateTransform(property: TransformProperty, axis: Axis, displayedValue: number) {
    if (!selectedObject) return
    selectedObject[property][axis] = property === 'rotation' ? displayedValue * Math.PI / 180 : displayedValue
    selectedObject.updateMatrix()
    selectedObject.updateMatrixWorld(true)
    notifyTransformChanged()
  }

  return (
    <section className="transform-panel" aria-label="Transform" data-transform-version={transformVersion}>
      <div className="transform-panel-heading"><span>TRANSFORM</span><span>LOCAL</span></div>
      {selectedObject ? (
        <div className="transform-rows">
          <TransformRow label="Position" property="position" values={selectedObject.position} onValueChange={updateTransform} />
          <TransformRow label="Rotation" property="rotation" values={selectedObject.rotation} onValueChange={updateTransform} />
          <TransformRow label="Scale" property="scale" values={selectedObject.scale} onValueChange={updateTransform} />
        </div>
      ) : (
        <div className="transform-panel-empty">Select a Mesh to edit its transform.</div>
      )}
    </section>
  )
}
