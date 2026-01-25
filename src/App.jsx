// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import PlanLanding from './plans/PlanLanding';
// import PlanDetail from './plans/PlanDetail';
// import SubplanForm from './plans/SubplanForm';
// import AdminDashboard from './plans/AdminDashboard';
// import AdminPlanEdit from './plans/AdminPlanEdit';

// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<PlanLanding />} />
//         <Route path="/plan/:planId" element={<PlanDetail />} />
//         <Route path="/plan/:planId/:subplanId" element={<SubplanForm />} />

//         <Route path="/admin" element={<AdminDashboard />} />
//         <Route path="/admin/plan/:planId" element={<AdminPlanEdit />} />
//         <Route path="/admin/plan/new" element={<AdminPlanEdit />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;

// App.js
import React from 'react';
import MarkdownViewer from './markdown/MarkdownViewer';
import SimpleMarkdownViewer from './markdown/SimpleMarkdownViewer';

// Sample markdown content - you can replace this with your own
const sampleMarkdown = `
## Risk Management Report for Utility Provider

### Executive Summary
This report evaluates the risks associated with cyber-attacks on power grids and extreme weather events for a utility provider. It adheres to ISO 22301 and DRI 10 guidelines, focusing on identifying risks, assessing existing controls, recommending improvements, and outlining a prioritized implementation roadmap. Additionally, risk transfer options are explored.

---

### 1. Identified Risks and Exposures

#### 1.1 Cyber-Attacks on Power Grids
- **Risk Description:** Malicious cyber-attacks targeting the power grid can lead to widespread blackouts, financial loss, and reputational damage.
- **Exposures:** 
  - Operational disruption
  - Data breaches
  - Financial penalties
  - Loss of customer trust

#### 1.2 Extreme Weather Events
- **Risk Description:** Severe weather conditions such as hurricanes, floods, and storms can cause physical damage to infrastructure, leading to prolonged service interruptions.
- **Exposures:**
  - Extended facility outages
  - Safety hazards
  - Regulatory non-compliance
  - Increased operational costs

---

### 2. Assessment of Existing Controls/Strategies

#### 2.1 Cyber-Attacks
- **Current Controls:**
  - Firewalls and intrusion detection systems
  - Regular security audits
  - Employee training programs
- **Gaps Identified:**
  - Lack of advanced threat detection systems
  - Insufficient incident response plans
  - Limited segmentation of critical systems

#### 2.2 Extreme Weather Events
- **Current Controls:**
  - Routine maintenance and inspections
  - Emergency response teams
  - Weather monitoring systems
- **Gaps Identified:**
  - Inadequate infrastructure hardening
  - Limited redundancy in critical systems
  - Insufficient community outreach and awareness programs

---

### 3. Recommendations with Cost/Benefit Rationale

#### 3.1 Cyber-Attacks
- **Recommendation:** Implement advanced threat detection and response systems.
  - **Cost:** $500,000 initial investment, $100,000 annual maintenance.
  - **Benefit:** Enhanced security posture, reduced risk of cyber-attacks, improved incident response capabilities.

- **Recommendation:** Develop and test comprehensive incident response plans.
  - **Cost:** $150,000 for development, $50,000 annual testing.
  - **Benefit:** Faster recovery times, minimized financial and reputational damage.

#### 3.2 Extreme Weather Events
- **Recommendation:** Invest in infrastructure hardening and redundancy.
  - **Cost:** $2,000,000 for initial upgrades, $200,000 annual maintenance.
  - **Benefit:** Increased resilience, reduced downtime, enhanced safety.

- **Recommendation:** Establish community outreach and awareness programs.
  - **Cost:** $100,000 annual budget.
  - **Benefit:** Improved community preparedness, reduced impact on operations during extreme events.

---

### 4. Prioritized Implementation Roadmap

#### 4.1 Cyber-Attacks
1. **Immediate:** Implement advanced threat detection systems.
2. **Short-term (3-6 months):** Develop and test incident response plans.
3. **Long-term (12-18 months):** Segment critical systems and enhance employee training.

#### 4.2 Extreme Weather Events
1. **Immediate:** Begin infrastructure hardening projects.
2. **Short-term (3-6 months):** Launch community outreach programs.
3. **Long-term (12-18 months):** Complete infrastructure upgrades and establish redundancy.

---

### 5. Risk Transfer Options

#### 5.1 Cyber-Attacks
- **Option:** Cyber insurance
  - **Cost:** $200,000 annual premium.
  - **Benefit:** Financial protection against cyber-attacks, coverage for data breaches and business interruption.

#### 5.2 Extreme Weather Events
- **Option:** Property and business interruption insurance
  - **Cost:** $500,000 annual premium.
  - **Benefit:** Financial protection against physical damage and operational disruptions caused by extreme weather.

---

### Conclusion
By addressing the identified risks through enhanced controls, strategic investments, and risk transfer options, the utility provider can significantly mitigate the impacts of cyber-attacks and extreme weather events. This proactive approach will ensure business continuity, protect assets, and maintain customer trust.

---

### Appendices
- Detailed cost-benefit analysis
- Stakeholder impact assessment
- Incident response plan templates
- Infrastructure hardening guidelines

---

**Prepared by:**
[Your Name]  
Senior Risk Management Consultant  
[Date]
`;

function App() {
  return <MarkdownViewer content={sampleMarkdown} />;
  // return <SimpleMarkdownViewer content={sampleMarkdown} />;
}

export default App;