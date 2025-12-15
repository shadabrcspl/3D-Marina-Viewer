import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, ContactShadows } from '@react-three/drei';
import MarinaScene from './components/MarinaScene';
import { SlipData } from './types';
import { User, Anchor, Info } from 'lucide-react';

const App: React.FC = () => {
  const [selectedSlip, setSelectedSlip] = useState<SlipData | null>(null);
  const [hoveredSlip, setHoveredSlip] = useState<SlipData | null>(null);

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-sky-300 to-sky-600">
      {/* 3D Canvas Layer */}
      <Canvas
        shadows
        camera={{ position: [40, 30, 40], fov: 45 }}
        gl={{ antialias: true }}
        onPointerMissed={() => setSelectedSlip(null)}
      >
        {/* Lighting & Environment */}
        <Sky sunPosition={[100, 20, 100]} turbidity={0.5} rayleigh={0.5} />
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[50, 50, 25]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-60}
          shadow-camera-right={60}
          shadow-camera-top={60}
          shadow-camera-bottom={-60}
        />
        <Environment preset="sunset" />
        
        {/* Controls */}
        <OrbitControls 
          makeDefault 
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent going under water
          minDistance={10}
          maxDistance={150}
          target={[0, 0, 0]}
        />

        {/* Scene Content */}
        <MarinaScene 
          onSlipSelect={setSelectedSlip} 
          onSlipHover={setHoveredSlip}
          selectedSlipId={selectedSlip?.id || null}
        />
        
        <ContactShadows position={[0, 0.1, 0]} opacity={0.4} scale={150} blur={2} far={10} />
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 pointer-events-none flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-black text-white drop-shadow-lg tracking-tighter">
            Waverly Marina Boardwalk
          </h1>
          <p className="text-white/90 text-sm font-medium drop-shadow-md mt-1">
            {hoveredSlip ? `Hovering: ${hoveredSlip.label}` : 'Select a slip to highlight'}
          </p>
          <div className="mt-2 text-xs text-white/70">
            12 Docks | 24 Slips | 34.5fps | Use mouse to navigate
          </div>
        </div>
        
        {/* Top Right Legend */}
        <div className="text-right">
          <div className="bg-black/20 backdrop-blur-sm p-3 rounded-xl text-white/90 text-sm font-bold border border-white/10">
            <div className="mb-1">L &rarr; Lake Side</div>
            <div>R &rarr; River Side</div>
          </div>
        </div>
      </div>
      
      {/* Legend / Info */}
      <div className="absolute bottom-8 left-8 pointer-events-none hidden md:block">
        <div className="bg-black/20 backdrop-blur-sm p-4 rounded-xl text-white/80 text-xs">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
            <span>Available Slip</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-400 rounded-sm"></div>
            <span>Occupied Slip</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;