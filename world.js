import {setTide} from './landro'
import {frame} from './bounds.mjs'
import mapData from './city.json'
const fit=frame(mapData.edge)
import { sectorManager } from "./routes";
import { profiles } from "./optimize";
import { urban, fits, contains as within, H, places, routePath } from "./urban";
import * as T from "three";
import { build } from "./model";
export function world(canvas, onSelect, marker) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180);
  scene.background = new T.Color(0xc3d6d5);
  scene.fog = new T.Fog(0xc3d6d5, 75, 105);
  const sky = new T.HemisphereLight(0xfff8ec, 0xc0c6d9, 1.52),
    sun = new T.DirectionalLight(0xffe6c1, 2.24);
  sun.position.set(-20, 30, 20);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 32,
    bottom: -32,
    near: 0.1,
    far: 110,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0002;
  scene.add(sky, sun);
  const city = urban(scene),
    route = sectorManager(scene);
  const diag = document.createElement("pre");
  diag.id = "diag";
  diag.hidden = true;
  document.body.append(diag);
  let run = null,
    prev = 0,
    summary = "",
    travel = null,
    epoch = 0;
  const gl = renderer.getContext(),
    gpu = gl.getExtension("WEBGL_debug_renderer_info");
  const gpuName = String(
    gl.getParameter(gpu ? gpu.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
  const path = new T.CurvePath();
  routePath.slice(1).forEach(([x, z], i) => {
    const [u, v] = routePath[i];
    path.add(
      new T.LineCurve3(
        new T.Vector3(u, H(v) + 0.93, v),
        new T.Vector3(x, H(z) + 0.93, z),
      ),
    );
  });
  const car = new T.Mesh(
    new T.BoxGeometry(1.2, 1.35, 2.4),
    new T.MeshStandardMaterial({ color: 0xffae33 }),
  );
  scene.add(car);
  car.visible = false;
  const trace = new T.Mesh(
    new T.TubeGeometry(path, 920, 0.135, 5, false),
    new T.MeshBasicMaterial({ color: 0x15ced6 }),
  );
  trace.visible = false;
  scene.add(trace);
  scene.add(sun.target);
  function locate(i) {
    let [, x, z, v, a, elev] = places[i];
    Object.assign(goal, {
      x,
      z,
      v,
      a,
      elev,
      y: H(z) + (i === 2 ? 5 : i === 1 ? 0 : 4),
    });
  }

  let probeStart = null;
  function stop() {
    travel = null;
    trace.visible = car.visible = false;
    run = null;
    route.unload(6);
    route.unload(2);
    probeStart = null;
  }
  const groups = build(scene);
  const applyProfile = profiles(groups);
  let consecutive = false,
    raf = 0,
    lost = false;
  function wake() {
    dirty = true;
    if (!raf && !lost && !document.hidden) raf = requestAnimationFrame(frame);
  }
  renderer.outputColorSpace = T.SRGBColorSpace;
  const glow = new T.PointLight(0xffbb60, 0, 15, 2),
    altarLight = new T.PointLight(0xffe6c6, 0, 10, 2);
  glow.position.set(-2, 3.8, 12.85);
  altarLight.position.set(0.5, 4.52, -5.7);
  scene.add(glow, altarLight);
  let night = false,
    mode = "auto",
    level = 2,
    slow = 0;
  function illuminate(dark) {
    night = dark;
    sky.intensity = night ? 0.53 : inside ? 1.66 : 1.36;
    sky.color.set(night ? 0x8faeff : 0xfffaff);
    sky.groundColor.set(night ? 0x62699e : 0xd9c6ae);
    sun.color.set(night ? 0xb7d2ff : 0xffe6c5);
    sun.intensity = night ? 0.52 : 2.33;
    glow.intensity = night && !inside ? 59 : 0;
    altarLight.intensity = inside ? (night ? 32 : 22) : 0;
    scene.background.set(night ? 0x162439 : 0xd6e0df);
    scene.fog.color.copy(scene.background);
    for (let g of Object.values(groups))
      for (let child of g.children) {
        const mat = child.material;
        if (mat.name === "glow") mat.emissiveIntensity = night ? 3 : 0.82;
        if (mat.name === "glass") mat.emissive.set(night ? 0x955922 : 0x000000);
      }
    wake();
  }
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let bias = 0,
    targetBias = 0,
    menu = true,
    inside = false,
    reduce = false,
    dirty = true,
    ratio,
    aspect,
    width,
    height;
  const goal = { x: 0, z: 0, a: -0.6, v: 24, elev: 0.52, y: 3.1 },
    now = { ...goal },
    ray = new T.Raycaster();
  function resize() {
    width = innerWidth;
    height = innerHeight;
    aspect = width / height;
    renderer.setSize(width, height, false);
    wake();
  }
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    renderer.shadowMap.needsUpdate = true;
    wake();
  });
  function quality(q) {
    mode = q;
    level =
      q === "auto"
        ? (navigator.hardwareConcurrency || 4) < 5 || innerWidth < 960
          ? 0
          : 1
        : Math.max(0, ["low", "medium", "high", "ultra"].indexOf(q));
    ratio = Math.min(
      devicePixelRatio,
      [0.78, 1, 1.5, 2][level],
      Math.sqrt(
        [630000, 1100000, 2200000, 3600000][level] / innerWidth / innerHeight,
      ),
    );
    renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled = level > 0;
    applyProfile(level);
    const size = [512, 1024, 2048, 3072][level];
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    sun.shadow.mapSize.set(size, size);
    renderer.shadowMap.needsUpdate = true;
    resize();
  }
  const eye=new T.PerspectiveCamera(64,1,.045,34),fill=new T.PointLight(0xfff8ec,0,14)
  fill.position.set(0,3.8,6)
  scene.add(fill)
  let walk=false,study=false
  function view(i) {
    study=false
    walk=i
    groups.EcceHomo.visible=i
    groups.nave.visible=groups.ceiling.visible=i
    groups.Clemencia.visible=false
    stop();
    inside = i;
    groups.shell.visible = !i;
    groups.inside.visible = i;
    groups.ribs.visible = groups.grille.visible = i;
    Object.assign(goal, {
      x: 0,
      z: 0,
      a: i ? -0.27 : -0.6,
      v: i ? 29 : 25,
      elev: i ? 0.92 : 0.52,
      y: i ? 1.95 : 3.15,
    });
    if(i)Object.assign(goal,{a:0,v:24,z:6.7,elev:.07})
    illuminate(night);
    renderer.shadowMap.needsUpdate = true;
    wake();
  }
  view(false);
  quality("auto");
  let last = 0,
    interactive = false,
    coarse = false,
    fullRatio = 1;
  const crowns = groups.town.children.filter((o) => o.isInstancedMesh);
  function moving() {
    if (mode === "auto" || mode === "low") interactive = true;
  }
  function motionLOD(next) {
    if (coarse === next) return;
    coarse = next;
    if (next) fullRatio = renderer.getPixelRatio();
    renderer.setPixelRatio(next ? Math.min(fullRatio * 0.71, 0.72) : fullRatio);
    for (const obj of crowns) obj.visible = !next;
  }

  let tideTimer=0
  function frame(t) {
    raf = 0;
    if (document.hidden) return;
    if (menu && !reduce && t - last < 60) return wake();
    let dt = Math.min(0.09, (t - last) / 1000);
    last = t;
    if (menu && !reduce) {
      if (!epoch) epoch = t;
      let f = (t - epoch) / 1000,
        phase = f % 90;
      goal.a = -0.54 + 0.29 * Math.sin(f * 0.14);
      if (phase > 8) {
        let u = Math.sin(((phase - 8) * Math.PI) / 82) ** 2;
        goal.z = u * 590;
        goal.x = -Math.min(62, goal.z * 0.18);
        goal.y = H(goal.z) + 4;
        goal.v = 25 + Math.min(85, goal.z * 0.45);
        goal.elev = 0.72;
        goal.a = -0.54 - u * 1.35;
      } else Object.assign(goal, { x: 0, z: 0, v: 24, elev: 0.52, y: 3 });
      wake();
    }
    if (!dirty) return;
    if (
      mode === "auto" &&
      !reduce &&
      consecutive &&
      dt > 0.07 &&
      level > 0 &&
      ++slow >= 6
    ) {
      level--;
      applyProfile(level);
      renderer.shadowMap.enabled = level > 0;
      slow = 0;
      renderer.setPixelRatio(
        Math.min(renderer.getPixelRatio() * 0.81, level ? 0.93 : 0.74),
      );
    }
    dirty = false;
    if (travel !== null) {
      let f = Math.min(1, (t - travel) / 108000),
        p = path.getPoint(f),
        d = path.getTangent(f);
      if (!within(p.x, p.z) || (Math.abs(p.z - 519) < 3 && !fits(1.2, 1.35))) {
        stop();
        return;
      }
      car.position.copy(p);
      car.rotation.y = Math.atan2(d.x, d.z);
      Object.assign(goal, {
        x: p.x,
        z: p.z,
        a: 2.55,
        v: 42,
        elev: 0.85,
        y: p.y + 1,
      });
      if (f < 1) wake();
      else travel = null;
    }
    if (run) {
      let index = [0, 1, 2, 3, 5][Math.floor(run.n / 12)];
      locate(index);
      goal.a += (run.n % 12) * 0.045;
      Object.assign(now, goal);
      wake();
    }
    for (let k in goal) {
      let d = goal[k] - now[k];
      if (Math.abs(d) > 0.00025) {
        now[k] += reduce ? d : d * (1 - Math.exp(-dt * 11));
        wake();
      } else now[k] = goal[k];
    }
    const a = now.a,
      s = Math.sin(a),
      c = Math.cos(a),
      e = Math.max(.22, now.elev),
      requested = now.v * (height < 500 ? 1.11 : 1) * Math.max(1, 1.03 / aspect);
    const shift = menu && aspect > 1 ? -0.115 * aspect : 0;
    bias += reduce
      ? targetBias - bias
      : (targetBias - bias) * (1 - Math.exp(-dt * 12));
    if (Math.abs(targetBias - bias) > 0.0005) wake();
    const f=fit(now.x,now.z,now.y,a,e,requested,aspect,shift+bias*aspect)
    const v=f.v,target=new T.Vector3(f.x,now.y,f.z)
    const range=Math.max(82, f.radius+75)
    camera.far = range * 2 + 65;
    camera.position
      .set(s * Math.cos(e), Math.sin(e), c * Math.cos(e))
      .multiplyScalar(range)
      .add(target);
    camera.lookAt(target);
    Object.assign(camera, {
      top: v / 2,
      bottom: -v / 2,
      left: (-aspect * v) / 2,
      right: (aspect * v) / 2,
    });
    camera.updateProjectionMatrix();
    for(const [key,depth] of [["ArcoEntrada",2.65],["ArcoAltar",-3.6]]){
      const inFront=(depth-now.z)*c>0 && Math.abs(c)>.53
      groups[key].visible=inside && !(inFront && v<18 && e<1.17)
    }
    groups.detail.visible = !inside && v < 34 && level > 0;
    groups.house.visible = (!inside || v > 19) && now.elev > 0.1;
    for (const k of ["b204520321", "b204520324"])
      if (groups[k]) groups[k].visible = now.elev > 0.1;
    groups.detail.visible = groups.detail.visible && level >= 1;
    scene.fog.near=range+f.radius*.84
    scene.fog.far=range+f.radius*2.7
    setTide(t,night)
    if(!menu&&!reduce&&!inside&&Math.abs(now.z-357)<200&&now.x>-224&&now.x<188&&!tideTimer){
      tideTimer=setTimeout(()=>{tideTimer=0;wake()},level>1?65:120)
    }
    if(city.update(f.x,f.z,v,level,f.radius))
      renderer.shadowMap.needsUpdate = true;
    const extent=v>60?94:v>29?55:32
    if(sun.shadow.camera.right!==extent){
      Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:-100,far:170})
      sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
    }
    if (
      Math.hypot(now.x - sun.target.position.x, now.z - sun.target.position.z) >
      17
    ) {
      sun.target.position.set(now.x, H(now.z), now.z);
      sun.position.copy(sun.target.position).add(new T.Vector3(-20, 30, 20));
      renderer.shadowMap.needsUpdate = true;
    }
    motionLOD(interactive);
    if (interactive) {
      interactive = dirty && !reduce;
      wake();
      groups.detail.visible = false;
    }
    for (const obj of crowns) {
      obj.count = Math.floor(
        obj.instanceMatrix.count * [0, 0.24, 0.63, 1][level],
      );
      obj.visible = !coarse && v < 38 && obj.count > 0;
    }
    glow.visible = night && !inside;
    altarLight.visible = inside;
    if (probeStart !== null) {
      let f = Math.min(1, (t - probeStart) / 16000);
      route.step(Math.max(0, f));
      if (f < 1) wake();
      else probeStart = null;
    }
    consecutive = dirty;
    fill.intensity=walk?(night?9:24):0
    if(walk){
      groups.ArcoEntrada.visible=groups.ArcoAltar.visible=true
      eye.aspect=aspect
      eye.fov=Math.min(94,goal.v*2.7*Math.max(1,Math.min(1.38,1/aspect)))
      eye.updateProjectionMatrix()
      eye.position.set(goal.x,goal.y,goal.z)
      eye.rotation.set(goal.elev,goal.a,0,'YXZ')
      const hidden=[]
      for(const o of scene.children)if(o.visible&&!o.isLight&&!(study?o===groups.Clemencia:
        [groups.base,groups.nave,groups.inside,groups.ceiling,groups.grille,groups.ribs,groups.ArcoEntrada,groups.ArcoAltar,groups.EcceHomo].includes(o))){
        o.visible=false;hidden.push(o)
      }
      const bg=scene.background
      if(study)scene.background=new T.Color(0x211c20)
      renderer.render(scene,eye)
      scene.background=bg
      for(const o of hidden)o.visible=true
    }else renderer.render(scene, camera);
    let dtMs = t - prev;
    prev = t;
    if (!diag.hidden) {
      const { calls, triangles } = renderer.info.render,
        { textures, geometries } = renderer.info.memory;
      let row = {
        dtMs,
        calls,
        triangles,
        textures,
        geometries,
        tiles: city.active.size,
        width: canvas.width,
        height: canvas.height,
        level,
      };
      if (run) {
        if (run.n % 12 !== 0)
          run.samples.push({ ...row, site: Math.floor(run.n / 12) });
        if (++run.n === 60) {
          let mean =
            run.samples.reduce((a, b) => a + b.dtMs, 0) / run.samples.length;
          summary =
            "Viveiro · " +
            mean.toFixed(2) +
            " ms · " +
            (1000 / mean).toFixed(2) +
            " FPS";
          let a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                JSON.stringify({
                  version: "0.11.1",
                  gpuName,
                  mean,
                  mode,
                  samples: run.samples,
                }),
              ],
              { type: "application/json" },
            ),
          );
          a.download = "Viveiro-050.json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          run = null;
        }
      }
      diag.textContent = [
        run ? "Test " + run.n + "/60" : summary || "Viveiro · WebGL 2",
        dtMs.toFixed(1) + " ms · " + (1000 / dtMs).toFixed(1) + " FPS · Δ RAF",
        triangles +
          " △  " +
          calls +
          " draw  " +
          geometries +
          " geo  " +
          textures +
          " tex",
        city.active.size +
          " tiles · " +
          canvas.width +
          "×" +
          canvas.height +
          " · " +
          mode +
          " " +
          level,
        gpuName.slice(0, 55),
      ].join("\n");
    }
    if(walk){marker.style.visibility="visible";marker.style.left="50%";marker.style.top="35%";return}
    let p = new T.Vector3(
      inside ? -3.2 : -3.35,
      inside ? 1.3 : 1.55,
      inside ? -5.75 : 10.55,
    ).project(camera);
    marker.style.left = (p.x + 1) * 50 + "%";
    marker.style.top = (1 - p.y) * 50 + "%";
    marker.classList.toggle("far", v > 28);
    marker.style.visibility =
      Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.69 ? "visible" : "hidden";
  }
  wake();
  const pointers = new Map();
  let start = null,
    dist = 0,
    angle = 0;
  function pair() {
    let [a, b] = [...pointers.values()];
    let x = b.clientX - a.clientX,
      y = b.clientY - a.clientY;
    return [Math.hypot(x, y), Math.atan2(y, x)];
  }
  function zoom(f) {
    if(walk){goal.v=T.MathUtils.clamp(goal.v*f,10,31);wake();return}
    const ratio=canvas.clientWidth/height,scale=(height<500?1.11:1)*Math.max(1,1.03/ratio)
    const max=fit(goal.x,goal.z,goal.y,goal.a,Math.max(.22,goal.elev),730*scale,ratio).v/scale
    goal.v=Math.min(max,Math.max(6,Math.min(goal.v,max)*f));
    wake();
  }
  function pan(dx, dy) {
    if(walk){
      if(study){groups.Clemencia.rotation.y+=dx*.008;wake();return}
      goal.a+=dx*.005
      if(!study&&goal.z>=-3.72)goal.z=T.MathUtils.clamp(goal.z-dy*.018,-3.72,8.52)
      wake();return
    }
    let a = goal.a,
      k = goal.v / height;
    dy /= Math.sin(goal.elev);
    const ratio=canvas.clientWidth/height, scale=(height<500?1.11:1)*Math.max(1,1.03/ratio)
    const clip=(x,z)=>fit(x,z,goal.y,a,Math.max(.22,goal.elev),goal.v*scale,ratio)
    const old=clip(goal.x,goal.z)
    k=old.v/height
    const next=clip(old.x-k*(dx*Math.cos(a)+dy*Math.sin(a)),old.z+k*(dx*Math.sin(a)-dy*Math.cos(a)))
    goal.x=next.x;goal.z=next.z;goal.y=H(next.z)+3
    wake()
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (menu) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    start = pointers.size === 1 ? e : null;
    if (pointers.size === 2) [dist, angle] = pair();
  };
  canvas.onpointermove = (e) => {
    let old = pointers.get(e.pointerId);
    if (!old) return;
    moving();
    pointers.set(e.pointerId, e);
    if (pointers.size === 2) {
      let [d, a] = pair();
      if (d && dist) zoom(dist / d);
      goal.a += Math.atan2(Math.sin(a - angle), Math.cos(a - angle));
      pan((e.clientX - old.clientX) * 0.5, (e.clientY - old.clientY) * 0.5);
      angle = a;
      dist = d;
      return;
    }
    let x = e.clientX - old.clientX,
      y = e.clientY - old.clientY;
    if (
      start &&
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 5
    )
      start = null;
    if (e.buttons === 2 || e.shiftKey) {
      goal.a -= x * 0.012;
      wake();
    } else pan(x, y);
  };
  canvas.onpointercancel = (e) => {
    start = null;
    pointers.delete(e.pointerId);
  };
  canvas.onpointerup = (e) => {
    pointers.delete(e.pointerId);
    if (start && e.button === 0) {
      if(walk){start=null;onSelect();return}
      ray.setFromCamera(
        { x: (e.clientX / width) * 2 - 1, y: 1 - (2 * e.clientY) / height },
        camera,
      );
      if (!inside) {
        let i = city.select(ray);
        if (i > 0) {
          onSelect(i);
          start = null;
          return;
        }
      }
      const hit = ray.intersectObjects(
        Object.values(groups).filter((g) => g.visible),
        true,
      )[0];
      if (
        hit &&
        [
          groups.shell,
          groups.base,
          groups.inside,
          groups.grille,
          groups.ribs,
        ].includes(hit.object.parent)
      )
        onSelect();
    }
    start = null;
  };
  canvas.onwheel = (e) => {
    if (!menu) {
      e.preventDefault();
      moving();
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        goal.a += (e.deltaX || e.deltaY) * 0.004;
        wake();
      } else
        zoom(
          Math.exp(
            T.MathUtils.clamp(
              e.deltaY * (e.ctrlKey ? 0.009 : 0.0012),
              -0.38,
              0.38,
            ),
          ),
        );
    }
  };
  addEventListener("keydown", (e) => {
    if (menu || /INPUT|SELECT/.test(e.target.tagName)) return;
    if (
      [
        "q",
        "e",
        "+",
        "-",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(e.key.toLowerCase())
    )
      moving();
    switch (e.key.toLowerCase()) {
      case "q":
        if(study)groups.Clemencia.rotation.y+=.27;else goal.a += 0.27;
        break;
      case "e":
        if(study)groups.Clemencia.rotation.y-=.27;else goal.a -= 0.27;
        break;
      case "+":
        zoom(0.85);
        break;
      case "-":
        zoom(1.15);
        break;
      case "arrowup":
        pan(0, 36);
        break;
      case "arrowdown":
        pan(0, -36);
        break;
      case "arrowleft":
        pan(36, 0);
        break;
      case "arrowright":
        pan(-36, 0);
        break;
      default:
        return;
    }
    wake();
  });
  return {
    fly(i) {
      view(false);
      if (i) locate(i);
      wake();
    },
    drive() {
      view(false);
      travel = performance.now();
      trace.visible = car.visible = true;
      wake();
    },
    get touring() {
      return car.visible;
    },
    diagnostics() {
      diag.hidden = !diag.hidden;
      summary = "";
      wake();
    },
    bench() {
      view(false);
      diag.hidden = false;
      run = { n: 0, samples: [] };
      wake();
    },
    panel(w) {
      targetBias = w;
      wake();
    },
    testRoad() {
      view(false);
      route.load(2, level);
      route.load(6, level);
      route.step(0);
      Object.assign(goal, { x: -3, z: 25, a: -0.22, elev: 1.04, v: 31, y: 1 });
      probeStart = performance.now();
      wake();
    },
    get testing() {
      return route.active.has(6);
    },
    quality,
    illuminate,
    get night() {
      return night;
    },
    pose(id) {
      const visits={entrada:[0,8.5,1.94,0,.06,24],regreso:[0,-3.84,2.38,Math.PI,.04,26],retablo:[0,-4.52,2.52,0,.16,27],ecce:[1,-4.55,2.53,-.665,.023,21],clemencia:[0,-4.56,2.48,0,0,22],cupula:[0,-5.3,2.2,0,1.34,31]}
      if(visits[id]){
        view(true)
        const [x,z,y,a,elev,v]=visits[id]
        study=id==='clemencia'
        groups.Clemencia.visible=study
        Object.assign(goal,{x,z,y,a,elev,v})
        return
      }
      let poses = {
        panorama: [-1, 6, 2.1, -0.69, 0.75, 39],
        front: [0, 9.3, 6.3, 0, 0.038, 16.3],
        side: [-2, 0, 4.5, -1.47, 0.62, 24],
        rear: [0, -3, 5.2, 3.36, 0.91, 34],
        above: [0, 0, 3, -0.08, 1.49, 33],
        interior: [0, 0, 2.45, -0.29, 1.06, 29],
        altar: [0, -7.55, 3.07, 0.06, 0.42, 8.48],
        standard: [0, 0, 3.15, -0.6, 0.52, 25],
      };
      const [x, z, y, a, elev, v] = poses[id];
      if (!within(x, z)) return;
      view(["interior", "altar"].includes(id));
      walk=false
      groups.nave.visible=groups.ceiling.visible=false
      if (id === "altar") {
        groups.ribs.visible = groups.grille.visible = false;
      }

      Object.assign(goal, { x, z, y, a, elev, v });
    },
    view,
    reduce(r) {
      reduce = r;
      wake();
    },
    menu(m) {
      epoch = 0;
      menu = m;
      view(false);
      if (!m && !reduce) {
        now.v = 32;
        now.a = -1.05;
      }
    },
    rotate() {
      moving();
      goal.a += Math.PI / 4;
      wake();
    },
    get inside() {
      return inside;
    },
  };
}
