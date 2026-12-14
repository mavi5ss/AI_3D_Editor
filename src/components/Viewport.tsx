import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Grid, OrbitControls } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useEditorStore } from '../store/editorStore'

function Model({ scene }: { scene: import('three').Object3D }) {
  const { camera, invalidate } = useThree()
  const focusVersion = useEditorStore((state) => state.focusVersion)
  const controls = useRef<OrbitControlsImpl>(null)
  const bounds = useMemo(() => new Box3().setFromObject(scene), [scene])
  useEffect(() => {
    const center = bounds.getCenter(new Vector3())
    const size = bounds.getSize(new Vector3())
    const maxDimension = Math.max(size.x, size.y, size.z, 0.01)
    const fov = (camera as import('three').PerspectiveCamera).fov * Math.PI / 180
    const distance = (maxDimension / 2 / Math.tan(fov / 2)) * 1.6
    camera.position.set(center.x + distance * 0.85, center.y + distance * 0.62, center.z + distance * 0.95)
    camera.near = Math.max(maxDimension / 1000, 0.001)
    camera.far = Math.max(maxDimension * 100, 1000)
    camera.updateProjectionMatrix()
    if (controls.current) {
      controls.current.target.copy(center)
      controls.current.update()
    }
    invalidate()
  }, [bounds, camera, focusVersion, invalidate])
  return <primitive object={scene} dispose={null} />
}

export function Viewport() {
  const model = useEditorStore((state) => state.model)
  return (
    <div className="viewport-canvas">
      <Canvas camera={{ position: [5, 4, 6], fov: 42, near: 0.01, far: 1000 }} dpr={[1, 2]}>
        <color attach="background" args={['#111214']} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[5, 8, 5]} intensity={2.1} />
        <directionalLight position={[-5, 3, -4]} intensity={0.8} color="#aebcff" />
        <Grid position={[0, -0.01, 0]} args={[100, 100]} cellSize={1} cellThickness={0.5} cellColor="#292b30" sectionSize={5} sectionThickness={0.8} sectionColor="#383a40" fadeDistance={45} infiniteGrid />
        <axesHelper args={[2]} />
        <ContactShadows position={[0, -0.02, 0]} opacity={0.32} scale={12} blur={2.5} far={8} />
        <Environment preset="city" />
        <Suspense fallback={null}>{model && <Model key={model.scene.uuid} scene={model.scene} />}</Suspense>
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={0.05} maxDistance={10000} />
      </Canvas>
    </div>
  )
}
