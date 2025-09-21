import { Template, MeetingRecord } from '../types';

const STORAGE_KEYS = {
  TEMPLATES: 'focus_templates',
  MEETINGS: 'focus_meetings',
};

export const storage = {
  // Templates
  getTemplates: (): Template[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    return stored ? JSON.parse(stored) : [];
  },

  saveTemplates: (templates: Template[]) => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  },

  // Meetings
  getMeetings: (): MeetingRecord[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.MEETINGS);
    return stored ? JSON.parse(stored) : [];
  },

  saveMeetings: (meetings: MeetingRecord[]) => {
    localStorage.setItem(STORAGE_KEYS.MEETINGS, JSON.stringify(meetings));
  },

  addMeeting: (meeting: MeetingRecord) => {
    const meetings = storage.getMeetings();
    meetings.push(meeting);
    storage.saveMeetings(meetings);
  },

  updateMeeting: (meetingId: string, updates: Partial<MeetingRecord>) => {
    const meetings = storage.getMeetings();
    const index = meetings.findIndex(m => m.id === meetingId);
    if (index !== -1) {
      meetings[index] = { ...meetings[index], ...updates };
      storage.saveMeetings(meetings);
    }
  },
};