import React from 'react';
import { ArrowRight, Activity, Users, Star, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onBook: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onBook }) => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-1/2 mb-10 md:mb-0 space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Restore Your Movement,<br /> Reclaim Your Life.
            </h1>
            <p className="text-lg text-blue-100 max-w-lg">
              Expert physiotherapy services tailored to your unique recovery needs. 
              From sports injuries to chronic pain management, we are here to help.
            </p>
            <button 
              onClick={onBook}
              className="bg-white text-blue-700 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition-all shadow-lg flex items-center"
            >
              Book an Appointment <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <div className="flex items-center space-x-4 text-sm text-blue-200 pt-4">
              <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-1"/> Certified Specialists</span>
              <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-1"/> Modern Equipment</span>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <img 
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600&h=400" 
              alt="Physiotherapy Session" 
              className="rounded-2xl shadow-2xl border-4 border-white/20"
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose PhysioBook Pro?</h2>
          <p className="text-gray-600 mt-2">Dedicated care designed around your specific needs.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Expert Staff</h3>
            <p className="text-gray-600">Our team consists of certified specialists with years of experience in various fields of physiotherapy.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Personalized Plans</h3>
            <p className="text-gray-600">We don't believe in one-size-fits-all. Every treatment plan is customized to your body and goals.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Proven Results</h3>
            <p className="text-gray-600">Thousands of happy patients have recovered mobility and reduced pain through our programs.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 text-white py-16 px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to start your recovery?</h2>
        <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
          Appointments are available for the next 7 days. Book your slot online instantly and pay when you visit the clinic.
        </p>
        <button 
          onClick={onBook}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
        >
          Book Your Session Now
        </button>
      </section>
    </div>
  );
};

export default LandingPage;