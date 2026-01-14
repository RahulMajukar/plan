import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, FileText, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const PlanLanding = () => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    // Fetch plans from API
    fetch('http://localhost:3001/plans')
      .then(response => response.json())
      .then(data => setPlans(data))
      .catch(error => console.error('Error fetching plans:', error));
  }, []);

  const getIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'emergency management':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'crisis management':
        return <Shield className="w-5 h-5 text-blue-600" />;
      case 'business continuity':
        return <FileText className="w-5 h-5 text-green-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">View and manage your foundational response plans.</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Link 
            key={plan.id} 
            to={`/plan/${plan.id}`}
            className="bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border border-gray-200"
          >
            <div className="flex items-start space-x-3">
              {getIcon(plan.name)}
              <div>
                <h2 className="font-semibold text-lg">{plan.name}</h2>
                <p className="text-gray-600 mt-1">{plan.desc}</p>
                <p className="text-xs text-gray-500 mt-3">
                  Last refresh: {new Date(plan.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PlanLanding;