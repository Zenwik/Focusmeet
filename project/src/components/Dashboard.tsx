import React from 'react';
import { Clock, Users, TrendingUp, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { storage } from '../utils/storage';

export default function Dashboard() {
  const meetings = storage.getMeetings();
  const completedMeetings = meetings.filter(m => m.status === 'completed');
  const thisWeekMeetings = meetings.filter(m => {
    const meetingDate = new Date(m.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return meetingDate >= weekAgo && meetingDate <= now;
  });

  const avgDuration = completedMeetings.length > 0 
    ? Math.round(completedMeetings.reduce((sum, m) => sum + m.duration, 0) / completedMeetings.length / 60)
    : 0;

  const avgAttendees = completedMeetings.length > 0
    ? (completedMeetings.reduce((sum, m) => sum + m.attendees, 0) / completedMeetings.length).toFixed(1)
    : '0';

  const totalDecisions = completedMeetings.reduce((sum, m) => sum + m.decisions.length, 0);
  const totalTasks = completedMeetings.reduce((sum, m) => sum + m.tasks.length, 0);
  const completedTasks = completedMeetings.reduce((sum, m) => sum + m.tasks.filter(t => t.completed).length, 0);
  const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const metrics = [
    {
      title: 'Reuniones esta semana',
      value: thisWeekMeetings.length.toString(),
      change: thisWeekMeetings.length > 0 ? `+${thisWeekMeetings.length}` : '0',
      trend: 'up',
      icon: Calendar,
    },
    {
      title: 'Tiempo promedio',
      value: `${avgDuration}min`,
      change: avgDuration > 0 ? `${avgDuration}min` : '0min',
      trend: 'up',
      icon: Clock,
    },
    {
      title: 'Participantes promedio',
      value: avgAttendees,
      change: avgAttendees !== '0' ? avgAttendees : '0',
      trend: 'up',
      icon: Users,
    },
    {
      title: 'Tareas completadas',
      value: `${efficiency}%`,
      change: `${completedTasks}/${totalTasks}`,
      trend: 'up',
      icon: TrendingUp,
    },
  ];

  const recentMeetings = meetings.slice(0, 4).map(meeting => ({
    title: meeting.title,
    date: new Date(meeting.date).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }),
    duration: `${Math.round(meeting.duration / 60)}min`,
    attendees: meeting.attendees,
    status: meeting.status,
  }));

  const upcomingMeetings = [
    { title: 'All Hands', time: '15:00', attendees: 25 },
    { title: 'Client Check-in', time: '16:30', attendees: 4 },
    { title: 'Design Review', time: 'Mañana 09:00', attendees: 6 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Seguimiento y métricas de tus reuniones</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.title} className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-600">
                  {metric.change}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Meetings */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Reuniones Recientes</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {recentMeetings.map((meeting, index) => (
                <div key={index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        meeting.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'
                      }`} />
                      <div>
                        <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                        <p className="text-sm text-gray-600">{meeting.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{meeting.duration}</p>
                      <p className="text-sm text-gray-600">{meeting.attendees} participantes</p>
                    </div>
                  </div>
                </div>
              ))}
              {recentMeetings.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">
                  No hay reuniones registradas
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Upcoming Meetings & Quick Calendar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Próximas Reuniones</h3>
            </div>
            <div className="p-6 space-y-4">
              {upcomingMeetings.map((meeting, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                    <p className="text-sm text-gray-600">{meeting.time}</p>
                  </div>
                  <div className="text-sm text-gray-600">
                    {meeting.attendees} personas
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Calendar */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Enero 2025</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-600 mb-2">
                <div>Dom</div><div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 35 }, (_, i) => {
                  const day = i - 2;
                  const isCurrentMonth = day > 0 && day <= 31;
                  const isToday = day === 15;
                  const hasMeeting = [12, 15, 16, 18, 22, 25].includes(day);
                  
                  return (
                    <div
                      key={i}
                      className={`w-8 h-8 flex items-center justify-center text-sm rounded-lg transition-colors ${
                        !isCurrentMonth ? 'text-gray-300' :
                        isToday ? 'bg-blue-600 text-white font-semibold' :
                        hasMeeting ? 'bg-blue-50 text-blue-700 font-medium' :
                        'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {isCurrentMonth ? day : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}