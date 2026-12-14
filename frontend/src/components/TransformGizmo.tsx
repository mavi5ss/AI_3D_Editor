import { useEffect, useMemo, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { TransformControls } from 'three/addons/controls/TransformControls.js'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useEditorStore } from '../store/editorStore'

interface TransformGizmoProps {
  orbitControlsRef: RefObject<OrbitControlsImpl | null>
}

export function TransformGizmo({ orbitControlsRef }: TransformGizmoProps) {
  const { camera, gl, scene, invalidate } = useThree()
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const transformMode = useEditorStore((state) => state.transformMode)
  const notifyTransformChanged = useEditorStore((state) => state.notifyTransformChanged)
  const setTransformDragging = useEditorStore((state) => state.setTransformDragging)
  const controls = useMemo(() => new TransformControls(camera, gl.domElement), [camera, gl])
  const helper = useMemo(() => controls.getHelper(), [controls])

  useEffect(() => {
    scene.add(helper)
    invalidate()
    return () => {
      controls.detach()
      scene.remove(helper)
      controls.dispose()
      if (orbitControlsRef.current) orbitControlsRef.current.enabled = true
      setTransformDragging(false)
    }
  }, [controls, helper, invalidate, orbitControlsRef, scene, setTransformDragging])

  useEffect(() => {
    controls.setMode(transformMode)
    controls.setSpace('local')
    invalidate()
  }, [controls, invalidate, transformMode])

  useEffect(() => {
    if (selectedObject) controls.attach(selectedObject)
    else controls.detach()
    invalidate()
  }, [controls, invalidate, selectedObject])

  useEffect(() => {
    const handleDraggingChanged = (event: { value: unknown }) => {
      const isDragging = Boolean(event.value)
      if (orbitControlsRef.current) orbitControlsRef.current.enabled = !isDragging
      if (isDragging) setTransformDragging(true)
      else requestAnimationFrame(() => setTransformDragging(false))
    }
    const handleObjectChange = () => {
      notifyTransformChanged()
      invalidate()
    }

    controls.addEventListener('dragging-changed', handleDraggingChanged)
    controls.addEventListener('objectChange', handleObjectChange)
    return () => {
      controls.removeEventListener('dragging-changed', handleDraggingChanged)
      controls.removeEventListener('objectChange', handleObjectChange)
    }
  }, [controls, invalidate, notifyTransformChanged, orbitControlsRef, setTransformDragging])

  return null
}
