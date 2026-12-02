import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PieceType } from '../../types/chess';

interface CombatFx3DProps {
  position: [number, number, number]; // Target position (Box 2)
  fromPosition?: [number, number, number]; // Origin position (Box 1)
  attackerType: PieceType;
  victimType?: PieceType;
  progress: number; // 0 to 1 over the 2.25s combat duration
}

export const CombatFx3D: React.FC<CombatFx3DProps> = ({
  position,
  fromPosition,
  attackerType,
  progress,
}) => {
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const dustCloudRef = useRef<THREE.Points>(null);
  const sparkBurstRef = useRef<THREE.Points>(null);
  const clashSparksRef = useRef<THREE.Points>(null);
  const cracksGroupRef = useRef<THREE.Group>(null);

  const [toX, toY, toZ] = position;
  const [fromX, , fromZ] = fromPosition || position;

  // Melee clash contact midpoint (near target square)
  const clashX = THREE.MathUtils.lerp(fromX, toX, 0.68);
  const clashY = 0.5;
  const clashZ = THREE.MathUtils.lerp(fromZ, toZ, 0.68);

  // 1. Stone Dust Plume particles (low, billowing outward on shatter)
  const [dustPositions, dustVelocities] = useMemo(() => {
    const count = 60;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.3;
      pos[i * 3 + 1] = 0.06 + Math.random() * 0.25;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.9 + Math.random() * 2.2;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 0.35 + Math.random() * 1.1;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return [pos, vel];
  }, []);

  // 2. Sharp Flint/Steel Shatter Sparks
  const [sparkPositions, sparkVelocities] = useMemo(() => {
    const count = attackerType === 'r' || attackerType === 'q' ? 75 : 55;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.14;
      pos[i * 3 + 1] = 0.25;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.14;

      const angle = Math.random() * Math.PI * 2;
      const speed = 2.8 + Math.random() * 3.0;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 1.8 + Math.random() * 3.5;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return [pos, vel];
  }, [attackerType]);

  // 3. Melee Parry Clash Spark particles (at midpoint)
  const [clashPositions, clashVelocities] = useMemo(() => {
    const count = 40;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.06;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.06;

      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 2.2;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = (Math.random() - 0.2) * 2.8;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return [pos, vel];
  }, []);

  // 4. Radial stone crack angles for impact decal
  const crackRays = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * Math.PI * 2 + (i % 2 === 0 ? 0.12 : -0.15),
        length: 0.42 + (i % 3) * 0.16,
        width: 0.022 + (i % 2) * 0.012,
      })),
    []
  );

  useFrame((_, delta) => {
    // 1. Melee Parry Clash Sparks (0.25 -> 0.55)
    if (clashSparksRef.current && progress >= 0.25 && progress <= 0.55) {
      const geo = clashSparksRef.current.geometry;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const pArr = posAttr.array as Float32Array;
      const clashP = (progress - 0.25) / 0.3;

      for (let i = 0; i < 40; i++) {
        pArr[i * 3] += clashVelocities[i * 3] * delta;
        pArr[i * 3 + 1] += clashVelocities[i * 3 + 1] * delta - 5.5 * delta * clashP;
        pArr[i * 3 + 2] += clashVelocities[i * 3 + 2] * delta;
      }
      posAttr.needsUpdate = true;
    }

    // 2. Ground Dust Shockwave Ring (0.55 -> 0.9)
    if (shockwaveRef.current && progress > 0.55) {
      const p = Math.min(1, (progress - 0.55) / 0.35);
      const scale = 0.35 + p * (attackerType === 'r' ? 3.2 : 2.2);
      shockwaveRef.current.scale.set(scale, scale, 1);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - p) * 0.55);
    }

    // 3. Billowing Stone Dust Cloud (0.55 -> 1.0)
    if (dustCloudRef.current && progress > 0.55) {
      const geo = dustCloudRef.current.geometry;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const pArr = posAttr.array as Float32Array;
      const damp = Math.max(0.25, 1 - (progress - 0.55) * 1.6);

      for (let i = 0; i < 60; i++) {
        pArr[i * 3] += dustVelocities[i * 3] * delta * damp;
        pArr[i * 3 + 1] = Math.max(
          0.03,
          pArr[i * 3 + 1] + dustVelocities[i * 3 + 1] * delta * damp - 0.6 * delta
        );
        pArr[i * 3 + 2] += dustVelocities[i * 3 + 2] * delta * damp;
      }
      posAttr.needsUpdate = true;
    }

    // 4. Flint/Stone Sparks on Shatter (0.55 -> 0.9)
    if (sparkBurstRef.current && progress > 0.55) {
      const geo = sparkBurstRef.current.geometry;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const pArr = posAttr.array as Float32Array;
      const count = sparkVelocities.length / 3;

      for (let i = 0; i < count; i++) {
        pArr[i * 3] += sparkVelocities[i * 3] * delta;
        pArr[i * 3 + 1] = Math.max(0.02, pArr[i * 3 + 1] + sparkVelocities[i * 3 + 1] * delta - 9.5 * delta);
        pArr[i * 3 + 2] += sparkVelocities[i * 3 + 2] * delta;
      }
      posAttr.needsUpdate = true;
    }

    // 5. Fade Stone Impact Cracks smoothly near end
    if (cracksGroupRef.current && progress > 0.55) {
      const fade = progress > 0.8 ? Math.max(0, 1 - (progress - 0.8) / 0.2) : 1;
      cracksGroupRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.72 * fade;
      });
    }
  });

  const dustOpacity =
    progress > 0.55 ? Math.max(0, 0.75 * (1 - (progress - 0.55) / 0.45)) : 0;
  const sparkOpacity =
    progress > 0.55 ? Math.max(0, 1 - (progress - 0.55) / 0.3) : 0;

  return (
    <>
      {/* 1. Subtle Enchanted Warm Amber Awakening Ring on Attacker Origin */}
      {progress < 0.45 && fromPosition && (
        <group position={[fromX, 0.115, fromPosition[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.28, 0.36, 32]} />
            <meshBasicMaterial
              color="#d97706"
              transparent
              opacity={0.45 * (1 - progress / 0.45)}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* 2. Melee Weapon Parry Clash Sparks (0.25 -> 0.55) */}
      {progress >= 0.25 && progress <= 0.55 && (
        <group position={[clashX, clashY, clashZ]}>
          <points ref={clashSparksRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[clashPositions, 3]} />
            </bufferGeometry>
            <pointsMaterial
              size={0.075}
              color="#fde68a"
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
            />
          </points>
          <pointLight position={[0, 0.1, 0]} intensity={5} distance={2.8} color="#f59e0b" />
        </group>
      )}

      {/* 3. Lethal Stone Shatter Impact FX on Target Square (0.55 -> 1.0) */}
      <group position={[toX, toY, toZ]}>
        {/* Jagged Stone Cracks Decal on Board Tile */}
        {progress >= 0.55 && (
          <group ref={cracksGroupRef} position={[0, 0.045, 0]}>
            {crackRays.map((ray, idx) => (
              <mesh
                key={idx}
                rotation={[-Math.PI / 2, 0, ray.angle]}
                position={[
                  Math.cos(ray.angle) * (ray.length * 0.42),
                  0,
                  Math.sin(ray.angle) * (ray.length * 0.42),
                ]}
              >
                <planeGeometry args={[ray.length, ray.width]} />
                <meshBasicMaterial color="#090a0f" transparent opacity={0.72} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        )}

        {/* Dust Shockwave Ring */}
        {progress > 0.55 && (
          <mesh ref={shockwaveRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]}>
            <ringGeometry args={[0.18, 0.34, 36]} />
            <meshBasicMaterial
              color="#d6d3d1"
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Billowing Stone Dust Plume */}
        {progress > 0.55 && (
          <points ref={dustCloudRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
            </bufferGeometry>
            <pointsMaterial
              size={0.22}
              color="#d6d3d1"
              transparent
              opacity={dustOpacity}
              depthWrite={false}
            />
          </points>
        )}

        {/* Hot Flint/Steel Shatter Sparks */}
        {progress > 0.55 && sparkOpacity > 0.02 && (
          <points ref={sparkBurstRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
            </bufferGeometry>
            <pointsMaterial
              size={0.08}
              color="#fbbf24"
              transparent
              opacity={sparkOpacity}
              blending={THREE.AdditiveBlending}
            />
          </points>
        )}

        {/* Brief Warm Torchlight Impact Flash */}
        {progress >= 0.55 && progress <= 0.72 && (
          <pointLight
            position={[0, 0.7, 0]}
            intensity={8}
            distance={4.0}
            color="#f59e0b"
          />
        )}
      </group>
    </>
  );
};
