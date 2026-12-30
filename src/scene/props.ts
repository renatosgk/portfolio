import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { seeded } from './math'

export const VERMILION = '#d8482a'
const SOOT = '#2a2c33'

const paint = (geometry: THREE.BufferGeometry, color: string | THREE.Color) => {
  const tone = new THREE.Color(color)
  const count = geometry.attributes.position.count
  const list = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) tone.toArray(list, i * 3)
  geometry.setAttribute('color', new THREE.BufferAttribute(list, 3))
  return geometry
}

const merge = (parts: THREE.BufferGeometry[]) => {
  const whole = mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part)))
  parts.forEach((part) => part.dispose())
  return whole
}

export const drawn = (width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export const glowTexture = () =>
  drawn(128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, 'rgba(255,246,224,1)')
    fade.addColorStop(0.16, 'rgba(255,214,150,.75)')
    fade.addColorStop(0.45, 'rgba(255,170,96,.2)')
    fade.addColorStop(1, 'rgba(255,150,80,0)')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, 128, 128)
  })

/** Trave e telhado do torii, com as pontas curvadas para cima. Vão de 2,6 e altura de 3,6. */
export function toriiTop() {
  const beam = (width: number, height: number, depth: number, y: number, color: string, lift: number) => {
    const box = new THREE.BoxGeometry(width, height, depth, 20, 1, 1)
    const { position } = box.attributes
    for (let i = 0; i < position.count; i++) {
      position.setY(i, position.getY(i) + lift * Math.abs(position.getX(i) / (width / 2)) ** 2.4)
    }
    box.computeVertexNormals()
    return paint(box.translate(0, y, 0), color)
  }
  return merge([
    beam(3.3, 0.2, 0.16, 2.72, VERMILION, 0),
    beam(0.2, 0.46, 0.13, 3.03, VERMILION, 0),
    beam(3.75, 0.24, 0.24, 3.36, VERMILION, 0.24),
    beam(4.1, 0.12, 0.38, 3.54, SOOT, 0.27),
    ...[-1, 1].map((side) => paint(new THREE.CylinderGeometry(0.19, 0.21, 0.34, 18).translate(side * 1.3, 0.13, 0), SOOT)),
  ])
}

/** Os dois pilares. O meio da textura olha para quem sobe. */
export function toriiPosts() {
  return merge(
    [-1, 1].map((side) =>
      new THREE.CylinderGeometry(0.135, 0.155, 3.35, 22, 1, true).rotateY(Math.PI).translate(side * 1.3, 1.68, 0),
    ),
  )
}

/** Nome gravado na vertical, como nos portais doados em Kyoto. */
export const engraved = (name: string) =>
  drawn(512, 1024, (ctx) => {
    ctx.fillStyle = VERMILION
    ctx.fillRect(0, 0, 512, 1024)
    // Veios leves de madeira pintada.
    const random = seeded(name.length * 97 + 5)
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(90,20,8,${random() * 0.07})`
      ctx.fillRect(random() * 512, 0, 1 + random() * 4, 1024)
    }
    ctx.fillStyle = '#1d1b1e'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const step = Math.min(92, 640 / name.length)
    ctx.font = `800 ${Math.round(step * 0.92)}px "Schibsted Grotesk Variable", system-ui, sans-serif`
    ;[...name].forEach((letter, i) => ctx.fillText(letter, 256, 250 + step * i))
  })

/** Lanterna de pedra. A janela acesa é uma malha à parte. */
export function stoneLantern() {
  const stone = '#a9ada9'
  const dark = '#8c918e'
  return merge([
    paint(new THREE.CylinderGeometry(0.34, 0.4, 0.2, 6).translate(0, 0.1, 0), dark),
    paint(new THREE.CylinderGeometry(0.13, 0.17, 0.95, 12).translate(0, 0.66, 0), stone),
    paint(new THREE.CylinderGeometry(0.36, 0.2, 0.2, 6).translate(0, 1.2, 0), stone),
    ...[0, 1, 2, 3].map((i) =>
      paint(new THREE.BoxGeometry(0.08, 0.36, 0.08).translate(i % 2 ? 0.19 : -0.19, 1.47, i < 2 ? 0.19 : -0.19), dark),
    ),
    paint(new THREE.ConeGeometry(0.58, 0.34, 6).translate(0, 1.8, 0), dark),
    paint(new THREE.SphereGeometry(0.1, 12, 10).translate(0, 2.02, 0), stone),
  ])
}

/** Cedro alto: tronco fino e camadas de flocos que afinam até a ponta. Cerca de 9 unidades. */
export function cedar(seed: number, flakes: number) {
  const random = seeded(seed * 7919 + 13)
  const tones = ['#7f9c8c', '#8fab99', '#a3bba8', '#728f82'].map((c) => new THREE.Color(c))
  const parts = [paint(new THREE.CylinderGeometry(0.05, 0.2, 7.6, 8).translate(0, 3.8, 0), '#7d6b62')]
  for (let i = 0; i < flakes; i++) {
    const t = random() ** 1.15
    const layer = Math.min(1, Math.floor(t * 12) / 11 + random() * 0.05)
    const reach = (1 - layer) * 1.6 + 0.1
    const angle = random() * Math.PI * 2
    const r = reach * Math.sqrt(random())
    const size = 0.12 + random() * 0.14 + (1 - t) * 0.1
    const leaf = new THREE.OctahedronGeometry(1, 0)
      .scale(size * 1.5, size * 0.6, size)
      .rotateY(random() * 3)
      .translate(Math.cos(angle) * r, 2.1 + layer * 6.4 - (r / reach) * 0.55 + random() * 0.25, Math.sin(angle) * r)
    parts.push(paint(leaf, tones[Math.floor(random() * 4)].clone().multiplyScalar(0.86 + 0.2 * (r / reach))))
  }
  return merge(parts.map((part) => (part.deleteAttribute('uv'), part)))
}

/** Monte Fuji: a neve escorre pelas cristas e a base some na bruma. */
export function fuji() {
  const outline = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40
    return new THREE.Vector2(4.2 + 78 * (1 - t) ** 1.75, t * 30)
  })
  const geometry = new THREE.LatheGeometry(outline, 160)
  const { position } = geometry.attributes
  // Cor em RGB e quanto da rocha aparece em alfa: embaixo a montanha vira céu.
  const colors = new Float32Array(position.count * 4)
  const [rock, shade, snow, snowShade] = ['#8d9fb4', '#7387a1', '#fffdfa', '#d9e1ea'].map((c) => new THREE.Color(c))
  const color = new THREE.Color()
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
    const angle = Math.atan2(z, x)
    const t = y / 30
    const ridge = Math.sin(angle * 23) * 0.5 + Math.sin(angle * 41 + 1.7) * 0.32 + Math.sin(angle * 67 + t * 5) * 0.2
    const push = 1 + ridge * 0.022
    position.setXYZ(i, x * push, y + (t > 0.97 ? Math.sin(angle * 5) * 0.4 : 0), z * push)
    const dark = THREE.MathUtils.smoothstep(Math.cos(angle) + ridge * 0.5, -0.25, 0.75)
    const white = THREE.MathUtils.smoothstep(t + ridge * 0.075, 0.58, 0.65)
    color.copy(rock).lerp(shade, dark).lerp(snow.clone().lerp(snowShade, dark), white)
    colors.set([color.r, color.g, color.b, THREE.MathUtils.smoothstep(t, 0.12, 0.66)], i * 4)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4))
  return geometry
}
