// src/features/auth/layouts/AuthLayout.tsx
import { Outlet } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <div className="flex min-h-[80vh] items-center justify-center py-12 px-6 bg-cover "
   >
      {/* You can add shared auth UI here, like a logo or a back button */}
      <div className="w-full max-w-4xl flex flex-col items-center mt-12"  >
        <Outlet /> 
       
      </div>
    </div>
  );
};