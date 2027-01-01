'use client';

import { Component, useRef, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MeshBasicMaterial } from 'three';
import { createEyeTracker } from './avatarEyes';

/* /models/* is served with a 1-year immutable Cache-Control (see next.config.js),
   so returning visitors never revalidate the file — bump this version whenever
   avatar-interactive.glb is replaced, or cached browsers will keep the old model.
   The model has moving eyes (nodes Eyes / Iris_L/R / Pupil_L/R, see components/avatarEyes.js). */
const MODEL_VERSION = 1;
const MODEL_URL = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/models/avatar-interactive.glb?v=${MODEL_VERSION}`;

/* drei's useGLTF defaults the Draco decoder to Google's gstatic.com CDN —
   self-host it instead so the avatar doesn't depend on a third-party host
   that's proven unreliable from Russia (gstatic.com was affected by the
   same July 2026 connectivity incident that hit github.com). */
useGLTF.setDecoderPath(`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/draco/`);

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('[PortraitScene error]', error, info);
  }
  render() {
    if (this.state.error) return null;
    return this.props.children;
  }
}

// Adjust BASE_Y to fix model orientation: -Math.PI/2 = face right→front
const BASE_Y = -Math.PI / 2;

function AvatarModel({ mouseRef, eyeRef, isMobile }) {
  const { scene } = useGLTF(MODEL_URL);
  const ref = useRef();
  const eyesRef = useRef(null);

  useEffect(() => {
    /* Light is baked into the texture; the file marks the material unlit, so GLTFLoader already
       makes MeshBasicMaterial. Keep the texture as is: no tone mapping (R3F turns it on). */
    scene.traverse((child) => {
      if (!child.isMesh) return;
      const toBasic = (mat) => mat.isMeshBasicMaterial ? Object.assign(mat, { toneMapped: false }) : new MeshBasicMaterial({
        toneMapped: false,
        map: mat.map,
        color: mat.color,
        transparent: mat.transparent,
        opacity: mat.opacity,
        alphaTest: mat.alphaTest,
        side: mat.side,
        vertexColors: mat.vertexColors,
      });
      child.material = Array.isArray(child.material)
        ? child.material.map(toBasic)
        : toBasic(child.material);
    });
    eyesRef.current = createEyeTracker(scene);
  }, [scene]);

  useFrame(({ clock }, delta) => {
    if (eyesRef.current) {
      eyesRef.current.lookAt(eyeRef.current.x, eyeRef.current.y);
      eyesRef.current.update(Math.min(delta, 0.1));
    }
    if (!ref.current) return;
    const t = clock.getElapsedTime();

    if (isMobile) {
      ref.current.rotation.y = BASE_Y + Math.sin(t * 0.4) * 0.3;
      ref.current.position.y = Math.sin(t * 0.8) * 0.05;
    } else {
      const tx = BASE_Y + mouseRef.current.x * 0.45;
      const ty = mouseRef.current.y * 0.28;
      ref.current.rotation.y += (tx - ref.current.rotation.y) * 0.06;
      ref.current.rotation.x += (ty - ref.current.rotation.x) * 0.06;
    }
  });

  return <primitive ref={ref} object={scene} scale={3.4} />;
}

useGLTF.preload(MODEL_URL);


export default function PortraitScene() {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true') return null;
  const mouseRef = useRef({ x: 0, y: 0 });
  // where the eyes look, -1..1 (right and up positive); stays 0 on touch screens and with reduced motion
  const eyeRef = useRef({ x: 0, y: 0 });
  const isMobile = useRef(false);
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    isMobile.current = !window.matchMedia('(pointer: fine)').matches;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const EYE_REACH = 400; // px from the avatar's centre at which the eyes reach their limit

    const onMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      const el = containerRef.current;
      if (reducedMotion || !el) return;
      const r = el.getBoundingClientRect();
      eyeRef.current.x = (e.clientX - (r.left + r.width / 2)) / EYE_REACH;
      eyeRef.current.y = -(e.clientY - (r.top + r.height / 2)) / EYE_REACH;
    };
    // cursor left the window: look straight ahead
    const onLeave = () => { eyeRef.current.x = 0; eyeRef.current.y = 0; };
    const root = document.documentElement;
    if (!isMobile.current) {
      window.addEventListener('mousemove', onMove);
      root.addEventListener('mouseleave', onLeave);
    }
    return () => {
      window.removeEventListener('mousemove', onMove);
      root.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  /* Stop the render loop entirely once scrolled out of view — useFrame
     otherwise keeps ticking (and WebGL keeps rendering) forever, competing
     for the main thread/GPU right when the user has scrolled to the work
     grid and is trying to tap into a case page. */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ErrorBoundary>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
        <Canvas
          frameloop={visible ? 'always' : 'never'}
          camera={{ position: [0, 0.3, 5], fov: 45 }}
          style={{ width: '100%', height: '100%', filter: 'saturate(1.15) contrast(1.1)' }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[0, 4, 6]} intensity={2.0} />
          <directionalLight position={[4, 2, 2]} intensity={0.8} />
          <directionalLight position={[-4, 2, 2]} intensity={0.5} />
          <Suspense fallback={null}>
            <AvatarModel mouseRef={mouseRef} eyeRef={eyeRef} isMobile={isMobile.current} />
          </Suspense>
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
