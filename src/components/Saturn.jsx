// import { useEffect, useRef } from "react";
// import * as THREE from "three";

// export default function Saturn3D() {
//   const mountRef = useRef(null);

//   useEffect(() => {
//     const scene = new THREE.Scene();

//     const camera = new THREE.PerspectiveCamera(
//       75,
//       window.innerWidth / window.innerHeight,
//       0.1,
//       1000
//     );

//     const renderer = new THREE.WebGLRenderer({ alpha: true });
//     renderer.setSize(window.innerWidth, window.innerHeight);
//     mountRef.current.appendChild(renderer.domElement);

//     // 🌍 PLANET
//     const geometry = new THREE.SphereGeometry(2, 64, 64);
//     const material = new THREE.MeshStandardMaterial({
//       color: "#8B4513",
//       roughness: 1,
//       metalness: 0,
//     });

//     const planet = new THREE.Mesh(geometry, material);
//     scene.add(planet);

//     // 💫 RING
//     const ringGeometry = new THREE.RingGeometry(3, 5, 64);
//     const ringMaterial = new THREE.MeshBasicMaterial({
//       color: "#f5d28c",
//       side: THREE.DoubleSide,
//       transparent: true,
//       opacity: 0.8,
//     });

//     const ring = new THREE.Mesh(ringGeometry, ringMaterial);
//     ring.rotation.x = Math.PI / 2.5;
//     scene.add(ring);

//     // 💡 LIGHT
//     const light = new THREE.PointLight(0xffffff, 2);
//     light.position.set(5, 5, 5);
//     scene.add(light);

//     const ambient = new THREE.AmbientLight(0x404040);
//     scene.add(ambient);

//     camera.position.z = 8;

//     // 🎥 ANIMATION
//     const animate = () => {
//       requestAnimationFrame(animate);

//       planet.rotation.y += 0.005;
//       ring.rotation.z += 0.002;

//       renderer.render(scene, camera);
//     };

//     animate();

//     return () => {
//       mountRef.current.removeChild(renderer.domElement);
//     };
//   }, []);

//   return <div ref={mountRef} className="absolute top-0 right-0 w-full h-full" />;
// }