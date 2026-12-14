import { Box, ChevronDown, Cuboid, Layers3 } from 'lucide-react'
import { useEditorStore } from '../store/editorStore'

export function SceneHierarchy() {
  const model = useEditorStore((state) => state.model)
  return (
    <aside className="sidebar hierarchy-panel">
      <div className="panel-heading"><span>SCENE HIERARCHY</span><Layers3 size={15} /></div>
      <div className="tree-root"><ChevronDown size={14} /><Box size={15} /><span>Scene</span></div>
      {model ? (
        <div className="tree-content">
          <div className="tree-model"><ChevronDown size={13} /><Cuboid size={14} /><span title={model.name}>{model.name}</span></div>
          {model.meshes.map((mesh) => (
            <div className="tree-mesh" key={mesh.id} title={`${mesh.name} · ${mesh.type}`}><Cuboid size={13} /><span>{mesh.name}</span></div>
          ))}
        </div>
      ) : (
        <div className="hierarchy-empty">Your scene is empty.<br />Import a model to get started.</div>
      )}
      <div className="hierarchy-footer"><span className="live-dot" />{model ? `${model.meshes.length} OBJECTS` : '0 OBJECTS'}</div>
    </aside>
  )
}
