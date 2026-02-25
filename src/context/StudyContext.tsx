import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { Subject, Task, ScheduleBlock, StudySession, StudyState } from '../types';

type Action =
  | { type: 'ADD_SUBJECT'; payload: Subject }
  | { type: 'UPDATE_SUBJECT'; payload: Subject }
  | { type: 'DELETE_SUBJECT'; payload: string }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'ADD_SCHEDULE_BLOCK'; payload: ScheduleBlock }
  | { type: 'DELETE_SCHEDULE_BLOCK'; payload: string }
  | { type: 'ADD_SESSION'; payload: StudySession }
  | { type: 'LOAD_STATE'; payload: StudyState };

const initialState: StudyState = {
  subjects: [],
  tasks: [],
  schedule: [],
  sessions: [],
};

function reducer(state: StudyState, action: Action): StudyState {
  switch (action.type) {
    case 'ADD_SUBJECT':
      return { ...state, subjects: [...state.subjects, action.payload] };
    case 'UPDATE_SUBJECT':
      return {
        ...state,
        subjects: state.subjects.map((s) =>
          s.id === action.payload.id ? action.payload : s
        ),
      };
    case 'DELETE_SUBJECT':
      return {
        ...state,
        subjects: state.subjects.filter((s) => s.id !== action.payload),
        tasks: state.tasks.filter((t) => t.subjectId !== action.payload),
        schedule: state.schedule.filter((b) => b.subjectId !== action.payload),
        sessions: state.sessions.filter((s) => s.subjectId !== action.payload),
      };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload) };
    case 'TOGGLE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload ? { ...t, completed: !t.completed } : t
        ),
      };
    case 'ADD_SCHEDULE_BLOCK':
      return { ...state, schedule: [...state.schedule, action.payload] };
    case 'DELETE_SCHEDULE_BLOCK':
      return {
        ...state,
        schedule: state.schedule.filter((b) => b.id !== action.payload),
      };
    case 'ADD_SESSION':
      return { ...state, sessions: [...state.sessions, action.payload] };
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
}

interface StudyContextType {
  state: StudyState;
  dispatch: React.Dispatch<Action>;
  getSubject: (id: string) => Subject | undefined;
}

const StudyContext = createContext<StudyContextType | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const saved = localStorage.getItem('study-planner-data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StudyState;
        dispatch({ type: 'LOAD_STATE', payload: parsed });
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('study-planner-data', JSON.stringify(state));
  }, [state]);

  const getSubject = (id: string) => state.subjects.find((s) => s.id === id);

  return (
    <StudyContext.Provider value={{ state, dispatch, getSubject }}>
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
}
