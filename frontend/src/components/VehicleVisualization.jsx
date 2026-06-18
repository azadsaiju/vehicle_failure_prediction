import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import CarModel from "./CarModel";

export default function VehicleVisualization() {
  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        background:
          "linear-gradient(90deg,#00162e,#001a4d,#00162e)",
      }}
    >
      <Canvas camera={{ position: [15, 5, 15], fov: 45 }}>
        <ambientLight intensity={4} />

        <directionalLight
          position={[10, 10, 10]}
          intensity={8}
        />

        <directionalLight
          position={[-10, 10, -10]}
          intensity={4}
        />

        <CarModel />

        <OrbitControls
          enableZoom={true}
          enablePan={true}
          autoRotate={true}
          autoRotateSpeed={1}
        />
      </Canvas>
    </div>
  );
}