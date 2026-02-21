export interface TimetableEvent {
  id: string;
  title: string;
  day: number; // 0-6 (Mon-Sun)
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  color: string;
  description?: string;
}

export interface Timetable {
  id: string;
  name: string;
  data: TimetableEvent[];
  created_at: string;
}
