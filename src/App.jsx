import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { processSyncQueue } from './syncManager';

import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Register from './pages/Register';

import CustomerDashboard from './pages/customers/CustomerDashboard';
import PetHealthCard from './pages/customers/PetHealthCard';
import NewAppointment from './pages/customers/NewAppointment';

import RancherDashboard from './pages/ranchers/RancherDashboard';
import RequestVisit from './pages/ranchers/RequestVisit';
import HoldingDetails from './pages/ranchers/HoldingDetails';
import SanitationDetails from './pages/ranchers/SanitationDetails';
import TreatmentDetails from './pages/ranchers/TreatmentDetails';
import SharedReportView from './pages/ranchers/SharedReportView';

import VetDashboard from './pages/vets/VetDashboard';
import VetCreateSchedule from './pages/vets/VetCreateSchedule';

import VetClinicDashboard from './pages/vets/clinic/VetClinicDashboard';
import VetPetDetails from './pages/vets/clinic/VetPetDetails';
import VetAddRecord from './pages/vets/clinic/VetAddRecord'; 

import VetFarmDashboard from './pages/vets/farm/VetFarmDashboard';
import VetFarmDetails from './pages/vets/farm/VetFarmDetails';
import VetAddFarmTreatment from './pages/vets/farm/VetAddFarmTreatment';
import VetSanitationRecord from './pages/vets/farm/VetSanitationRecord';
import VetTreatmentDetails from './pages/vets/farm/VetTreatmentDetails';
import VetSanitationDetails from './pages/vets/farm/VetSanitationDetails';

function App() {
  useEffect(() => {
    console.log("APP MONTADA - ESTADO DE RED:", navigator.onLine ? "ONLINE" : "OFFLINE");
    window.addEventListener('online', processSyncQueue);

    if (navigator.onLine) {
      processSyncQueue();
    }

    return () => {
      window.removeEventListener('online', processSyncQueue);
    };
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/customers/dashboard" element={<CustomerDashboard />} />
          <Route path="/pets/:id/health-card" element={<PetHealthCard />} />
          <Route path="/appointments/new" element={<NewAppointment />} />
                    
          <Route path="/ranchers/dashboard" element={<RancherDashboard />} />
          <Route path="/ranchers/visits/new" element={<RequestVisit />} />
          <Route path="/ranchers/holdings/:id" element={<HoldingDetails />} />
          <Route path="/ranchers/sanitations/:id" element={<SanitationDetails />} />
          <Route path="/ranchers/treatments/:id" element={<TreatmentDetails />} />
          <Route path="/shared/:recordType/:token" element={<SharedReportView />} />

          <Route path="/vets/dashboard" element={<VetDashboard />} />
          <Route path="/vets/schedule/new" element={<VetCreateSchedule />} />

          <Route path="/vets/clinic" element={<VetClinicDashboard />} />
          <Route path="/vets/clinic/pets/:id" element={<VetPetDetails />} />
          <Route path="/vets/clinic/pets/:id/add-record" element={<VetAddRecord />} />

          <Route path="/vets/farm" element={<VetFarmDashboard />} />
          <Route path="/vets/farm/holdings/:id" element={<VetFarmDetails />} />
          <Route path="/vets/farm/holdings/:id/add-treatment" element={<VetAddFarmTreatment />} />
          <Route path="/vets/farm/holdings/:id/add-sanitation" element={<VetSanitationRecord />} />
          <Route path="/vets/treatments/:id" element={<VetTreatmentDetails />} />
          <Route path="/vets/sanitations/:id" element={<VetSanitationDetails />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;