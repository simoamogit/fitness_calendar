// ================================

// frontend/src/hooks/useRoutines.js
import { useState, useEffect } from 'react';
import apiService from '../services/apiService';

export const useRoutines = (year, month) => {
  const [routines, setRoutines] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadRoutines = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getRoutines(year, month);
      setRoutines(data);
    } catch (err) {
      setError(err.message);
      console.error('Errore caricamento routine:', err);
      // Fallback su localStorage per sviluppo
      const fallbackData = localStorage.getItem('fitness-routines-fallback');
      if (fallbackData) {
        setRoutines(JSON.parse(fallbackData));
      }
    } finally {
      setLoading(false);
    }
  };

  const createRoutine = async (routineData) => {
    try {
      const newRoutine = await apiService.createRoutine(routineData);
      
      setRoutines(prev => {
        const updated = {
          ...prev,
          [newRoutine.date]: [...(prev[newRoutine.date] || []), newRoutine]
        };
        // Salva fallback
        localStorage.setItem('fitness-routines-fallback', JSON.stringify(updated));
        return updated;
      });
      
      return newRoutine;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const toggleCompletion = async (routineId, dateKey) => {
    try {
      const updatedRoutine = await apiService.toggleRoutineCompletion(routineId);
      
      setRoutines(prev => {
        const updated = {
          ...prev,
          [dateKey]: prev[dateKey].map(routine =>
            routine.id === routineId ? updatedRoutine : routine
          )
        };
        localStorage.setItem('fitness-routines-fallback', JSON.stringify(updated));
        return updated;
      });
      
      return updatedRoutine;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteRoutine = async (routineId, dateKey) => {
    try {
      await apiService.deleteRoutine(routineId);
      
      setRoutines(prev => {
        const updated = {
          ...prev,
          [dateKey]: prev[dateKey].filter(routine => routine.id !== routineId)
        };
        localStorage.setItem('fitness-routines-fallback', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    loadRoutines();
  }, [year, month]);

  return {
    routines,
    loading,
    error,
    createRoutine,
    toggleCompletion,
    deleteRoutine,
    refetch: loadRoutines
  };
};