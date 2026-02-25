import { useState } from 'react';
import { Plus, Pencil, Trash2, X, BookOpen, Clock } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import type { Subject } from '../types';
import './Subjects.css';

const COLOR_OPTIONS = [
  '#6366f1',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#3b82f6',
  '#ef4444',
  '#8b5cf6',
  '#14b8a6',
];

const EMOJI_OPTIONS = [
  '📚', '🔬', '🧮', '💻', '🎨', '🌍', '📐', '🎵', '📖', '✍️', '🧪', '🏛️',
];

interface SubjectFormData {
  name: string;
  color: string;
  icon: string;
  totalHours: number;
}

const defaultFormData: SubjectFormData = {
  name: '',
  color: COLOR_OPTIONS[0],
  icon: EMOJI_OPTIONS[0],
  totalHours: 10,
};

export default function Subjects() {
  const { state, dispatch } = useStudy();
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [formData, setFormData] = useState<SubjectFormData>(defaultFormData);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingSubject(null);
    setFormData(defaultFormData);
    setShowModal(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      color: subject.color,
      icon: subject.icon,
      totalHours: subject.totalHours,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSubject(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingSubject) {
      dispatch({
        type: 'UPDATE_SUBJECT',
        payload: {
          ...editingSubject,
          name: formData.name.trim(),
          color: formData.color,
          icon: formData.icon,
          totalHours: formData.totalHours,
        },
      });
    } else {
      const newSubject: Subject = {
        id: crypto.randomUUID(),
        name: formData.name.trim(),
        color: formData.color,
        icon: formData.icon,
        totalHours: formData.totalHours,
        completedHours: 0,
      };
      dispatch({ type: 'ADD_SUBJECT', payload: newSubject });
    }

    closeModal();
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_SUBJECT', payload: id });
    setDeleteConfirm(null);
  };

  return (
    <div className="subjects">
      <div className="page-header">
        <div>
          <h1>Subjects</h1>
          <p className="page-subtitle">
            Manage your courses and track your progress.
          </p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          Add Subject
        </button>
      </div>

      {state.subjects.length === 0 ? (
        <div className="subjects-empty-state">
          <div className="subjects-empty-icon">📚</div>
          <h2>No subjects yet</h2>
          <p>
            Add your first subject to start organizing your study plan and
            tracking progress.
          </p>
          <button className="btn-primary" onClick={openAddModal}>
            <Plus size={18} />
            Add Your First Subject
          </button>
        </div>
      ) : (
        <div className="subjects-grid">
          {state.subjects.map((subject) => {
            const progress =
              subject.totalHours > 0
                ? Math.round(
                    (subject.completedHours / subject.totalHours) * 100
                  )
                : 0;
            const remaining = Math.max(
              0,
              subject.totalHours - subject.completedHours
            );

            return (
              <div key={subject.id} className="subject-card">
                <div
                  className="subject-card-color"
                  style={{ background: subject.color }}
                />
                <div className="subject-card-content">
                  <div className="subject-card-header">
                    <div className="subject-card-title">
                      <span className="subject-card-icon">{subject.icon}</span>
                      <h3>{subject.name}</h3>
                    </div>
                    <div className="subject-card-actions">
                      <button
                        className="icon-btn"
                        onClick={() => openEditModal(subject)}
                        title="Edit subject"
                      >
                        <Pencil size={15} />
                      </button>
                      {deleteConfirm === subject.id ? (
                        <div className="delete-confirm">
                          <button
                            className="icon-btn icon-btn-danger"
                            onClick={() => handleDelete(subject.id)}
                            title="Confirm delete"
                          >
                            <Trash2 size={15} />
                          </button>
                          <button
                            className="icon-btn"
                            onClick={() => setDeleteConfirm(null)}
                            title="Cancel"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          className="icon-btn icon-btn-danger"
                          onClick={() => setDeleteConfirm(subject.id)}
                          title="Delete subject"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="subject-card-stats">
                    <div className="subject-stat">
                      <Clock size={14} />
                      <span>
                        {subject.completedHours}h / {subject.totalHours}h
                      </span>
                    </div>
                    <div className="subject-stat">
                      <BookOpen size={14} />
                      <span>{remaining}h remaining</span>
                    </div>
                  </div>

                  <div className="subject-card-progress">
                    <div className="subject-progress-header">
                      <span className="subject-progress-label">Progress</span>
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
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="subject-modal-overlay" onClick={closeModal}>
          <div
            className="subject-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="subject-modal-header">
              <h2>{editingSubject ? 'Edit Subject' : 'Add Subject'}</h2>
              <button className="icon-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form className="subject-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="subject-name">Subject Name</label>
                <input
                  id="subject-name"
                  type="text"
                  placeholder="e.g. Mathematics"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label>Color</label>
                <div className="color-picker">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`color-option ${
                        formData.color === color ? 'color-option-selected' : ''
                      }`}
                      style={{ background: color }}
                      onClick={() => setFormData({ ...formData, color })}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Icon</label>
                <div className="emoji-picker">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className={`emoji-option ${
                        formData.icon === emoji ? 'emoji-option-selected' : ''
                      }`}
                      onClick={() => setFormData({ ...formData, icon: emoji })}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="total-hours">Total Hours</label>
                <input
                  id="total-hours"
                  type="number"
                  min={1}
                  max={1000}
                  value={formData.totalHours}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      totalHours: Math.max(1, parseInt(e.target.value) || 1),
                    })
                  }
                  required
                />
              </div>

              <div className="subject-form-preview">
                <div
                  className="preview-color"
                  style={{ background: formData.color }}
                />
                <span className="preview-icon">{formData.icon}</span>
                <span className="preview-name">
                  {formData.name || 'Subject Name'}
                </span>
              </div>

              <div className="subject-form-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingSubject ? 'Save Changes' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
