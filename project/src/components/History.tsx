import React, { useState } from 'react';
import { Calendar, Clock, Users, CheckCircle, User, FileText, Search, Filter } from 'lucide-react';
import { MeetingRecord } from '../types';
import { storage } from '../utils/storage';

export default function History() {
  const [meetings] = useState<MeetingRecord[]>(() => storage.getMeetings().reverse());
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'in-progress'>('all');

  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || meeting.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completada';
      case 'in-progress':
        return 'En progreso';
      default:
        return 'Desconocido';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Historial de Reuniones</h2>
        <p className="text-gray-600 mt-1">Revisa todas tus reuniones pasadas, decisiones y tareas</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Buscar reuniones..."
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Todas</option>
              <option value="completed">Completadas</option>
              <option value="in-progress">En progreso</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Meetings List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Reuniones ({filteredMeetings.length})
              </h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {filteredMeetings.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'No se encontraron reuniones con los filtros aplicados'
                    : 'No hay reuniones registradas'
                  }
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredMeetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      onClick={() => setSelectedMeeting(meeting)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedMeeting?.id === meeting.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 mb-1">{meeting.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{formatDate(meeting.date)}</p>
                          <div className="flex items-center space-x-3 text-xs text-gray-500">
                            <div className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatDuration(meeting.duration)}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-3 h-3 mr-1" />
                              {meeting.attendees}
                            </div>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(meeting.status)}`}>
                          {getStatusText(meeting.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Meeting Details */}
        <div className="lg:col-span-2">
          {selectedMeeting ? (
            <div className="space-y-6">
              {/* Meeting Info */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{selectedMeeting.title}</h3>
                    <p className="text-gray-600 mt-1">{formatDate(selectedMeeting.date)}</p>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedMeeting.status)}`}>
                    {getStatusText(selectedMeeting.status)}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Clock className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                    <p className="text-sm font-medium text-gray-900">{formatDuration(selectedMeeting.duration)}</p>
                    <p className="text-xs text-gray-600">Duración</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Users className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                    <p className="text-sm font-medium text-gray-900">{selectedMeeting.attendees}</p>
                    <p className="text-xs text-gray-600">Participantes</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                    <p className="text-sm font-medium text-gray-900">{selectedMeeting.decisions.length}</p>
                    <p className="text-xs text-gray-600">Decisiones</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <FileText className="w-5 h-5 text-gray-600 mx-auto mb-1" />
                    <p className="text-sm font-medium text-gray-900">{selectedMeeting.tasks.length}</p>
                    <p className="text-xs text-gray-600">Tareas</p>
                  </div>
                </div>
                
                {selectedMeeting.templateUsed && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Plantilla utilizada:</strong> {selectedMeeting.templateUsed}
                    </p>
                  </div>
                )}
              </div>

              {/* Decisions */}
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                    Decisiones ({selectedMeeting.decisions.length})
                  </h4>
                </div>
                <div className="p-6">
                  {selectedMeeting.decisions.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No se tomaron decisiones en esta reunión</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedMeeting.decisions.map((decision) => (
                        <div key={decision.id} className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-gray-900">{decision.text}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {decision.timestamp}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Tasks */}
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                    <User className="w-5 h-5 mr-2 text-blue-600" />
                    Tareas ({selectedMeeting.tasks.length})
                  </h4>
                </div>
                <div className="p-6">
                  {selectedMeeting.tasks.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No se asignaron tareas en esta reunión</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedMeeting.tasks.map((task) => (
                        <div key={task.id} className={`p-3 rounded-lg border-l-4 ${
                          task.completed 
                            ? 'bg-green-50 border-green-400' 
                            : 'bg-blue-50 border-blue-400'
                        }`}>
                          <div className="flex items-start space-x-3">
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 ${
                              task.completed 
                                ? 'bg-green-600 border-green-600' 
                                : 'border-gray-300'
                            }`}>
                              {task.completed && <CheckCircle className="w-3 h-3 text-white" />}
                            </div>
                            <div className="flex-1">
                              <p className={`${task.completed ? 'line-through text-gray-600' : 'text-gray-900'}`}>
                                {task.text}
                              </p>
                              <div className="flex items-center justify-between mt-1">
                                <p className="text-sm text-gray-600">
                                  <User className="w-3 h-3 inline mr-1" />
                                  {task.assignee}
                                </p>
                                <p className="text-sm text-gray-600">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  {task.timestamp}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Selecciona una reunión</h3>
              <p className="text-gray-600">Elige una reunión de la lista para ver sus detalles, decisiones y tareas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}