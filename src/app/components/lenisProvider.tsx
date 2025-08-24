'use client';

import { ReactNode, useEffect, useRef } from 'react';
import Lenis from 'lenis';

interface LenisProviderProps {
    children: ReactNode;
    options?: any;
}

const LenisProvider = ({ children, options }: LenisProviderProps) => {
    const lenisRef = useRef<Lenis | null>(null);

    useEffect(() => {
        // Initialize Lenis
        lenisRef.current = new Lenis({
            duration: 1.2,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            ...options
        });

        // Animation frame loop
        const animate = (time: number) => {
            lenisRef.current?.raf(time);
            requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);

        // Keyboard navigation handler
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!lenisRef.current) return;

            const scrollAmount = 100;

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    lenisRef.current.scrollTo(lenisRef.current.scroll + scrollAmount, { lock: false });
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    lenisRef.current.scrollTo(lenisRef.current.scroll - scrollAmount, { lock: false });
                    break;
                case 'PageDown':
                    e.preventDefault();
                    lenisRef.current.scrollTo(lenisRef.current.scroll + window.innerHeight, { lock: false });
                    break;
                case 'PageUp':
                    e.preventDefault();
                    lenisRef.current.scrollTo(lenisRef.current.scroll - window.innerHeight, { lock: false });
                    break;
                case 'Home':
                    e.preventDefault();
                    lenisRef.current.scrollTo(0, { lock: false });
                    break;
                case 'End':
                    e.preventDefault();
                    lenisRef.current.scrollTo(document.body.scrollHeight, { lock: false });
                    break;
                case ' ':
                    e.preventDefault();
                    if (e.shiftKey) {
                        lenisRef.current.scrollTo(lenisRef.current.scroll - window.innerHeight, { lock: false });
                    } else {
                        lenisRef.current.scrollTo(lenisRef.current.scroll + window.innerHeight, { lock: false });
                    }
                    break;
            }
        };

        // Add event listeners
        window.addEventListener('keydown', handleKeyPress, { passive: false });

        // Cleanup
        return () => {
            window.removeEventListener('keydown', handleKeyPress);
            lenisRef.current?.destroy();
        };
    }, [options]);

    return <>{children}</>;
};

export default LenisProvider;