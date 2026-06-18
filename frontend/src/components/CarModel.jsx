import React from "react";
import { useGLTF } from "@react-three/drei";

export default function CarModel() {
  const { scene } = useGLTF("/model/car.glb");

  return (
    <primitive
      object={scene}
      scale={0.8}
      position={[0, -1, 0]}
    />
  );
}