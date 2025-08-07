// frontend/src/components/FitnessCalendar.js
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Check, X, Clock, Target, Zap, User, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { useRoutines } from '../hooks/useRoutines';
import { getDaysInMonth, getMonthName, formatDateKey } from '../utils/dateUtils';

const FitnessCalendar = () => {
  // Stati principali
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDay, setSelectedDay] = useState(null);
  
  // Hook per gestire routine via API
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const { routines, loading, error, createRoutine, toggleCompletion, deleteRoutine } = useRoutines(year, month);
  
  // Stati per il form della routine
  const [routineForm, setRoutineForm] = useState({
    title: '',
    description: '',
    type: 'cardio',
    duration: '',
    intensity: 'medium',
    sets: '',
    reps: '',
    weight: '',
    distance: '',
    calories: '',
    notes: '',
    completed: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form routine
  const resetRoutineForm = () => {
    setRoutineForm({
      title: '',
      description: '',
      type: 'cardio',
      duration: '',
      intensity: 'medium',
      sets: '',
      reps: '',
      weight: '',
      distance: '',
      calories: '',
      notes: '',
      completed: false
    });
  };

  // Navigazione calendario
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Apre modal per aggiungere routine
  const openAddRoutineModal = (day) => {
    const dateKey = formatDateKey(year, month, day);
    setSelectedDate(dateKey);
    setSelectedDay(day);
    setShowModal(true);
    resetRoutineForm();
  };

  // Chiude modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedDay(null);
    resetRoutineForm();
  };

  // Gestisce click fuori dal modal
  const handleModalBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  // Gestisce cambio input form
  const handleFormChange = (field, value) => {
    setRoutineForm(prev => ({ ...prev, [field]: value }));
  };

  // Aggiunge nuova routine
  const addRoutine = async () => {
    if (!routineForm.title.trim()) return;
    
    setIsSubmitting(true);
    try {
      const routineData = {
        ...routineForm,
        date: selectedDate,
        // Converte stringhe vuote in null per il database
        duration: routineForm.duration ? parseInt(routineForm.duration) : null,
        sets: routineForm.sets ? parseInt(routineForm.sets) : null,
        weight: routineForm.weight ? parseFloat(routineForm.weight) : null,
        distance: routineForm.distance ? parseFloat(routineForm.distance) : null,
        calories: routineForm.calories ? parseInt(routineForm.calories) : null,
      };

      await createRoutine(routineData);
      closeModal();
    } catch (err) {
      console.error('Errore creazione routine:', err);
      // Mostra errore all'utente (potresti usare un toast qui)
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle completamento routine
  const handleToggleCompletion = async (dateKey, routineId) => {
    try {
      await toggleCompletion(routineId, dateKey);
    } catch (err) {
      console.error('Errore toggle routine:', err);
    }
  };

  // Rimuove routine
  const handleRemoveRoutine = async (dateKey, routineId) => {
    if (window.confirm('Sei sicuro di voler eliminare questa routine?')) {
      try {
        await deleteRoutine(routineId, dateKey);
      } catch (err) {
        console.error('Errore eliminazione routine:', err);
      }
    }
  };

  // Formatta mese/anno
  const formatMonthYear = () => {
    return `${getMonthName(month)} ${year}`;
  };

  // Icona per tipo allenamento
  const getTypeIcon = (type) => {
    const icons = {
      cardio: <Zap className="w-3 h-3" />,
      strength: <Target className="w-3 h-3" />,
      flexibility: <User className="w-3 h-3" />,
      sport: <Clock className="w-3 h-3" />
    };
    return icons[type] || icons.cardio;
  };

  // Colore per tipo allenamento
  const getTypeColor = (type) => {
    const colors = {
      cardio: 'bg-red-100 text-red-700',
      strength: 'bg-blue-100 text-blue-700',
      flexibility: 'bg-green-100 text-green-700',
      sport: 'bg-purple-100 text-purple-700'
    };
    return colors[type] || colors.cardio;
  };

  const days = getDaysInMonth(year, month);
  const dayNames = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-slate-800">
              Calendario Fitness
            </h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={goToPreviousMonth}
                disabled={loading}
                className="p-2 rounded-full hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="w-6 h-6 text-slate-600" />
              </button>
              <h2 className="text-xl font-semibold text-slate-700 capitalize min-w-[200px] text-center">
                {formatMonthYear()}
              </h2>
              <button
                onClick={goToNextMonth}
                disabled={loading}
                className="p-2 rounded-full hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                <ChevronRight className="w-6 h-6 text-slate-600" />
              </button>
            </div>
          </div>
          
          {/* Status bar */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center space-x-4">
              {loading && (
                <div className="flex items-center space-x-2 text-blue-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Caricamento...</span>
                </div>
              )}
              {error && (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">Errore: {error}</span>
                </div>
              )}
            </div>
            <div className="text-sm text-slate-500">
              Totale routine: {Object.values(routines).reduce((acc, dayRoutines) => acc + dayRoutines.length, 0)}
            </div>
          </div>
        </div>

        {/* Calendario */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {/* Intestazioni giorni */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            {dayNames.map((dayName) => (
              <div key={dayName} className="text-center font-semibold text-slate-600 py-2">
                {dayName}
              </div>
            ))}
          </div>

          {/* Griglia giorni */}
          <div className="grid grid-cols-7 gap-4">
            {days.map((day, index) => {
              const dateKey = day ? formatDateKey(year, month, day) : '';
              const dayRoutines = routines[dateKey] || [];
              const completedRoutines = dayRoutines.filter(r => r.completed).length;
              const totalRoutines = dayRoutines.length;
              const isSelected = selectedDay === day;
              
              return (
                <div
                  key={index}
                  className={`min-h-[140px] p-3 border-2 rounded-xl transition-all duration-200 ${
                    day 
                      ? `cursor-pointer ${
                          isSelected 
                            ? 'border-blue-400 bg-blue-50 shadow-lg' 
                            : 'border-slate-200 hover:border-blue-300 hover:shadow-md bg-white'
                        }` 
                      : 'border-transparent'
                  }`}
                >
                  {day && (
                    <>
                      {/* Numero giorno e statistiche */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg font-semibold text-slate-700">{day}</span>
                        {totalRoutines > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                            {completedRoutines}/{totalRoutines}
                          </span>
                        )}
                      </div>

                      {/* Lista routine */}
                      <div className="space-y-1 mb-2">
                        {dayRoutines.map((routine) => (
                          <div
                            key={routine.id}
                            className={`text-xs p-2 rounded-lg transition-all animate-fadeIn ${
                              routine.completed 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center space-x-1">
                                {getTypeIcon(routine.type)}
                                <span className={`font-medium ${routine.completed ? 'line-through' : ''}`}>
                                  {routine.title}
                                </span>
                              </div>
                              <div className="flex space-x-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleCompletion(dateKey, routine.id);
                                  }}
                                  className={`p-1 rounded transition-colors ${
                                    routine.completed 
                                      ? 'text-green-600 hover:text-green-700' 
                                      : 'text-slate-400 hover:text-green-600'
                                  }`}
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveRoutine(dateKey, routine.id);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                            {routine.duration && (
                              <div className="text-slate-500 flex items-center space-x-1">
                                <Clock className="w-2 h-2" />
                                <span>{routine.duration} min</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Bottone aggiungi routine */}
                      <button
                        onClick={() => openAddRoutineModal(day)}
                        disabled={loading}
                        className="w-full py-2 text-xs text-blue-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all flex items-center justify-center space-x-1 border border-dashed border-blue-200 hover:border-blue-300 disabled:opacity-50"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Aggiungi Routine</span>
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Routine */}
        {showModal && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn"
            onClick={handleModalBackdropClick}
          >
            <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold text-slate-800 flex items-center space-x-2">
                  <Calendar className="w-6 h-6" />
                  <span>Nuova Routine - {selectedDate}</span>
                </h3>
                <button
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Titolo */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Titolo Routine *
                  </label>
                  <input
                    type="text"
                    value={routineForm.title}
                    onChange={(e) => handleFormChange('title', e.target.value)}
                    placeholder="es. Allenamento Petto, Corsa Mattutina..."
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Tipo allenamento */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Tipo Allenamento
                  </label>
                  <select
                    value={routineForm.type}
                    onChange={(e) => handleFormChange('type', e.target.value)}
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  >
                    <option value="cardio">Cardio</option>
                    <option value="strength">Forza/Resistenza</option>
                    <option value="flexibility">Flessibilità/Yoga</option>
                    <option value="sport">Sport/Gioco</option>
                  </select>
                </div>

                {/* Intensità */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Intensità
                  </label>
                  <select
                    value={routineForm.intensity}
                    onChange={(e) => handleFormChange('intensity', e.target.value)}
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  >
                    <option value="low">Bassa</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="extreme">Estrema</option>
                  </select>
                </div>

                {/* Durata */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Durata (minuti)
                  </label>
                  <input
                    type="number"
                    value={routineForm.duration}
                    onChange={(e) => handleFormChange('duration', e.target.value)}
                    placeholder="30"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Calorie */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Calorie Stimate
                  </label>
                  <input
                    type="number"
                    value={routineForm.calories}
                    onChange={(e) => handleFormChange('calories', e.target.value)}
                    placeholder="250"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Serie */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Serie
                  </label>
                  <input
                    type="number"
                    value={routineForm.sets}
                    onChange={(e) => handleFormChange('sets', e.target.value)}
                    placeholder="3"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Ripetizioni */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Ripetizioni
                  </label>
                  <input
                    type="text"
                    value={routineForm.reps}
                    onChange={(e) => handleFormChange('reps', e.target.value)}
                    placeholder="12-15"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Peso */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={routineForm.weight}
                    onChange={(e) => handleFormChange('weight', e.target.value)}
                    placeholder="20"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Distanza */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Distanza (km)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={routineForm.distance}
                    onChange={(e) => handleFormChange('distance', e.target.value)}
                    placeholder="5.0"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Descrizione */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Descrizione / Dettagli
                  </label>
                  <textarea
                    value={routineForm.description}
                    onChange={(e) => handleFormChange('description', e.target.value)}
                    placeholder="Descrivi l'allenamento, esercizi specifici, note particolari..."
                    rows="3"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none resize-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Note */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Note Aggiuntive
                  </label>
                  <textarea
                    value={routineForm.notes}
                    onChange={(e) => handleFormChange('notes', e.target.value)}
                    placeholder="Sensazioni, obiettivi raggiunti, modifiche da fare..."
                    rows="2"
                    className="w-full p-3 border-2 border-slate-200 rounded-lg focus:border-blue-400 focus:outline-none resize-none"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Bottoni azioni */}
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={addRoutine}
                  disabled={!routineForm.title.trim() || isSubmitting}
                  className="flex-1 bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <span>Salva Routine</span>
                  )}
                </button>
                <button
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="flex-1 bg-slate-200 text-slate-700 py-3 px-6 rounded-lg hover:bg-slate-300 transition-colors font-medium disabled:opacity-50"
                >
                  Annulla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FitnessCalendar;