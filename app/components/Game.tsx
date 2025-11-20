'use client'

import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

function Player({ position, onCollision }: any) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [velocity] = useState({ x: 0, y: 0, z: 0 })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const speed = 0.5
      switch (e.key.toLowerCase()) {
        case 'arrowright':
        case 'd':
          velocity.x = speed
          break
        case 'arrowleft':
        case 'a':
          velocity.x = -speed
          break
        case 'arrowup':
        case 'w':
          velocity.z = -speed
          break
        case 'arrowdown':
        case 's':
          velocity.z = speed
          break
        case ' ':
          velocity.y = 0.3
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'arrowright':
        case 'arrowleft':
        case 'd':
        case 'a':
          velocity.x = 0
          break
        case 'arrowup':
        case 'arrowdown':
        case 'w':
        case 's':
          velocity.z = 0
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [velocity])

  useFrame(() => {
    if (!meshRef.current) return

    meshRef.current.position.x += velocity.x
    meshRef.current.position.z += velocity.z

    if (velocity.y > 0) {
      meshRef.current.position.y += velocity.y
      velocity.y -= 0.02
    } else if (meshRef.current.position.y > 0.5) {
      meshRef.current.position.y += velocity.y
      velocity.y -= 0.02
    } else {
      meshRef.current.position.y = 0.5
      velocity.y = 0
    }

    meshRef.current.position.x = Math.max(-10, Math.min(10, meshRef.current.position.x))
    meshRef.current.position.z = Math.max(-10, Math.min(10, meshRef.current.position.z))

    position.x = meshRef.current.position.x
    position.y = meshRef.current.position.y
    position.z = meshRef.current.position.z
  })

  return (
    <mesh ref={meshRef} position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#4CAF50" />
    </mesh>
  )
}

function Obstacle({ position, onPlayerCollision, playerPosition }: any) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (!meshRef.current) return

    meshRef.current.rotation.y += 0.02
    meshRef.current.position.z += 0.05

    if (meshRef.current.position.z > 15) {
      meshRef.current.position.z = -20
      meshRef.current.position.x = (Math.random() - 0.5) * 18
    }

    const distance = Math.sqrt(
      Math.pow(meshRef.current.position.x - playerPosition.x, 2) +
      Math.pow(meshRef.current.position.y - playerPosition.y, 2) +
      Math.pow(meshRef.current.position.z - playerPosition.z, 2)
    )

    if (distance < 1.5) {
      onPlayerCollision()
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ff4444" />
    </mesh>
  )
}

function Coin({ position, onCollect, playerPosition }: any) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [collected, setCollected] = useState(false)

  useFrame(() => {
    if (!meshRef.current || collected) return

    meshRef.current.rotation.y += 0.05
    meshRef.current.position.z += 0.05

    if (meshRef.current.position.z > 15) {
      meshRef.current.position.z = -20
      meshRef.current.position.x = (Math.random() - 0.5) * 18
      setCollected(false)
    }

    const distance = Math.sqrt(
      Math.pow(meshRef.current.position.x - playerPosition.x, 2) +
      Math.pow(meshRef.current.position.y - playerPosition.y, 2) +
      Math.pow(meshRef.current.position.z - playerPosition.z, 2)
    )

    if (distance < 1.5 && !collected) {
      setCollected(true)
      onCollect()
      meshRef.current.position.z = -20
      meshRef.current.position.x = (Math.random() - 0.5) * 18
      setTimeout(() => setCollected(false), 100)
    }
  })

  if (collected) return null

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
      <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
    </mesh>
  )
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="#1a1a1a" />
    </mesh>
  )
}

export default function Game() {
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const playerPosition = useRef({ x: 0, y: 0.5, z: 0 })

  const obstacles = [
    { x: -5, y: 0.5, z: -10 },
    { x: 3, y: 0.5, z: -20 },
    { x: -2, y: 0.5, z: -30 },
    { x: 6, y: 0.5, z: -40 },
    { x: -7, y: 0.5, z: -50 },
  ]

  const coins = [
    { x: 2, y: 0.5, z: -15 },
    { x: -4, y: 0.5, z: -25 },
    { x: 5, y: 0.5, z: -35 },
    { x: -6, y: 0.5, z: -45 },
    { x: 1, y: 0.5, z: -55 },
  ]

  const handleCollision = () => {
    setGameOver(true)
  }

  const handleCoinCollect = () => {
    setScore(prev => prev + 10)
  }

  const resetGame = () => {
    setScore(0)
    setGameOver(false)
    playerPosition.current = { x: 0, y: 0.5, z: 0 }
  }

  return (
    <div className="game-container">
      <div className="ui-overlay">
        <div className="score">امتیاز: {score}</div>
      </div>

      {!gameOver && (
        <div className="instructions">
          استفاده از کلیدهای WASD یا فلش‌ها برای حرکت | فاصله برای پرش | سکه‌ها را جمع کنید و از موانع دوری کنید!
        </div>
      )}

      {gameOver && (
        <div className="game-over">
          <h2>بازی تمام شد!</h2>
          <p style={{ fontSize: '28px', margin: '20px 0' }}>امتیاز نهایی: {score}</p>
          <button onClick={resetGame}>شروع دوباره</button>
        </div>
      )}

      <Canvas
        shadows
        camera={{ position: [0, 5, 10], fov: 60 }}
        style={{ background: '#000' }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />

        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Ground />

        {!gameOver && (
          <>
            <Player position={playerPosition.current} onCollision={handleCollision} />

            {obstacles.map((pos, i) => (
              <Obstacle
                key={`obstacle-${i}`}
                position={[pos.x, pos.y, pos.z]}
                onPlayerCollision={handleCollision}
                playerPosition={playerPosition.current}
              />
            ))}

            {coins.map((pos, i) => (
              <Coin
                key={`coin-${i}`}
                position={[pos.x, pos.y, pos.z]}
                onCollect={handleCoinCollect}
                playerPosition={playerPosition.current}
              />
            ))}
          </>
        )}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  )
}
