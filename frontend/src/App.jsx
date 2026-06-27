import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import CardUpload from './pages/CardUpload';
import Layout from './components/Layout';

function App() {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    // Stub: Check if user is logged in
    const role = localStorage.getItem('userRole');
    if (role) {
      setUserRole(role);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setUserRole={setUserRole} />} />
        
        {/* Protected Routes wrapped in Layout */}
        <Route path="/" element={userRole ? <Layout userRole={userRole} /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard userRole={userRole} />} />
          <Route path="attendance" element={<Attendance userRole={userRole} />} />
          <Route path="upload-card" element={
            ['Supervisor', 'MD', 'Admin'].includes(userRole) ? <CardUpload /> : <Navigate to="/" />
          } />
          {/* We will add leaves and salary modules here */}
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
