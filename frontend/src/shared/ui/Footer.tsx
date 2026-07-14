// src/shared/ui/Footer.tsx
import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full border-t border-white/5 backdrop-blur-xl bg-slate-950/20">
      <div className="mx-auto flex flex-col md:flex-row h-auto md:h-16 max-w-7xl items-center justify-between px-6 py-6 md:py-0">
        
      

        {/* 2. Secondary Links (Matches Navbar font/style) */}
        <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
          <a href="#" className="transition-colors hover:text-white">Privacy</a>
          <a href="#" className="transition-colors hover:text-white">Terms</a>
          <a href="#" className="transition-colors hover:text-white">API</a>
        </div>
        <div className='flex items-center gap-6 text-sm font-medium text-slate-400'>
          <span className="transition-colors hover:text-white">  © All Rights are reserved  </span>
        </div>

        {/* 3. Status/Copyright */}
        <div className="mt-4 md:mt-0 flex items-center gap-4">
           <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              System Live
            </div>
            <span className="text-xs text-slate-600">
              © {new Date().getFullYear()}
            </span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;