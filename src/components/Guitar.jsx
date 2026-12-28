import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Mesh names in the StrumTrack model, with each open string's pitch
const STRINGS = [['E', 82.41], ['A', 110], ['D', 146.83], ['G', 196], ['B', 246.94], ['E-h', 329.63]];

/** A plucked string synthesised with Karplus-Strong: a burst of noise that decays through an averaging delay line. */
function pluckBuffer(ctx, freq) {
  const length = Math.floor(ctx.sampleRate * 2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const period = Math.round(ctx.sampleRate / freq);
  for (let i = 0; i < length; i++) data[i] = i < period ? Math.random() * 2 - 1 : (data[i - period] + data[i - period + 1]) * 0.498;
  return buffer;
}

export default function Guitar({ src }) {
  const mount = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const el = mount.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setState('error'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 11;
    scene.add(new THREE.AmbientLight(0xfff0dd, 1));
    const key = new THREE.DirectionalLight(0xffd9a8, 3);
    key.position.set(4, 5, 6);
    scene.add(key);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; // the wheel should keep scrolling the page
    controls.enablePan = false;

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.setLength(Math.max(11, 15 / camera.aspect)); // keep the whole guitar visible on phones
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const strings = [];
    new GLTFLoader().load(src, (gltf) => {
      const model = gltf.scene;
      const align = new THREE.Group();
      align.add(model);
      model.updateMatrixWorld(true);
      model.traverse((o) => {
        const i = STRINGS.findIndex(([n]) => o.isMesh && o.name.replace(/\.?\d{3}$/, '') === n);
        if (i < 0) return;
        o.geometry.computeBoundingBox();
        const b = o.geometry.boundingBox, c = b.getCenter(new THREE.Vector3());
        strings[i] = { mesh: o, ends: [new THREE.Vector3(b.min.x, c.y, c.z), new THREE.Vector3(b.max.x, c.y, c.z)], rest: o.position.clone(), amp: 0, near: false };
      });
      if (strings.filter(Boolean).length === STRINGS.length) {
        // lay the strings along x and turn the string side towards the camera
        const world = (s, p) => s.mesh.localToWorld(p.clone());
        const along = world(strings[0], strings[0].ends[1]).sub(world(strings[0], strings[0].ends[0])).normalize();
        align.quaternion.setFromUnitVectors(along, new THREE.Vector3(1, 0, 0));
        align.updateMatrixWorld(true);
        const middle = new THREE.Box3().setFromObject(align).getCenter(new THREE.Vector3());
        const front = strings.reduce((v, s) => v.add(world(s, s.ends[0].clone().add(s.ends[1]).multiplyScalar(0.5))), new THREE.Vector3()).divideScalar(strings.length).sub(middle);
        front.x = 0;
        align.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(front.normalize(), new THREE.Vector3(0, 0, 1)));
      }
      align.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(align);
      const size = box.getSize(new THREE.Vector3());
      align.position.sub(box.getCenter(new THREE.Vector3()));
      const fit = new THREE.Group();
      fit.add(align);
      fit.scale.setScalar(9 / Math.max(size.x, size.y, size.z));
      scene.add(fit);
      setState('ready');
    }, undefined, () => setState('error'));

    let audio;
    const buffers = [];
    const sound = (i) => {
      if (!audio || audio.state !== 'running') return;
      buffers[i] ??= pluckBuffer(audio, STRINGS[i][1]);
      const node = audio.createBufferSource(), gain = audio.createGain();
      node.buffer = buffers[i];
      gain.gain.value = 0.35;
      node.connect(gain).connect(audio.destination);
      node.start();
    };
    // browsers only allow sound after a click or tap
    const unlock = () => { audio ??= new AudioContext(); audio.resume(); };

    const toScreen = (s, p) => {
      const v = s.mesh.localToWorld(p.clone()).project(camera);
      return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight];
    };
    const move = (e) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      strings.forEach((s, i) => {
        const [ax, ay] = toScreen(s, s.ends[0]), [bx, by] = toScreen(s, s.ends[1]);
        const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
        const near = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < 6;
        if (near && !s.near) { s.amp = 1; el.dataset.plucks = Number(el.dataset.plucks || 0) + 1; sound(i); }
        s.near = near;
      });
    };
    el.addEventListener('pointerdown', unlock);
    el.addEventListener('pointermove', move);

    let frame;
    const draw = (time) => {
      frame = requestAnimationFrame(draw);
      strings.forEach((s) => {
        s.amp *= 0.94;
        s.mesh.position.y = s.rest.y + (s.amp > 0.01 ? Math.sin(time * 0.09) * 0.02 * s.amp : 0);
      });
      controls.update();
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener('pointerdown', unlock);
      el.removeEventListener('pointermove', move);
      controls.dispose();
      scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [o.material].flat().forEach((m) => m.dispose()); } });
      renderer.dispose();
      audio?.close();
      renderer.domElement.remove();
    };
  }, [src]);

  return (
    <>
      <div ref={mount} className="pj-guitar" role="img" aria-label="Playable 3D guitar" />
      {state !== 'ready' && <p>{state === 'error' ? 'The 3D guitar could not load here.' : 'Loading the 3D guitar…'}</p>}
    </>
  );
}
