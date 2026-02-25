import { useMemo } from 'react';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  TrendingUp,
  Flame,
  BookOpen,
  Target,
  Calendar,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { Subject } from '../types';
import './Progress.css';

export default function Progress() {
  const { state, getSubject } = useStudy();

  // ── Derived data ──────────────────────────────────────────────

  const totalStudyMinutes = useMemo(
    () => state.sessions.reduce((acc, s) => acc + s.duration, 0),
    [state.sessions],
  );

  const totalStudyHours = Math.floor(totalStudyMinutes / 60);
  const totalStudyMins = totalStudyMinutes % 60;

  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalTasks = state.tasks.length;

  // Average daily study (based on distinct days with sessions)
  const averageDailyMinutes = useMemo(() => {
    if (state.sessions.length === 0) return 0;
    const uniqueDays = new Set(state.sessions.map((s) => s.date));
    return Math.round(totalStudyMinutes / uniqueDays.size);
  }, [state.sessions, totalStudyMinutes]);

  const avgHours = Math.floor(averageDailyMinutes / 60);
  const avgMins = averageDailyMinutes % 60;

  // Streak: count consecutive days (up to today) with at least one session
  const streak = useMemo(() => {
    if (state.sessions.length === 0) return 0;
    const sessionDays = new Set(state.sessions.map((s) => s.date));
    let count = 0;
    const d = new Date();
    // Start from today and walk backwards
    while (true) {
      const key = d.toISOString().split('T')[0];
      if (sessionDays.has(key)) {
        count++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [state.sessions]);

  // ── Study time by subject ─────────────────────────────────────

  const subjectStudyData = useMemo(() => {
    const map = new Map<string, number>();
    state.sessions.forEach((s) => {
      map.set(s.subjectId, (map.get(s.subjectId) || 0) + s.duration);
    });
    const entries: { subject: Subject; minutes: number }[] = [];
    map.forEach((minutes, subjectId) => {
      const subject = getSubject(subjectId);
      if (subject) entries.push({ subject, minutes });
    });
    entries.sort((a, b) => b.minutes - a.minutes);
    return entries;
  }, [state.sessions, getSubject]);

  const maxSubjectMinutes = useMemo(
    () => Math.max(...subjectStudyData.map((d) => d.minutes), 1),
    [subjectStudyData],
  );

  // ── Weekly activity (last 7 days) ────────────────────────────

  const weeklyData = useMemo(() => {
    const days: { label: string; dateKey: string; minutes: number }[] = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days.push({ label: dayNames[d.getDay()], dateKey: key, minutes: 0 });
    }
    state.sessions.forEach((s) => {
      const entry = days.find((d) => d.dateKey === s.date);
      if (entry) entry.minutes += s.duration;
    });
    return days;
  }, [state.sessions]);

  const maxWeeklyMinutes = useMemo(
    () => Math.max(...weeklyData.map((d) => d.minutes), 1),
    [weeklyData],
  );

  // ── Task completion by subject ────────────────────────────────

  const tasksBySubject = useMemo(() => {
    const map = new Map<string, { total: number; completed: number }>();
    state.tasks.forEach((t) => {
      const entry = map.get(t.subjectId) || { total: 0, completed: 0 };
      entry.total++;
      if (t.completed) entry.completed++;
      map.set(t.subjectId, entry);
    });
    const entries: {
      subject: Subject;
      total: number;
      completed: number;
      rate: number;
    }[] = [];
    map.forEach((val, subjectId) => {
      const subject = getSubject(subjectId);
      if (subject) {
        entries.push({
          subject,
          ...val,
          rate: Math.round((val.completed / val.total) * 100),
        });
      }
    });
    entries.sort((a, b) => b.total - a.total);
    return entries;
  }, [state.tasks, getSubject]);

  // ── Helpers ───────────────────────────────────────────────────

  const fmtDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const hasAnyData =
    state.sessions.length > 0 || state.tasks.length > 0 || state.subjects.length > 0;

  // ── Render ────────────────────────────────────────────────────

  return (
    <div className="progress-page">
      <div className="page-header">
        <div>
          <h1>Progress</h1>
          <p className="page-subtitle">
            Track your study statistics and analytics.
          </p>
        </div>
      </div>

      {/* ── Summary Stats ──────────────────────────────────── */}
      <div className="stats-grid">
        <div className="stat-card stat-purple">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {totalStudyHours}h {totalStudyMins}m
            </span>
            <span className="stat-label">Total Study Time</span>
          </div>
        </div>

        <div className="stat-card stat-blue">
          <div className="stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {completedTasks}/{totalTasks}
            </span>
            <span className="stat-label">Tasks Completed</span>
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {avgHours > 0 ? `${avgHours}h ` : ''}
              {avgMins}m
            </span>
            <span className="stat-label">Avg Daily Study</span>
          </div>
        </div>

        <div className="stat-card stat-orange">
          <div className="stat-icon">
            <Flame size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {streak} day{streak !== 1 ? 's' : ''}
            </span>
            <span className="stat-label">Current Streak</span>
          </div>
        </div>
      </div>

      {!hasAnyData && (
        <div className="progress-empty-hero">
          <BarChart3 size={48} />
          <h2>No data yet</h2>
          <p>
            Start adding subjects, completing tasks, and logging study sessions
            to see your progress analytics here.
          </p>
        </div>
      )}

      {hasAnyData && (
        <div className="progress-grid">
          {/* ── Study Time by Subject ────────────────────── */}
          <div className="progress-card">
            <div className="progress-card-header">
              <h2>
                <BookOpen size={20} />
                Study Time by Subject
              </h2>
            </div>
            {subjectStudyData.length === 0 ? (
              <div className="empty-state">
                <p>No study sessions recorded yet.</p>
              </div>
            ) : (
              <div className="subject-bar-chart">
                {subjectStudyData.map(({ subject, minutes }) => (
                  <div key={subject.id} className="subject-bar-row">
                    <div className="subject-bar-label">
                      <span className="subject-bar-icon">{subject.icon}</span>
                      <span className="subject-bar-name">{subject.name}</span>
                    </div>
                    <div className="subject-bar-track">
                      <div
                        className="subject-bar-fill"
                        style={{
                          width: `${(minutes / maxSubjectMinutes) * 100}%`,
                          background: subject.color,
                        }}
                      />
                    </div>
                    <span className="subject-bar-value">
                      {fmtDuration(minutes)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Weekly Activity ──────────────────────────── */}
          <div className="progress-card">
            <div className="progress-card-header">
              <h2>
                <Calendar size={20} />
                Weekly Activity
              </h2>
            </div>
            <div className="weekly-chart">
              <div className="weekly-bars">
                {weeklyData.map((day) => {
                  const heightPct =
                    day.minutes > 0
                      ? Math.max((day.minutes / maxWeeklyMinutes) * 100, 6)
                      : 0;
                  const isToday = day.dateKey === new Date().toISOString().split('T')[0];
                  return (
                    <div key={day.dateKey} className="weekly-bar-col">
                      <span className="weekly-bar-value">
                        {day.minutes > 0 ? fmtDuration(day.minutes) : ''}
                      </span>
                      <div className="weekly-bar-track">
                        <div
                          className={`weekly-bar-fill ${isToday ? 'today' : ''} ${day.minutes === 0 ? 'empty' : ''}`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className={`weekly-bar-label ${isToday ? 'today' : ''}`}>
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              {weeklyData.every((d) => d.minutes === 0) && (
                <div className="empty-state weekly-empty">
                  <p>No study activity this week.</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Task Completion by Subject ───────────────── */}
          <div className="progress-card">
            <div className="progress-card-header">
              <h2>
                <Target size={20} />
                Task Completion by Subject
              </h2>
            </div>
            {tasksBySubject.length === 0 ? (
              <div className="empty-state">
                <p>No tasks created yet.</p>
              </div>
            ) : (
              <div className="task-completion-list">
                {tasksBySubject.map(({ subject, total, completed, rate }) => (
                  <div key={subject.id} className="task-completion-row">
                    <div className="task-completion-info">
                      <div className="task-completion-subject">
                        <span
                          className="task-completion-dot"
                          style={{ background: subject.color }}
                        />
                        <span className="task-completion-name">
                          {subject.icon} {subject.name}
                        </span>
                      </div>
                      <div className="task-completion-meta">
                        <span>
                          {completed}/{total} tasks
                        </span>
                        <span className="task-completion-rate">{rate}%</span>
                      </div>
                    </div>
                    <div className="task-completion-bar-bg">
                      <div
                        className="task-completion-bar-fill"
                        style={{
                          width: `${rate}%`,
                          background: subject.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Subject Hours Progress ───────────────────── */}
          <div className="progress-card">
            <div className="progress-card-header">
              <h2>
                <BarChart3 size={20} />
                Subject Goal Progress
              </h2>
            </div>
            {state.subjects.length === 0 ? (
              <div className="empty-state">
                <p>No subjects added yet.</p>
              </div>
            ) : (
              <div className="goal-progress-list">
                {state.subjects.map((subject) => {
                  const pct =
                    subject.totalHours > 0
                      ? Math.min(
                          Math.round(
                            (subject.completedHours / subject.totalHours) * 100,
                          ),
                          100,
                        )
                      : 0;
                  return (
                    <div key={subject.id} className="goal-progress-item">
                      <div className="goal-progress-header">
                        <span className="goal-progress-name">
                          {subject.icon} {subject.name}
                        </span>
                        <span className="goal-progress-numbers">
                          {subject.completedHours}h / {subject.totalHours}h
                          <span className="goal-progress-pct"> ({pct}%)</span>
                        </span>
                      </div>
                      <div className="goal-progress-bar-bg">
                        <div
                          className="goal-progress-bar-fill"
                          style={{
                            width: `${pct}%`,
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
      )}
    </div>
  );
}
