import React, { useRef, useEffect, useState } from 'react'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader'
import { Color } from 'three'

export default function NexoraCore({ reduce }) {
  const containerRef = useRef(null)
  const [particleCount, setParticleCount] = useState(
    reduce ? 200 : window.innerWidth < 768 ? 500 : 1200
  )

  useEffect(() => {
    if (reduce) return undefined

    const container = containerRef.current
    if (!container) return undefined

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
    camera.position.z = 15
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true

    // particles
    const particles = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({
        color: 0x7c3aed,
        size: 0.1,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.9,
      })
    )
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const color1 = new Color(0x7c3aed) // violet
    const color2 = new Color(0x22d3ee) // cyan

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const radius = 3 + Math.random() * 2
      positions.set(i * 3, radius * Math.sin(phi) * Math.cos(theta))
      positions.set(i * 3 + 1, radius * Math.sin(phi) * Math.sin(theta))
      positions.set(i * 3 + 2, radius * Math.cos(phi))

      // interpole between violet and cyan based on index
      const mixRatio = i / particleCount
      const mixed = new Color()
      mixed.lerpVectors(color1, color2, mixRatio)
      colors.set(i * 3, mixed.r)
      colors.set(i * 3 + 1, mixed.g)
      colors.set(i * 3 + 2, mixed.b)
    }

    particles.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particles.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    scene.add(particles)

    // lighting
    const ambient = new THREE.AmbientLight(0x404040, 0.6)
    scene.add(ambient)
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
    dirLight.position.set(5, 5, 5)
    scene.add(dirLight)

    // composer for FXAA
    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const fxaaPass = new ShaderPass(FXAAShader)
    fxaaPass.material.uniforms['resolution'].value.set(
      window.innerWidth,
      window.innerHeight
    )
    composer.addPass(fxaaPass)

    let animate = true
    const animate = function () {
      requestAnimationFrame(animate)
      controls.update()
      particles.rotation.y += 0.002
      composer.render()
    }
    animate()

    // resize
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      composer.setSize(window.innerWidth, window.innerHeight)
    })

    return () => {
      animate = false
      container.innerHTML = ''
      renderer.dispose()
      composer.dispose()
      scene.traverse((child) => {
        if (child.geometry) child.geometry.dispose()
        if (child.material) child.material.dispose()
      })
    }
  }, [reduce])

  return <div className="nexora-core" ref={containerRef} aria-label="NEXORA Core 3D visualization" />
}