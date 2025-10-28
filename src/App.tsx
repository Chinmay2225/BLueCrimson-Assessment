import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext';
import { AvailabilityProvider } from './contexts/AvailabilityContext';
import Layout from './components/Layout';
import UserRegistration from './pages/UserRegistration';
import UserList from './pages/UserList';
import DoctorAvailability from './pages/DoctorAvailability';
import './App.css';

function App() {
  return (
    <Router>
      <UserProvider>
        <AvailabilityProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Navigate to="/users" replace />} />
              <Route path="/users" element={<UserList />} />
              <Route path="/users/register" element={<UserRegistration />} />
              <Route path="/users/edit/:id" element={<UserRegistration />} />
              <Route path="/availability" element={<DoctorAvailability />} />
            </Routes>
          </Layout>
        </AvailabilityProvider>
      </UserProvider>
    </Router>
  );
}

export default App;
