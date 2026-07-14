import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';

import { HomePage } from '@/features/home/pages/HomePage';
import LoginPage from '@/features/auth/pages/LoginPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
import { AuthLayout } from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import TestsDashboardPage from '@/features/performance-tests/pages/TestsDashboardPage';
import ScenarioPage from '@/features/performance-tests/pages/ScenarioPage';
import ScenarioView from '@/features/performance-tests/pages/ScenarioView';
import TestDetailsPage from '@/features/performance-tests/pages/TestDetailsPage';
import { GoogleAuthSuccessPage } from '@/features/auth/pages/GoogleAuthSuccessPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
          { path: 'auth/google/success', element: <GoogleAuthSuccessPage /> },
        ],
      },
      {
        element: <DashboardLayout />,
        children: [
          { path: 'dashboard', element: <TestsDashboardPage /> },
          { path: 'scenario', element: <ScenarioPage /> },
          { path: 'scenarios', element: <ScenarioView /> },
          { path: 'tests/:id', element: <TestDetailsPage /> },
        ],
      },
    
    ],
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;