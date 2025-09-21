import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Plus, Check, User, Clock } from 'lucide-react';
import { Decision, Task, Template, MeetingRecord } from '../types';
import { storage } from '../utils/storage';

interface MeetingProps {
  onMeetingComplete?: (meeting: MeetingRecord) => void;
}

export default function Meeting({ onMeetingComplete }: MeetingProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [attendeesCount, setAttendeesCount] = useState(5);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newDecision, setNewDecision] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [currentMeetingId, setCurrentMeetingId] = useState<string | null>(null);
  const [templates] = useState<Template[]>(() => storage.getTemplates());

  const meetingPhases = selectedTemplate?.agenda || [
    { text: 'Apertura', duration: 5 },
    { text: 'Presentación del tema', duration: 15 },
    { text: 'Discusión', duration: 25 },
    { text: 'Decisiones', duration: 10 },
    { text: 'Próximos pasos', duration: 5 },
  ];

  const totalDuration = meetingPhases.reduce((sum, phase) => sum + phase.duration, 0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPhase = () => {
    let elapsed = 0;
    for (let i = 0; i < meetingPhases.length; i++) {
      elapsed += meetingPhases[i].duration * 60;
      if (timeElapsed < elapsed) {
        return i;
      }
    }
    return meetingPhases.length - 1;
  };

  const startMeeting = () => {
    if (!meetingTitle.trim()) return;
    
    const meetingId = Date.now().toString();
    setCurrentMeetingId(meetingId);
    
    const newMeeting: MeetingRecord = {
      id: meetingId,
      title: meetingTitle,
      date: new Date().toISOString(),
      duration: 0,
      attendees: attendeesCount,
      decisions: [],
      tasks: [],
      templateUsed: selectedTemplate?.name,
      status: 'in-progress'
    };
    
    storage.addMeeting(newMeeting);
    setIsRunning(true);
  };

  const endMeeting = () => {
    if (currentMeetingId) {
      const completedMeeting: Partial<MeetingRecord> = {
        duration: timeElapsed,
        decisions,
        tasks,
        status: 'completed'
      };
      
      storage.updateMeeting(currentMeetingId, completedMeeting);
      
      if (onMeetingComplete) {
        const meetings = storage.getMeetings();
        const meeting = meetings.find(m => m.id === currentMeetingId);
        if (meeting) {
          onMeetingComplete(meeting);
        }
      }
    }
    
    // Reset meeting state
    setIsRunning(false);
    setTimeElapsed(0);
    setDecisions([]);
    setTasks([]);
    setCurrentMeetingId(null);
    setMeetingTitle('');
    setSelectedTemplate(null);
  };
  const addDecision = () => {
    if (newDecision.trim()) {
      const decision: Decision = {
        id: Date.now().toString(),
        text: newDecision.trim(),
        timestamp: formatTime(timeElapsed),
      };
      setDecisions([...decisions, decision]);
      setNewDecision('');
    }
  };

  const addTask = () => {
    if (newTask.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        text: newTask.trim(),
        assignee: newTaskAssignee.trim() || 'Sin asignar',
        completed: false,
        timestamp: formatTime(timeElapsed),
      };
      setTasks([...tasks, task]);
      setNewTask('');
      setNewTaskAssignee('');
    }
  };

  const toggleTaskComplete = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const currentPhaseIndex = getCurrentPhase();
  const progressPercentage = Math.min((timeElapsed / (totalDuration * 60)) * 100, 100);

  const canStartMeeting = meetingTitle.trim() && !currentMeetingId;
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Sesión de Reunión</h2>
        <p className="text-gray-600 mt-1">Gestiona tu reunión con time boxing y seguimiento en tiempo real</p>
      </div>

      {/* Meeting Setup */}
      {!currentMeetingId && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurar Reunión</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título de la reunión
              </label>
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="ej. Sprint Planning Q1"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plantilla (opcional)
              </label>
              <select
                value={selectedTemplate?.id || ''}
                onChange={(e) => {
                  const template = templates.find(t => t.id === e.target.value);
                  setSelectedTemplate(template || null);
                  if (template) {
                    setAttendeesCount(template.attendees);
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Sin plantilla</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Participantes
              </label>
              <input
                type="number"
                value={attendeesCount}
                onChange={(e) => setAttendeesCount(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
              />
            </div>
          </div>
        </div>
      )}
      {/* Timer and Controls */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-gray-900 mb-2">
            {formatTime(timeElapsed)}
          </div>
          <div className="text-lg text-gray-600">
            Fase actual: <span className="font-medium text-gray-900">{meetingPhases[currentPhaseIndex].text}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-1000"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>0:00</span>
            <span>{formatTime(totalDuration * 60)} estimado</span>
          </div>
        </div>

        {/* Phase Timeline */}
        <div className="grid grid-cols-5 gap-2 mb-8">
          {meetingPhases.map((phase, index) => (
            <div key={index} className={`text-center p-3 rounded-lg ${
              index === currentPhaseIndex 
                ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                : index < currentPhaseIndex
                  ? 'bg-green-100 text-green-800 border border-green-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200'
            }`}>
              <div className="font-medium text-sm">{phase.text}</div>
              <div className="text-xs mt-1">{phase.duration}min</div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4">
          {!currentMeetingId ? (
            <button
              onClick={startMeeting}
              disabled={!canStartMeeting}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                canStartMeeting
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Play className="w-5 h-5" />
              <span>Iniciar Reunión</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  isRunning 
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-5 h-5" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>Reanudar</span>
                  </>
                )}
              </button>
              
              <button
                onClick={endMeeting}
                className="flex items-center space-x-2 px-6 py-3 rounded-lg font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
              >
                <Square className="w-5 h-5" />
                <span>Finalizar</span>
              </button>
            </>
          )}
          
          {currentMeetingId && (
            <button
              onClick={() => {
                setIsRunning(false);
                setTimeElapsed(0);
              }}
              className="flex items-center space-x-2 px-6 py-3 rounded-lg font-medium bg-gray-600 hover:bg-gray-700 text-white transition-colors"
            >
              <Square className="w-5 h-5" />
              <span>Reiniciar Timer</span>
            </button>
          )}
        </div>
      </div>

      {/* Content Grid */}
      {currentMeetingId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Decisions */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Check className="w-5 h-5 mr-2 text-green-600" />
              Decisiones
            </h3>
          </div>
          
          <div className="p-6">
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={newDecision}
                onChange={(e) => setNewDecision(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addDecision()}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Agregar decisión..."
              />
              <button
                onClick={addDecision}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {decisions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No hay decisiones registradas</p>
              ) : (
                decisions.map((decision) => (
                  <div key={decision.id} className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                    <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-gray-900">{decision.text}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {decision.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Tareas y Asignaciones
            </h3>
          </div>
          
          <div className="p-6">
            <div className="space-y-2 mb-4">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Descripción de la tarea..."
              />
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Asignado a..."
                />
                <button
                  onClick={addTask}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {tasks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No hay tareas asignadas</p>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className={`p-3 rounded-lg border-l-4 ${
                    task.completed 
                      ? 'bg-green-50 border-green-400' 
                      : 'bg-blue-50 border-blue-400'
                  }`}>
                    <div className="flex items-start space-x-3">
                      <button
                        onClick={() => toggleTaskComplete(task.id)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 transition-colors ${
                          task.completed 
                            ? 'bg-green-600 border-green-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {task.completed && <Check className="w-3 h-3 text-white" />}
                      </button>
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
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}