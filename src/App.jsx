import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PlanLanding from './plans/PlanLanding';
import PlanDetail from './plans/PlanDetail';
import SubplanForm from './plans/SubplanForm';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PlanLanding />} />
        <Route path="/plan/:planId" element={<PlanDetail />} />
        <Route path="/plan/:planId/:subplanId" element={<SubplanForm />} />
      </Routes>
    </Router>
  );
}

export default App;