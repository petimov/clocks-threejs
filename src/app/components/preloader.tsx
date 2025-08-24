'use client';

import { useEffect, useState } from 'react';
import gsap from 'gsap';
import Clock from './Clock';

type PreloaderProps = {
    onLoadComplete: () => void;
};

const Preloader = ({ onLoadComplete }: PreloaderProps) => {
    const [rings, setRings] = useState<{ ring1: THREE.Group; ring2: THREE.Group; ring3: THREE.Group } | null>(null);

    useEffect(() => {
        if (!rings) return;

        const tl = gsap.timeline({
            onComplete: onLoadComplete, // ✅ tells Home when to hide loader
        });

        // exit animation after intro delay
        tl.to(rings.ring1.position, {
            z: 50,
            y: 2, // 🚀 push backwards past the camera
            duration: 1.2,
            ease: "power3.in",
            delay: 4,
        }, 0)
            .to(rings.ring2.position, {
                z: 70,
                y: 2,
                duration: 1.2,
                ease: "power3.in",
            }, "-=.9")
            .to(rings.ring3.position, {
                z: 90,
                y: 2,
                duration: 1.2,
                ease: "power3.in",
            }, "-=.9");


    }, [rings, onLoadComplete]);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-white z-50 overflow-hidden">
            <Clock mode="loader" className="w-full h-full" onReady={setRings} />
        </div>
    );
};

export default Preloader;
