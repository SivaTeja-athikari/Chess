import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PieceType, Color } from '../../types/chess';
import { PieceModelMesh3D } from './ChessPiece3D';

interface DyingPiece3DProps {
  type: PieceType;
  color: Color;
  attackerType: PieceType;
  targetPos: [number, number, number];
  fromPosition?: [number, number, number];
  progress: number; // 0 to 1
}

interface StoneShard {
  initPos: [number, number, number];
  vel: [number, number, number];
  rotInit: [number, number, number];
  rotVel: [number, number, number];
  scale: [number, number, number];
  shape: 'dodeca' | 'box' | 'tetra';
  isTrim: boolean;
}

const SHARD_COUNT = 34;

export const DyingPiece3D: React.FC<DyingPiece3DProps> = ({
  type,
  color,
  attackerType,
  targetPos,
  fromPosition,
  progress,
}) => {
  const intactRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const isWhite = color === 'w';

  // Direction away from attacker for realistic knockback
  const [knockDirX, knockDirZ, facingYaw] = useMemo(() => {
    if (!fromPosition) return [0, isWhite ? 1 : -1, 0];
    const dx = targetPos[0] - fromPosition[0];
    const dz = targetPos[2] - fromPosition[2];
    const len = Math.hypot(dx, dz) || 1;
    const yaw = Math.atan2(fromPosition[0] - targetPos[0], fromPosition[2] - targetPos[2]);
    return [dx / len, dz / len, yaw];
  }, [fromPosition, targetPos, isWhite]);

  const materialProps = useMemo(() => {
    if (isWhite) {
      return {
        color: '#f5f3ec',
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.75,
        clearcoatRoughness: 0.18,
      };
    } else {
      return {
        color: '#181c26',
        roughness: 0.28,
        metalness: 0.25,
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
      };
    }
  }, [isWhite]);

  // Precompute 34 carved stone/marble shards with ballistic trajectories
  const shards = useMemo<StoneShard[]>(() => {
    const list: StoneShard[] = [];
    const forceMul = attackerType === 'r' || attackerType === 'q' ? 1.35 : 1.0;

    for (let i = 0; i < SHARD_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radialSpeed = (1.2 + Math.random() * 2.6) * forceMul;
      const knockSpeed = (1.1 + Math.random() * 2.0) * forceMul;

      const vx = Math.cos(angle) * radialSpeed + knockDirX * knockSpeed;
      const vz = Math.sin(angle) * radialSpeed + knockDirZ * knockSpeed;
      const vy = (1.8 + Math.random() * 3.4) * (attackerType === 'r' ? 0.85 : 1.05);

      const baseSize = 0.06 + Math.random() * 0.11;
      const sx = baseSize * (0.7 + Math.random() * 0.9);
      const sy = baseSize * (0.6 + Math.random() * 0.8);
      const sz = baseSize * (0.7 + Math.random() * 0.9);

      const shapes: Array<'dodeca' | 'box' | 'tetra'> = ['dodeca', 'box', 'tetra'];

      list.push({
        initPos: [
          (Math.random() - 0.5) * 0.34,
          0.12 + Math.random() * 0.95,
          (Math.random() - 0.5) * 0.34,
        ],
        vel: [vx, vy, vz],
        rotInit: [
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI,
        ],
        rotVel: [
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
        ],
        scale: [sx, sy, sz],
        shape: shapes[i % 3],
        isTrim: i % 6 === 0,
      });
    }
    return list;
  }, [attackerType, knockDirX, knockDirZ]);

  const shardMainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isWhite ? '#ede9df' : '#1b202b',
        roughness: isWhite ? 0.42 : 0.48,
        metalness: isWhite ? 0.06 : 0.22,
        transparent: true,
        opacity: 1,
      }),
    [isWhite]
  );

  const shardTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isWhite ? '#d4af37' : '#7f1d1d',
        roughness: 0.3,
        metalness: 0.7,
        transparent: true,
        opacity: 1,
      }),
    [isWhite]
  );

  useFrame(() => {
    // Phase 1 & 2: Intact statue faces attacker & parries/trembles (0 -> 0.55)
    if (intactRef.current) {
      if (progress < 0.25) {
        intactRef.current.position.set(targetPos[0], targetPos[1], targetPos[2]);
        intactRef.current.rotation.set(0, facingYaw, 0);
        intactRef.current.scale.set(1, 1, 1);
      } else if (progress < 0.55) {
        const parryP = (progress - 0.25) / 0.3;
        const shudder = Math.sin(parryP * Math.PI * 5) * 0.09;
        const recoil = Math.sin(parryP * Math.PI) * 0.14;
        intactRef.current.position.set(
          targetPos[0] + knockDirX * recoil + shudder * 0.3,
          targetPos[1],
          targetPos[2] + knockDirZ * recoil + shudder * 0.3
        );
        intactRef.current.rotation.set(
          -recoil * 0.6,
          facingYaw + shudder * 0.5,
          shudder * 0.4
        );
      }
    }

    // Phase 3: Shattered stone rubble physics (0.55 -> 1.0)
    if (progress >= 0.55) {
      const t = ((progress - 0.55) / 0.45) * 1.05; // ~1.05s of ballistic flight
      const gravity = 14.5;
      const floorY = targetPos[1] + 0.05;

      // Fade & shrink in final 20%
      const fadeProg = progress > 0.8 ? (progress - 0.8) / 0.2 : 0;
      const opacity = Math.max(0, 1 - fadeProg);
      const shrink = Math.max(0.05, 1 - fadeProg * 0.85);
      shardMainMat.opacity = opacity;
      shardTrimMat.opacity = opacity;

      for (let i = 0; i < SHARD_COUNT; i++) {
        const mesh = shardRefs.current[i];
        if (!mesh) continue;
        const s = shards[i];

        const x0 = targetPos[0] + s.initPos[0];
        const y0 = targetPos[1] + s.initPos[1];
        const z0 = targetPos[2] + s.initPos[2];

        const [vx, vy, vz] = s.vel;

        // Compute time to first floor hit: y0 + vy*t - 0.5*g*t^2 = floorY
        const a = 0.5 * gravity;
        const b = -vy;
        const c = floorY - y0;
        const disc = b * b - 4 * a * c;
        const tHit = disc >= 0 ? (-b + Math.sqrt(disc)) / (2 * a) : 99;

        let px: number;
        let py: number;
        let pz: number;
        let spinFactor = t;

        if (t <= tHit) {
          px = x0 + vx * t;
          py = y0 + vy * t - 0.5 * gravity * t * t;
          pz = z0 + vz * t;
        } else {
          // Bounce once with restitution 0.36 & ground friction
          const xHit = x0 + vx * tHit;
          const zHit = z0 + vz * tHit;
          const vyHit = -(vy - gravity * tHit) * 0.36;
          const dt = t - tHit;
          const friction = 0.52;
          const dampedDt = dt * (1 - Math.min(0.65, dt * 0.8));

          px = xHit + vx * friction * dampedDt;
          pz = zHit + vz * friction * dampedDt;
          py = Math.max(floorY, floorY + vyHit * dt - 0.5 * gravity * dt * dt);
          spinFactor = tHit + dt * 0.35;
        }

        mesh.position.set(px, py, pz);
        mesh.rotation.set(
          s.rotInit[0] + s.rotVel[0] * spinFactor,
          s.rotInit[1] + s.rotVel[1] * spinFactor,
          s.rotInit[2] + s.rotVel[2] * spinFactor
        );
        mesh.scale.set(
          s.scale[0] * shrink,
          s.scale[1] * shrink,
          s.scale[2] * shrink
        );
      }
    }
  });

  return (
    <group>
      {/* Intact statue before lethal shatter */}
      <group ref={intactRef} position={targetPos} visible={progress < 0.55}>
        <PieceModelMesh3D type={type} color={color} materialProps={materialProps} />
      </group>

      {/* Shattered stone/marble rubble fragments after impact */}
      {progress >= 0.55 && (
        <group>
          {shards.map((s, idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                shardRefs.current[idx] = el;
              }}
              castShadow
              receiveShadow
              material={s.isTrim ? shardTrimMat : shardMainMat}
            >
              {s.shape === 'dodeca' && <dodecahedronGeometry args={[1, 0]} />}
              {s.shape === 'box' && <boxGeometry args={[1.4, 1.0, 1.2]} />}
              {s.shape === 'tetra' && <tetrahedronGeometry args={[1.2, 0]} />}
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
