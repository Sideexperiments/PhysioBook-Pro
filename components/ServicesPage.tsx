import React from 'react';
import { Activity, Heart, Zap, UserCheck, Timer, Shield } from 'lucide-react';

const ServicesPage: React.FC = () => {
  const services = [
    {
      icon: <Activity className="w-6 h-6" />,
      title: "Sports Rehabilitation",
      description: "Specialized recovery programs for athletes recovering from injuries like ACL tears, sprains, and muscle strains.",
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      icon: <UserCheck className="w-6 h-6" />,
      title: "Manual Therapy",
      description: "Hands-on techniques to mobilize joints and soft tissues, reducing pain and increasing range of motion.",
      color: "text-green-600",
      bg: "bg-green-100"
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Post-Operative Care",
      description: "Comprehensive rehabilitation following surgeries such as joint replacements or spinal procedures.",
      color: "text-red-600",
      bg: "bg-red-100"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Chronic Pain Management",
      description: "Long-term strategies and therapies to manage conditions like arthritis, back pain, and fibromyalgia.",
      color: "text-yellow-600",
      bg: "bg-yellow-100"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Injury Prevention",
      description: "Screening and strengthening programs designed to identify weaknesses and prevent future injuries.",
      color: "text-purple-600",
      bg: "bg-purple-100"
    },
    {
      icon: <Timer className="w-6 h-6" />,
      title: "Pediatric Physiotherapy",
      description: "Gentle and effective treatments for children with developmental delays or orthopedic conditions.",
      color: "text-pink-600",
      bg: "bg-pink-100"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Services</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          We offer a wide range of evidence-based physiotherapy treatments designed to get you moving freely again.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${service.bg} ${service.color} rounded-lg flex items-center justify-center mb-4`}>
              {service.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
            <p className="text-gray-600 leading-relaxed">
              {service.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-blue-50 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between">
        <div className="mb-6 md:mb-0">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Not sure what you need?</h2>
          <p className="text-gray-600">Book a general consultation and our experts will assess your condition.</p>
        </div>
        <div className="text-right">
           <div className="text-2xl font-bold text-blue-600">$85.00</div>
           <div className="text-sm text-gray-500">per 45 min session</div>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;