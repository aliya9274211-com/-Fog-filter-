import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Download,
  Image as ImageIcon,
  RefreshCw,
  Upload,
  CloudFog
} from 'lucide-react'

type Preset = {
  name: string
  color: string
  description: string
}

const presets: Preset[] = [
  { name: 'Soft Fog', color: 'rgba(220,235,245,0.45)', description: 'Gentle mist' },
  { name: 'Dense Fog', color: 'rgba(225,235,245,0.78)', description: 'Thick fog' },
  { name: 'Blue Mist', color: 'rgba(100,165,205,0.48)', description: 'Cool blue mist' },
  { name: 'Dreamy', color: 'rgba(245,240,255,0.50)', description: 'Dreamy atmosphere' },
  { name: 'Morning', color: 'rgba(235,240,225,0.48)', description: 'Morning haze' },
  { name: 'Dark Fog', color: 'rgba(65,80,95,0.55)', description: 'Moody fog' }
]

export default function App() {
  const [image, setImage] = useState<string | null>(null)
  const [preset, setPreset] = useState(presets[0])
  const [intensity, setIntensity] = useState(50)
  const [cameraOn, setCameraOn] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop())
    }
  }, [])

  function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => setImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setCameraOn(true)
    } catch {
      alert('Camera access failed. Please allow camera permission.')
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  function downloadImage() {
    if (!image || !canvasRef.current) return

    const img = new Image()

    img.onload = () => {
      const canvas = canvasRef.current!
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight

      ctx.drawImage(img, 0, 0)

      ctx.fillStyle = preset.color.replace(
        /[\d.]+\)$/,
        `${Math.max(0, intensity / 100 * 0.8)})`
      )

      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const link = document.createElement('a')
      link.download = 'fog-filter-image.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    }

    img.src = image
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <CloudFog size={30} />
          <div>
            <h1>FOG FILTER</h1>
            <p>CREATE YOUR ATMOSPHERE</p>
          </div>
        </div>
        <span className="version">BETA 0.1</span>
      </header>

      <section className="hero">
        <h2>Transform Your Photos</h2>
        <p>Add beautiful fog and mist effects to your pictures.</p>
      </section>

      <section className="workspace">
        <div className="preview">
          {image ? (
            <div className="image-preview">
              <img src={image} alt="Selected photo" />
              <div
                className="fog-overlay"
                style={{
                  background: preset.color,
                  opacity: intensity / 100
                }}
              />
            </div>
          ) : (
            <div className="empty-preview">
              <ImageIcon size={58} />
              <h3>Your Preview</h3>
              <p>Upload a photo to get started</p>
            </div>
          )}

          <video
            ref={videoRef}
            className={cameraOn ? 'camera-video active' : 'camera-video'}
            autoPlay
            playsInline
            muted
          />

          <canvas ref={canvasRef} hidden />
        </div>

        <div className="controls">
          <h3>Choose Your Photo</h3>

          <label className="upload-button">
            <Upload size={19} />
            Upload Photo
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={uploadImage}
            />
          </label>

          {!cameraOn ? (
            <button className="camera-button" onClick={startCamera}>
              <Camera size={19} />
              Open Camera
            </button>
          ) : (
            <button className="camera-button" onClick={stopCamera}>
              <RefreshCw size={19} />
              Stop Camera
            </button>
          )}

          <div className="control-divider" />

          <h3>Fog Presets</h3>

          <div className="preset-grid">
            {presets.map(item => (
              <button
                key={item.name}
                className={preset.name === item.name ? 'preset selected' : 'preset'}
                onClick={() => setPreset(item)}
              >
                <span
                  className="preset-swatch"
                  style={{ background: item.color }}
                />
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          <div className="intensity-control">
            <div className="range-heading">
              <label htmlFor="intensity">Fog Intensity</label>
              <strong>{intensity}%</strong>
            </div>

            <input
              id="intensity"
              type="range"
              min="0"
              max="100"
              value={intensity}
              onChange={event => setIntensity(Number(event.target.value))}
            />
          </div>

          <button
            className="download-button"
            disabled={!image}
            onClick={downloadImage}
          >
            <Download size={19} />
            Download Edited Photo
          </button>
        </div>
      </section>

      <footer>
        <p>FOG FILTER · Powered by IBRAHIMSON'S TECHNOLOGIES</p>
      </footer>
    </main>
  )
}
