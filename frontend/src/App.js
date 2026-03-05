import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import CertificatesPage from './pages/CertificatesPage';
import ProjectsPage from './pages/ProjectsPage';
import BadgesPage from './pages/BadgesPage';
import PhotosPage from './pages/PhotosPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public routes (no authentication required) */}
          <Route path="/" element={
            <>
              <Navbar />
              <CertificatesPage />
            </>
          } />
          <Route path="/certificates" element={
            <>
              <Navbar />
              <CertificatesPage />
            </>
          } />
          <Route path="/projects" element={
            <>
              <Navbar />
              <ProjectsPage />
            </>
          } />
          <Route path="/badges" element={
            <>
              <Navbar />
              <BadgesPage />
            </>
          } />
          <Route path="/photos" element={
            <>
              <Navbar />
              <PhotosPage />
            </>
          } />
          
          {/* Admin routes (authentication required for management) */}
          <Route path="/secret-admin-access/" element={<AdminLogin />} />
          <Route path="/admin-dashboard/" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
