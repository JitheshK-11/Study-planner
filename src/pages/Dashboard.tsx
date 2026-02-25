import {
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { Link } from 'react-router-dom';
import './Dashboard.css';

export default function Dashboard() {
  const { state, getSubject } = useStudy();

  const totalSubjects = state.subjects.length;
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalStudyMinutes = state.sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalStudyHours = Math.floor(totalStudyMinutes / 60);
  const totalStudyMins = totalStudyMinutes % 60;

  const upcomingTasks = state.tasks
    .filter((t) => !t.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const recentSessions = [...state.sessions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const today = new Date().toISOString().split('T')[0];
  const todaysTasks = state.tasks.filter(
    (t) => t.dueDate === today && !t.completed
  );

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's your study overview.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-purple">
          <div className="stat-icon">
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{totalSubjects}</span>
            <span className="stat-label">Subjects</span>
          </div>
        </div>
        <div className="stat-card stat-blue">
          <div className="stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{completedTasks}/{totalTasks}</span>
            <span className="stat-label">Tasks Done</span>
          </div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {totalStudyHours}h {totalStudyMins}m
            </span>
            <span className="stat-label">Study Time</span>
          </div>
        </div>
        <div className="stat-card stat-orange">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{completionRate}%</span>
            <span className="stat-label">Completion Rate</span>
          </div>
        </div>
      </div>

      {todaysTasks.length > 0 && (
        <div className="today-alert">
          <AlertCircle size={20} />
          <span>
            You have <strong>{todaysTasks.length}</strong> task
            {todaysTasks.length > 1 ? 's' : ''} due today!
          </span>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-header">
            <h2>
              <Calendar size={20} />
              Upcoming Tasks
            </h2>
            <Link to="/tasks" className="card-link">
              View all →
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="empty-state">
              <p>No upcoming tasks. Add some from the Tasks page!</p>
            </div>
          ) : (
            <div className="task-list-preview">
              {upcomingTasks.map((task) => {
                const subject = getSubject(task.subjectId);
                const isOverdue = new Date(task.dueDate) < new Date(today);
                return (
                  <div key={task.id} className={`task-preview ${isOverdue ? 'overdue' : ''}`}>
                    <div
                      className="task-color-dot"
                      style={{ background: subject?.color || '#6366f1' }}
                    />
                    <div className="task-preview-info">
                      <span className="task-preview-title">{task.title}</span>
                      <span className="task-preview-meta">
                        {subject?.name || 'Unknown'} · Due{' '}
                        {new Date(task.dueDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h2>
              <Clock size={20} />
              Recent Study Sessions
            </h2>
            <Link to="/timer" className="card-link">
              Start session →
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="empty-state">
              <p>No study sessions yet. Start one with the Focus Timer!</p>
            </div>
          ) : (
            <div className="session-list-preview">
              {recentSessions.map((session) => {
                const subject = getSubject(session.subjectId);
                return (
                  <div key={session.id} className="session-preview">
                    <div
                      className="task-color-dot"
                      style={{ background: subject?.color || '#6366f1' }}
                    />
                    <div className="task-preview-info">
                      <span className="task-preview-title">
                        {subject?.name || 'Unknown'}
                      </span>
                      <span className="task-preview-meta">
                        {new Date(session.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <span className="session-duration">
                      {Math.floor(session.duration / 60)}h {session.duration % 60}m
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h2>
              <BookOpen size={20} />
              Subject Progress
            </h2>
            <Link to="/subjects" className="card-link">
              Manage →
            </Link>
          </div>
          {state.subjects.length === 0 ? (
            <div className="empty-state">
              <p>No subjects yet. Add your first subject to get started!</p>
            </div>
          ) : (
            <div className="subject-progress-list">
              {state.subjects.map((subject) => {
                const progress =
                  subject.totalHours > 0
                    ? Math.round(
                        (subject.completedHours / subject.totalHours) * 100
                      )
                    : 0;
                return (
                  <div key={subject.id} className="subject-progress-item">
                    <div className="subject-progress-header">
                      <span className="subject-progress-name">
                        <span>{subject.icon}</span> {subject.name}
                      </span>
                      <span className="subject-progress-pct">{progress}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${progress}%`,
                          background: subject.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
