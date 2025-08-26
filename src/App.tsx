import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import FlowBuilder from './components/FlowBuilder/FlowBuilder';
import FlowRunner from './components/FlowRunner/FlowRunner';
import Navigation from './components/Navigation/Navigation';
import Home from './components/Home/Home';
import { useUserPreferences } from './hooks/useUserPreferences';

function App() {
  const { isLoaded } = useUserPreferences();

  // Show loading state while preferences are loading
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="w-full text-gray-900">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={
              <div className="text-center py-16 px-4">
                <h1 className="text-2xl font-bold mb-4 text-gray-900">
                  Dashboard
                </h1>
                <p className="text-gray-600">
                  Dashboard view coming soon...
                </p>
              </div>
            } />
            <Route path="/analytics" element={
              <div className="text-center py-16 px-4">
                <h1 className="text-2xl font-bold mb-4 text-gray-900">
                  Analytics
                </h1>
                <p className="text-gray-600">
                  Analytics view coming soon...
                </p>
              </div>
            } />
            <Route path="/builder/*" element={<FlowBuilder />} />
            <Route path="/flow/:flowId" element={<FlowRunner />} />
            <Route path="*" element={
              <div className="text-center py-16 px-4">
                <h1 className="text-2xl font-bold mb-4 text-gray-900">
                  Page Not Found
                </h1>
                <p className="text-gray-600">
                  The page you're looking for doesn't exist.
                </p>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
