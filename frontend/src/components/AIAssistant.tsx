import { ArrowUp, Bot, Sparkles, WandSparkles } from 'lucide-react'
import { MaterialPanel } from './MaterialPanel'
import { TransformPanel } from './TransformPanel'
import { useEditorStore } from '../store/editorStore'

function formatNumber(value: number): string {
  return Number(value.toFixed(3)).toString()
}

function SelectedObjectInfo() {
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const model = useEditorStore((state) => state.model)
  const transformVersion = useEditorStore((state) => state.transformVersion)
  const meshName = selectedObject
    ? (model?.meshes.find((mesh) => mesh.id === selectedObject.uuid)?.name ?? (selectedObject.name || 'Unnamed Mesh'))
    : null

  return (
    <section className="selected-object-panel" aria-live="polite" data-transform-version={transformVersion}>
      <div className="selected-object-heading">SELECTED OBJECT</div>
      {selectedObject ? (
        <>
          <div className="selected-object-name" title={meshName ?? 'Unnamed Mesh'}>{meshName}</div>
          <dl className="object-properties">
            <div><dt>Object Type</dt><dd>{selectedObject.type}</dd></div>
            <div><dt>Position</dt><dd>{formatNumber(selectedObject.position.x)}, {formatNumber(selectedObject.position.y)}, {formatNumber(selectedObject.position.z)}</dd></div>
            <div><dt>Rotation</dt><dd>{formatNumber(selectedObject.rotation.x * 180 / Math.PI)}°, {formatNumber(selectedObject.rotation.y * 180 / Math.PI)}°, {formatNumber(selectedObject.rotation.z * 180 / Math.PI)}°</dd></div>
            <div><dt>Scale</dt><dd>{formatNumber(selectedObject.scale.x)}, {formatNumber(selectedObject.scale.y)}, {formatNumber(selectedObject.scale.z)}</dd></div>
          </dl>
        </>
      ) : (
        <div className="selected-object-empty">Select a Mesh in the viewport or hierarchy to inspect its transform.</div>
      )}
    </section>
  )
}

export function AIAssistant() {
  return (
    <aside className="sidebar assistant-panel">
      <div className="panel-heading"><span>AI ASSISTANT</span><span className="beta-tag">BETA</span></div>
      <div className="assistant-intro">
        <div className="assistant-orb"><Sparkles size={19} /></div>
        <h2>Your creative copilot.</h2>
        <p>AI-assisted editing is coming soon.</p>
      </div>
      <SelectedObjectInfo />
      <TransformPanel />
      <MaterialPanel />
      <div className="chat-history" role="log" aria-label="Chat history">
        <div className="chat-empty"><WandSparkles size={16} /><span>Your editing conversation will appear here.</span></div>
        <div className="chat-notice"><Bot size={15} /><span>This assistant is a UI preview. AI features are not enabled yet.</span></div>
      </div>
      <div className="assistant-spacer" />
      <form className="prompt-box" onSubmit={(event) => event.preventDefault()}>
        <textarea aria-label="Message the AI assistant" placeholder="AI assistant is not enabled yet" disabled />
        <button type="submit" disabled aria-label="Send message"><ArrowUp size={16} /></button>
      </form>
      <div className="privacy-note">No message will be sent while AI is disabled.</div>
    </aside>
  )
}
