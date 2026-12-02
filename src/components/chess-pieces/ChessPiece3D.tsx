import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PieceType, Color } from '../../types/chess';

interface ChessPiece3DProps {
  type: PieceType;
  color: Color;
  targetPos: [number, number, number];
  combatFromPos?: [number, number, number];
  isSelected?: boolean;
  onClick?: () => void;
  isAttackingInCombat?: boolean;
  combatProgress?: number | null;
}

// Generate smooth Staunton lathe profiles and sculpted knight silhouette
function createStauntonGeometries() {
  // 1. Pawn Profile
  const pawnPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.34, 0.05),
    new THREE.Vector2(0.30, 0.08),
    new THREE.Vector2(0.26, 0.12),
    new THREE.Vector2(0.22, 0.17),
    new THREE.Vector2(0.14, 0.36),
    new THREE.Vector2(0.12, 0.48),
    new THREE.Vector2(0.19, 0.52),
    new THREE.Vector2(0.17, 0.56),
    new THREE.Vector2(0.12, 0.59),
    new THREE.Vector2(0.19, 0.72),
    new THREE.Vector2(0.18, 0.82),
    new THREE.Vector2(0.11, 0.89),
    new THREE.Vector2(0, 0.92),
  ];

  // 2. Rook Profile
  const rookPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.37, 0),
    new THREE.Vector2(0.37, 0.06),
    new THREE.Vector2(0.33, 0.09),
    new THREE.Vector2(0.29, 0.14),
    new THREE.Vector2(0.25, 0.20),
    new THREE.Vector2(0.21, 0.46),
    new THREE.Vector2(0.20, 0.66),
    new THREE.Vector2(0.27, 0.73),
    new THREE.Vector2(0.31, 0.77),
    new THREE.Vector2(0.31, 0.95),
    new THREE.Vector2(0.22, 0.95),
    new THREE.Vector2(0.22, 0.86),
    new THREE.Vector2(0, 0.86),
  ];

  // 3. Bishop Profile
  const bishopPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.37, 0),
    new THREE.Vector2(0.37, 0.06),
    new THREE.Vector2(0.32, 0.10),
    new THREE.Vector2(0.27, 0.15),
    new THREE.Vector2(0.22, 0.22),
    new THREE.Vector2(0.14, 0.50),
    new THREE.Vector2(0.13, 0.66),
    new THREE.Vector2(0.21, 0.71),
    new THREE.Vector2(0.18, 0.75),
    new THREE.Vector2(0.13, 0.78),
    new THREE.Vector2(0.21, 0.93),
    new THREE.Vector2(0.22, 1.08),
    new THREE.Vector2(0.17, 1.19),
    new THREE.Vector2(0.09, 1.25),
    new THREE.Vector2(0, 1.28),
  ];

  // 4. Queen Profile
  const queenPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.41, 0),
    new THREE.Vector2(0.41, 0.07),
    new THREE.Vector2(0.36, 0.11),
    new THREE.Vector2(0.30, 0.16),
    new THREE.Vector2(0.25, 0.24),
    new THREE.Vector2(0.16, 0.56),
    new THREE.Vector2(0.15, 0.76),
    new THREE.Vector2(0.24, 0.82),
    new THREE.Vector2(0.21, 0.88),
    new THREE.Vector2(0.15, 0.92),
    new THREE.Vector2(0.25, 1.10),
    new THREE.Vector2(0.33, 1.27),
    new THREE.Vector2(0.29, 1.31),
    new THREE.Vector2(0.14, 1.28),
    new THREE.Vector2(0, 1.28),
  ];

  // 5. King Profile
  const kingPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.43, 0),
    new THREE.Vector2(0.43, 0.07),
    new THREE.Vector2(0.38, 0.12),
    new THREE.Vector2(0.32, 0.18),
    new THREE.Vector2(0.26, 0.26),
    new THREE.Vector2(0.17, 0.60),
    new THREE.Vector2(0.16, 0.82),
    new THREE.Vector2(0.27, 0.90),
    new THREE.Vector2(0.23, 0.96),
    new THREE.Vector2(0.17, 1.00),
    new THREE.Vector2(0.28, 1.18),
    new THREE.Vector2(0.32, 1.32),
    new THREE.Vector2(0.27, 1.39),
    new THREE.Vector2(0.17, 1.41),
    new THREE.Vector2(0, 1.41),
  ];

  // 6. Knight Pedestal Profile
  const knightBasePoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.37, 0),
    new THREE.Vector2(0.37, 0.06),
    new THREE.Vector2(0.32, 0.10),
    new THREE.Vector2(0.27, 0.15),
    new THREE.Vector2(0.23, 0.22),
    new THREE.Vector2(0, 0.24),
  ];

  // 7. Classic Staunton Knight Carved Horse Profile (ExtrudeGeometry)
  const knightShape = new THREE.Shape();
  knightShape.moveTo(-0.18, 0.22);
  knightShape.bezierCurveTo(-0.19, 0.36, -0.14, 0.48, -0.08, 0.56);
  knightShape.bezierCurveTo(-0.15, 0.55, -0.25, 0.56, -0.29, 0.62);
  knightShape.bezierCurveTo(-0.32, 0.67, -0.29, 0.74, -0.20, 0.81);
  knightShape.bezierCurveTo(-0.14, 0.86, -0.09, 0.91, -0.06, 0.98);
  knightShape.lineTo(0.01, 1.07);
  knightShape.lineTo(0.06, 0.99);
  knightShape.bezierCurveTo(0.15, 0.99, 0.23, 0.93, 0.28, 0.83);
  knightShape.bezierCurveTo(0.33, 0.70, 0.32, 0.45, 0.22, 0.22);
  knightShape.closePath();

  const knightBody = new THREE.ExtrudeGeometry(knightShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  knightBody.translate(0, 0, -0.09);
  knightBody.rotateY(Math.PI / 2);

  return {
    pawn: new THREE.LatheGeometry(pawnPoints, 28),
    rook: new THREE.LatheGeometry(rookPoints, 28),
    bishop: new THREE.LatheGeometry(bishopPoints, 28),
    queen: new THREE.LatheGeometry(queenPoints, 28),
    king: new THREE.LatheGeometry(kingPoints, 28),
    knightBase: new THREE.LatheGeometry(knightBasePoints, 28),
    knightBody,
  };
}

const GEOMETRIES = createStauntonGeometries();

export interface PieceModelMesh3DProps {
  type: PieceType;
  color: Color;
  materialProps: any;
  isCombatAttacker?: boolean;
  combatProgress?: number | null;
}

export const PieceModelMesh3D: React.FC<PieceModelMesh3DProps> = ({
  type,
  color,
  materialProps,
}) => {
  const isWhite = color === 'w';
  const trimColor = isWhite ? '#d4af37' : '#94a3b8';
  const feltColor = isWhite ? '#14532d' : '#7f1d1d';

  const feltRadius =
    type === 'k' ? 0.425 : type === 'q' ? 0.405 : type === 'p' ? 0.335 : 0.365;

  const feltPad = (
    <mesh position={[0, 0.005, 0]}>
      <cylinderGeometry args={[feltRadius, feltRadius, 0.01, 28]} />
      <meshStandardMaterial color={feltColor} roughness={0.9} metalness={0.0} />
    </mesh>
  );

  switch (type) {
    case 'p':
      return (
        <group>
          {feltPad}
          <mesh geometry={GEOMETRIES.pawn} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Subtle Metallic Collar Accent */}
          <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.175, 0.014, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'r':
      return (
        <group>
          {feltPad}
          <mesh geometry={GEOMETRIES.rook} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Classic 6-Merlon Battlement Crown */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 0.265, 0.985, Math.sin(angle) * 0.265]}
                rotation={[0, -angle, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.085, 0.11, 0.11]} />
                <meshPhysicalMaterial {...materialProps} />
              </mesh>
            );
          })}
          {/* Base Rim Trim */}
          <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.33, 0.014, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'n':
      return (
        <group rotation={[0, isWhite ? 0 : Math.PI, 0]}>
          {feltPad}
          <mesh geometry={GEOMETRIES.knightBase} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          <mesh geometry={GEOMETRIES.knightBody} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Sculpted Twin Ears */}
          <mesh position={[-0.055, 1.07, 0.02]} rotation={[-0.15, 0, -0.18]} castShadow>
            <coneGeometry args={[0.032, 0.11, 10]} />
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          <mesh position={[0.055, 1.07, 0.02]} rotation={[-0.15, 0, 0.18]} castShadow>
            <coneGeometry args={[0.032, 0.11, 10]} />
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Pedestal Trim Ring */}
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.26, 0.014, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'b':
      return (
        <group>
          {feltPad}
          <mesh geometry={GEOMETRIES.bishop} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Iconic Diagonal Mitre Cleft Accent */}
          <mesh position={[0.06, 1.04, 0.09]} rotation={[0.4, 0.2, -0.65]}>
            <boxGeometry args={[0.028, 0.22, 0.18]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Classic Mitre Apex Finial */}
          <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.065, 20, 20]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.18} />
          </mesh>
          {/* Collar Trim */}
          <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.20, 0.015, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'q':
      return (
        <group>
          {feltPad}
          <mesh geometry={GEOMETRIES.queen} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Central Crown Finial */}
          <mesh position={[0, 1.34, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.16} />
          </mesh>
          {/* 8-Point Coronet Pearls */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const rad = (i / 8) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(rad) * 0.305, 1.32, Math.sin(rad) * 0.305]} castShadow>
                <sphereGeometry args={[0.032, 12, 12]} />
                <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.16} />
              </mesh>
            );
          })}
          {/* Collar Trim */}
          <mesh position={[0, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.23, 0.015, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'k':
      return (
        <group>
          {feltPad}
          <mesh geometry={GEOMETRIES.king} castShadow receiveShadow>
            <meshPhysicalMaterial {...materialProps} />
          </mesh>
          {/* Classic Staunton Cross Finial with Center Inlay */}
          <group position={[0, 1.52, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.055, 0.22, 0.055]} />
              <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.16, 0.055, 0.055]} />
              <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.035, 0]}>
              <sphereGeometry args={[0.038, 12, 12]} />
              <meshStandardMaterial color={isWhite ? '#f8f2e4' : '#cbd5e1'} metalness={0.4} roughness={0.15} />
            </mesh>
          </group>
          {/* Collar Trim */}
          <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.255, 0.016, 10, 28]} />
            <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );
  }
};

const ChessPiece3DComponent: React.FC<ChessPiece3DProps> = ({
  type,
  color,
  targetPos,
  combatFromPos,
  isSelected = false,
  onClick,
  isAttackingInCombat = false,
  combatProgress = null,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef<THREE.Vector3>(new THREE.Vector3(...targetPos));
  const tempTargetVec = useRef<THREE.Vector3>(new THREE.Vector3());
  const isWhite = color === 'w';

  const materialProps = useMemo(() => {
    if (isWhite) {
      return {
        color: '#f4efe4',
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
        reflectivity: 0.92,
      };
    } else {
      return {
        color: '#171b24',
        roughness: 0.2,
        metalness: 0.22,
        clearcoat: 0.72,
        clearcoatRoughness: 0.15,
        reflectivity: 0.85,
      };
    }
  }, [isWhite]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (isAttackingInCombat && combatProgress !== undefined && combatProgress !== null) {
      const from = combatFromPos || targetPos;
      const to = targetPos;
      const dx = to[0] - from[0];
      const dz = to[2] - from[2];
      const facingYaw = Math.hypot(dx, dz) > 0.01 ? Math.atan2(dx, dz) : 0;

      if (combatProgress < 0.25) {
        const chargeP = combatProgress / 0.25;
        const curX = THREE.MathUtils.lerp(from[0], to[0], chargeP * 0.68);
        const curZ = THREE.MathUtils.lerp(from[2], to[2], chargeP * 0.68);
        const stepBounce =
          type === 'n'
            ? Math.sin(chargeP * Math.PI) * 0.45
            : Math.abs(Math.sin(chargeP * Math.PI * 3)) * 0.14;
        const stepWaddle = type === 'n' ? 0 : Math.sin(chargeP * Math.PI * 3) * 0.08;

        groupRef.current.position.set(curX, to[1] + stepBounce, curZ);
        groupRef.current.rotation.set(0.18, facingYaw, stepWaddle);
        return;
      }

      if (combatProgress >= 0.25 && combatProgress < 0.55) {
        const clashP = (combatProgress - 0.25) / 0.3;
        const clashDist = 0.68 + Math.sin(clashP * Math.PI * 2) * 0.08;
        const curX = THREE.MathUtils.lerp(from[0], to[0], clashDist);
        const curZ = THREE.MathUtils.lerp(from[2], to[2], clashDist);
        groupRef.current.position.set(curX, to[1], curZ);

        if (type === 'r') {
          groupRef.current.rotation.set(-Math.sin(clashP * Math.PI) * 0.28, facingYaw, 0);
        } else if (type === 'n') {
          groupRef.current.rotation.set(-Math.sin(clashP * Math.PI) * 0.38, facingYaw, 0);
        } else {
          groupRef.current.rotation.set(
            Math.sin(clashP * Math.PI * 2) * 0.3,
            facingYaw,
            Math.sin(clashP * Math.PI) * 0.16
          );
        }
        return;
      }

      if (combatProgress >= 0.55 && combatProgress < 0.85) {
        const finishP = (combatProgress - 0.55) / 0.3;
        const moveT = Math.min(1, finishP / 0.35);
        const curX = THREE.MathUtils.lerp(THREE.MathUtils.lerp(from[0], to[0], 0.68), to[0], moveT);
        const curZ = THREE.MathUtils.lerp(THREE.MathUtils.lerp(from[2], to[2], 0.68), to[2], moveT);

        if (type === 'r') {
          if (finishP < 0.35) {
            const p = finishP / 0.35;
            const arc = Math.sin(p * Math.PI);
            groupRef.current.position.set(curX, to[1] + arc * 0.65, curZ);
            groupRef.current.rotation.set(-arc * 0.45, facingYaw, 0);
          } else {
            const settle = (finishP - 0.35) / 0.65;
            groupRef.current.position.set(curX, to[1], curZ);
            groupRef.current.rotation.set(THREE.MathUtils.lerp(0.18, 0, settle), facingYaw, 0);
          }
        } else if (type === 'n') {
          const rear = finishP < 0.45 ? Math.sin((finishP / 0.45) * Math.PI) : 0;
          groupRef.current.position.set(curX, to[1] + rear * 0.48, curZ);
          groupRef.current.rotation.set(-rear * 0.65, facingYaw, 0);
        } else if (type === 'q') {
          const spin = finishP < 0.6 ? (finishP / 0.6) * Math.PI * 2 : Math.PI * 2;
          groupRef.current.position.set(curX, to[1] + Math.sin(moveT * Math.PI) * 0.25, curZ);
          groupRef.current.rotation.set(0.25 * (1 - finishP), facingYaw + spin, 0);
        } else {
          const strike = finishP < 0.4 ? Math.sin((finishP / 0.4) * Math.PI) : 0;
          groupRef.current.position.set(curX, to[1] + strike * 0.28, curZ);
          groupRef.current.rotation.set(strike * 0.55, facingYaw, 0);
        }
        return;
      }

      const settleP = (combatProgress - 0.85) / 0.15;
      groupRef.current.position.set(to[0], to[1], to[2]);
      groupRef.current.rotation.set(0, THREE.MathUtils.lerp(facingYaw, 0, settleP), 0);
      return;
    }

    const dx = currentPos.current.x - targetPos[0];
    const dz = currentPos.current.z - targetPos[2];
    const horizontalDist = Math.hypot(dx, dz);

    const isMoving = horizontalDist > 0.05;
    const arcHeight = isMoving ? Math.sin(Math.min(1, horizontalDist) * Math.PI) * 0.45 : 0;
    const hoverHeight = isSelected ? 0.35 : 0;

    tempTargetVec.current.set(targetPos[0], targetPos[1] + arcHeight + hoverHeight, targetPos[2]);
    currentPos.current.lerp(tempTargetVec.current, Math.min(1, delta * 12));
    groupRef.current.position.copy(currentPos.current);

    if (isSelected) {
      groupRef.current.rotation.y += delta * 1.8;
    } else {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, delta * 8);
    }
  });

  return (
    <group
      ref={groupRef}
      position={targetPos}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      <PieceModelMesh3D
        type={type}
        color={color}
        materialProps={materialProps}
        isCombatAttacker={isAttackingInCombat}
        combatProgress={combatProgress}
      />

      {isSelected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35, 0.45, 32]} />
          <meshBasicMaterial color="#d4af37" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
};

export const ChessPiece3D = React.memo(ChessPiece3DComponent);
