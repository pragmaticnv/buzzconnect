import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './pages/vendor/Dashboard';
import { Onboarding } from './pages/vendor/Onboarding';
import { Storefront } from './pages/vendor/Storefront';
import { Collaborations } from './pages/vendor/Collaborations';
import { Bundles } from './pages/vendor/Bundles';
import { BundlesList } from './pages/vendor/BundlesList';
import { CollabBuilder } from './components/collaboration/CollabBuilder';
import { Messages } from './pages/vendor/Messages';
import { MapView } from './pages/discovery/MapView';
import { BrowsePage } from './pages/consumer/BrowsePage';
import { BundleDetail } from './pages/consumer/BundleDetail';
import { useAuth } from './hooks/useAuth';
import BizzBot from './components/ui/BizzBot';

function AppContent() {
  useAuth(); // Initialize auth listener

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/onboarding/business" element={<Onboarding />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/bundles/:id" element={<BundleDetail />} />
        
        {/* Protected Routes inside AppShell */}
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/storefront" element={<Storefront />} />
          <Route path="/discover" element={<MapView />} />
          <Route path="/dashboard/collaborations" element={<Collaborations />} />
          <Route path="/dashboard/bundles" element={<Bundles />}>
            <Route index element={<BundlesList />} />
            <Route path="new" element={<CollabBuilder />} />
          </Route>
          <Route path="/dashboard/messages" element={<Messages />} />
          <Route path="/dashboard/settings" element={<div>Settings</div>} />
        </Route>
      </Routes>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            borderRadius: '16px',
            border: '1px solid var(--color-border)',
          }
        }} 
      />
      <BizzBot />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen font-body text-text bg-trust-gradient">
        <AppContent />
      </div>
    </BrowserRouter>
  );
}

export default App;
