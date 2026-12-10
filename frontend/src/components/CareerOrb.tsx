import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from 'lucide-react'

function OrbScene({ reducedMotion }: { reducedMotion: boolean }) {
  const elapsed = useRef(0)
  const core = useRef<{ rotation: { x: number; y: number; z: number } }>(null)
  const ring = useRef<{ rotation: { x: number; y: number; z: number } }>(null)
  const outerRing = useRef<{ rotation: { x: number; y: number; z: number } }>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    elapsed.current += delta
    const time = elapsed.current
    if (core.current) {
      core.current.rotation.y = time * 0.18
      core.current.rotation.x = Math.sin(time * 0.15) * 0.1
    }
    if (ring.current) ring.current.rotation.z = time * 0.12
    if (outerRing.current) outerRing.current.rotation.x = time * 0.08
  })

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.06, 2]} />
        <meshStandardMaterial
          color="#8069ff"
          emissive="#4c28cf"
          emissiveIntensity={0.75}
          metalness={0.3}
          roughness={0.28}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.78, 20, 20]} />
        <meshBasicMaterial color="#846cff" transparent opacity={0.13} />
      </mesh>
      <mesh ref={ring} rotation={[1.12, 0.2, 0.3]}>
        <torusGeometry args={[1.34, 0.012, 6, 90]} />
        <meshBasicMaterial color="#80f2ff" transparent opacity={0.85} />
      </mesh>
      <mesh ref={outerRing} rotation={[0.4, 1.18, 0.6]}>
        <torusGeometry args={[1.55, 0.008, 5, 90]} />
        <meshBasicMaterial color="#aa8cff" transparent opacity={0.48} />
      </mesh>
      <mesh position={[0.84, 0.56, 0.56]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color="#a6f7ff" />
      </mesh>
      <pointLight color="#8b6cff" intensity={3} distance={5} />
      <pointLight position={[2, 1, 2]} color="#43dff5" intensity={1.2} distance={4} />
    </group>
  )
}

export default function CareerOrb({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="career-orb" aria-label="Animated 3D AI career intelligence sphere" role="img">
      <div className="career-orb-glow" />
      <Canvas
        camera={{ position: [0, 0, 4.3], fov: 42 }}
        dpr={[1, 1.35]}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        fallback={<div className="orb-fallback"><Sparkles size={54} /></div>}
      >
        <ambientLight intensity={0.9} />
        <OrbScene reducedMotion={reducedMotion} />
      </Canvas>
      <div className="orb-caption"><span /> CAREER INTELLIGENCE ONLINE</div>
    </div>
  )
}
