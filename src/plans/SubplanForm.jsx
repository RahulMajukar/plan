import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const SubplanForm = () => {
    const { planId, subplanId } = useParams();
    const navigate = useNavigate();
    const [plan, setPlan] = useState(null);
    const [subplan, setSubplan] = useState(null);
    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        fetch('http://localhost:3001/plans')
            .then(response => response.json())
            .then(data => {
                const selectedPlan = data.find(p => p.id === planId);
                setPlan(selectedPlan);

                // Find the subplan
                const foundSubplan = selectedPlan.subplans.find(
                    s => (s.id?.toString() === subplanId) || (s.name === subplanId)
                );
                setSubplan(foundSubplan);

                // Load saved data if exists
                const savedKey = `form_${planId}_${subplanId}`;
                const savedData = localStorage.getItem(savedKey);
                if (savedData) {
                    setFormData(JSON.parse(savedData));
                }
            })
            .catch(error => console.error('Error fetching plan:', error));
    }, [planId, subplanId]);

    const handleChange = (question, value) => {
        setFormData(prev => ({
            ...prev,
            [question]: value
        }));

        // Clear error when user types
        if (errors[question]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[question];
                return newErrors;
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (subplan && subplan.questions) {
            subplan.questions.forEach(question => {
                if (question.isManditory && !formData[question.question]) {
                    newErrors[question.question] = 'This field is required';
                }
            });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Save form data
        const saveKey = `form_${planId}_${subplanId}`;
        localStorage.setItem(saveKey, JSON.stringify(formData));

        // Mark as completed
        const completedKey = `completed_${planId}`;
        const completed = localStorage.getItem(completedKey) ?
            new Set(JSON.parse(localStorage.getItem(completedKey))) :
            new Set();
        completed.add(subplanId);
        localStorage.setItem(completedKey, JSON.stringify(Array.from(completed)));

        console.log('Saved data:', {
            planName: plan?.name,
            subplanName: subplan?.name,
            formData
        });

        // Navigate back to plan detail page
        navigate(`/plan/${planId}`);
    };

    if (!plan || !subplan) return <div>Loading...</div>;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">
                            {subplan.name} Emergency Response
                        </h2>
                        <button
                            onClick={() => navigate(`/plan/${planId}`)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {subplan.questions && subplan.questions.map((question, index) => (
                        <div key={index} className="space-y-2">
                            <label className="block font-medium">
                                {question.question}
                            </label>
                            <textarea
                                value={formData[question.question] || question.placeholder || ''}
                                onChange={(e) => handleChange(question.question, e.target.value)}
                                className={`w-full p-3 border rounded-md resize-none ${errors[question.question] ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                rows="4"
                            />
                            {errors[question.question] && (
                                <div className="flex items-center space-x-1 text-red-500 text-sm">
                                    <AlertCircle className="w-4 h-4" />
                                    <span>{errors[question.question]}</span>
                                </div>
                            )}
                        </div>
                    ))}

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate(`/plan/${planId}`)}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
                        >
                            <Check className="w-4 h-4" />
                            <span>Save Changes</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubplanForm;