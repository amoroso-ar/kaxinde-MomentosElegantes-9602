import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  ACESFilmicToneMapping,
  PCFShadowMap,
  InstancedMesh,
  Object3D,
} from "three";
const vec = (x: number, y: number, z: number) => new Vector3(x, y, z);
const material = (color: string, metalness = 0, roughness = 0.6) =>
  new MeshStandardMaterial({ color, metalness, roughness });
function createArrangement(group: Group) {
  const gold = material("#b18a50", 0.66, 0.33),
    stem = material("#56674d"),
    stone = material("#dfc7a9"),
    leaves = material("#78846b");
  const ball = new SphereGeometry(1, 15, 10),
    joint = new CylinderGeometry(0.017, 0.024, 1, 8);
  const pot = new LatheGeometry(
    [
      [0.05, 0.06],
      [0.62, 0.06],
      [0.67, 0.12],
      [0.57, 0.18],
      [0.26, 0.32],
      [0.27, 0.46],
      [0.49, 0.55],
      [0.63, 0.65],
      [0.73, 0.8],
      [0.75, 0.84],
      [0.71, 0.86],
      [0.69, 0.82],
      [0.58, 0.74],
      [0.35, 0.6],
      [0.04, 0.6],
    ].map(([x, y]) => new Vector2(x, y)),
    52,
  );
  function part(
    geometry: typeof ball | typeof joint | typeof pot,
    mat: MeshStandardMaterial,
    pos: Vector3,
    scale = vec(1, 1, 1),
  ) {
    const m = new Mesh(geometry, mat);
    m.position.copy(pos);
    m.scale.copy(scale);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  }
  part(pot, gold, vec(0, 0, 0));
  const base = part(joint, stone, vec(0, -0.14, 0), vec(43, 0.28, 43));
  base.geometry = new CylinderGeometry(0.94, 1, 0.28, 56);
  base.scale.setScalar(1);
  const petals = new InstancedMesh(ball, material("#ffffff", 0, 0.47), 650);
  petals.castShadow = true;
  petals.receiveShadow = true;
  group.add(petals);
  const foliage = new InstancedMesh(ball, leaves, 120);
  foliage.castShadow = true;
  group.add(foliage);
  const stalks = new InstancedMesh(joint, stem, 25);
  stalks.castShadow = true;
  group.add(stalks);
  let pi = 0,
    li = 0,
    si = 0;
  const o = new Object3D();
  const color = new Color();
  const yAxis = vec(0, 1, 0);
  for (let i = 0; i < 17; i++) {
    const a = i * 2.399963;
    const rr = i === 0 ? 0.14 : 0.35 + (i % 5) * 0.17;
    const high = i > 11;
    const x = Math.cos(a) * rr * (high ? 0.78 : 1.25),
      z = Math.sin(a) * rr;
    const y = (high ? 2.14 : 1.33) + (i % 4) * 0.18 + (i === 0 ? 0.45 : 0);
    const top = vec(x, y, z);
    const root = vec(x * 0.12, 0.6, z * 0.12);
    const diff = top.clone().sub(root);
    o.position.copy(root).addScaledVector(diff, 0.5);
    o.quaternion.setFromUnitVectors(yAxis, diff.clone().normalize());
    o.scale.set(1, diff.length(), 1);
    o.updateMatrix();
    stalks.setMatrixAt(si++, o.matrix);
    for (let j = 0; j < 3; j++) {
      const rot = a + j * 2.3;
      const u = 0.26 + j * 0.17;
      o.position
        .copy(root)
        .addScaledVector(diff, u)
        .add(vec(Math.cos(rot) * 0.13, 0, Math.sin(rot) * 0.13));
      o.quaternion.setFromUnitVectors(yAxis, vec(Math.cos(rot), 0.7, Math.sin(rot)).normalize());
      o.scale.set(0.087, 0.24, 0.032);
      o.updateMatrix();
      foliage.setMatrixAt(li, o.matrix);
      foliage.setColorAt(li++, color.set(i % 3 ? "#7e8973" : "#476151"));
    }
    const normal = vec(Math.cos(a) * 0.87, 0.57, Math.sin(a) * 0.87).normalize();
    const orient = new Quaternion().setFromUnitVectors(vec(0, 0, 1), normal);
    const orchid = i % 3 === 0;
    const layers = orchid ? 2 : 4;
    for (let ring = 0; ring < layers; ring++) {
      const count = orchid ? (ring === 0 ? 5 : 3) : 6 + ring * 2;
      for (let j = 0; j < count; j++) {
        const t = (j / count) * Math.PI * 2 + ring * 0.48;
        const r = orchid ? (ring === 0 ? 0.14 : 0.045) : 0.045 + ring * 0.045;
        const pos = vec(
          Math.cos(t) * r,
          Math.sin(t) * r,
          orchid ? (ring === 0 ? 0 : 0.035) : 0.07 - ring * 0.021,
        );
        o.position.copy(pos.applyQuaternion(orient).add(top));
        o.quaternion
          .copy(orient)
          .multiply(new Quaternion().setFromAxisAngle(vec(0, 0, 1), t - Math.PI / 2));
        o.rotateX(orchid ? 0.2 : 0.45 + ring * 0.15);
        o.scale.set(
          orchid ? 0.101 : 0.047 + ring * 0.012,
          orchid ? (ring === 0 ? 0.149 : 0.054) : 0.062 + ring * 0.018,
          orchid ? 0.021 : 0.018,
        );
        o.updateMatrix();
        const shades = orchid
          ? ["#fff0dd", "#fbdfde", "#eab994"]
          : ["#f8e2cb", "#fff3e3", "#f3cebf", "#fff4e4"];
        petals.setMatrixAt(pi, o.matrix);
        petals.setColorAt(pi++, color.set(shades[(i + j + ring) % shades.length]));
      }
    }
  }
  petals.count = pi;
  foliage.count = li;
  stalks.count = si;
}
export default function FloralScene({
  angle,
  onReady,
  onFail,
}: {
  angle: number;
  onReady: (v: boolean) => void;
  onFail: (v: boolean) => void;
}) {
  const host = useRef<HTMLElement>(null);
  const drawRef = useRef<(a: number) => void>(() => {});
  const angleRef = useRef(angle);
  useEffect(() => {
    angleRef.current = angle;
    drawRef.current(angle);
  }, [angle]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        powerPreference: "low-power",
        alpha: false,
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      onFail(true);
      return;
    }
    const scene = new Scene();
    scene.background = new Color("#d9bc9d");
    const camera = new PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(4.8, 3.45, 5.6);
    camera.lookAt(0, 1.22, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.13;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    element.appendChild(renderer.domElement);
    const bloom = new Group();
    scene.add(bloom);
    createArrangement(bloom);
    const floor = new Mesh(new PlaneGeometry(200, 200), material("#d8b89b"));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.29;
    floor.receiveShadow = true;
    scene.add(floor, new AmbientLight("#fff1dd", 1.08));
    const key = new DirectionalLight("#fff0d9", 2.5);
    key.position.set(-3, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -3;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.018;
    scene.add(key);
    const rim = new DirectionalLight("#ffe3c5", 1.2);
    rim.position.set(2, 4, -4);
    scene.add(rim);
    const draw = (a: number) => {
      bloom.rotation.y = (a * Math.PI) / 180;
      renderer.render(scene, camera);
    };
    drawRef.current = draw;
    const resize = () => {
      const w = element.clientWidth,
        h = element.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw(angleRef.current);
    };
    const fallback = (e: Event) => {
      e.preventDefault();
      onFail(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", fallback);
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    try {
      resize();
      onReady(true);
    } catch {
      onFail(true);
    }
    return () => {
      observer.disconnect();
      drawRef.current = () => {};
      renderer.domElement.removeEventListener("webglcontextlost", fallback);
      const disposed = new Set<object>();
      scene.traverse((child) => {
        if (child instanceof Mesh) {
          if (!disposed.has(child.geometry)) {
            disposed.add(child.geometry);
            child.geometry.dispose();
          }
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats)
            if (!disposed.has(mat)) {
              disposed.add(mat);
              mat.dispose();
            }
          if (child instanceof InstancedMesh) child.dispose();
        }
      });
      key.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onReady, onFail]);
  return (
    <figure
      className="scene-host"
      ref={host}
      aria-label="Modelo tridimensional de um centro de mesa com flores de marfim e taça de latão"
    />
  );
}
