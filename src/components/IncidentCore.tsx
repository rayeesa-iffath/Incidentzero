import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls, useCursor } from '@react-three/drei'
import { useMemo, useState, useRef, useEffect } from 'react'
import { useWebGLSupported } from '../hooks/useWebGLSupported'
import type { RelationshipLink, RelationshipNode } from '../types'

interface IncidentCoreProps {
  nodes: RelationshipNode[]
  links: RelationshipLink[]
  selectedId?: string
  isInvestigating?: boolean
  onSelectNode?: (nodeId: string) => void
}

const nodePositions: Record<string, [number, number, number]> = {
  incident: [0, 0, 0],
  evidence: [-1.5, 0.8, 0],
  url: [1.6, 0.8, 0],
  person: [-1.5, -0.9, 0],
  ip: [1.6, -0.9, 0],
  system: [-0.25, -1.8, 0],
  event: [0.75, -1.8, 0],
  alert: [0, 1.8, 0],
  hash: [0, -2.5, 0],
}

const nodeColors: Record<string, string> = {
  incident: '#60a5fa',
  evidence: '#38bdf8',
  url: '#22c55e',
  person: '#facc15',
  ip: '#fb7185',
  system: '#a855f7',
  event: '#f97316',
  alert: '#ef4444',
  hash: '#0ea5e9',
}

function CoreNode({ node, position, active, onSelect, dimmed }: { node: RelationshipNode; position: [number, number, number]; active: boolean; onSelect?: (nodeId: string) => void; dimmed?: boolean }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<any>(null)
  const color = nodeColors[node.type] ?? '#94a3b8'
  useCursor(hovered)

  // size by type
  const baseSize = node.type === 'incident' ? 0.34 : node.type === 'evidence' ? 0.22 : node.type === 'event' ? 0.14 : 0.16

  // pulse based on metadata confidence / severity
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    const confidence = (node.metadata && Number(node.metadata.confidence)) || (node as any).confidence || 60
    const pulse = (Math.sin(t * (confidence > 80 ? 2.2 : 1.2)) + 1) * (confidence > 80 ? 0.03 : 0.01)
    const hoverScale = hovered ? 1.08 : 1
    const activeScale = active ? 1.2 : 1
    ref.current.scale.setScalar(baseSize * (1 + pulse) * hoverScale * activeScale)
    // subtle color change for critical
    if (active) ref.current.material.emissiveIntensity = 0.6
    else ref.current.material.emissiveIntensity = hovered ? 0.2 : 0.06
  })

  const onPointerOver = (e: any) => { e.stopPropagation(); setHovered(true) }
  const onPointerOut = (e: any) => { e.stopPropagation(); setHovered(false) }
  const onClick = (e: any) => { e.stopPropagation(); onSelect?.(node.id) }

  // choose geometry per type
  const geometry = node.type === 'system' ? <boxGeometry args={[1,1,1]} /> : <sphereGeometry args={[1, 12, 12]} />

  return (
    <mesh ref={ref} position={position} onPointerOver={onPointerOver} onPointerOut={onPointerOut} onClick={onClick}>
      {geometry}
      <meshStandardMaterial color={dimmed ? 'rgba(120,120,120,0.4)' : color} emissive={color} emissiveIntensity={0.06} metalness={0.2} roughness={0.6} />
      {hovered && (
        <Html center distanceFactor={6} className="html-label">
          <div className="node-tooltip">
            <strong>{node.name}</strong>
            <div className="node-meta">{node.type.toUpperCase()}</div>
          </div>
        </Html>
      )}
    </mesh>
  )
}

function LinkSegment({ source, target, important, active, dimmed }: { source: [number, number, number]; target: [number, number, number]; important?: boolean; active?: boolean; dimmed?: boolean }) {
  const ref = useRef<any>(null)
  const particle = useRef<any>(null)

  useFrame(({ clock }) => {
    if (ref.current) {
      // animate dash offset if possible (line material doesn't support in r3f consistently)
      const t = clock.getElapsedTime() * (important ? 1.6 : 0.9)
      if (ref.current.material && 'dashOffset' in ref.current.material) {
        ref.current.material.dashOffset = -t * 4
      }
    }
    if (particle.current) {
      const t = (clock.getElapsedTime() * (important ? 0.4 : 0.2)) % 1
      // linear interpolate
      particle.current.position.x = source[0] + (target[0] - source[0]) * t
      particle.current.position.y = source[1] + (target[1] - source[1]) * t
      particle.current.position.z = source[2] + (target[2] - source[2]) * t
    }
  })

  return (
    <>
      <line ref={ref}>
        <bufferGeometry attach="geometry">
          <bufferAttribute attach="attributes-position" args={[new Float32Array([...source, ...target]), 3]} />
        </bufferGeometry>
        <lineBasicMaterial attach="material" color={active ? '#ffffff' : (dimmed ? 'rgba(150,150,150,0.22)' : '#5eead4')} linewidth={1} transparent opacity={dimmed ? 0.12 : important ? 0.85 : 0.5} />
      </line>
      {important && (
        <mesh ref={particle}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color={'#7dd3fc'} emissive={'#7dd3fc'} emissiveIntensity={0.6} />
        </mesh>
      )}
    </>
  )
}

export default function IncidentCore({ nodes, links, selectedId, isInvestigating, onSelectNode }: IncidentCoreProps) {
  const supported = useWebGLSupported()
  const [visible, setVisible] = useState<Record<string, boolean>>({})
  const controlsRef = useRef<any>(null)

  const positions = useMemo(
    () =>
      nodes.reduce((map, node) => {
        const position = nodePositions[node.type] || [Math.random() * 2 - 1, Math.random() * 2 - 1, 0]
        map[node.id] = position
        return map
      }, {} as Record<string, [number, number, number]>),
    [nodes],
  )

  // Reveal nodes progressively when investigating toggles
  useEffect(() => {
    let mounted = true
    if (nodes.length === 0) return
    const map: Record<string, boolean> = {}
    if ((window as any).innerWidth < 420) {
      nodes.forEach((n) => (map[n.id] = true))
      setVisible(map)
      return
    }

    if (isInvestigating) {
      nodes.forEach((n) => (map[n.id] = false))
      setVisible(map)
      nodes.forEach((node, i) => {
        setTimeout(() => {
          if (!mounted) return
          setVisible((prev) => ({ ...prev, [node.id]: true }))
        }, 120 * i)
      })
    } else {
      // investigation finished or inactive -> show all and stop anim
      nodes.forEach((n) => (map[n.id] = true))
      setVisible(map)
    }

    return () => { mounted = false }
  }, [nodes, isInvestigating])

  const handleSelect = (nodeId: string) => {
    // single source of truth: bubble selection to parent
    onSelectNode?.(nodeId)
  }

  // respond to external selection changes (selectedId)
  useEffect(() => {
    if (!selectedId || !positions[selectedId] || !controlsRef.current) return
    const pos = positions[selectedId]
    // gently move camera and focus
    controlsRef.current.target.set(pos[0], pos[1], pos[2])
    controlsRef.current.update()
    const cam = controlsRef.current.object || controlsRef.current.camera
    if (cam) cam.position.set(pos[0] + 2.5, pos[1] + 2.0, pos[2] + 3.5)
  }, [selectedId, positions])

  if (!supported) {
    return (
      <div className="core-fallback">
        <div className="fallback-graphic">
          <span>INCIDENT</span>
          <div className="fallback-links">
            {nodes.slice(0, 5).map((node) => (
                <div key={node.id} className={`fallback-node ${node.id === selectedId ? 'active' : ''}`} onClick={() => handleSelect(node.id)}>
                  {node.type.toUpperCase()}
                </div>
              ))}
          </div>
        </div>
        <p className="fallback-copy">WebGL unavailable. Showing a simplified relationship overview.</p>
      </div>
    )
  }

  return (
    <div className="incident-core">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={0.9} />
        <OrbitControls ref={controlsRef} enablePan enableZoom enableRotate enableDamping dampingFactor={0.08} />

        {/* Links first so they appear behind nodes */}
        {links.map((link) => {
          const sourcePos = positions[link.sourceNodeId]
          const targetPos = positions[link.targetNodeId]
          if (!sourcePos || !targetPos) return null
          // don't draw relationships until both endpoints are visible during investigation
          if (isInvestigating && (!visible[link.sourceNodeId] || !visible[link.targetNodeId])) return null
          const important = link.confidenceScore > 70 || link.confidence === 'CONFIRMED'
          const activeEdge = Boolean(selectedId && (link.sourceNodeId === selectedId || link.targetNodeId === selectedId))
          const dimmed = selectedId ? !activeEdge : false
          return <LinkSegment key={link.id} source={sourcePos} target={targetPos} important={important} active={activeEdge} dimmed={dimmed} />
        })}

        {nodes.map((node) => {
          const pos = positions[node.id]
          const isSelected = node.id === selectedId
          const dimmed = selectedId ? (node.id !== selectedId && !links.some(l => (l.sourceNodeId === selectedId && l.targetNodeId === node.id) || (l.targetNodeId === selectedId && l.sourceNodeId === node.id))) : false
          // visibility
          if (isInvestigating && !visible[node.id]) return null
          return <CoreNode key={node.id} node={node} position={pos} active={isSelected} onSelect={handleSelect} dimmed={dimmed} />
        })}
      </Canvas>
      {selectedId && (
        <div className="core-keynote">
          <strong>Selected node</strong>
          <span>{nodes.find((node) => node.id === selectedId)?.name}</span>
        </div>
      )}
    </div>
  )
}
