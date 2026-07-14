// src/shared/layouts/MainLayout.tsx
import { Outlet } from 'react-router-dom';

import Footer from "@/shared/ui/Footer";
import { Navbar } from '@/shared/ui/Navbar';

export const MainLayout = () => {
  return (
    <>
      {/* LAYER 0: THE IMAGE */}
      <div 
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ 
          backgroundImage: "url('src/assets/background.jpeg')", 
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          zIndex: -50 
        }} 
      />

      {/* LAYER 1: THE DARK BLUR OVERLAY */}
      <div 
        className="fixed inset-0 w-full h-full bg-[#030712]/20 pointer-events-none"
        style={{ zIndex: -40 }}
      />

      {/* LAYER 2: THE ACTUAL APP */}
      <div className="relative z-10 flex flex-col min-h-screen w-full bg-transparent">
        <Navbar />
        <main className="flex-grow w-full bg-transparent">
          <Outlet />
        </main>
        <Footer />
      </div>
    </>
  );
};