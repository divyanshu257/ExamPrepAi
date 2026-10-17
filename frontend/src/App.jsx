import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DemoBanner from './components/DemoBanner';
import Dashboard from './pages/Dashboard';
import StudyPlanner from './pages/StudyPlanner';
import StudyPlan from './pages/StudyPlan';
import Quiz from './pages/Quiz';
import Progress from './pages/Progress';
import './App.css';

export default function App() {
  return (
    <div className="app-container">
      <DemoBanner />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div className="content-wrapper">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="/plan/:id" element={<StudyPlan />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/progress" element={<Progress />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
