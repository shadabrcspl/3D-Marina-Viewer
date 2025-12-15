import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Float, Text } from '@react-three/drei';
import { SlipData, DockConfig } from '../types';

// Constants for materials to reuse
const woodMaterial = new THREE.MeshStandardMaterial({ color: '#c27e46', roughness: 0.9 });
const pylonMaterial = new THREE.MeshStandardMaterial({ color: '#555555', roughness: 0.5, metalness: 0.3 });
const landMaterial = new THREE.MeshStandardMaterial({ color: '#4a6741', roughness: 1 });
const waterMaterial = new THREE.MeshPhysicalMaterial({
  color: '#006699',
  metalness: 0.1,
  roughness: 0.1,
  transmission: 0.6,
  thickness: 1.0,
  opacity: 0.8,
  transparent: true,
});

// Configuration for the Marina Layout
const config: DockConfig = {
  docksCount: 12,        // 12 Fingers (labeled 1-12)
  slipsPerDock: 2,       // 2 Slips per finger (L and R)
  mainWalkwayWidth: 6,   // Width maintained at 6
  fingerWidth: 1.2,
  fingerLength: 10,
  slipWidth: 4,
  dockSpacing: 9.5,      // Space between fingers
};

interface MarinaSceneProps {
  onSlipSelect: (slip: SlipData) => void;
  onSlipHover: (slip: SlipData | null) => void;
  selectedSlipId: number | null;
}

const MarinaScene: React.FC<MarinaSceneProps> = ({ onSlipSelect, onSlipHover, selectedSlipId }) => {
  // Memoize the geometry generation
  const { walkwayLength, slips, fingers, mainWalkwayPosition, walkwayLabels } = useMemo(() => {
    const generatedSlips: SlipData[] = [];
    const generatedFingers: { position: [number, number, number] }[] = [];
    
    // Calculate range to center the dock system
    // We assume -Z is "Right" (Lake Side) and +Z is "Left" (River Side) based on screen projection
    // Fingers are placed at 0, spacing, 2*spacing ...
    const totalFingerSpan = (config.docksCount - 1) * config.dockSpacing;
    const startZ = -totalFingerSpan / 2;
    
    // Generate 12 Fingers and their corresponding Slips
    for (let i = 0; i < config.docksCount; i++) {
      const dockId = i + 1; // 1, 2, ... 12
      const zPos = startZ + (i * config.dockSpacing);
      
      // Add Finger Pier
      generatedFingers.push({
        position: [config.mainWalkwayWidth / 2 + config.fingerLength / 2, 0.3, zPos]
      });

      // Calculate Offset for slips relative to the finger center
      const offset = (config.fingerWidth / 2) + (config.slipWidth / 2);

      // Mapping:
      // Lake Side is Right (-Z direction on screen). 
      // River Side is Left (+Z direction on screen). 
      
      // Slip L (Lake Side, -Z)
      generatedSlips.push({
        id: dockId * 100 + 1,
        label: `Slip ${dockId}L`,
        dockId: dockId,
        position: [config.mainWalkwayWidth / 2 + config.fingerLength / 2, 0.1, zPos - offset],
        dimensions: [config.fingerLength, 0.2, config.slipWidth],
        isOccupied: Math.random() > 0.7
      });

      // Slip R (River Side, +Z)
      generatedSlips.push({
        id: dockId * 100 + 2, 
        label: `Slip ${dockId}R`,
        dockId: dockId,
        position: [config.mainWalkwayWidth / 2 + config.fingerLength / 2, 0.1, zPos + offset],
        dimensions: [config.fingerLength, 0.2, config.slipWidth],
        isOccupied: Math.random() > 0.7
      });
    }

    // Walkway length needs to cover all fingers plus some buffer
    const calculatedWalkwayLength = totalFingerSpan + 25;

    // Generate label positions along the walkway
    const labels: number[] = [];
    const labelSpacing = 60; 
    
    const zOffset = 5; 
    const startLabelPos = -calculatedWalkwayLength / 2 + 20 + zOffset;
    const endLabelPos = calculatedWalkwayLength / 2 - 20;
    
    for (let z = startLabelPos; z <= endLabelPos; z += labelSpacing) {
      labels.push(z);
    }

    return {
      walkwayLength: calculatedWalkwayLength,
      slips: generatedSlips,
      fingers: generatedFingers,
      mainWalkwayPosition: [0, 0.3, 0] as [number, number, number],
      walkwayLabels: labels
    };
  }, []);

  return (
    <group>
      {/* Water Surface - Infinite look */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={waterMaterial}>
        <planeGeometry args={[5000, 5000]} />
      </mesh>

      {/* Land Mass - Side Embankment (Shoreline) */}
      <mesh 
        position={[-503, -1, 0]} 
        receiveShadow 
        castShadow 
        material={landMaterial}
      >
        <boxGeometry args={[1000, 4, 5000]} />
      </mesh>

      {/* Main Walkway (Spine) */}
      <mesh 
        position={[...mainWalkwayPosition]} 
        receiveShadow 
        castShadow
        material={woodMaterial}
      >
        <boxGeometry args={[config.mainWalkwayWidth, 0.4, walkwayLength]} />
      </mesh>

      {/* Repeated Walkway Text */}
      {walkwayLabels.map((zPos, idx) => (
        <Text
          key={`walkway-text-${idx}`}
          position={[0, 0.6, zPos]} 
          rotation={[-Math.PI / 2, 0, Math.PI / 2]} 
          fontSize={2.5}
          color="black"
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.9}
          raycast={() => null}
        >
          Waverly Marina Boardwalk
        </Text>
      ))}

      {/* Legend: L - Lake Side / R - River Side */}
      <Text
        position={[-8, 1.5, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        fontSize={4}
        color="black"
        fillOpacity={0.9}
        anchorX="center"
        anchorY="middle"
        raycast={() => null}
      >
        L - Lake side Slip      R - River side Slip
      </Text>

      {/* Ausable River Label (Centered with Arrows) */}
      <Text
        position={[35, 1, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        fontSize={6}
        color="black"
        fillOpacity={0.8}
        anchorX="center"
        anchorY="middle"
        raycast={() => null}
      >
        {'<----------------------------- Ausable River ----------------------------->'}
      </Text>

      {/* Lake Huron Label (Right side / -Z) - Moved further out to -120 */}
      <Text
        position={[35, 1, -120]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        fontSize={6}
        color="black"
        fillOpacity={0.8}
        anchorX="center"
        anchorY="middle"
        raycast={() => null}
      >
        {'<-'} Lake Huron
      </Text>

      {/* Fingers */}
      {fingers.map((finger, idx) => (
        <group key={`finger-${idx}`} position={[...finger.position]}>
          <mesh 
            castShadow 
            receiveShadow
            material={woodMaterial}
          >
            <boxGeometry args={[config.fingerLength, 0.4, config.fingerWidth]} />
          </mesh>
          {/* Pylons at end of finger */}
          <mesh position={[config.fingerLength / 2 - 0.5, 1, 0]} castShadow material={pylonMaterial}>
             <cylinderGeometry args={[0.15, 0.15, 5, 16]} />
          </mesh>
        </group>
      ))}

      {/* Interactive Slips */}
      {slips.map((slip) => (
        <SlipComponent 
          key={slip.id} 
          data={slip} 
          isSelected={selectedSlipId === slip.id}
          onSelect={onSlipSelect}
          onHover={onSlipHover}
        />
      ))}
    </group>
  );
};

// Sub-component for individual Slip interaction
const SlipComponent: React.FC<{
  data: SlipData;
  isSelected: boolean;
  onSelect: (data: SlipData) => void;
  onHover: (data: SlipData | null) => void;
}> = ({ data, isSelected, onSelect, onHover }) => {
  const [hovered, setHovered] = React.useState(false);

  // Color logic
  const color = useMemo(() => {
    if (isSelected) return '#facc15'; // Yellow select
    if (hovered) return data.isOccupied ? '#f87171' : '#4ade80';
    return data.isOccupied ? '#ef4444' : '#22d3ee';
  }, [hovered, isSelected, data.isOccupied]);

  const opacity = useMemo(() => {
    if (isSelected) return 0.6;
    if (hovered) return 0.5;
    return 0.15; // Slightly more visible base state
  }, [hovered, isSelected]);

  return (
    <group position={[...data.position]}>
      {/* Interactive Plane */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(data);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(data);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[data.dimensions[0], 0.1, data.dimensions[2]]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={opacity} 
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Persistent Label on the slip floor - DISABLE RAYCAST to fix flashing */}
      <Text
        position={[0, 0.3, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        raycast={() => null} 
      >
        {data.label}
      </Text>

      {/* Hover/Selection Floating Label - DISABLE RAYCAST to fix flashing */}
      {(hovered || isSelected) && (
        <Float speed={2} rotationIntensity={0} floatIntensity={0.5} floatingRange={[0.1, 0.3]}>
            <group position={[0, 3, 0]}>
                <mesh position={[0, 0, 0]} raycast={() => null}>
                    <planeGeometry args={[3, 1]} />
                    <meshBasicMaterial color="black" transparent opacity={0.6} />
                </mesh>
                <Text
                    position={[0, 0, 0.01]}
                    fontSize={0.4}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                    raycast={() => null}
                >
                    {data.label}
                </Text>
            </group>
        </Float>
      )}
    </group>
  );
};

export default MarinaScene;