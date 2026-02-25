import { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  CalendarDays,
  ArrowUpDown,
  ClipboardList,
  X,
  ListFilter,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { Task } from '../types';
import './Tasks.css';

type FilterTab = 'all' | 'pending' | 'completed';
type SortMode = 'dueDate' | 'priority';

const PRIORITY_ORDER: Record<Task['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export default function Tasks() {
  const { state, dispatch, getSubject } = useStudy();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortMode>('dueDate');
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const filteredAndSorted = useMemo(() => {
    let tasks = [...state.tasks];

    // Filter
    if (filter === 'pending') {
      tasks = tasks.filter((t) => !t.completed);
    } else if (filter === 'completed') {
      tasks = tasks.filter((t) => t.completed);
    }

    // Sort
    if (sortBy === 'dueDate') {
      tasks.sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
    } else {
      tasks.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    }

    return tasks;
  }, [state.tasks, filter, sortBy]);

  const pendingCount = state.tasks.filter((t) => !t.completed).length;
  const completedCount = state.tasks.filter((t) => t.completed).length;

  function resetForm() {
    setTitle('');
    setSubjectId('');
    setPriority('medium');
    setDueDate('');
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      subjectId,
      priority,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_TASK', payload: newTask });
    resetForm();
    setShowForm(false);
  }

  function handleToggle(id: string) {
    dispatch({ type: 'TOGGLE_TASK', payload: id });
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p className="page-subtitle">
            Manage your assignments and study tasks.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} />
          Add Task
        </button>
      </div>

      {/* Stats bar */}
      <div className="tasks-stats">
        <div className="tasks-stat">
          <span className="tasks-stat-value">{state.tasks.length}</span>
          <span className="tasks-stat-label">Total</span>
        </div>
        <div className="tasks-stat">
          <span className="tasks-stat-value tasks-stat-pending">{pendingCount}</span>
          <span className="tasks-stat-label">Pending</span>
        </div>
        <div className="tasks-stat">
          <span className="tasks-stat-value tasks-stat-done">{completedCount}</span>
          <span className="tasks-stat-label">Completed</span>
        </div>
      </div>

      {/* Controls row */}
      <div className="tasks-controls">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <ListFilter size={15} />
            All
          </button>
          <button
            className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            <Circle size={15} />
            Pending
          </button>
          <button
            className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            <CheckCircle2 size={15} />
            Completed
          </button>
        </div>

        <div className="sort-control">
          <ArrowUpDown size={15} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
          >
            <option value="dueDate">Sort by Due Date</option>
            <option value="priority">Sort by Priority</option>
          </select>
        </div>
      </div>

      {/* Task list */}
      {filteredAndSorted.length === 0 ? (
        <div className="tasks-empty">
          <ClipboardList size={48} strokeWidth={1.5} />
          <h3>No tasks found</h3>
          <p>
            {filter === 'all'
              ? "You haven't added any tasks yet. Click \"Add Task\" to get started!"
              : filter === 'pending'
                ? 'No pending tasks. Great job staying on top of things!'
                : 'No completed tasks yet. Keep working!'}
          </p>
        </div>
      ) : (
        <div className="tasks-list">
          {filteredAndSorted.map((task) => {
            const subject = getSubject(task.subjectId);
            const isOverdue =
              !task.completed && new Date(task.dueDate) < new Date(today);
            return (
              <div
                key={task.id}
                className={`task-item ${task.completed ? 'task-completed' : ''} ${isOverdue ? 'task-overdue' : ''}`}
              >
                <button
                  className="task-check-btn"
                  onClick={() => handleToggle(task.id)}
                  aria-label={
                    task.completed ? 'Mark as incomplete' : 'Mark as complete'
                  }
                >
                  {task.completed ? (
                    <CheckCircle2 size={22} className="check-icon checked" />
                  ) : (
                    <Circle size={22} className="check-icon unchecked" />
                  )}
                </button>

                <div className="task-body">
                  <div className="task-title-row">
                    <span
                      className={`task-title ${task.completed ? 'completed-text' : ''}`}
                    >
                      {task.title}
                    </span>
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="task-meta">
                    {subject && (
                      <span className="task-subject">
                        <span
                          className="task-color-dot"
                          style={{ background: subject.color }}
                        />
                        {subject.name}
                      </span>
                    )}
                    <span className={`task-due ${isOverdue ? 'overdue-text' : ''}`}>
                      <CalendarDays size={13} />
                      {isOverdue && 'Overdue · '}
                      {new Date(task.dueDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <button
                  className="task-delete-btn"
                  onClick={() => handleDelete(task.id)}
                  aria-label="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Task Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Task</h2>
              <button
                className="modal-close-btn"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="task-form">
              <div className="form-group">
                <label htmlFor="task-title">Title</label>
                <input
                  id="task-title"
                  type="text"
                  placeholder="e.g. Read Chapter 5"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-subject">Subject</label>
                <select
                  id="task-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                >
                  <option value="">No subject</option>
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.icon} {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as Task['priority'])
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-due">Due Date</label>
                  <input
                    id="task-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Plus size={16} />
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
