import { useState } from 'react';
import { Calendar, Plus, Trash2, Clock, X } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { ScheduleBlock } from '../types';
import './Schedule.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TIME_SLOTS: string[] = [];
for (let h = 8; h <= 21; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:00`);
}

function formatTime12(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${mStr} ${suffix}`;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export default function Schedule() {
  const { state, dispatch, getSubject } = useStudy();

  const [showForm, setShowForm] = useState(false);
  const [subjectId, setSubjectId] = useState('');
  const [day, setDay] = useState(0);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;
    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) return;

    const block: ScheduleBlock = {
      id: crypto.randomUUID(),
      subjectId,
      day,
      startTime,
      endTime,
    };
    dispatch({ type: 'ADD_SCHEDULE_BLOCK', payload: block });
    setShowForm(false);
    setSubjectId('');
    setDay(0);
    setStartTime('09:00');
    setEndTime('10:00');
  };

  const handleDeleteBlock = (id: string) => {
    dispatch({ type: 'DELETE_SCHEDULE_BLOCK', payload: id });
  };

  const getBlocksForDaySlot = (dayIndex: number) => {
    return state.schedule.filter((b) => b.day === dayIndex);
  };

  const getBlockStyle = (block: ScheduleBlock) => {
    const gridStart = 8; // 8:00 AM
    const startMins = timeToMinutes(block.startTime);
    const endMins = timeToMinutes(block.endTime);
    const top = ((startMins - gridStart * 60) / 60) * 64; // 64px per hour row
    const height = ((endMins - startMins) / 60) * 64;
    return { top: `${top}px`, height: `${height}px` };
  };

  // Generate time options for the form (every 30 min from 08:00 to 21:00)
  const timeOptions: string[] = [];
  for (let h = 8; h <= 21; h++) {
    timeOptions.push(`${h.toString().padStart(2, '0')}:00`);
    if (h < 21) {
      timeOptions.push(`${h.toString().padStart(2, '0')}:30`);
    }
  }

  return (
    <div className="schedule">
      <div className="page-header">
        <div>
          <h1>Schedule</h1>
          <p className="page-subtitle">Plan your weekly study timetable.</p>
        </div>
        <button className="add-block-btn" onClick={() => setShowForm(true)}>
          <Plus size={20} />
          Add Block
        </button>
      </div>

      {showForm && (
        <div className="schedule-form-overlay" onClick={() => setShowForm(false)}>
          <form
            className="schedule-form"
            onSubmit={handleAddBlock}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="form-header">
              <h2>
                <Clock size={20} />
                Add Schedule Block
              </h2>
              <button type="button" className="close-btn" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <select
                id="subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              >
                <option value="">Select a subject...</option>
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="day">Day</label>
              <select
                id="day"
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
              >
                {DAYS.map((d, i) => (
                  <option key={i} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startTime">Start Time</label>
                <select
                  id="startTime"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                >
                  {timeOptions.map((t) => (
                    <option key={t} value={t}>
                      {formatTime12(t)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="endTime">End Time</label>
                <select
                  id="endTime"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                >
                  {timeOptions.map((t) => (
                    <option key={t} value={t}>
                      {formatTime12(t)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {timeToMinutes(endTime) <= timeToMinutes(startTime) && (
              <p className="form-error">End time must be after start time.</p>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={!subjectId || timeToMinutes(endTime) <= timeToMinutes(startTime)}
            >
              <Plus size={18} />
              Add to Schedule
            </button>
          </form>
        </div>
      )}

      <div className="schedule-grid-wrapper">
        <div className="schedule-grid">
          {/* Header row */}
          <div className="grid-corner">
            <Calendar size={16} />
          </div>
          {DAYS.map((d) => (
            <div key={d} className="grid-day-header">
              <span className="day-full">{d}</span>
              <span className="day-short">{d.slice(0, 3)}</span>
            </div>
          ))}

          {/* Time rows */}
          {TIME_SLOTS.map((time) => (
            <div key={time} className="grid-time-label">
              {formatTime12(time)}
            </div>
          ))}

          {/* Day columns with blocks */}
          {DAYS.map((_, dayIndex) => (
            <div key={dayIndex} className="grid-day-column">
              {/* Hour lines */}
              {TIME_SLOTS.map((_, i) => (
                <div key={i} className="hour-line" style={{ top: `${i * 64}px` }} />
              ))}

              {/* Schedule blocks */}
              {getBlocksForDaySlot(dayIndex).map((block) => {
                const subject = getSubject(block.subjectId);
                const style = getBlockStyle(block);
                return (
                  <div
                    key={block.id}
                    className="schedule-block"
                    style={{
                      ...style,
                      backgroundColor: subject?.color || '#6366f1',
                    }}
                    onClick={() => handleDeleteBlock(block.id)}
                    title={`${subject?.name || 'Unknown'} — ${formatTime12(block.startTime)} to ${formatTime12(block.endTime)} (click to delete)`}
                  >
                    <span className="block-name">
                      {subject?.icon} {subject?.name || 'Unknown'}
                    </span>
                    <span className="block-time">
                      {formatTime12(block.startTime)} – {formatTime12(block.endTime)}
                    </span>
                    <Trash2 className="block-delete-icon" size={14} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {state.schedule.length === 0 && (
        <div className="empty-state">
          <Calendar size={48} />
          <p>Your schedule is empty. Add study blocks to plan your week!</p>
        </div>
      )}
    </div>
  );
}
