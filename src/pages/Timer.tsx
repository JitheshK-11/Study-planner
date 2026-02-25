import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { StudySession } from '../types';
import './Timer.css';

const PRESETS = [
  { label: '25 min', minutes: 25 },
  { label: '45 min', minutes: 45 },
  { label: '60 min', minutes: 60 },
];

const BREAK_PRESETS = [
  { label: '5 min', minutes: 5 },
  { label: '15 min', minutes: 15 },
];

const CIRCLE_RADIUS = 140;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export default function Timer() {
  const { state, dispatch, getSubject } = useStudy();

  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isBreak, setIsBreak] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasCompletedRef = useRef(false);

  // ---- derived values ----
  const totalSeconds = duration * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - timeLeft) / totalSeconds : 0;
  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - progress);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const today = new Date().toISOString().split('T')[0];

  const todaySessions = state.sessions.filter((s) => s.date === today);
  const todaySessionCount = todaySessions.length;
  const todayTotalMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  // ---- save session ----
  const saveSession = useCallback(() => {
    if (!selectedSubject || isBreak) return;
    const session: StudySession = {
      id: crypto.randomUUID(),
      subjectId: selectedSubject,
      duration,
      date: today,
    };
    dispatch({ type: 'ADD_SESSION', payload: session });
  }, [selectedSubject, isBreak, duration, today, dispatch]);

  // ---- countdown effect ----
  useEffect(() => {
    if (isRunning) {
      hasCompletedRef.current = false;
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
            setIsRunning(false);
            hasCompletedRef.current = true;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  // ---- auto-save when timer reaches 0 ----
  useEffect(() => {
    if (timeLeft === 0 && hasCompletedRef.current) {
      hasCompletedRef.current = false;
      saveSession();
    }
  }, [timeLeft, saveSession]);

  // ---- controls ----
  const handleStart = () => {
    if (!isBreak && !selectedSubject) return;
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(duration * 60);
  };

  const selectDuration = (mins: number, breakMode: boolean) => {
    setIsRunning(false);
    setDuration(mins);
    setTimeLeft(mins * 60);
    setIsBreak(breakMode);
  };

  const handleCustomDuration = () => {
    const mins = parseInt(customMinutes, 10);
    if (mins > 0 && mins <= 180) {
      selectDuration(mins, false);
      setCustomMinutes('');
    }
  };

  // ---- ring colour ----
  const subjectColor = selectedSubject ? getSubject(selectedSubject)?.color ?? '#6366f1' : '#6366f1';
  const ringColor = isBreak ? '#10b981' : subjectColor;

  return (
    <div className="timer-page">
      {/* ---------- header ---------- */}
      <div className="timer-header">
        <h1 className="timer-title">{isBreak ? '☕ Break Time' : '🎯 Focus Timer'}</h1>
        <p className="timer-subtitle">
          {isBreak ? 'Relax and recharge before your next session' : 'Stay focused and track your study sessions'}
        </p>
      </div>

      {/* ---------- stats ---------- */}
      <div className="timer-stats">
        <div className="timer-stat-card">
          <span className="stat-value">{todaySessionCount}</span>
          <span className="stat-label">Sessions Today</span>
        </div>
        <div className="timer-stat-card">
          <span className="stat-value">
            {todayTotalMinutes >= 60
              ? `${Math.floor(todayTotalMinutes / 60)}h ${todayTotalMinutes % 60}m`
              : `${todayTotalMinutes}m`}
          </span>
          <span className="stat-label">Total Study Time</span>
        </div>
      </div>

      {/* ---------- subject selector ---------- */}
      {!isBreak && (
        <div className="timer-subject-selector">
          <label htmlFor="subject-select">Select Subject</label>
          <select
            id="subject-select"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            disabled={isRunning}
          >
            <option value="">-- Choose a subject --</option>
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ---------- presets ---------- */}
      <div className="timer-presets">
        <div className="preset-group">
          <span className="preset-group-label">Focus</span>
          <div className="preset-buttons">
            {PRESETS.map((p) => (
              <button
                key={p.minutes}
                className={`preset-btn ${!isBreak && duration === p.minutes ? 'active' : ''}`}
                onClick={() => selectDuration(p.minutes, false)}
                disabled={isRunning}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="preset-group">
          <span className="preset-group-label">
            <Coffee size={14} /> Break
          </span>
          <div className="preset-buttons">
            {BREAK_PRESETS.map((p) => (
              <button
                key={p.minutes}
                className={`preset-btn break ${isBreak && duration === p.minutes ? 'active' : ''}`}
                onClick={() => selectDuration(p.minutes, true)}
                disabled={isRunning}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="preset-group">
          <span className="preset-group-label">Custom</span>
          <div className="custom-duration">
            <input
              type="number"
              min={1}
              max={180}
              placeholder="Minutes"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              disabled={isRunning}
            />
            <button
              className="preset-btn"
              onClick={handleCustomDuration}
              disabled={isRunning || !customMinutes}
            >
              Set
            </button>
          </div>
        </div>
      </div>

      {/* ---------- circular timer ---------- */}
      <div className="timer-circle-wrapper">
        <svg className="timer-svg" viewBox="0 0 320 320" width="320" height="320">
          {/* background track */}
          <circle
            className="timer-track"
            cx="160"
            cy="160"
            r={CIRCLE_RADIUS}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="10"
          />
          {/* animated progress ring */}
          <circle
            className="timer-progress"
            cx="160"
            cy="160"
            r={CIRCLE_RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRCLE_CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 160 160)"
            style={{ transition: isRunning ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.4s ease' }}
          />
          {/* glow filter */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* glowing dot at progress tip */}
          {isRunning && (
            <circle
              cx={160 + CIRCLE_RADIUS * Math.cos(2 * Math.PI * progress - Math.PI / 2)}
              cy={160 + CIRCLE_RADIUS * Math.sin(2 * Math.PI * progress - Math.PI / 2)}
              r="6"
              fill={ringColor}
              filter="url(#glow)"
            />
          )}
        </svg>

        <div className="timer-display">
          <span className="timer-time">{display}</span>
          <span className="timer-mode">{isBreak ? 'Break' : 'Focus'}</span>
        </div>
      </div>

      {/* ---------- controls ---------- */}
      <div className="timer-controls">
        {!isRunning ? (
          <button
            className="control-btn play"
            onClick={handleStart}
            disabled={!isBreak && !selectedSubject}
            title="Start"
          >
            <Play size={28} />
          </button>
        ) : (
          <button className="control-btn pause" onClick={handlePause} title="Pause">
            <Pause size={28} />
          </button>
        )}

        <button className="control-btn reset" onClick={handleReset} title="Reset">
          <RotateCcw size={24} />
        </button>
      </div>

      {/* ---------- completed message ---------- */}
      {timeLeft === 0 && (
        <div className={`timer-complete ${isBreak ? 'break' : ''}`}>
          {isBreak
            ? '🌟 Break finished — time to get back to work!'
            : '🎉 Session complete — great job! Your session has been saved.'}
        </div>
      )}
    </div>
  );
}
