import { useState } from 'react'
import { Box, ChevronDown, Cuboid, Layers3 } from 'lucide-react'
import { useEditorStore } from '../store/editorStore'
import type { SceneNode } from '../types/editor'

interface TreeNodeProps {
  node: SceneNode
  depth: number
  selectedId: string | null
  onSelect: (node: SceneNode) => void
}

function TreeNode({ node, depth, selectedId, onSelect }: TreeNodeProps) {
  const hasChildren = node.children.length > 0
  const [isExpanded, setIsExpanded] = useState(true)
  const isSelected = node.isMesh && node.id === selectedId

  return (
    <div>
      <button
        type="button"
        className={`tree-node${node.isMesh ? ' is-mesh' : ' is-group'}${isSelected ? ' selected' : ''}`}
        style={{ paddingLeft: `${depth * 14 + 29}px` }}
        title={`${node.name} · ${node.type}`}
        aria-expanded={hasChildren ? isExpanded : undefined}
        onClick={() => node.isMesh ? onSelect(node) : setIsExpanded((expanded) => !expanded)}
      >
        {hasChildren ? <ChevronDown className={isExpanded ? '' : 'collapsed'} size={12} /> : <span className="tree-spacer" />}
        {node.isMesh ? <Cuboid size={13} /> : <Box size={13} />}
        <span>{node.name}</span>
      </button>
      {hasChildren && isExpanded && node.children.map((child) => (
        <TreeNode key={child.id} node={child} depth={depth + 1} selectedId={selectedId} onSelect={onSelect} />
      ))}
    </div>
  )
}

export function SceneHierarchy() {
  const model = useEditorStore((state) => state.model)
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const selectObject = useEditorStore((state) => state.selectObject)

  function handleSelect(node: SceneNode) {
    const mesh = model?.meshes.find((entry) => entry.id === node.id)
    if (mesh) selectObject(mesh.object)
  }

  return (
    <aside className="sidebar hierarchy-panel">
      <div className="panel-heading"><span>SCENE HIERARCHY</span><Layers3 size={15} /></div>
      <div className="tree-root"><ChevronDown size={14} /><Box size={15} /><span>Scene</span></div>
      {model ? (
        <div className="tree-content">
          <div className="tree-model"><ChevronDown size={13} /><Cuboid size={14} /><span title={model.name}>{model.name}</span></div>
          <TreeNode node={model.hierarchy} depth={0} selectedId={selectedObject?.uuid ?? null} onSelect={handleSelect} />
        </div>
      ) : (
        <div className="hierarchy-empty">Your scene is empty.<br />Import a model to get started.</div>
      )}
      <div className="hierarchy-footer"><span className="live-dot" />{model ? `${model.meshes.length} OBJECTS` : '0 OBJECTS'}</div>
    </aside>
  )
}
