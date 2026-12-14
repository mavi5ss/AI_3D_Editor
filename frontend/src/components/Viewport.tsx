import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import type { Mesh, Object3D, PerspectiveCamera } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { applySelectionHighlight } from '../services/selectionHighlight'
import { useEditorStore } from '../store/editorStore'
import { TransformGizmo } from './TransformGizmo'

function Model({ scene }: { scene: Object3D }) {
  const selectedObject = useEditorStore((state) => state.selectedObject)
  const materialVersion = useEditorStore((state) => state.materialVersion)
  const selectObject = useEditorStore((state) => state.selectObject)

  useEffect(() => {
    if (!selectedObject) return
    return applySelectionHighlight(selectedObject)
  }, [materialVersion, selectedObject])

  function handleClick(event: ThreeEvent<MouseEvent>) {
    if (useEditorStore.getState().transformDragging) return
    const hitObject = event.object
    if (!('isMesh' in hitObject) || !hitObject.isMesh) return
    event.stopPropagation()
    selectObject(hitObject as Mesh)
  }

  return <primitive object={scene} dispose={null} onClick={handleClick} />
}

function CameraRig({
  scene,
  orbitControlsRef,
}: {
  scene: Object3D | null
  orbitControlsRef: RefObject<OrbitControlsImpl | null>
}) {
  const { camera, invalidate } = useThree()
  const focusVersion = useEditorStore((state) => state.focusVersion)
  const bounds = useMemo(() => scene ? new Box3().setFromObject(scene) : null, [scene])

  useEffect(() => {
    if (!bounds || bounds.isEmpty()) return
    const center = bounds.getCenter(new Vector3())
    const size = bounds.getSize(new Vector3())
    const radius = Math.max(size.length() / 2, 0.01)
    const perspectiveCamera = camera as PerspectiveCamera
    const verticalFov = perspectiveCamera.fov * Math.PI / 180
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * perspectiveCamera.aspect)
    const limitingFov = Math.min(verticalFov, horizontalFov)
    const distance = radius / Math.sin(limitingFov / 2) * 1.2
    camera.position.copy(center).add(new Vector3(1, 0.72, 1).normalize().multiplyScalar(distance))
    camera.near = Math.max(radius / 1000, 0.001)
    camera.far = Math.max(distance + radius * 20, 1000)
    camera.updateProjectionMatrix()
    if (orbitControlsRef.current) {
      orbitControlsRef.current.target.copy(center)
      orbitControlsRef.current.update()
    }
    invalidate()
  }, [bounds, camera, focusVersion, invalidate, orbitControlsRef])

  return null
}

function ViewportControls({ scene }: { scene: Object3D | null }) {
  const orbitControlsRef = useRef<OrbitControlsImpl>(null)

  return (
    <>
      <OrbitControls ref={orbitControlsRef} makeDefault enableDamping dampingFactor={0.08} minDistance={0.05} maxDistance={10000} />
      <CameraRig scene={scene} orbitControlsRef={orbitControlsRef} />
      <TransformGizmo orbitControlsRef={orbitControlsRef} />
    </>
  )
}

export function Viewport() {
  const model = useEditorStore((state) => state.model)
  const selectObject = useEditorStore((state) => state.selectObject)
  return (
    <div className="viewport-canvas">
      <Canvas
        camera={{ position: [5, 4, 6], fov: 42, near: 0.01, far: 1000 }}
        dpr={[1, 2]}
        onPointerMissed={(event) => {
          if (event.button === 0 && !useEditorStore.getState().transformDragging) selectObject(null)
        }}
      >
        <color attach="background" args={['#111214']} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[5, 8, 5]} intensity={2.1} />
        <directionalLight position={[-5, 3, -4]} intensity={0.8} color="#aebcff" />
        <Grid position={[0, -0.01, 0]} args={[100, 100]} cellSize={1} cellThickness={0.5} cellColor="#292b30" sectionSize={5} sectionThickness={0.8} sectionColor="#383a40" fadeDistance={45} infiniteGrid />
        <axesHelper args={[2]} />
        <ContactShadows position={[0, -0.02, 0]} opacity={0.32} scale={12} blur={2.5} far={8} />
        <Suspense fallback={null}>{model && <Model key={model.scene.uuid} scene={model.scene} />}</Suspense>
        <ViewportControls scene={model?.scene ?? null} />
      </Canvas>
    </div>
  )
}
