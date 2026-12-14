import { useEffect, useState } from 'react'
import { Color, SRGBColorSpace } from 'three'
import { editMaterialProperty, getMaterialsForMesh, resetMeshMaterial, type MaterialProperty } from '../services/materialEditor'
import { useEditorStore } from '../store/editorStore'

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function formatValue(value: number): string {
  return Number(value.toFixed(2)).toString()
}

function HexColorInput({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const [draft, setDraft] = useState(value)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) setDraft(value)
  }, [isFocused, value])

  return (
    <input
      className="material-hex-input"
      type="text"
      aria-label="Base Color hex value"
      value={draft}
      spellCheck={false}
      maxLength={7}
      onFocus={() => setIsFocused(true)}
      onChange={(event) => {
        const nextValue = event.currentTarget.value
        setDraft(nextValue)
        if (/^#[\da-f]{6}$/i.test(nextValue)) onChange(nextValue)
      }}
      onBlur={() => {
        setIsFocused(false)
        if (!/^#[\da-f]{6}$/i.test(draft)) setDraft(value)
      }}
    />
  )
}

function MaterialRange({
  label,
  value,
  disabled = false,
  onChange,
}: {
  label: string
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}) {
  const safeValue = clamp01(value)
  return (
    <div className={`material-control${disabled ? ' disabled' : ''}`}>
      <div className="material-control-heading">
        <label>{label}</label>
        <input
          type="number"
          aria-label={label}
          min={0}
          max={1}
          step={0.01}
          value={formatValue(safeValue)}
          disabled={disabled}
          onChange={(event) => {
            const nextValue = event.currentTarget.valueAsNumber
            if (Number.isFinite(nextValue)) onChange(clamp01(nextValue))
          }}
        />
      </div>
      <input
        className="material-range"
        type="range"
        aria-label={`${label} slider`}
        min={0}
        max={1}
        step={0.01}
        value={safeValue}
        disabled={disabled}
        onChange={(event) => onChange(clamp01(event.currentTarget.valueAsNumber))}
      />
    </div>
  )
}

export function MaterialPanel() {
  const model = useEditorStore((state) => state.model)
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const materialVersion = useEditorStore((state) => state.materialVersion)
  const notifyMaterialChanged = useEditorStore((state) => state.notifyMaterialChanged)
  const [activeSlot, setActiveSlot] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setActiveSlot(0)
    setError(null)
  }, [selectedObject?.uuid])

  const materials = model && selectedObject ? getMaterialsForMesh(model, selectedObject) : []
  const slotIndex = materials.length > 0 ? Math.min(activeSlot, materials.length - 1) : 0
  const material = materials[slotIndex]
  const materialColor = material && 'color' in material ? material.color : null
  const baseColor = materialColor instanceof Color ? `#${materialColor.getHexString(SRGBColorSpace)}` : null
  const metalness = material && 'metalness' in material && typeof material.metalness === 'number' ? material.metalness : null
  const roughness = material && 'roughness' in material && typeof material.roughness === 'number' ? material.roughness : null
  const opacity = material?.opacity ?? null
  const materialState = model && selectedObject ? model.materialStates.get(selectedObject.uuid) : undefined
  const canReset = Boolean(materialState?.edited)

  function changeProperty(property: MaterialProperty, value: string | number) {
    if (!model || !selectedObject) return
    try {
      editMaterialProperty(model, selectedObject, slotIndex, property, value)
      setError(null)
      notifyMaterialChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update this material.')
    }
  }

  function handleReset() {
    if (!model || !selectedObject) return
    if (resetMeshMaterial(model, selectedObject)) {
      setActiveSlot(0)
      setError(null)
      notifyMaterialChanged()
    }
  }

  return (
    <section className="material-panel" aria-label="Material" data-material-version={materialVersion}>
      <div className="material-panel-heading"><span>MATERIAL</span><span className="material-local-tag">LOCAL</span></div>
      {selectedObject && material ? (
        <>
          <div className="material-name" title={material.name || material.type}>{material.name || material.type}</div>
          {materials.length > 1 && (
            <label className="material-slot-label">
              <span>Material Slot</span>
              <select aria-label="Material slot" value={slotIndex} onChange={(event) => setActiveSlot(Number(event.currentTarget.value))}>
                {materials.map((slotMaterial, index) => (
                  <option key={`${selectedObject.uuid}-${index}`} value={index}>
                    {index + 1}. {slotMaterial.name || slotMaterial.type}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="material-controls">
            <div className={`material-control${baseColor ? '' : ' disabled'}`}>
              <div className="material-control-heading"><label>Base Color</label></div>
              {baseColor ? (
                <div className="material-color-inputs">
                  <input type="color" aria-label="Choose Base Color" value={baseColor} onChange={(event) => changeProperty('color', event.currentTarget.value)} />
                  <HexColorInput value={baseColor} onChange={(value) => changeProperty('color', value)} />
                </div>
              ) : (
                <div className="material-unavailable">This material has no editable color property.</div>
              )}
            </div>
            <MaterialRange label="Metallic" value={metalness ?? 0} disabled={metalness === null} onChange={(value) => changeProperty('metalness', value)} />
            <MaterialRange label="Roughness" value={roughness ?? 0} disabled={roughness === null} onChange={(value) => changeProperty('roughness', value)} />
            {opacity !== null && <MaterialRange label="Opacity" value={opacity} onChange={(value) => changeProperty('opacity', value)} />}
          </div>
          {metalness === null || roughness === null ? (
            <div className="material-unavailable">Metallic and Roughness are only available for standard and physical materials.</div>
          ) : null}
          {error && <div className="material-error" role="alert">{error}</div>}
          <button className="reset-material-button" type="button" disabled={!canReset} onClick={handleReset}>Reset Material</button>
        </>
      ) : (
        <div className="material-panel-empty">Select a Mesh to edit its material.</div>
      )}
    </section>
  )
}
