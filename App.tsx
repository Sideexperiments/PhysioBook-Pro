import React, { useState, useEffect } from 'react';
import PublicBooking from './components/PublicBooking';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import ServicesPage from './components/ServicesPage';
import { User } from './types';
import { initDb } from './services/db';
import { MapPin, Phone, Mail, Clock, Download } from 'lucide-react';

const App: React.FC = () => {
  // Navigation State
  const [currentView, setCurrentView] = useState<'home' | 'services' | 'booking' | 'login' | 'dashboard'>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    initDb();
    
    // Listen for PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the A2HS prompt');
        }
        setDeferredPrompt(null);
      });
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  const isPublicPage = ['home', 'services', 'booking'].includes(currentView);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Navigation Bar - Only show on public pages */}
      {isPublicPage && (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 items-center">
              {/* Logo */}
              <div 
                className="flex items-center cursor-pointer" 
                onClick={() => setCurrentView('home')}
              >
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mr-3 shadow-sm">
                  P
                </div>
                <div className="text-2xl font-bold text-gray-800 tracking-tight">
                  Physio<span className="text-blue-600">Book</span> Pro
                </div>
              </div>

              {/* Desktop Nav Links */}
              <div className="hidden md:flex items-center space-x-8">
                <button 
                  onClick={() => setCurrentView('home')}
                  className={`text-sm font-medium transition-colors ${currentView === 'home' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Home
                </button>
                <button 
                  onClick={() => setCurrentView('services')}
                  className={`text-sm font-medium transition-colors ${currentView === 'services' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Services
                </button>
                <button 
                  onClick={() => setCurrentView('booking')}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-blue-700 transition-all shadow-sm hover:shadow-md"
                >
                  Book Appointment
                </button>
                <button 
                  onClick={() => setCurrentView('login')}
                  className="text-sm font-medium text-gray-400 hover:text-blue-600 transition-colors ml-4"
                >
                  Staff Portal
                </button>
                
                {deferredPrompt && (
                  <button 
                    onClick={handleInstallClick}
                    className="flex items-center text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors border border-gray-200"
                    title="Install App"
                  >
                    <Download className="w-3 h-3 mr-1.5" />
                    Install App
                  </button>
                )}
              </div>

              {/* Mobile Menu Button (Simplified for this demo) */}
              <div className="md:hidden flex items-center">
                 {deferredPrompt && (
                    <button onClick={handleInstallClick} className="mr-4 text-gray-600"><Download className="w-5 h-5"/></button>
                 )}
                 <button 
                  onClick={() => setCurrentView('booking')}
                  className="text-blue-600 font-medium text-sm mr-4"
                 >
                   Book Now
                 </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main className="flex-grow">
        {currentView === 'home' && (
          <LandingPage onBook={() => setCurrentView('booking')} />
        )}
        
        {currentView === 'services' && (
          <ServicesPage />
        )}

        {currentView === 'booking' && (
          <PublicBooking onNavigateLogin={() => setCurrentView('login')} />
        )}

        {currentView === 'login' && (
          <Login 
            onLogin={handleLogin} 
            onCancel={() => setCurrentView('home')} 
          />
        )}

        {currentView === 'dashboard' && currentUser && (
          <AdminDashboard 
            currentUser={currentUser} 
            onLogout={handleLogout} 
          />
        )}
      </main>

      {/* Footer - Only show on public pages */}
      {isPublicPage && (
        <footer className="bg-gray-900 text-white py-12 border-t border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8">
              <div className="col-span-1 md:col-span-2">
                <div className="text-2xl font-bold tracking-tight mb-4">
                  Physio<span className="text-blue-500">Book</span> Pro
                </div>
                <p className="text-gray-400 text-sm max-w-sm mb-6">
                  Providing top-tier physiotherapy and rehabilitation services to help you move better, feel better, and live better.
                </p>
                <div className="flex space-x-4">
                  {/* Social placeholders */}
                  <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-blue-600 cursor-pointer transition-colors"></div>
                  <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-blue-600 cursor-pointer transition-colors"></div>
                  <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-blue-600 cursor-pointer transition-colors"></div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li><button onClick={() => setCurrentView('home')} className="hover:text-white transition-colors">Home</button></li>
                  <li><button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">Our Services</button></li>
                  <li><button onClick={() => setCurrentView('booking')} className="hover:text-white transition-colors">Book Now</button></li>
                  <li><button onClick={() => setCurrentView('login')} className="hover:text-white transition-colors">Staff Login</button></li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
                <ul className="space-y-3 text-sm text-gray-400">
                  <li className="flex items-start">
                    <MapPin className="w-5 h-5 mr-2 text-blue-500 flex-shrink-0"/>
                    <span>123 Wellness Blvd, Health City, HC 90210</span>
                  </li>
                  <li className="flex items-center">
                    <Phone className="w-5 h-5 mr-2 text-blue-500 flex-shrink-0"/>
                    <span>+1 (555) 123-4567</span>
                  </li>
                  <li className="flex items-center">
                    <Mail className="w-5 h-5 mr-2 text-blue-500 flex-shrink-0"/>
                    <span>contact@physiobook.pro</span>
                  </li>
                  <li className="flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-blue-500 flex-shrink-0"/>
                    <span>Mon - Sun: 09:00 - 17:00</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} PhysioBook Pro. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;