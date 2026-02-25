import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Tasks from './pages/Tasks';
import Schedule from './pages/Schedule';
import Timer from './pages/Timer';
import Progress from './pages/Progress';
import './App.css';

function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/timer" element={<Timer />} />
              <Route path="/progress" element={<Progress />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </StudyProvider>
  );
}

export default App;
