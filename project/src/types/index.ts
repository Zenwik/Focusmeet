export interface Decision {
  id: string;
  text: string;
  timestamp: string;
}

export interface Task {
  id: string;
  text: string;
  assignee: string;
  completed: boolean;
  timestamp: string;
}

export interface AgendaItem {
  text: string;
  duration: number;
}

export interface Template {
  id: string;
  name: string;
  type: string;
  duration: number;
  attendees: number;
  objective: string;
  agenda: AgendaItem[];
}

export interface MeetingRecord {
  id: string;
  title: string;
  date: string;
  duration: number;
  attendees: number;
  decisions: Decision[];
  tasks: Task[];
  templateUsed?: string;
  status: 'completed' | 'in-progress';
}