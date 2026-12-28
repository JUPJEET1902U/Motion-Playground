import React, { useEffect, useRef } from 'react'

// Liquid distortion fragment shader
const fragmentShader = `
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  
  // distortion center based on mouse (normalized)
  vec2 center = vec2(0.5);
  if (u_mouse.x > 0.0) {
    center = vec2(u_mouse.x, u_mouse.y);
  }
  
  // radial distance from center
  float dist = length(uv - center);
  
  // time-based wave amplitude
  float wave = sin(u_time * 2.0 + dist * 10.0) * 0.05;
  
  // angular swirl
  float angle = atan(uv.y - center.y, uv.x - center.x);
  float swirl = sin(u_time * 3.0 + dist * 5.0) * 0.1;
  
  // coordinate distortion
  float cx = uv.x + wave * cos(angle + u_time) * 0.02;
  float cy = uv.y + wave * sin(angle + u_time) * 0.02;
  
  // final color – gradient violet/cyan
  vec3 color1 = vec3(0.76, 0.33, 0.94); // violet
  vec3 color2 = vec3(0.14, 0.85, 0.94); // cyan
  vec3 mixed = mix(color1, color2, dist);
  
  gl_FragColor = vec4(mixed, 1.0);
}
`

export default function LiquidBackground({ reduce }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (reduce) return undefined

    const canvas = canvasRef.current
    if (!canvas) return undefined

    const gl = canvas.getContext('webgl2')
    if (!gl) {
      // fallback: just a solid color canvas
      canvas.style.background = 'var(--bg)'
      return undefined
    }

    const vertexShader = `
      attribute vec2 a_position;
      varying vec2 v_uv;
      void main() {
        v_uv = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `

    const fragmentShaderSource = fragmentShader

    const program = gl.createProgram()
    const vs = gl.createShader(gl.VERTEX_SHADER)
    gl.shaderSource(vs, vertexShader)
    gl.compileShader(vs)
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      console.error('vertex shader error:', gl.getShaderInfoLog(vs))
      return undefined
    }
    const fs = gl.createShader(gl.FRAGMENT_SHADER)
    gl.shaderSource(fs, fragmentShader)
    gl.compileShader(fs)
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      console.error('fragment shader error:', gl.getShaderInfoLog(fs))
      return undefined
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('program link error:', gl.getProgramInfoLog(program))
      return undefined
    }

    // full-screen quad geometry
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)

    const positionAttribute = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(positionAttribute)
    gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0)

    const timeUniform = gl.getUniformLocation(program, 'u_time')
    const resolutionUniform = gl.getUniformLocation(program, 'u_resolution')
    const mouseUniform = gl.getUniformLocation(program, 'u_mouse')

    let mouseX = 0.5
    let mouseY = 0.5
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = (e.clientX - rect.left) / rect.width
      mouseY = (e.clientY - rect.top) / rect.height
    })

    let startTime = Date.now()
    function render() {
      const now = Date.now()
      const dt = (now - startTime) / 1000
      startTime = now

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(program)
      gl.uniform2f(resolutionUniform, canvas.width, canvas.height)
      gl.uniform1f(timeUniform, dt)
      gl.uniform2f(mouseUniform, mouseX, mouseY)

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      requestAnimationFrame(render)
    }
    render()

    return () => {
      canvas.removeEventListener('mousemove', (e) => {})
      cancelAnimationFrame(render)
      gl.deleteProgram(program)
      gl.deleteBuffer(positionBuffer)
    }
  }, [reduce])

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} aria-label="Liquid distortion background" />
}