// Sistema de tejados desmontables (0.24.0).
//
// Cada edificio con interior modelado se registra con:
//   id, nombre        identificador y nombre visible
//   marco {X0,Z0,A}   marco local (u, v) del edificio, el mismo que usa su modelo
//   rect [u0,u1,v0,v1] huella local que puede recortarse (nada fuera de ella se toca)
//   suelo             cota del pavimento interior (m, coordenadas del juego)
//   luz               anchura interior de referencia para calcular el corte
//   minCorte, maxCorte altura mínima y máxima del corte sobre el suelo
//   factor            proporción de la luz que debe verse desde la cámara
//   poche             color de la sección cortada de los muros
//   ocultar()         objetos que se retiran: cubiertas y techos interiores
//   cortar()          objetos que se seccionan: muros, arcos, vanos
//   mostrar()         objetos interiores que solo se dibujan con el tejado quitado
//   preparar()        construcción diferida del interior (opcional)
//
// Con el tejado quitado, las cubiertas suben y se desvanecen, y los muros se
// seccionan solo en la mitad del edificio más cercana a la cámara y solo por
// encima de una altura que depende de la inclinación de la cámara. La mitad
// opuesta, las torres lejanas, los retablos, las imágenes y el mobiliario se
// conservan enteros. La cámara isométrica del juego no cambia.
import * as T from 'three'

const DUR = .42
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
const meshes = list => {
  const out = []
  for (const o of list) if (o) o.traverse(m => { if (m.isMesh) out.push(m) })
  return out
}

export function tejados() {
  const entries = new Map()
  // El grupo de la capilla ya incorpora su cota local del MDT.
  const cotas = new WeakMap()

  function register(cfg) {
    const e = {
      factor: .35, minCorte: 2.2, maxCorte: 9, poche: 0xd9d1c2, ocultar: () => [], cortar: () => [], mostrar: () => [],
      ...cfg, abierto: false, t: 0, listo: false, ultimo: null,
    }
    e.planes = Array.from({ length: 6 }, () => new T.Plane())
    e.capU = { value: new T.Color(e.poche ?? 0) }
    e.onU = { value: 0 }
    const c = Math.cos(e.marco.A), s = Math.sin(e.marco.A)
    e.U = new T.Vector3(c, 0, s); e.V = new T.Vector3(-s, 0, c)
    e.O = new T.Vector3(e.marco.X0, 0, e.marco.Z0)
    const [u0, u1, v0, v1] = e.rect, ou = e.U.dot(e.O), ov = e.V.dot(e.O)
    // Solo se recorta dentro de la huella del edificio (intersección de semiespacios).
    e.planes[2].set(e.U.clone().negate(), ou + u0)
    e.planes[3].set(e.U.clone(), -(ou + u1))
    e.planes[4].set(e.V.clone().negate(), ov + v0)
    e.planes[5].set(e.V.clone(), -(ov + v1))
    e.centro = e.O.clone().addScaledVector(e.U, (u0 + u1) / 2).addScaledVector(e.V, (v0 + v1) / 2)
    e.planes[0].set(new T.Vector3(0, -1, 0), 1e5)
    e.planes[1].set(new T.Vector3(0, 0, -1), 0)
    entries.set(e.id, e)
    return e
  }

  // Prepara un material para el corte: planos de recorte en intersección y caras
  // traseras pintadas con el color de sección (poché) solo mientras hay corte.
  function patch(mat, e) {
    if (mat.userData.tejado === e.id) return
    mat.userData.tejado = e.id
    mat.clippingPlanes = e.planes
    mat.clipIntersection = true
    mat.clipShadows = true
    mat.side = T.DoubleSide
    const prev = mat.onBeforeCompile
    mat.onBeforeCompile = (sh, r) => {
      prev?.call(mat, sh, r)
      sh.uniforms.tejadoCap = e.capU
      sh.uniforms.tejadoOn = e.onU
      sh.fragmentShader = 'uniform vec3 tejadoCap;\nuniform float tejadoOn;\n' + sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\n\tif(tejadoOn>.5&&!gl_FrontFacing)gl_FragColor=vec4(tejadoCap,1.);')
    }
    const key = mat.customProgramCacheKey.bind(mat)
    mat.customProgramCacheKey = () => key() + '|tejado-' + e.id
    mat.needsUpdate = true
  }

  function corte(e, elev) {
    const k = e.luz * e.factor * Math.tan(T.MathUtils.clamp(elev, .15, 1.45))
    return T.MathUtils.clamp(k, e.minCorte, e.maxCorte)
  }

  // Devuelve true mientras hay cambios que exigen redibujar (y recalcular sombras).
  function update(dt, cam) {
    let cambio = false
    for (const e of entries.values()) {
      const target = e.abierto ? 1 : 0
      if (e.t !== target) {
        e.t = T.MathUtils.clamp(e.t + (target ? 1 : -1) * dt / DUR, 0, 1)
        cambio = true
      }
      const k = ease(e.t), activo = e.t > 0
      if (activo && !e.listo) { e.listo = true; e.preparar?.() }
      if (!activo && e.ultimo === 0) continue
      // Interior
      for (const o of e.mostrar()) if (o) o.visible = activo
      // Cubiertas y techos: suben y se desvanecen.
      for (const o of e.ocultar()) {
        if (!o) continue
        o.visible = k < 1
        if (!cotas.has(o)) cotas.set(o, o.position.y)
        o.position.y = cotas.get(o) + 5.5 * k
        for (const m of meshes([o])) {
          const mat = m.material
          const fade = k > 0 && k < 1
          if (mat.transparent !== fade) { mat.transparent = fade; mat.needsUpdate = true }
          mat.opacity = fade ? 1 - k : 1
          mat.depthWrite = !fade
        }
      }
      // Muros: sección adaptativa.
      for (const m of meshes(e.cortar())) patch(m.material, e)
      const y = e.suelo + (k > 0 ? T.MathUtils.lerp(e.maxCorte + 14, corte(e, cam.elev), k) : 1e5)
      if (Math.abs(e.planes[0].constant - y) > 1e-3) { e.planes[0].constant = y; cambio = true }
      const d = new T.Vector3(Math.sin(cam.a), 0, Math.cos(cam.a))
      const p = e.centro.clone().addScaledVector(d, (e.desplazamiento ?? 0) * e.luz)
      if (activo && (e.az === undefined || Math.abs(e.az - cam.a) > .01)) { e.az = cam.a; cambio = true }
      e.planes[1].setFromNormalAndCoplanarPoint(d.negate(), p)
      e.onU.value = activo && e.poche != null ? 1 : 0
      e.ultimo = e.t
    }
    return cambio
  }

  return {
    register,
    update,
    toggle(id, on) {
      const e = entries.get(id)
      if (!e) return false
      e.abierto = on ?? !e.abierto
      return e.abierto
    },
    abierto: id => !!entries.get(id)?.abierto,
    activo: id => (entries.get(id)?.t ?? 0) > 0,
    progreso: id => entries.get(id)?.t ?? 0,
    lista: () => [...entries.values()].map(({ id, nombre, abierto, landmark }) => ({ id, nombre, abierto, landmark })),
    corte: (id, elev) => { const e = entries.get(id); return e ? e.suelo + corte(e, elev) : NaN },
    cerrarTodo() { for (const e of entries.values()) e.abierto = false },
  }
}
