import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StoryScroll from './components/StoryScroll';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<StoryScroll />} />
        <Route path="/app" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
