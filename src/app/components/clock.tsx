'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

type ClockProps = {
    mode?: "loader" | "normal";
    className?: string;
    onReady?: (rings: { ring1: THREE.Group; ring2: THREE.Group; ring3: THREE.Group }) => void;
};

const Clock = ({ mode = "normal", className = "", onReady }: ClockProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);

    // Animation references
    const mousePosition = useRef({ x: 0, y: 0 });
    const ring1Ref = useRef<THREE.Group | null>(null);
    const ring2Ref = useRef<THREE.Group | null>(null);
    const ring3Ref = useRef<THREE.Group | null>(null);
    const hourLineRef = useRef<THREE.Group | null>(null);
    const minutesLineRef = useRef<THREE.Group | null>(null);
    const secondsLineRef = useRef<THREE.Group | null>(null);
    const envMapRef = useRef<THREE.Texture | null>(null);
    const brushedMetalRef = useRef<THREE.Texture | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const startTime = Date.now();
        // Initialize scene, camera, renderer
        const scene = new THREE.Scene();
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(
            15,
            window.innerWidth / window.innerHeight,
            0.1,
            200
        );
        camera.position.set(0, 0, 25);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({
            canvas: canvasRef.current,
            antialias: true
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0xffffff, 0);
        rendererRef.current = renderer;

        // Initialize OrbitControls
        const controls = new OrbitControls(camera, canvasRef.current);
        controls.enableZoom = false;
        controls.enableDamping = true;
        controlsRef.current = controls;

        // Create textures
        envMapRef.current = createFallbackEnvMap();
        brushedMetalRef.current = createBrushedMetalTexture();

        // Create clock components
        createClockComponents(scene);

        // Setup lighting
        setupLighting(scene);

        // Update materials
        updateAllMaterials(scene);

        if (ring1Ref.current && ring2Ref.current && ring3Ref.current) {
            const tl = gsap.timeline({ defaults: { duration: 1.5, ease: "back.out(1.7)" } });

            tl.fromTo(ring3Ref.current.scale, { x: 0, y: 0, z: 0 }, { x: 1.3, y: 1.3, z: 1.3 })
                .fromTo(ring2Ref.current.scale, { x: 0, y: 0, z: 0 }, { x: 1.05, y: 1.05, z: 1.05 }, "-=1.2")
                .fromTo(ring1Ref.current.scale, { x: 0, y: 0, z: 0 }, { x: 0.75, y: 0.75, z: 0.75 }, "-=1.2");
        }


        // Event listeners
        const handleMouseMove = (e: MouseEvent) => {
            mousePosition.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            mousePosition.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };


        const handleResize = () => {
            if (camera && renderer) {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('resize', handleResize);

        // --- Loader animation ---
        const updateLoaderAnimation = () => {
            const elapsed = (Date.now() - startTime) * 0.001;

            if (ring1Ref.current) {
                ring1Ref.current.rotation.x = elapsed * -0.02;
                ring1Ref.current.rotation.y = elapsed * -0.01;
                ring1Ref.current.rotation.z = elapsed * -0.06;
            }

            if (ring2Ref.current) {
                ring2Ref.current.rotation.x = elapsed * 0.03;
                ring2Ref.current.rotation.y = -elapsed * 0.05;
                ring2Ref.current.rotation.z = elapsed * 0.02;
            }

            if (ring3Ref.current) {
                ring3Ref.current.rotation.x = elapsed * 0.05;
                ring3Ref.current.rotation.y = -elapsed * 0.04;
                ring3Ref.current.rotation.z = elapsed * 0.03;
            }
        };


        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);

            if (renderer && scene && camera) {
                renderer.render(scene, camera);
            }

            if (controls) {
                controls.update();
            }

            updateClockHands();


            if (mode === "default") {
                updateRingRotations();
            } else if (mode === "loader") {
                updateLoaderAnimation();
            }

        };

        animate();

        // Cleanup
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);

            if (renderer) {
                renderer.dispose();
            }

            // Dispose of geometries and materials
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    if (object.material instanceof THREE.Material) {
                        object.material.dispose();
                    } else if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    }
                }
            });
        };
    }, []);
    // inside Clock
    useEffect(() => {
        if (mode === "loader" && ring1Ref.current && ring2Ref.current && ring3Ref.current && onReady) {
            onReady({
                ring1: ring1Ref.current,
                ring2: ring2Ref.current,
                ring3: ring3Ref.current,
            });
        }
    }, [mode, onReady]);

    // Texture functions
    const createFallbackEnvMap = (): THREE.CanvasTexture => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const context = canvas.getContext('2d');
        if (context) {
            const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#888888');
            context.fillStyle = gradient;
            context.fillRect(0, 0, 64, 64);
        }
        return new THREE.CanvasTexture(canvas);
    };

    const createBrushedMetalTexture = (): THREE.CanvasTexture => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const context = canvas.getContext('2d');

        if (context) {
            context.fillStyle = 'rgb(200, 200, 200)';
            context.fillRect(0, 0, 512, 512);

            for (let i = 0; i < 20000; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const length = 25 + Math.random() * 35;
                const brightness = 230 + Math.random() * 25;

                context.strokeStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
                context.lineWidth = 1 + Math.random() * 1.5;
                context.beginPath();
                context.moveTo(x, y);
                context.lineTo(x + length, y + (Math.random() - 0.5) * 6);
                context.stroke();
            }
        }

        return new THREE.CanvasTexture(canvas);
    };

    // Geometry functions
    const createCustomRing = (thickness: number, color: THREE.ColorRepresentation, roughness: number = 0.3): THREE.Group => {
        if (!brushedMetalRef.current || !envMapRef.current) {
            throw new Error("Textures not initialized");
        }

        const material = new THREE.MeshStandardMaterial({
            color,
            side: THREE.DoubleSide,
            metalness: 0.9,
            roughness: roughness,
            map: brushedMetalRef.current,
            envMap: envMapRef.current,
            envMapIntensity: 0.8
        });

        // Front ring (at the front surface)
        const frontRing = new THREE.Mesh(
            new THREE.RingGeometry(2, 2 + thickness, 70, 1),
            material
        );
        frontRing.position.set(0, 0, 0.25 / 2);

        // Back ring (at the back surface)  
        const backRing = new THREE.Mesh(
            new THREE.RingGeometry(2, 2 + thickness, 70, 1),
            material
        );
        backRing.position.set(0, 0, -0.25 / 2);
        backRing.rotation.x = Math.PI;

        // Outer cylinder wall (connect front and back rings)
        const outerCylinder = new THREE.Mesh(
            new THREE.CylinderGeometry(2 + thickness, 2 + thickness, 0.25, 70, 1, true),
            material
        );
        outerCylinder.rotation.x = Math.PI * 0.5;
        outerCylinder.position.z = 0;

        // Inner cylinder wall (connect front and back rings)
        const innerCylinder = new THREE.Mesh(
            new THREE.CylinderGeometry(2, 2, 0.25, 140, 1, true),
            material
        );
        innerCylinder.rotation.x = Math.PI * 0.5;
        innerCylinder.position.z = 0;

        const group = new THREE.Group();
        group.add(frontRing, backRing, outerCylinder, innerCylinder);

        return group;
    };

    const createLine = (height: number, width: number, depth: number, color: THREE.ColorRepresentation, roughness: number = 0.2): THREE.Group => {
        if (!brushedMetalRef.current || !envMapRef.current) {
            throw new Error("Textures not initialized");
        }

        const material = new THREE.MeshStandardMaterial({
            color,
            side: THREE.DoubleSide,
            metalness: 0.95,
            roughness: roughness,
            map: brushedMetalRef.current,
            envMap: envMapRef.current,
            envMapIntensity: 0.7
        });

        const box = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            material
        );
        box.position.set(0, height / 2, 0);

        const topCap = new THREE.Mesh(
            new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
            material
        );
        topCap.rotation.x = Math.PI * 0.5;
        topCap.position.set(0, height, 0);

        const bottomCap = new THREE.Mesh(
            new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
            material
        );
        bottomCap.rotation.x = Math.PI * 0.5;
        bottomCap.position.set(0, 0, 0);

        const group = new THREE.Group();
        group.add(box, topCap, bottomCap);

        return group;
    };

    const rotateLine = (line: THREE.Group, angle: number, radius: number, depthTranslation: number): void => {
        line.position.set(0, 0, 0);
        line.rotation.set(0, 0, 0);
        line.rotation.z = -angle;
        line.position.x = Math.sin(angle) * radius;
        line.position.y = Math.cos(angle) * radius;
        line.position.z = depthTranslation;
    };

    const createClockLines = (): THREE.Group => {
        const group = new THREE.Group();
        for (let i = 0; i < 12; i++) {
            const line = createLine(0.1, 0.075, 0.025, new THREE.Color(0.65, 0.65, 0.65));
            rotateLine(line, i / 12 * Math.PI * 2, 1.7, 0.1);
            group.add(line);
        }
        return group;
    };

    const RING1_SCALE = 0.75;
    const RING2_SCALE = 1.05;
    const RING3_SCALE = 1.3;

    const createClockComponents = (scene: THREE.Scene): void => {
        // Create rings
        ring1Ref.current = createCustomRing(0.65, "white", 0.2);
        ring1Ref.current.scale.set(0, 0, 0);
        scene.add(ring1Ref.current);

        ring2Ref.current = createCustomRing(0.35, new THREE.Color(0.25, 0.225, 0.215), 0.6);
        ring2Ref.current.scale.set(0, 0, 0);
        scene.add(ring2Ref.current);

        ring3Ref.current = createCustomRing(0.15, new THREE.Color(0.7, 0.7, 0.7), 0.4);
        ring3Ref.current.scale.set(0, 0, 0);
        scene.add(ring3Ref.current);

        if (onReady) {
            onReady({
                ring1: ring1Ref.current,
                ring2: ring2Ref.current,
                ring3: ring3Ref.current,
            });
        }

        // Create clock hands
        hourLineRef.current = createLine(0.55, 0.135, 0.07, "white", 0.1);

        minutesLineRef.current = createLine(0.8, 0.135, 0.07, new THREE.Color(0.5, 0.5, 0.5), 0.15);

        secondsLineRef.current = createLine(1, 0.075, 0.07, new THREE.Color(0.2, 0.2, 0.2), 0.1);
        if (ring1Ref.current) {
            ring1Ref.current.add(hourLineRef.current);
            ring1Ref.current.add(minutesLineRef.current);
            ring1Ref.current.add(secondsLineRef.current);
        }

        // Add clock markers
        const clockLines = createClockLines();
        if (ring1Ref.current) ring1Ref.current.add(clockLines);
    };

    const setupLighting = (scene: THREE.Scene): void => {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);

        const frontLight = new THREE.DirectionalLight(0xffffff, 0.3);
        frontLight.position.set(-2.1, 0, 10);
        scene.add(frontLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
        keyLight.position.set(5, 8, 5);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
        fillLight.position.set(-5, 3, -5);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.4);
        rimLight.position.set(-3, -2, -3);
        scene.add(rimLight);

        const pointLight = new THREE.PointLight(0xffffff, 0.6, 20);
        pointLight.position.set(1.4, 0.5, 8);
        scene.add(pointLight);

        const backLight = new THREE.DirectionalLight(0xffffff, 0.5);
        backLight.position.set(0, 0, -10);
        scene.add(backLight);

        const sideLight = new THREE.DirectionalLight(0xffffff, 0.5);
        sideLight.position.set(10, 0, 0);
        scene.add(sideLight);

        const otherSideLight = new THREE.DirectionalLight(0xffffff, 0.5);
        otherSideLight.position.set(-10, 0, 0);
        scene.add(otherSideLight);
    };

    const updateAllMaterials = (scene: THREE.Scene): void => {
        if (!envMapRef.current) return;

        scene.traverse((object) => {
            if (object.isMesh && object.material) {
                object.material.envMap = envMapRef.current;
                object.material.envMapIntensity = 1.2;
                object.material.needsUpdate = true;
            }
        });
    };

    const updateClockHands = (): void => {
        const date = new Date();
        const hourAngle = (date.getHours() % 12) / 12 * Math.PI * 2;
        const minutesAngle = date.getMinutes() / 60 * Math.PI * 2;
        const secondsAngle = (date.getSeconds() + date.getMilliseconds() / 1000) / 60 * Math.PI * 2;

        if (hourLineRef.current) rotateLine(hourLineRef.current, hourAngle, 0, 0);
        if (minutesLineRef.current) rotateLine(minutesLineRef.current, minutesAngle, 0, -0.1);
        if (secondsLineRef.current) rotateLine(secondsLineRef.current, secondsAngle, 0, 0.1);
    };

    const updateRingRotations = (): void => {
        if (ring1Ref.current) {
            ring1Ref.current.rotation.x = mousePosition.current.y * 0.03;
            ring1Ref.current.rotation.y = mousePosition.current.x * 0.03;
        }

        if (ring2Ref.current) {
            ring2Ref.current.rotation.x = mousePosition.current.y * 0.02;
            ring2Ref.current.rotation.y = mousePosition.current.x * 0.02;
        }

        if (ring3Ref.current) {
            ring3Ref.current.rotation.x = -mousePosition.current.y * 0.025;
            ring3Ref.current.rotation.y = -mousePosition.current.x * 0.025;
        }
    };

    return (
        <div className='relative h-full w-screen overflow-hidden'>
            <canvas ref={canvasRef} className="threejs overflow-hidden" />
        </div>
    );
};

export default Clock;