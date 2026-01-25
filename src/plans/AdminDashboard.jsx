import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Shield, AlertTriangle, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('http://localhost:3001/plans');
      const data = await response.json();
      setPlans(data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (planId) => {
    if (window.confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
      try {
        await fetch(`http://localhost:3001/plans/${planId}`, {
          method: 'DELETE',
        });
        fetchPlans();
      } catch (error) {
        console.error('Error deleting plan:', error);
      }
    }
  };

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

  const getSubplanCount = (plan) => {
    if (!plan.subplans) return 0;
    return plan.subplans.length;
  };

  const getLastUpdated = (plan) => {
    if (!plan.updatedAt) return 'N/A';
    return new Date(plan.updatedAt).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <Link
          to="/admin/plan/new"
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Plan</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-lg p-6 shadow hover:shadow-md transition-shadow border border-gray-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                {getIcon(plan.name)}
                <div>
                  <h2 className="font-semibold text-lg">{plan.name}</h2>
                  <p className="text-gray-600 mt-1 text-sm">{plan.desc}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Type: {plan.formType} | Mandatory: {plan.isManditory ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Link
                  to={`/admin/plan/${plan.id}`}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Subplans: {getSubplanCount(plan)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Last updated: {getLastUpdated(plan)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {plans.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No plans found</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first emergency response plan.</p>
          <Link
            to="/admin/plan/new"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Plan
          </Link>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;