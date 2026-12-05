import { useEffect, useState } from 'react';
import { AccessRequestForm } from './components/AccessRequestForm';
import { ApplicationCards } from './components/ApplicationCards';
import { Footer } from './components/Footer';
import { GettingStarted } from './components/GettingStarted';
import { Header } from './components/Header';
import { HelpSupport } from './components/HelpSupport';
import { WelcomeSection } from './components/WelcomeSection';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export default function App() {
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false);
  const [portalConfig, setPortalConfig] = useState({
    allowedEmailDomains: ['acemicromatic.com'],
    supportContact: {
      teamName: 'Ace Micromatic Group – IT & OMS Support',
      email: '',
      phone: '',
      hours: '',
    },
  });

  useEffect(() => {
    let isMounted = true;
    fetch(`${API_BASE_URL}/api/portal-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted || !data) {
          return;
        }
        setPortalConfig((prev) => ({
          allowedEmailDomains:
            Array.isArray(data.allowedEmailDomains) && data.allowedEmailDomains.length > 0
              ? data.allowedEmailDomains
              : prev.allowedEmailDomains,
          supportContact: data.supportContact || prev.supportContact,
        }));
      })
      .catch(() => {
        // Fallback silently to default domain rules if config endpoint is unreachable
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenRequestForm = () => {
    setIsRequestFormOpen(true);
    setTimeout(() => {
      const target = document.getElementById('request-access');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleCloseRequestForm = () => {
    setIsRequestFormOpen(false);
    const appsSection = document.getElementById('applications');
    appsSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      <Header onOpenRequestForm={handleOpenRequestForm} />

      <main className="flex-1">
        <WelcomeSection />
        <ApplicationCards onOpenRequestForm={handleOpenRequestForm} />
        <AccessRequestForm
          isOpen={isRequestFormOpen}
          onOpen={handleOpenRequestForm}
          onClose={handleCloseRequestForm}
          allowedEmailDomains={portalConfig.allowedEmailDomains}
          apiBaseUrl={API_BASE_URL}
        />
        <GettingStarted />
        <HelpSupport supportContact={portalConfig.supportContact} />
      </main>

      <Footer />
    </div>
  );
}
