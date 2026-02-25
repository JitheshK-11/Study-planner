export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
  totalHours: number;
  completedHours: number;
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface ScheduleBlock {
  id: string;
  subjectId: string;
  day: number;
  startTime: string;
  endTime: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  duration: number;
  date: string;
}

export interface StudyState {
  subjects: Subject[];
  tasks: Task[];
  schedule: ScheduleBlock[];
  sessions: StudySession[];
}
