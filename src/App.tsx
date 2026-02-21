import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Share2, 
  Trash2, 
  Clock, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Save,
  User,
  Check,
  Copy
} from 'lucide-react';
import { format, addMinutes, startOfWeek, addDays, parse, isSameDay } from 'date-fns';
import { Timetable, TimetableEvent } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 5); // 5 AM to 9 PM
const COLORS = [
  'bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 
  'bg-amber-500', 'bg-rose-500', 'bg-indigo-500',
  'bg-cyan-500', 'bg-fuchsia-500'
];

// Add this to the TimetablePage component's helper functions
const handleReset = async () => {
  if (!window.confirm('Are you sure you want to reset this timetable to the default template? All current changes will be lost.')) return;
  
  // We need to import getInitialData or define it here. 
  // Since we can't easily import from constants.ts in the client without proper setup, 
  // I'll define a simple reset logic that fetches a fresh set of data or we can just hardcode it.
  // For simplicity, I'll add a reset endpoint or just use the existing logic.
  
  // Let's assume we can just create a new one or we can provide the data here.
  // I will update the server to handle a reset or just do it client side.
  // Actually, I'll just hardcode the reset data here for the client.
};

function LandingPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const createTimetable = async (isClass = false) => {
    if (!isClass && !name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: isClass ? 'Class Schedule' : name, isClass })
      });
      const { id } = await res.json();
      navigate(`/${id}`);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100"
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Calendar className="text-white w-8 h-8" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center text-slate-900 mb-2">Class Timetable</h1>
        <p className="text-slate-500 text-center mb-8">Create a fixed class schedule or your own personalized one.</p>
        
        <div className="space-y-4">
          <button 
            onClick={() => createTimetable(true)}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            Create Fixed Class Schedule
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400">Or personal</span></div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Your Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Johnson"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <button 
            onClick={() => createTimetable(false)}
            disabled={loading || !name.trim()}
            className="w-full bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 disabled:border-slate-200 disabled:text-slate-400 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Create Personal Schedule
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function TimetablePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimetableEvent | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const res = await fetch(`/api/timetable/${id}`);
        if (!res.ok) throw new Error('Not found');
        const data = await res.json();
        setTimetable(data);
      } catch (error) {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [id, navigate]);

  const saveTimetable = async (newData: TimetableEvent[]) => {
    if (!timetable) return;
    setIsSaving(true);
    try {
      await fetch(`/api/timetable/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: timetable.name, data: newData })
      });
      setTimetable({ ...timetable, data: newData });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddEvent = (day: number, hour: number) => {
    const startTime = `${hour.toString().padStart(2, '0')}:00`;
    const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
    setEditingEvent({
      id: Math.random().toString(36).substr(2, 9),
      title: '',
      day,
      startTime,
      endTime,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
    setIsModalOpen(true);
  };

  const handleEditEvent = (event: TimetableEvent) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = (eventId: string) => {
    if (!timetable) return;
    const newData = timetable.data.filter(e => e.id !== eventId);
    saveTimetable(newData);
    setIsModalOpen(false);
  };

  const handleSaveEvent = (event: TimetableEvent) => {
    if (!timetable) return;
    const exists = timetable.data.find(e => e.id === event.id);
    const newData = exists 
      ? timetable.data.map(e => e.id === event.id ? event : e)
      : [...timetable.data, event];
    saveTimetable(newData);
    setIsModalOpen(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!timetable) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <User className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {timetable.name === 'Class Schedule' ? 'Class Timetable' : `${timetable.name}'s Timetable`}
              </h1>
              <p className="text-slate-500 text-sm">
                {timetable.name === 'Class Schedule' ? 'Official Class Schedule' : 'Personalized Class Schedule'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={async () => {
                if (!window.confirm('Reset to default template?')) return;
                // Simple way: create a new one or just use the initial data logic
                // For now, let's just refresh the page or similar if we had a reset API.
                // I will add a reset button that just clears and re-saves.
                const initialData = [
                  { title: 'Thức dậy & vệ sinh', startTime: '05:00', endTime: '05:30', color: 'bg-emerald-500' },
                  { title: 'Ăn sáng', startTime: '05:30', endTime: '06:00', color: 'bg-orange-500' },
                  { title: 'Học ở trường', startTime: '06:00', endTime: '11:00', color: 'bg-blue-500' },
                  { title: 'Ăn trưa', startTime: '11:30', endTime: '12:00', color: 'bg-orange-500' },
                  { title: 'Nghỉ trưa', startTime: '12:00', endTime: '13:00', color: 'bg-emerald-500' },
                  { title: 'Tự học / Bài tập', startTime: '13:30', endTime: '16:30', color: 'bg-amber-500' },
                  { title: 'Thể thao / Vui chơi', startTime: '16:30', endTime: '17:30', color: 'bg-rose-500' },
                  { title: 'Ăn tối', startTime: '18:00', endTime: '18:30', color: 'bg-orange-500' },
                  { title: 'Ôn bài', startTime: '19:00', endTime: '20:30', color: 'bg-amber-500' },
                  { title: 'Thư giãn', startTime: '20:30', endTime: '21:00', color: 'bg-violet-500' },
                ].flatMap(event => [0,1,2,3,4].map(day => ({ ...event, day, id: Math.random().toString(36).substr(2,9) })));
                saveTimetable(initialData as TimetableEvent[]);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Trash2 className="w-4 h-4 text-rose-500" />
              Reset
            </button>
            <button 
              onClick={copyLink}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Share Link'}
            </button>
            <div className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all",
              isSaving ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
            )}>
              {isSaving ? (
                <>
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                  Saving...
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  All changes saved
                </>
              )}
            </div>
          </div>
        </header>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header Row */}
              <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-slate-100">
                <div className="p-4 bg-slate-50/50 border-r border-slate-100"></div>
                {DAYS.map((day, i) => (
                  <div key={day} className="p-4 text-center font-semibold text-slate-700 bg-slate-50/50 border-r border-slate-100 last:border-r-0">
                    {day}
                  </div>
                ))}
              </div>

              {/* Grid Body */}
              <div className="relative">
                {HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-slate-100 last:border-b-0">
                    <div className="p-4 text-xs font-medium text-slate-400 text-right border-r border-slate-100 flex items-center justify-end">
                      {hour}:00
                    </div>
                    {DAYS.map((_, dayIndex) => {
                      const events = timetable.data.filter(e => e.day === dayIndex && parseInt(e.startTime.split(':')[0]) === hour);
                      return (
                        <div 
                          key={`${dayIndex}-${hour}`} 
                          className="relative min-h-[100px] border-r border-slate-100 last:border-r-0 group hover:bg-slate-50/50 transition-colors cursor-pointer"
                          onClick={() => handleAddEvent(dayIndex, hour)}
                        >
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="w-6 h-6 text-indigo-300" />
                          </div>
                          {events.map(event => (
                            <motion.div
                              key={event.id}
                              layoutId={event.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditEvent(event);
                              }}
                              className={cn(
                                "absolute inset-x-1 top-1 bottom-1 rounded-lg p-2 text-white shadow-md cursor-pointer transition-transform hover:scale-[1.02] z-10",
                                event.color
                              )}
                            >
                              <div className="text-xs font-bold leading-tight line-clamp-2">{event.title}</div>
                              <div className="text-[10px] opacity-80 mt-1 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {event.startTime} - {event.endTime}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && editingEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 overflow-hidden"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                {timetable.data.find(e => e.id === editingEvent.id) ? 'Edit Event' : 'Add Event'}
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Event Title</label>
                  <input 
                    type="text" 
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    placeholder="e.g. Mathematics"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                    <input 
                      type="time" 
                      value={editingEvent.startTime}
                      onChange={(e) => setEditingEvent({ ...editingEvent, startTime: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                    <input 
                      type="time" 
                      value={editingEvent.endTime}
                      onChange={(e) => setEditingEvent({ ...editingEvent, endTime: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Color</label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setEditingEvent({ ...editingEvent, color })}
                        className={cn(
                          "w-8 h-8 rounded-full transition-all",
                          color,
                          editingEvent.color === color ? "ring-4 ring-slate-200 scale-110" : "hover:scale-110"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => handleSaveEvent(editingEvent)}
                    disabled={!editingEvent.title.trim()}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Event
                  </button>
                  {timetable.data.find(e => e.id === editingEvent.id) && (
                    <button 
                      onClick={() => handleDeleteEvent(editingEvent.id)}
                      className="px-4 py-3 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/:id" element={<TimetablePage />} />
      </Routes>
    </BrowserRouter>
  );
}
