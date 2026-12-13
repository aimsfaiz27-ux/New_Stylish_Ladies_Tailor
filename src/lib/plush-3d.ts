import * as THREE from "three";

export interface SculptedPlushUniforms {
  uTime: { value: number };
  uWind: { value: number };
  uSun: { value: THREE.Vector3 };
  uJolt: { value: number };
  uStroke: { value: number };
  uHand: { value: THREE.Vector3 };
  uTouch?: { value: THREE.Vector3 };
  uTouchAmt?: { value: number };
  uTouchVel?: { value: THREE.Vector2 };
  uWobble?: { value: number };
  uRimColor?: { value: THREE.Vector3 };
}

export interface SculptedPlushOptions {
  furCount?: number;
  seedOffset?: number;
  segments?: number;
  size?: number;
  maxDepth?: number;
  strataLayers?: number;
  uniforms: SculptedPlushUniforms;
}

export interface AnalyzedSilhouette {
  gridSize: number;
  alpha: Float32Array;
  dist: Float32Array;
  imgData: Uint8ClampedArray | null;
  reliefAt: (u: number, v: number) => number;
  normalAt: (gx: number, gy: number) => [number, number];
  isBodyOpaqueAt: (u: number, v: number) => boolean;
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const PLUSH_BODY_VERT =
  "varying vec2 vUv;" +
  "varying vec3 vNormal,vViewPos;" +
  "varying float vRelief,vLayerShade;" +
  "attribute float aRelief;" +
  "attribute float aLayerShade;" +
  "uniform float uTime,uWind,uJolt,uStroke,uTouchAmt,uWobble;" +
  "uniform vec3 uHand,uTouch;" +
  "uniform vec2 uTouchVel;" +
  "void main(){" +
  "vUv=uv;" +
  "vRelief=aRelief;" +
  "vLayerShade=aLayerShade;" +
  "vec3 p=position;" +
  "float edgeWeight=smoothstep(0.45,0.0,aRelief);" +
  "float sway=sin(uTime*1.8+p.y*3.2+p.x*2.4)*0.022*uWind*edgeWeight;" +
  "float jolt=sin(uTime*30.0+p.x*16.0)*0.036*uJolt;" +
  "p.x+=sway+jolt;" +
  "vec3 offH=p-uHand;" +
  "float pull=uStroke*smoothstep(0.65,0.0,length(offH));" +
  "p+=normal*pull*0.055+normalize(offH+vec3(0.0001))*pull*0.04;" +
  "float distT=length(p.xy-uTouch.xy);" +
  "float dent=smoothstep(0.44,0.0,distT)*uTouchAmt;" +
  "float ring=smoothstep(0.58,0.28,distT)*smoothstep(0.04,0.28,distT)*uTouchAmt;" +
  "p-=normal*(dent*0.14*max(0.25,aRelief));" +
  "p+=normal*(ring*0.045*max(0.2,aRelief));" +
  "p.xy+=uTouchVel*smoothstep(0.55,0.0,distT)*0.055;" +
  "p+=normal*sin(uTime*18.0-distT*11.0)*uWobble*0.028*max(0.2,aRelief);" +
  "vec4 mv=modelViewMatrix*vec4(p,1.0);" +
  "vViewPos=-mv.xyz;" +
  "vNormal=normalize(normalMatrix*normal);" +
  "gl_Position=projectionMatrix*mv;}";

export const PLUSH_BODY_FRAG =
  "uniform sampler2D uMap;" +
  "uniform vec3 uSun,uRimColor;" +
  "uniform float uTouchAmt;" +
  "varying vec2 vUv;" +
  "varying vec3 vNormal,vViewPos;" +
  "varying float vRelief,vLayerShade;" +
  "void main(){" +
  "vec4 tex=texture2D(uMap,vUv);" +
  "if(tex.a<0.38)discard;" +
  "vec3 n=normalize(vNormal);" +
  "if(!gl_FrontFacing)n=-n;" +
  "vec3 sunDir=normalize(uSun);" +
  "float ndl=dot(n,sunDir);" +
  "float wrap=0.5*ndl+0.5;" +
  "float diffuse=mix(0.76,1.08,wrap);" +
  "float ao=mix(0.84,1.0,smoothstep(0.0,0.45,vRelief));" +
  "vec3 viewDir=normalize(vViewPos);" +
  "float fresnel=pow(1.0-clamp(abs(dot(n,viewDir)),0.0,1.0),2.1);" +
  "vec3 rim=mix(tex.rgb,uRimColor,0.35)*fresnel*(0.24+0.18*uTouchAmt);" +
  "vec3 col=tex.rgb*diffuse*ao*vLayerShade+rim;" +
  "gl_FragColor=vec4(col,tex.a);}";

export const PLUSH_FUR_VERT =
  "attribute vec3 aRoot,aNrm,aColor;" +
  "attribute vec4 aHair;" +
  "uniform float uTime,uWind,uJolt,uStroke,uTouchAmt,uWobble;" +
  "uniform vec3 uHand,uTouch;" +
  "uniform vec2 uTouchVel;" +
  "varying float vS;" +
  "varying vec3 vCol,vN;" +
  "void main(){" +
  "float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);" +
  "vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);" +
  "vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);" +
  "float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;" +
  "float len=aHair.y;" +
  "vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;" +
  "float sway=0.65*sin(uTime*1.4+dot(aRoot,vec3(1.8,1.2,1.4)))+0.35*sin(uTime*2.1+dot(aRoot,vec3(-2.,2.4,.6)));" +
  "p+=side*(sway*uWind*s2*len*0.75+sin(uTime*30.+aHair.w*40.)*uJolt*s2*len*0.65);" +
  "vec3 offH=aRoot-uHand;float f=uStroke*smoothstep(.5,0.,length(offH));" +
  "vec3 tang=offH-n*dot(offH,n);tang=length(tang)>1e-4?normalize(tang):side;" +
  "p+=tang*(f*s2*len*1.35)-n*(f*s*len*.25);" +
  "float dt=length(aRoot.xy-uTouch.xy);" +
  "float tf=uTouchAmt*smoothstep(0.45,0.0,dt);" +
  "vec3 toT=aRoot-uTouch;vec3 ptang=toT-n*dot(toT,n);ptang=length(ptang)>1e-4?normalize(ptang):side;" +
  "p+=ptang*(tf*s2*len*1.7)-n*(tf*s*len*0.35);" +
  "p.xy+=uTouchVel*smoothstep(0.5,0.0,dt)*s*0.035;" +
  "p+=n*sin(uTime*18.0-dt*11.0)*uWobble*s*0.025;" +
  "vS=s;vCol=aColor;vN=normalize(mat3(modelMatrix)*n);" +
  "gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}";

export const PLUSH_FUR_FRAG =
  "varying float vS;" +
  "varying vec3 vCol,vN;" +
  "uniform vec3 uSun;" +
  "void main(){" +
  "float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.22+.86;" +
  "vec3 col=mix(vCol*0.92,min(vec3(1.0),vCol*1.12),smoothstep(0.0,1.0,vS));" +
  "float alpha=1.0-smoothstep(0.55,1.0,vS);" +
  "gl_FragColor=vec4(col*lit,alpha);}";

export function analyzePlushImage(img: HTMLImageElement, S = 96): AnalyzedSilhouette {
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d");
  const imgData = (() => {
    if (!ctx) return null;
    ctx.clearRect(0, 0, S, S);
    ctx.drawImage(img, 0, 0, S, S);
    return ctx.getImageData(0, 0, S, S).data;
  })();

  const alpha = new Float32Array(S * S);
  const dist = new Float32Array(S * S);

  if (imgData) {
    for (let i = 0; i < S * S; i++) {
      alpha[i] = imgData[i * 4 + 3] > 64 ? 1 : 0;
      dist[i] = alpha[i] ? 999 : 0;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!alpha[i]) continue;
        let d = dist[i];
        if (x > 0) d = Math.min(d, dist[i - 1] + 1);
        if (y > 0) d = Math.min(d, dist[i - S] + 1);
        if (x > 0 && y > 0) d = Math.min(d, dist[i - S - 1] + 1.414);
        if (x < S - 1 && y > 0) d = Math.min(d, dist[i - S + 1] + 1.414);
        dist[i] = d;
      }
    }
    for (let y = S - 1; y >= 0; y--) {
      for (let x = S - 1; x >= 0; x--) {
        const i = y * S + x;
        if (!alpha[i]) continue;
        let d = dist[i];
        if (x < S - 1) d = Math.min(d, dist[i + 1] + 1);
        if (y < S - 1) d = Math.min(d, dist[i + S] + 1);
        if (x < S - 1 && y < S - 1) d = Math.min(d, dist[i + S + 1] + 1.414);
        if (x > 0 && y < S - 1) d = Math.min(d, dist[i + S - 1] + 1.414);
        dist[i] = d;
      }
    }
  }

  let maxD = 1;
  for (let i = 0; i < S * S; i++) {
    if (dist[i] < 900 && dist[i] > maxD) maxD = dist[i];
  }

  const smoothSpan = Math.max(8, maxD * 0.82);

  const reliefSample = (gx: number, gy: number) => {
    const cx = Math.max(0, Math.min(S - 1, gx));
    const cy = Math.max(0, Math.min(S - 1, gy));
    const d = dist[cy * S + cx];
    if (d <= 0 || d > 900) return 0;
    const norm = Math.min(1, d / smoothSpan);
    return Math.pow(Math.sqrt(Math.max(0, 1 - Math.pow(1 - norm, 2))), 0.86);
  };

  const reliefAt = (u: number, v: number) => {
    const fx = Math.max(0, Math.min(S - 1, u * (S - 1)));
    const fy = Math.max(0, Math.min(S - 1, (1 - v) * (S - 1)));
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(S - 1, x0 + 1);
    const y1 = Math.min(S - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const r00 = reliefSample(x0, y0);
    const r10 = reliefSample(x1, y0);
    const r01 = reliefSample(x0, y1);
    const r11 = reliefSample(x1, y1);
    return (r00 * (1 - tx) + r10 * tx) * (1 - ty) + (r01 * (1 - tx) + r11 * tx) * ty;
  };

  const normalAt = (gx: number, gy: number): [number, number] => {
    const dAt = (x: number, y: number) =>
      x < 0 || x >= S || y < 0 || y >= S ? 0 : dist[y * S + x];
    // Negative gradient of interior distance points straight outward perpendicular to local edge
    const ox = dAt(gx - 2, gy) - dAt(gx + 2, gy);
    const oy = dAt(gx, gy + 2) - dAt(gx, gy - 2);
    const len = Math.hypot(ox, oy) || 1;
    return [ox / len, oy / len];
  };

  const isBodyOpaqueAt = (u: number, v: number) => {
    const gx = Math.max(0, Math.min(S - 1, Math.round(u * (S - 1))));
    const gy = Math.max(0, Math.min(S - 1, Math.round((1 - v) * (S - 1))));
    return alpha[gy * S + gx] > 0;
  };

  return { gridSize: S, alpha, dist, imgData, reliefAt, normalAt, isBodyOpaqueAt };
}

function softFurCardGeometry() {
  const segs = 3;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs;
    const half = 0.0085 * Math.pow(1 - t, 0.9) + 0.0006;
    pos.push(-half, t, 0, half, t, 0);
  }
  for (let k = 0; k < segs; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { pos, idx };
}

function buildDomeGeometry(
  size: number,
  seg: number,
  zSign: number,
  depthScale: number,
  layerShadeVal: number,
  silhouette: AnalyzedSilhouette,
  flipYRot: boolean
) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  if (flipYRot) geo.rotateY(Math.PI);
  const posArr = geo.attributes.position as THREE.BufferAttribute;
  const uvArr = geo.attributes.uv as THREE.BufferAttribute;
  const reliefAttr = new Float32Array(posArr.count);
  const shadeAttr = new Float32Array(posArr.count);

  for (let i = 0; i < posArr.count; i++) {
    const u = flipYRot ? 1 - uvArr.getX(i) : uvArr.getX(i);
    const v = uvArr.getY(i);
    if (flipYRot) uvArr.setXY(i, u, v);
    const r = silhouette.reliefAt(u, v);
    reliefAttr[i] = r;
    shadeAttr[i] = layerShadeVal;
    posArr.setZ(i, zSign * r * depthScale);
  }

  geo.setAttribute("aRelief", new THREE.BufferAttribute(reliefAttr, 1));
  geo.setAttribute("aLayerShade", new THREE.BufferAttribute(shadeAttr, 1));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a closed volumetric 3D sculpted plush object with front dome, back dome,
 * multi-layer interior stuffed core strata (eliminating hollow edge/cutout gaps when rotated),
 * cursor soft-body deformation, and contour-normal delicate fleece fuzz.
 */
export function createSculptedPlushMesh(
  img: HTMLImageElement,
  opts: SculptedPlushOptions
): { group: THREE.Group; silhouette: AnalyzedSilhouette } {
  const seg = opts.segments ?? 48;
  const size = opts.size ?? 1.44;
  const maxDepth = opts.maxDepth ?? 0.34;
  const furCount = opts.furCount ?? 650;
  const seedOffset = opts.seedOffset ?? 0;
  const strataLayers = opts.strataLayers ?? 11;

  const silhouette = analyzePlushImage(img, 96);

  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const u = opts.uniforms;
  const sharedUniforms = {
    uMap: { value: tex },
    uTime: u.uTime,
    uWind: u.uWind,
    uSun: u.uSun,
    uJolt: u.uJolt,
    uStroke: u.uStroke,
    uHand: u.uHand,
    uTouch: u.uTouch ?? { value: new THREE.Vector3(9, 9, 9) },
    uTouchAmt: u.uTouchAmt ?? { value: 0 },
    uTouchVel: u.uTouchVel ?? { value: new THREE.Vector2(0, 0) },
    uWobble: u.uWobble ?? { value: 0 },
    uRimColor: u.uRimColor ?? { value: new THREE.Vector3(1.0, 0.96, 0.92) },
  };

  const frontMat = new THREE.ShaderMaterial({
    vertexShader: PLUSH_BODY_VERT,
    fragmentShader: PLUSH_BODY_FRAG,
    transparent: true,
    side: THREE.FrontSide,
    uniforms: sharedUniforms,
  });

  const coreMat = new THREE.ShaderMaterial({
    vertexShader: PLUSH_BODY_VERT,
    fragmentShader: PLUSH_BODY_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: sharedUniforms,
  });

  const group = new THREE.Group();

  const frontGeo = buildDomeGeometry(size, seg, 1, maxDepth, 1.0, silhouette, false);
  const backGeo = buildDomeGeometry(size, seg, -1, maxDepth * 0.92, 0.93, silhouette, true);
  group.add(new THREE.Mesh(frontGeo, frontMat));
  group.add(new THREE.Mesh(backGeo, frontMat));

  // Volumetric interior slices seal perimeter seams & cutout openings cleanly from oblique 3D angles
  const strataSeg = Math.max(24, Math.floor(seg * 0.72));
  for (let s = 0; s < strataLayers; s++) {
    const t = strataLayers === 1 ? 0 : (s / (strataLayers - 1)) * 2 - 1; // -1 .. +1
    const depthFactor = t * 0.78;
    const layerShade = 0.8 + (1 - Math.abs(t)) * 0.08;
    const sliceGeo = buildDomeGeometry(
      size * 0.996,
      strataSeg,
      depthFactor >= 0 ? 1 : -1,
      Math.abs(depthFactor) * maxDepth,
      layerShade,
      silhouette,
      depthFactor < 0
    );
    group.add(new THREE.Mesh(sliceGeo, coreMat));
  }

  // Soft short fleece fuzz restricted strictly to colored plush contour pixels (no metal/wood spikes)
  const { gridSize: S, alpha, dist, imgData } = silhouette;
  if (imgData && furCount > 0) {
    const candidates: number[] = [];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!alpha[i] || dist[i] <= 0 || dist[i] > 3.2) continue;
        const p = i * 4;
        const r = imgData[p];
        const g = imgData[p + 1];
        const b = imgData[p + 2];
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        const luma = (r + g + b) / (3 * 255);
        // Skip neutral grey metallic parts & deep dark wood shadows so only soft plush fleece sprouts fuzz
        if (chroma < 24 || luma < 0.22) continue;
        candidates.push(i);
      }
    }

    if (candidates.length > 0) {
      const card = softFurCardGeometry();
      const roots = new Float32Array(furCount * 3);
      const nrms = new Float32Array(furCount * 3);
      const hair = new Float32Array(furCount * 4);
      const colors = new Float32Array(furCount * 3);

      for (let s = 0; s < furCount; s++) {
        const pick = candidates[Math.floor(hash(s * 3.7 + seedOffset) * candidates.length)];
        const px = pick % S;
        const py = (pick / S) | 0;
        const uCoord = (px + (hash(s * 5.1 + seedOffset) - 0.5) * 0.7) / (S - 1);
        const vCoord = 1 - (py + (hash(s * 7.3 + seedOffset) - 0.5) * 0.7) / (S - 1);
        const worldX = (uCoord - 0.5) * size;
        const worldY = (vCoord - 0.5) * size;
        const rel = silhouette.reliefAt(uCoord, vCoord);
        const sideZ = (hash(s * 11.7 + seedOffset) - 0.5) * 1.4;
        const worldZ = sideZ * rel * maxDepth * 0.7;

        const [gx, gy] = silhouette.normalAt(px, py);
        const nx = gx * 0.85 + (hash(s * 13.1) - 0.5) * 0.22;
        const ny = gy * 0.85 + (hash(s * 17.3) - 0.5) * 0.22;
        const nz = sideZ * 0.35;
        const nl = Math.hypot(nx, ny, nz) || 1;

        const p = pick * 4;
        roots.set([worldX, worldY, worldZ], s * 3);
        nrms.set([nx / nl, ny / nl, nz / nl], s * 3);
        hair.set(
          [
            hash(s * 2.9 + seedOffset) * Math.PI * 2,
            0.024 + hash(s * 4.3 + seedOffset) * 0.024,
            (hash(s * 6.7) - 0.5) * 0.3,
            hash(s * 9.1),
          ],
          s * 4
        );
        colors.set([imgData[p] / 255, imgData[p + 1] / 255, imgData[p + 2] / 255], s * 3);
      }

      const fg = new THREE.InstancedBufferGeometry();
      fg.setAttribute("position", new THREE.Float32BufferAttribute(card.pos, 3));
      fg.setIndex(card.idx);
      fg.setAttribute("aRoot", new THREE.InstancedBufferAttribute(roots, 3));
      fg.setAttribute("aNrm", new THREE.InstancedBufferAttribute(nrms, 3));
      fg.setAttribute("aHair", new THREE.InstancedBufferAttribute(hair, 4));
      fg.setAttribute("aColor", new THREE.InstancedBufferAttribute(colors, 3));
      fg.instanceCount = furCount;

      const fur = new THREE.Mesh(
        fg,
        new THREE.ShaderMaterial({
          vertexShader: PLUSH_FUR_VERT,
          fragmentShader: PLUSH_FUR_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: sharedUniforms,
        })
      );
      fur.frustumCulled = false;
      group.add(fur);
    }
  }

  return { group, silhouette };
}
