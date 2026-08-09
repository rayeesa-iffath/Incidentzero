import { useEffect, useState } from 'react'

export function useWebGLSupported() {
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    let canvas: HTMLCanvasElement | null = null
    try {
      canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      setSupported(Boolean(gl))
    } catch {
      setSupported(false)
    }
    return () => {
      if (canvas) {
        canvas.remove()
      }
    }
  }, [])

  return supported
}
