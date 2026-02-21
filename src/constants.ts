import { TimetableEvent } from './types';

export const DEFAULT_EVENTS: Omit<TimetableEvent, 'id'>[] = [
  // Morning
  { title: 'Thức dậy & vệ sinh', day: 0, startTime: '05:00', endTime: '05:30', color: 'bg-emerald-500' },
  { title: 'Ăn sáng', day: 0, startTime: '05:30', endTime: '06:00', color: 'bg-orange-500' },
  { title: 'Học ở trường', day: 0, startTime: '06:00', endTime: '11:00', color: 'bg-blue-500' },
  
  // Midday
  { title: 'Ăn trưa', day: 0, startTime: '11:30', endTime: '12:00', color: 'bg-orange-500' },
  { title: 'Nghỉ trưa', day: 0, startTime: '12:00', endTime: '13:00', color: 'bg-emerald-500' },
  
  // Afternoon
  { title: 'Tự học / Bài tập', day: 0, startTime: '13:30', endTime: '16:30', color: 'bg-amber-500' },
  { title: 'Thể thao / Vui chơi', day: 0, startTime: '16:30', endTime: '17:30', color: 'bg-rose-500' },
  
  // Evening
  { title: 'Ăn tối', day: 0, startTime: '18:00', endTime: '18:30', color: 'bg-orange-500' },
  { title: 'Ôn bài', day: 0, startTime: '19:00', endTime: '20:30', color: 'bg-amber-500' },
  { title: 'Thư giãn', day: 0, startTime: '20:30', endTime: '21:00', color: 'bg-violet-500' },
];

// Helper to expand to all weekdays (Mon-Fri)
export const getInitialData = (): TimetableEvent[] => {
  const events: TimetableEvent[] = [];
  [0, 1, 2, 3, 4].forEach(day => {
    DEFAULT_EVENTS.forEach(event => {
      events.push({
        ...event,
        id: Math.random().toString(36).substr(2, 9),
        day
      } as TimetableEvent);
    });
  });
  return events;
};
