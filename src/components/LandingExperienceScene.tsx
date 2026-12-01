import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const HELIX_TURNS = Math.PI * 4;
const HELIX_RADIUS = 1.15;
const HELIX_HEIGHT = 6.8;
const STRAND_PARTICLES = 2600;
const RUNG_COUNT = 24;
const PARTICLES_PER_RUNG = 28;

function getStoryProgress() {
  const story = document.querySelector('.editorial-story');
  if (!story) return 0;

  const bounds = story.getBoundingClientRect();
  const storyTop = bounds.top + window.scrollY;
  const start = storyTop - window.innerHeight * 0.28;
  const distance = Math.max(window.innerHeight, bounds.height * 0.78);

  return THREE.MathUtils.clamp(
    (window.scrollY - start) / distance,
    0,
    1,
  );
}

function createParticleGeometry() {
  const positions: number[] = [];
  const scatters: number[] = [];
  const delays: number[] = [];
  const sizes: number[] = [];
  const phases: number[] = [];
  const tints: number[] = [];

  let seed = 48271;

  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const addParticle = (x: number, y: number, z: number) => {
    const jitter = 0.035;

    positions.push(
      x + (random() - 0.5) * jitter,
      y + (random() - 0.5) * jitter,
      z + (random() - 0.5) * jitter,
    );

    let sx = random() * 2 - 1;
    let sy = random() * 2 - 1;
    let sz = random() * 2 - 1;

    const length = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1;
    sx /= length;
    sy /= length;
    sz /= length;

    const radialLength = Math.sqrt(x * x + z * z) || 1;
    const radialX = x / radialLength;
    const radialZ = z / radialLength;

    scatters.push(
      sx * 0.75 + radialX * 0.65,
      sy * 0.85,
      sz * 0.75 + radialZ * 0.65,
    );

    delays.push(
      THREE.MathUtils.clamp((y / HELIX_HEIGHT + 0.5) * 0.35, 0, 0.35),
    );

    sizes.push(1.15 + random() * 1.15);
    phases.push(random() * Math.PI * 2);
    tints.push(random());
  };

  // Two particle strands form the double helix.
  for (let strand = 0; strand < 2; strand++) {
    for (let i = 0; i < STRAND_PARTICLES; i++) {
      const t = random() * HELIX_TURNS;
      const angle = t + strand * Math.PI;
      const y = (t / HELIX_TURNS - 0.5) * HELIX_HEIGHT;

      addParticle(
        Math.cos(angle) * HELIX_RADIUS,
        y,
        Math.sin(angle) * HELIX_RADIUS,
      );
    }
  }

  // Small particles form the connecting rungs.
  for (let rung = 0; rung < RUNG_COUNT; rung++) {
    const t = ((rung + 0.5) / RUNG_COUNT) * HELIX_TURNS;
    const y = ((rung + 0.5) / RUNG_COUNT - 0.5) * HELIX_HEIGHT;

    const startX = Math.cos(t) * HELIX_RADIUS;
    const startZ = Math.sin(t) * HELIX_RADIUS;
    const endX = Math.cos(t + Math.PI) * HELIX_RADIUS;
    const endZ = Math.sin(t + Math.PI) * HELIX_RADIUS;

    for (let i = 0; i < PARTICLES_PER_RUNG; i++) {
      const fraction = (i + random() * 0.7) / PARTICLES_PER_RUNG;

      addParticle(
        THREE.MathUtils.lerp(startX, endX, fraction),
        y,
        THREE.MathUtils.lerp(startZ, endZ, fraction),
      );
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute(
    'aScatter',
    new THREE.Float32BufferAttribute(scatters, 3),
  );
  geometry.setAttribute(
    'aDelay',
    new THREE.Float32BufferAttribute(delays, 1),
  );
  geometry.setAttribute(
    'aSize',
    new THREE.Float32BufferAttribute(sizes, 1),
  );
  geometry.setAttribute(
    'aPhase',
    new THREE.Float32BufferAttribute(phases, 1),
  );
  geometry.setAttribute(
    'aTint',
    new THREE.Float32BufferAttribute(tints, 1),
  );

  return geometry;
}

function createParticleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: { value: 1 },
      uMouse: { value: new THREE.Vector3(100, 100, 100) },
      uMouseStrength: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uProgress;
      uniform float uPixelRatio;
      uniform vec3 uMouse;
      uniform float uMouseStrength;

      attribute vec3 aScatter;
      attribute float aDelay;
      attribute float aSize;
      attribute float aPhase;
      attribute float aTint;

      varying float vAlpha;
      varying float vTint;

      void main() {
        float detach = smoothstep(
          aDelay,
          aDelay + 0.16,
          uProgress
        );

        float fade = smoothstep(
          aDelay + 0.20,
          aDelay + 0.92,
          uProgress
        );

        vec3 particlePosition = position;

        vec3 mouseDelta = position - uMouse;
        float mouseDistance = length(mouseDelta);
        float mouseInfluence = 1.0 - smoothstep(0.12, 1.65, mouseDistance);
        vec3 mouseDirection = normalize(mouseDelta + vec3(0.0001));

        particlePosition += mouseDirection
          * mouseInfluence
          * uMouseStrength
          * (1.0 - detach)
          * 1.15;

        particlePosition += aScatter
          * detach
          * (0.35 + 5.8 * detach);

        float swirl = uTime * 0.7 + aPhase;

        particlePosition += vec3(
          cos(swirl),
          sin(swirl * 0.83),
          cos(swirl * 0.61)
        ) * detach * 0.28;

        vec4 viewPosition = modelViewMatrix
          * vec4(particlePosition, 1.0);

        gl_Position = projectionMatrix * viewPosition;

        gl_PointSize = clamp(
          aSize * uPixelRatio
          * (260.0 / max(1.0, -viewPosition.z)),
          1.0,
          5.5
        );

        vAlpha = (1.0 - fade)
          * (0.75 + 0.25 * sin(uTime * 1.1 + aPhase));

        vTint = aTint;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vTint;

      void main() {
        float distanceFromCenter = length(
          gl_PointCoord - vec2(0.5)
        );

        if (distanceFromCenter > 0.5) discard;

        float softEdge = 1.0 - smoothstep(
          0.08,
          0.5,
          distanceFromCenter
        );

        vec3 silver = vec3(0.48, 0.66, 0.72);
        vec3 highlight = vec3(0.91, 0.97, 1.0);
        vec3 particleColor = mix(silver, highlight, vTint);

        gl_FragColor = vec4(
          particleColor,
          softEdge * vAlpha
        );
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

function ParticleHelix() {
  const root = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  const pointerNdc = useRef(new THREE.Vector2(2, 2));
  const pointerWorld = useRef(new THREE.Vector3());

  const horizontalPosition =
    viewport.width < 9 ? 0.9 : Math.min(2.85, viewport.width * 0.20);

  const geometry = useMemo(() => createParticleGeometry(), []);
  const material = useMemo(() => createParticleMaterial(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      pointerNdc.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2,
      );
    };

    const handlePointerLeave = () => pointerNdc.current.set(2, 2);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, []);

  useFrame((state, delta) => {
    const progress = getStoryProgress();
    const time = state.clock.elapsedTime;

    material.uniforms.uTime.value = time;
    material.uniforms.uProgress.value = progress;
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();

    if (root.current) {
      const mouse = pointerWorld.current.set(
        pointerNdc.current.x * viewport.width * 0.5,
        pointerNdc.current.y * viewport.height * 0.5,
        0,
      );

      root.current.updateMatrixWorld();
      root.current.worldToLocal(mouse);

      material.uniforms.uMouse.value.lerp(
        mouse,
        1 - Math.exp(-delta * 9),
      );

      material.uniforms.uMouseStrength.value = THREE.MathUtils.damp(
        material.uniforms.uMouseStrength.value,
        pointerNdc.current.x === 2 ? 0 : 1,
        7,
        delta,
      );

      root.current.rotation.set(
        Math.sin(time * 0.23) * 0.075 + progress * 0.12,
        Math.sin(time * 0.16) * 0.14 + progress * 0.22,
        Math.sin(time * 0.19) * 0.045,
      );

      root.current.position.set(
        horizontalPosition + Math.sin(time * 0.20) * 0.18 + progress * 0.3,
        Math.sin(time * 0.31) * 0.16,
        Math.sin(time * 0.17) * 0.12,
      );

      root.current.scale.setScalar(viewport.width < 9 ? 0.82 : 1.12);
    }
  });

  return (
    <group ref={root} position={[horizontalPosition, 0, 0]}>
      <points geometry={geometry} material={material} />
    </group>
  );
}

function SceneContents() {
  return <ParticleHelix />;
}

export default function LandingExperienceScene() {
  return (
    <div className="landing-experience-scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <SceneContents />
      </Canvas>
    </div>
  );
}

