import React, { useState, useEffect } from 'react';
import { Users, Building, Umbrella, ArrowLeft, Presentation, FileDown } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BsVirus } from 'react-icons/bs';

const PlanDetail = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [completedSubplans, setCompletedSubplans] = useState(new Set());

  useEffect(() => {
    fetch('http://localhost:3001/plans')
      .then(response => response.json())
      .then(data => {
        const selectedPlan = data.find(p => p.id === planId);
        setPlan(selectedPlan);
        
        // Initialize completed subplans from localStorage or empty set
        const saved = localStorage.getItem(`completed_${planId}`);
        if (saved) {
          setCompletedSubplans(new Set(JSON.parse(saved)));
        }
      })
      .catch(error => console.error('Error fetching plan:', error));
  }, [planId]);

  const handleSave = (subplanId, formData) => {
    // Save form data to localStorage
    const key = `form_${planId}_${subplanId}`;
    localStorage.setItem(key, JSON.stringify(formData));
    
    // Mark as completed
    const newCompleted = new Set(completedSubplans);
    newCompleted.add(subplanId);
    setCompletedSubplans(newCompleted);
    localStorage.setItem(`completed_${planId}`, JSON.stringify(Array.from(newCompleted)));
    
    console.log('Saved data:', { 
      planName: plan.name, 
      subplanId, 
      formData 
    });
  };

  const isAllMandatoryCompleted = () => {
    if (!plan || !plan.subplans) return false;
    
    const mandatorySubplans = plan.subplans.filter(subplan => subplan.isManditory);
    return mandatorySubplans.every(subplan => completedSubplans.has(subplan.id?.toString() || subplan.name));
  };

  if (!plan) return <div>Loading...</div>;

  const getIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'assembly':
        return <Users className="w-5 h-5 text-blue-600" />;
      case 'evacuation':
        return <Building className="w-5 h-5 text-blue-600" />;
      case 'sheltering':
        return <Umbrella className="w-5 h-5 text-blue-600" />;
      case 'pandemic':
        return <BsVirus className="w-5 h-5 text-blue-600" />;
      default:
        return <Users className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold">{plan.name}</h1>
        </div>
        <div className="flex space-x-4">
          <button 
            disabled={!isAllMandatoryCompleted()}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
              isAllMandatoryCompleted() 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>Create Presentation</span>
          </button>
          <button 
            disabled={!isAllMandatoryCompleted()}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
              isAllMandatoryCompleted() 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <FileDown className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <p className="text-gray-600 mb-6">Select a threat type to view and edit emergency response procedures.</p>

      {plan.formType === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plan.subplans.map((subplan) => {
            const isCompleted = completedSubplans.has(subplan.id?.toString() || subplan.name);
            
            return (
              <Link 
                key={subplan.id || subplan.name}
                to={`/plan/${planId}/${subplan.id || subplan.name}`}
                className={`bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border ${
                  isCompleted ? 'border-green-500' : 'border-gray-200'
                } relative`}
              >
                <div className="flex items-start space-x-3">
                  {getIcon(subplan.name)}
                  <div>
                    <h2 className="font-semibold">{subplan.name}</h2>
                    {isCompleted && (
                      <div className="absolute top-2 right-2">
                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {plan.formType === 'dropdowns' && (
        <div className="space-y-4">
          {plan.subplans.map((subplan, index) => (
            <div 
              key={index}
              className="bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border border-gray-200"
            >
              <div className="flex justify-between items-center">
                <h2 className="font-semibold">{subplan.name}</h2>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">
                    Last edited: {new Date().toLocaleDateString()}
                  </span>
                  <button className="text-gray-500 hover:text-gray-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-5L20 14M16 12l4 4M16 12l-4-4" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-gray-600 whitespace-pre-line">{subplan.placeholder}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlanDetail;