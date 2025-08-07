// ================================

// frontend/src/hooks/useStats.js
import { useState, useEffect } from 'react';
import apiService from '../services/apiService';

export const useStats = (year, month) => {
  const [stats, setStats] = useState({
    total_routines: 0,
    completed_routines: 0,
    total_duration: 0,
    total_calories: 0,
    completion_rate: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getMonthlyStats(year, month);
      setStats(data);
    } catch (err) {
      setError(err.message);
      console.error('Errore caricamento statistiche:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [year, month]);

  return {
    stats,
    loading,
    error,
    refetch: loadStats
  };
};

// ================================