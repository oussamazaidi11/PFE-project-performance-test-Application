import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/shared/ui/Sidebar'
const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen bg-slate-950 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.25),_transparent_35%)] text-slate-200">
      <Sidebar />

      <div className="flex-1 flex flex-col items-center overflow-y-auto">
        <div className="w-full max-w-5xl px-6 py-12">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;

