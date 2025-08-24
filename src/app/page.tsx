'use client';
import { useState } from 'react';
import Preloader from './components/preloader';
import Clock from './components/clock';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative">
      {isLoading && <Preloader onLoadComplete={() => setIsLoading(false)} />}

      {/* Main content after preloader */}
      {!isLoading && (
        <div className="transition-opacity duration-1000 opacity-100">
          <div className="hero h-screen"></div>

          <div className="relative w-full flex items-center justify-center">
            <Clock />
          </div>

          <div className="h-screen w-screen"></div>
        </div>
      )}
    </div>
  );
}
