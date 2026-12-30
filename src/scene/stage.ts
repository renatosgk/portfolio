import * as THREE from 'three'
import { clamp01, mix, seeded, smooth, span } from './math'
import { cedar, engraved, fuji, glowTexture, stoneLantern, toriiPosts, toriiTop } from './props'

/** O que o visitante lê nos pilares enquanto sobe. */
const NAMES = ['JAVA', 'SPRING', 'PYTHON', 'ORACLE', 'C#', 'RABBITMQ', 'SQL', 'DOCKER', 'PANDAS', 'ANGULAR']
/** O portal do mirante leva a assinatura. */
const SIGNATURE = 'KENJI'
const GATES = 42
const FIRST_Z = -3.4
const LAST_Z = -78
const TERRACE_Z = -92

const curve = new THREE.CatmullRomCurve3(
  ([[0, 0, 26], [0, 0, 10], [0, 0.1, 0], [0.6, 0.6, -12], [3.6, 1.9, -26], [3, 3.6, -40], [-1.6, 5.4, -54], [-2, 7, -68], [0, 7.8, -82], [0, 7.9, -100]] as const)
    .map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  'centripetal',
)

/** Ponto do caminho em uma profundidade. O caminho só anda para a frente, então basta procurar. */
const samples = curve.getSpacedPoints(700)
const at = (z: number, out = new THREE.Vector3()) => {
  let low = 0
  let high = samples.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (samples[middle].z > z) low = middle
    else high = middle
  }
  const [a, b] = [samples[low], samples[high]]
  return out.copy(a).lerp(b, clamp01((a.z - z) / (a.z - b.z || 1)))
}
const heading = (z: number) => {
  const [a, b] = [at(z + 0.6), at(z - 0.6)]
  return Math.atan2(a.x - b.x, a.z - b.z)
}

const land = (x: number, z: number) => {
  const path = at(Math.max(-100, Math.min(26, z)))
  const away = Math.abs(x - path.x)
  const bank = smooth(clamp01((away - 2.6) / 9))
  const rough = Math.sin(x * 0.31 + z * 0.17) * 0.4 + Math.sin(x * 0.13 - z * 0.23) * 0.7
  const hillside = z < 4 ? smooth(clamp01((4 - z) / 30)) : 0
  const cliff = smooth(clamp01((TERRACE_Z - 6 - z) / 16)) * 26
  const side = smooth(clamp01((away - 12) / 26)) * 5 * hillside
  return path.y - 0.12 + bank * (rough * 0.9 + hillside * 1.3) - side * 0.5 - cliff
}

export interface Frame {
  /** 0 no topo da página, 1 quando a resposta chega ao mirante. */
  progress: number
  /** 0–1 enquanto a seção de contato entra. */
  finale: number
  seconds: number
  pointer: { x: number; y: number }
  /** 0–1 na abertura do site: os portais se erguem um a um. */
  intro: number
}

export type Stage = Awaited<ReturnType<typeof createStage>>

export async function createStage(canvas: HTMLCanvasElement, mobile: boolean) {
  await document.fonts.load('800 80px "Schibsted Grotesk Variable"').catch(() => undefined)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 1.6))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  // Nada que faz sombra se move depois da abertura.
  renderer.shadowMap.autoUpdate = false
  canvas.addEventListener('webglcontextrestored', () => (renderer.shadowMap.needsUpdate = true))

  const scene = new THREE.Scene()
  const haze = new THREE.Color()
  const fog = new THREE.Fog('#fff', 18, 120)
  fog.color = haze
  scene.fog = fog
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 600)

  const hemisphere = new THREE.HemisphereLight('#f6f8ff', '#cdbfb2', 1.9)
  const sun = new THREE.DirectionalLight('#fff0dc', 2.3)
  sun.position.set(-26, 40, 6)
  sun.target.position.set(2, 0, -34)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(mobile ? 2048 : 4096)
  sun.shadow.normalBias = 0.06
  sun.shadow.radius = 4
  Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 40, bottom: -40, near: 1, far: 130 })
  const lamp = new THREE.PointLight('#ffb469', 0, 15, 1.5)
  scene.add(hemisphere, sun, sun.target, lamp)

  // Céu em degradê, sol e montanha acompanham a câmera: ficam no infinito.
  const far = new THREE.Group()
  scene.add(far)
  const skyTone = { low: { value: haze }, high: { value: new THREE.Color() } }
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyTone,
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'varying float h; uniform vec3 low; uniform vec3 high; void main(){ gl_FragColor = vec4(mix(low, high, smoothstep(.02, .5, h)), 1.);\n#include <colorspace_fragment>\n}',
    }),
  )
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 210),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tone: { value: new THREE.Color('#ee6a45') }, power: { value: 1 }, halo: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'varying vec2 v; uniform vec3 tone; uniform float power; uniform float halo; void main(){ float r = length(v); float body = smoothstep(.302, .298, r) * smoothstep(-.42, .12, v.y); float glow = exp(-r * 4.2) * smoothstep(1., .4, r) * halo; gl_FragColor = vec4(mix(vec3(1., .8, .55), tone, body), min(1., body * power + glow));\n#include <colorspace_fragment>\n}',
    }),
  )
  const mountain = new THREE.Mesh(fuji(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, fog: false }))
  sky.renderOrder = -3
  disc.renderOrder = -2
  mountain.renderOrder = -1
  far.add(sky, disc, mountain)

  // Terreno
  const plane = new THREE.PlaneGeometry(150, 170, mobile ? 90 : 150, mobile ? 100 : 170).rotateX(-Math.PI / 2).translate(0, 0, -45)
  const spots = plane.attributes.position
  const soil = new Float32Array(spots.count * 3)
  const [moss, grass, clay, dye] = ['#8fa392', '#b9c4ac', '#d8cfbf', '#000'].map((c) => new THREE.Color(c))
  for (let i = 0; i < spots.count; i++) {
    const [x, z] = [spots.getX(i), spots.getZ(i)]
    spots.setY(i, land(x, z))
    const patch = Math.sin(x * 0.4 + Math.sin(z * 0.3) * 2) + Math.cos(z * 0.45 + x * 0.2)
    const away = Math.abs(x - at(Math.max(-100, Math.min(26, z))).x)
    dye.copy(moss).lerp(grass, THREE.MathUtils.smoothstep(patch, -1, 1.4)).lerp(clay, 1 - THREE.MathUtils.smoothstep(away, 1.8, 3.6)).toArray(soil, i * 3)
  }
  plane.computeVertexNormals()
  plane.setAttribute('color', new THREE.BufferAttribute(soil, 3))
  const ground = new THREE.Mesh(plane, new THREE.MeshLambertMaterial({ vertexColors: true }))
  ground.receiveShadow = true
  scene.add(ground)

  const dummy = new THREE.Object3D()
  const random = seeded(2027)

  // Degraus de pedra
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(3.3, 0.3, 0.86), new THREE.MeshLambertMaterial({ color: '#ffffff' }), 128)
  for (let i = 0; i < steps.count; i++) {
    const z = 14 - i * 0.9
    at(z, dummy.position)
    dummy.position.y -= 0.1
    dummy.rotation.set(0, heading(z), 0)
    dummy.scale.set(1 + (random() - 0.5) * 0.06, 1, 1)
    dummy.updateMatrix()
    steps.setMatrixAt(i, dummy.matrix)
    steps.setColorAt(i, dye.set('#d3d2cb').multiplyScalar(0.92 + random() * 0.12))
  }
  steps.receiveShadow = steps.castShadow = true
  scene.add(steps)

  // Portais: o primeiro é o grande, o último fica sozinho no mirante.
  const gates = [
    { z: 0, scale: 2.05 },
    ...Array.from({ length: GATES }, (_, i) => ({ z: mix(FIRST_Z, LAST_Z, i / (GATES - 1)), scale: 1.34 })),
    { z: TERRACE_Z, scale: 1.9 },
  ]
  const lacquer = { emissive: '#d8482a', emissiveIntensity: 0.07 }
  const tops = new THREE.InstancedMesh(toriiTop(), new THREE.MeshLambertMaterial({ vertexColors: true, ...lacquer }), gates.length)
  const postShape = toriiPosts()
  const nameOf = (i: number) => (i === gates.length - 1 ? NAMES.length : i % NAMES.length)
  const posts = [...NAMES, SIGNATURE].map((name, n) => {
    const count = gates.filter((_, i) => nameOf(i) === n).length
    return new THREE.InstancedMesh(postShape, new THREE.MeshLambertMaterial({ map: engraved(name), ...lacquer }), count)
  })
  for (const mesh of [tops, ...posts]) {
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
  }
  const placeGates = (intro: number) => {
    gates.forEach(({ z, scale }, i) => {
      const t = clamp01(intro * 2.4 - (i / gates.length) * 1.4)
      // Sobe, passa um pouco e assenta.
      const rise = smooth(t) * (1 + Math.sin(t * Math.PI) * 0.06)
      at(z, dummy.position)
      dummy.rotation.set(0, heading(z), 0)
      dummy.scale.set(scale, Math.max(0.001, scale * rise), scale)
      dummy.updateMatrix()
      tops.setMatrixAt(i, dummy.matrix)
      const n = nameOf(i)
      posts[n].setMatrixAt(n === NAMES.length ? 0 : Math.floor(i / NAMES.length), dummy.matrix)
    })
    for (const mesh of [tops, ...posts]) mesh.instanceMatrix.needsUpdate = true
  }

  // Lanternas de pedra ao longo da subida
  const lanternSpots: THREE.Vector3[] = []
  for (const z of [5.5, 0.8, -88, -91]) for (const side of [-1, 1]) lanternSpots.push(new THREE.Vector3(at(z).x + side * (z > -10 ? 4.4 : 3.6), 0, z))
  for (let z = -8; z > -80; z -= 7.2) for (const side of [-1, 1]) lanternSpots.push(new THREE.Vector3(at(z).x + side * 2.75, 0, z))
  const lanterns = new THREE.InstancedMesh(stoneLantern(), new THREE.MeshLambertMaterial({ vertexColors: true }), lanternSpots.length)
  const flame = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), lanternSpots.length)
  const glow = glowTexture()
  const halos = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ map: glow, size: 3.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }),
  )
  dummy.scale.setScalar(1)
  dummy.rotation.set(0, 0, 0)
  lanternSpots.forEach((spot, i) => {
    spot.y = land(spot.x, spot.z)
    dummy.position.copy(spot)
    dummy.updateMatrix()
    lanterns.setMatrixAt(i, dummy.matrix)
    dummy.position.y += 1.47
    dummy.updateMatrix()
    flame.setMatrixAt(i, dummy.matrix)
  })
  halos.geometry.setFromPoints(lanternSpots.map((spot) => spot.clone().setY(spot.y + 1.47)))
  lanterns.castShadow = true
  scene.add(lanterns, flame, halos)

  // Bosque de cedros dos dois lados, aberto no mirante e atrás do título.
  const kinds = mobile ? 2 : 3
  const total = mobile ? 90 : 190
  for (let k = 0; k < kinds; k++) {
    const spotsFor: THREE.Matrix4[] = []
    while (spotsFor.length < total / kinds) {
      const z = 2 - random() * 88
      const side = random() > 0.5 ? 1 : -1
      const x = at(z).x + side * (7.6 + random() ** 1.4 * 32)
      // Clareira atrás do título.
      if (z > -34 && x < -3 && x > -30) continue
      dummy.position.set(x, land(x, z) - 0.2, z)
      dummy.rotation.set(0, random() * 6, 0)
      dummy.scale.setScalar(0.62 + random() * 0.6)
      dummy.updateMatrix()
      spotsFor.push(dummy.matrix.clone())
    }
    const trees = new THREE.InstancedMesh(cedar(k + 1, mobile ? 260 : 560), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#9db8a8', emissiveIntensity: 0.12 }), spotsFor.length)
    spotsFor.forEach((matrix, i) => trees.setMatrixAt(i, matrix))
    trees.castShadow = trees.receiveShadow = true
    scene.add(trees)
  }

  // O pedido: uma luz que sobe na frente do visitante, com rastro.
  const TRAIL = 26
  const sparks = Array.from({ length: TRAIL }, (_, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    sprite.scale.setScalar(i ? 0.6 * (1 - i / TRAIL) + 0.06 : 1.7)
    scene.add(sprite)
    return sprite
  })
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), new THREE.MeshBasicMaterial({ color: '#fffaf0', fog: false }))
  scene.add(core)

  // Pétalas no mirante
  const PETALS = mobile ? 60 : 130
  const petals = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.075, 6).scale(1, 0.62, 1),
    new THREE.MeshBasicMaterial({ color: '#f7b9ab', side: THREE.DoubleSide, fog: false }),
    PETALS,
  )
  petals.frustumCulled = false
  const seeds = Array.from({ length: PETALS }, () => [random(), random(), random(), random()])
  scene.add(petals)

  const [mist, dusk, dawn] = ['#e7ebea', '#232b45', '#fbe0cb'].map((c) => new THREE.Color(c))
  const [mistHigh, duskHigh, dawnHigh] = ['#cfdbe0', '#141a2e', '#f3c9bd'].map((c) => new THREE.Color(c))
  const spot = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  const [homePos, homeLook] = [new THREE.Vector3(), new THREE.Vector3()]
  const [endPos, endLook] = [new THREE.Vector3(), new THREE.Vector3()]
  let shift = 0
  let tall = false
  let width = 1
  let height = 1

  const resize = (w: number, h: number) => {
    width = w
    height = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    tall = camera.aspect < 0.9
    camera.fov = tall ? 56 : mix(40, 50, clamp01((1.6 - camera.aspect) / 0.7))
    // O portal fica à direita do título; em pé, fica embaixo dele.
    shift = tall ? 0 : 0.2
    homePos.set(tall ? 0.6 : -1.4, tall ? 2.6 : 2.3, tall ? 24 : 18.5)
    homeLook.set(tall ? 0.2 : 0.3, tall ? 7.4 : 4.6, 0)
    endPos.set(tall ? 0.2 : 0.5, 10.1, -77.6)
    endLook.set(0, tall ? 12.6 : 11.6, -100)
    camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate = true
  }

  let raised = -1
  const render = ({ progress, finale, seconds, pointer, intro }: Frame) => {
    if (intro !== raised) {
      placeGates(intro)
      raised = intro
      renderer.shadowMap.needsUpdate = true
    }
    const enter = smooth(span(progress, 0.02, 0.2))
    const arrive = smooth(span(progress, 0.74, 0.92))
    const dark = smooth(span(progress, 0.1, 0.26)) * (1 - smooth(span(progress, 0.68, 0.88)))
    const day = smooth(span(progress, 0.66, 0.9))

    // Sobe em ritmo constante; a câmera vai na altura dos olhos.
    const walkZ = mix(5, -80, span(progress, 0.08, 0.84))
    at(walkZ, spot).y += 1.75
    at(walkZ - 7.5, ahead).y += 1.9
    const bob = Math.sin(walkZ * 1.6) * 0.035 * enter * (1 - arrive)
    camera.position.copy(homePos).lerp(spot, enter).lerp(endPos, arrive)
    // No contato, atravessa o último portal e fica só a paisagem.
    const beyond = smooth(finale)
    camera.position.y += bob + beyond * 1.4
    camera.position.z -= beyond * 19
    camera.position.x += pointer.x * mix(0.5, 0.16, enter)
    camera.position.y -= pointer.y * 0.16
    const look = homeLook.clone().lerp(ahead, enter).lerp(endLook, arrive)
    look.z -= beyond * 40
    look.y += beyond * 2
    camera.lookAt(look)
    const aside = shift * Math.max(1 - enter, arrive)
    // Em pé, a cena desce para o texto ficar sobre o céu limpo.
    const drop = tall ? mix(0.2 * (1 - enter), mix(0.03, 0.27, beyond), arrive) : 0
    camera.setViewOffset(width, height, -aside * width, -drop * height, width, height)

    haze.copy(mist).lerp(dusk, dark).lerp(dawn, day * (1 - dark))
    skyTone.high.value.copy(mistHigh).lerp(duskHigh, dark).lerp(dawnHigh, day * (1 - dark))
    fog.near = mix(mix(16, 5, dark), 26, day)
    fog.far = mix(mix(105, 44, dark), 150, day)
    hemisphere.intensity = mix(mix(1.9, 0.5, dark), 1.75, day)
    sun.intensity = mix(mix(2.3, 0.18, dark), 2.5, day)
    sun.color.set('#fff0dc').lerp(dye.set('#ffc79a'), day)

    far.position.copy(camera.position)
    disc.position.set(mix(tall ? 0 : 7, -2, arrive), mix(tall ? 84 : 76, 40, arrive) + beyond * 14, -300)
    disc.scale.setScalar(mix(tall ? 1.25 : 1.75, 1, arrive))
    disc.material.uniforms.power.value = (1 - dark) * mix(0.9, 0.95, day)
    disc.material.uniforms.halo.value = day * 0.55
    mountain.position.set(mix(26, -2, arrive), mix(4, -10, arrive), -230)
    mountain.scale.setScalar(mix(1.05, 1.25, arrive))
    // O Fuji só aparece na chegada.
    mountain.material.opacity = day * (1 - dark)

    // A luz corre à frente e, no fim, para sob o último portal.
    const runZ = Math.max(TERRACE_Z, mix(4.5, -99, span(progress, 0.05, 0.86))) - beyond * 5
    const shown = smooth(span(progress, 0.03, 0.09))
    sparks.forEach((sprite, i) => {
      const z = Math.min(9, runZ + i * 0.19)
      at(z, sprite.position)
      sprite.position.x += Math.sin(z * 0.9) * 0.42
      sprite.position.y += 1.65 + Math.sin(z * 1.3 + 1) * 0.24 + Math.sin(seconds * 1.6) * 0.05
      const still = i ? 1 - smooth(span(progress, 0.86, 0.92)) : 1
      sprite.material.opacity = shown * still * (i ? 0.5 * (1 - i / TRAIL) : 0.95)
    })
    core.position.copy(sparks[0].position)
    core.scale.setScalar(Math.max(0.001, shown * (1 + Math.sin(seconds * 3) * 0.06)))
    lamp.position.copy(core.position)
    lamp.intensity = shown * mix(5, 24, dark)
    halos.material.opacity = 0.12 + dark * 0.75

    petals.visible = day > 0.02
    if (petals.visible) {
      seeds.forEach(([a, b, c, d], i) => {
        const fall = (a + seconds * (0.02 + d * 0.022)) % 1
        dummy.position.set((b - 0.5) * 24 + fall * 5 + Math.sin(seconds * 0.6 + i) * 0.6, 17 - fall * 12, -84 - c * 16 - beyond * 20)
        dummy.rotation.set(seconds * (0.5 + d) + i, seconds * 0.7 + i, i)
        dummy.scale.setScalar(day * (0.7 + d * 0.8))
        dummy.updateMatrix()
        petals.setMatrixAt(i, dummy.matrix)
      })
      petals.instanceMatrix.needsUpdate = true
    }
    renderer.render(scene, camera)
  }

  placeGates(1)
  await renderer.compileAsync(scene, camera)

  return {
    resize,
    render,
    dispose: () => {
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh || item instanceof THREE.Points) {
          item.geometry.dispose()
          const material = item.material as THREE.MeshLambertMaterial
          material.map?.dispose()
          material.dispose()
        }
      })
      renderer.dispose()
    },
  }
}
