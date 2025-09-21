import React, { useState } from 'react';
import { Plus, Clock, Users, Target, Edit, Copy, Trash2 } from 'lucide-react';
import { Template, AgendaItem } from '../types';
import { storage } from '../utils/storage';

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>(() => {
    const stored = storage.getTemplates();
    if (stored.length === 0) {
      // Default templates
      const defaultTemplates: Template[] = [
        {
          id: '1',
          name: 'Sprint Planning',
          type: 'Planificación',
          duration: 90,
          attendees: 8,
          objective: 'Planificar el trabajo del próximo sprint',
          agenda: [
            { text: 'Revisión del backlog', duration: 20 },
            { text: 'Estimación de tareas', duration: 30 },
            { text: 'Definición de objetivos', duration: 25 },
            { text: 'Asignación de responsables', duration: 15 }
          ]
        },
        {
          id: '2',
          name: 'Stand-up Diario',
          type: 'Seguimiento',
          duration: 15,
          attendees: 6,
          objective: 'Sincronizar el equipo y identificar bloqueos',
          agenda: [
            { text: 'Qué hice ayer', duration: 5 },
            { text: 'Qué haré hoy', duration: 5 },
            { text: 'Bloqueos o impedimentos', duration: 5 }
          ]
        },
        {
          id: '3',
          name: 'Retrospectiva',
          type: 'Mejora',
          duration: 75,
          attendees: 7,
          objective: 'Analizar el sprint y definir mejoras',
          agenda: [
            { text: 'Qué funcionó bien', duration: 20 },
            { text: 'Qué mejorar', duration: 25 },
            { text: 'Acciones para el próximo sprint', duration: 20 },
            { text: 'Cierre y próximos pasos', duration: 10 }
          ]
        }
      ];
      storage.saveTemplates(defaultTemplates);
      return defaultTemplates;
    }
    return stored;
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    type: '',
    duration: 60,
    attendees: 5,
    objective: '',
    agenda: [{ text: '', duration: 10 }]
  });

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.objective) {
      const template: Template = {
        id: Date.now().toString(),
        ...newTemplate,
        agenda: newTemplate.agenda.filter(item => item.text.trim() !== '')
      };
      const updatedTemplates = [...templates, template];
      setTemplates(updatedTemplates);
      storage.saveTemplates(updatedTemplates);
      setNewTemplate({
        name: '',
        type: '',
        duration: 60,
        attendees: 5,
        objective: '',
        agenda: [{ text: '', duration: 10 }]
      });
      setShowCreateForm(false);
    }
  };

  const addAgendaItem = () => {
    setNewTemplate({
      ...newTemplate,
      agenda: [...newTemplate.agenda, { text: '', duration: 10 }]
    });
  };

  const updateAgendaItem = (index: number, field: 'text' | 'duration', value: string | number) => {
    const updatedAgenda = [...newTemplate.agenda];
    updatedAgenda[index] = { ...updatedAgenda[index], [field]: value };
    setNewTemplate({
      ...newTemplate,
      agenda: updatedAgenda
    });
  };

  const removeAgendaItem = (index: number) => {
    setNewTemplate({
      ...newTemplate,
      agenda: newTemplate.agenda.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Plantillas</h2>
          <p className="text-gray-600 mt-1">Crea y gestiona plantillas para diferentes tipos de reuniones</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Plantilla</span>
        </button>
      </div>

      {/* Create Template Form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Crear Nueva Plantilla</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de la plantilla
                </label>
                <input
                  type="text"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ej. Sprint Planning"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de reunión
                </label>
                <input
                  type="text"
                  value={newTemplate.type}
                  onChange={(e) => setNewTemplate({...newTemplate, type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ej. Planificación, Seguimiento, Mejora"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duración (min)
                  </label>
                  <input
                    type="number"
                    value={newTemplate.duration}
                    onChange={(e) => setNewTemplate({...newTemplate, duration: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Participantes
                  </label>
                  <input
                    type="number"
                    value={newTemplate.attendees}
                    onChange={(e) => setNewTemplate({...newTemplate, attendees: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Objetivo
                </label>
                <textarea
                  value={newTemplate.objective}
                  onChange={(e) => setNewTemplate({...newTemplate, objective: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Describe el objetivo principal de esta reunión"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agenda
              </label>
              <div className="space-y-2">
                {newTemplate.agenda.map((item, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => updateAgendaItem(index, 'text', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Punto de agenda..."
                    />
                    <input
                      type="number"
                      value={item.duration}
                      onChange={(e) => updateAgendaItem(index, 'duration', parseInt(e.target.value) || 0)}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="min"
                      min="1"
                    />
                    {newTemplate.agenda.length > 1 && (
                      <button
                        onClick={() => removeAgendaItem(index)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={addAgendaItem}
                  className="w-full px-3 py-2 border border-gray-300 border-dashed rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
                >
                  + Agregar punto
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleCreateTemplate}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Crear Plantilla
            </button>
          </div>
        </div>
      )}

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div key={template.id} className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{template.name}</h3>
                  <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full mt-1">
                    {template.type}
                  </span>
                </div>
                <div className="flex space-x-1">
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{template.duration}min</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{template.attendees} personas</span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Objetivo</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{template.objective}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Agenda</h4>
                <ul className="space-y-1">
                  {template.agenda.slice(0, 3).map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0" />
                      {item.text} ({item.duration}min)
                    </li>
                  ))}
                  {template.agenda.length > 3 && (
                    <li className="text-sm text-gray-500">
                      +{template.agenda.length - 3} puntos más...
                    </li>
                  )}
                </ul>
              </div>
              
              <button className="w-full mt-6 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium">
                Usar Plantilla
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}