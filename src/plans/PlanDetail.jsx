import React, { useState, useEffect } from 'react';
import { Users, Building, Umbrella, ArrowLeft, Presentation, FileDown, Edit2, Save, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BsVirus } from 'react-icons/bs';

const PlanDetail = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [completedSubplans, setCompletedSubplans] = useState(new Set());
  const [editingSubplan, setEditingSubplan] = useState(null);
  const [editedContent, setEditedContent] = useState('');
  const [dropdownData, setDropdownData] = useState({});

  useEffect(() => {
    fetch('http://localhost:3001/plans')
      .then(response => response.json())
      .then(data => {
        const selectedPlan = data.find(p => p.id === planId);
        setPlan(selectedPlan);
        
        // Initialize completed subplans from localStorage
        const saved = localStorage.getItem(`completed_${planId}`);
        if (saved) {
          setCompletedSubplans(new Set(JSON.parse(saved)));
        }

        // Initialize dropdown data from localStorage for each subplan
        if (selectedPlan && selectedPlan.subplans) {
          const initialData = {};
          selectedPlan.subplans.forEach(subplan => {
            const key = `dropdown_${planId}_${subplan.id || subplan.name}`;
            const savedData = localStorage.getItem(key);
            if (savedData) {
              initialData[subplan.id || subplan.name] = savedData;
            }
          });
          setDropdownData(initialData);
        }
      })
      .catch(error => console.error('Error fetching plan:', error));
  }, [planId]);

  const handleSave = (subplanId, formData) => {
    const key = `form_${planId}_${subplanId}`;
    localStorage.setItem(key, JSON.stringify(formData));
    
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

  const handleStartEdit = (subplan) => {
    const key = `dropdown_${planId}_${subplan.id || subplan.name}`;
    const savedContent = localStorage.getItem(key);
    setEditingSubplan(subplan.id || subplan.name);
    setEditedContent(savedContent || subplan.placeholder || '');
  };

  const handleSaveEdit = (subplanId) => {
    const key = `dropdown_${planId}_${subplanId}`;
    localStorage.setItem(key, editedContent);
    
    // Update dropdownData state
    setDropdownData(prev => ({
      ...prev,
      [subplanId]: editedContent
    }));

    // Mark as completed
    const newCompleted = new Set(completedSubplans);
    newCompleted.add(subplanId);
    setCompletedSubplans(newCompleted);
    localStorage.setItem(`completed_${planId}`, JSON.stringify(Array.from(newCompleted)));

    // Exit edit mode
    setEditingSubplan(null);
    setEditedContent('');
  };

  const handleCancelEdit = () => {
    setEditingSubplan(null);
    setEditedContent('');
  };

  const getDisplayContent = (subplan) => {
    const key = `dropdown_${planId}_${subplan.id || subplan.name}`;
    const savedContent = localStorage.getItem(key);
    return savedContent || subplan.placeholder || '';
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

      {/* Explanation Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-blue-800 mb-2">About This Plan Type</h3>
        <p className="text-blue-700">
          This plan uses a dropdown format where you can directly edit and manage the content for each sub-plan.
          Each section represents a specific aspect of the emergency response that can be customized to your organization's needs.
          Click the edit button to modify the content, then save your changes.
        </p>
      </div>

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
          {plan.subplans.map((subplan, index) => {
            const subplanId = subplan.id?.toString() || subplan.name;
            const isCompleted = completedSubplans.has(subplanId);
            const isEditing = editingSubplan === subplanId;
            const displayContent = getDisplayContent(subplan);

            return (
              <div 
                key={index}
                className={`bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border ${
                  isCompleted ? 'border-green-500' : 'border-gray-200'
                } relative`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    {getIcon(subplan.name)}
                    <h2 className="font-semibold">{subplan.name}</h2>
                    {isCompleted && (
                      <span className="flex items-center space-x-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>Completed</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">
                      Last edited: {new Date().toLocaleDateString()}
                    </span>
                    {!isEditing ? (
                      <button 
                        onClick={() => handleStartEdit(subplan)}
                        className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span className="text-sm">Edit</span>
                      </button>
                    ) : (
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleSaveEdit(subplanId)}
                          className="flex items-center space-x-1 text-green-600 hover:text-green-800 p-1 hover:bg-green-50 rounded"
                        >
                          <Save className="w-4 h-4" />
                          <span className="text-sm">Save</span>
                        </button>
                        <button 
                          onClick={handleCancelEdit}
                          className="flex items-center space-x-1 text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                          <span className="text-sm">Cancel</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4">
                  {isEditing ? (
                    <textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="w-full h-48 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                      placeholder="Enter your content here..."
                    />
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-md">
                      <p className="text-gray-800 whitespace-pre-line">
                        {displayContent || 'No content yet. Click Edit to add content.'}
                      </p>
                    </div>
                  )}
                  
                  {!isEditing && displayContent && (
                    <div className="mt-3 text-xs text-gray-500">
                      <p>
                        <strong>Character count:</strong> {displayContent.length} | 
                        <strong> Word count:</strong> {displayContent.split(/\s+/).filter(Boolean).length}
                      </p>
                    </div>
                  )}
                </div>

                {/* Sub-plan explanation */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-600">
                    <strong>Purpose:</strong> {subplan.description || 'This section contains editable content for customizing your emergency response procedures.'}
                  </p>
                  {subplan.isManditory && (
                    <p className="text-sm text-red-600 mt-1">
                      <strong>⚠️ Mandatory:</strong> This section must be completed before generating reports.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PlanDetail;