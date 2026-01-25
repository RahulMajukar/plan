import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PlanLanding from './plans/PlanLanding';
import PlanDetail from './plans/PlanDetail';
import SubplanForm from './plans/SubplanForm';
import AdminDashboard from './plans/AdminDashboard';
import AdminPlanEdit from './plans/AdminPlanEdit';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PlanLanding />} />
        <Route path="/plan/:planId" element={<PlanDetail />} />
        <Route path="/plan/:planId/:subplanId" element={<SubplanForm />} />

        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/plan/:planId" element={<AdminPlanEdit />} />
        <Route path="/admin/plan/new" element={<AdminPlanEdit />} />
      </Routes>
    </Router>
  );
}

export default App;