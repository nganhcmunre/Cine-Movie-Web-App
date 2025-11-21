import React, { createContext, useContext, useState, useEffect } from 'react';

const ShowtimeContext = createContext();

export const useShowtimes = () => {
  const context = useContext(ShowtimeContext);
  if (!context) {
    throw new Error('useShowtimes must be used within a ShowtimeProvider');
  }
  return context;
};

export const ShowtimeProvider = ({ children }) => {
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load showtimes from API
  const loadShowtimes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/showtimes');
      const data = await response.json();
      
      if (data.success) {
        setShowtimes(data.data);
        console.log('🎬 Loaded showtimes from API:', data.data.length);
      } else {
        throw new Error(data.message || 'Failed to load showtimes');
      }
    } catch (err) {
      console.error('Error loading showtimes:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShowtimes();
  }, []);

  const addShowtime = async (showtimeData) => {
    try {
      const response = await fetch('/api/showtimes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('cinema_admin_token') || localStorage.getItem('clerk_token')}`
        },
        body: JSON.stringify(showtimeData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setShowtimes(prev => [...prev, data.data]);
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to create showtime');
      }
    } catch (err) {
      console.error('Error creating showtime:', err);
      throw err;
    }
  };

  const updateShowtime = async (showtimeId, updatedData) => {
    try {
      const response = await fetch(`/api/showtimes/${showtimeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('cinema_admin_token') || localStorage.getItem('clerk_token')}`
        },
        body: JSON.stringify(updatedData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setShowtimes(prev =>
          prev.map(showtime =>
            showtime._id === showtimeId ? data.data : showtime
          )
        );
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to update showtime');
      }
    } catch (err) {
      console.error('Error updating showtime:', err);
      throw err;
    }
  };

  const deleteShowtime = async (showtimeId) => {
    try {
      const response = await fetch(`/api/showtimes/${showtimeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('cinema_admin_token') || localStorage.getItem('clerk_token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setShowtimes(prev => prev.filter(showtime => showtime._id !== showtimeId));
      } else {
        throw new Error(data.message || 'Failed to delete showtime');
      }
    } catch (err) {
      console.error('Error deleting showtime:', err);
      throw err;
    }
  };

  const getShowtimesByMovie = async (movieId, date = null) => {
    try {
      let url = `/api/showtimes/movie/${movieId}`;
      if (date) {
        url += `?date=${date}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to load showtimes');
      }
    } catch (err) {
      console.error('Error loading showtimes by movie:', err);
      return [];
    }
  };

  const getShowtimesByTheater = (theaterId) => {
    return showtimes.filter(showtime => showtime.theater._id === theaterId);
  };

  const getShowtimesByDate = (date) => {
    const targetDate = new Date(date).toDateString();
    return showtimes.filter(showtime => 
      new Date(showtime.date).toDateString() === targetDate
    );
  };

  const bookSeats = (showtimeId, numberOfSeats) => {
    setShowtimes(prevShowtimes =>
      prevShowtimes.map(showtime =>
        showtime._id === showtimeId
          ? { 
              ...showtime, 
              availableSeats: Math.max(0, showtime.availableSeats - numberOfSeats)
            }
          : showtime
      )
    );
  };

  const value = {
    showtimes,
    loading,
    error,
    addShowtime,
    updateShowtime,
    deleteShowtime,
    getShowtimesByMovie,
    getShowtimesByTheater,
    getShowtimesByDate,
    bookSeats,
    setShowtimes,
    loadShowtimes
  };

  return (
    <ShowtimeContext.Provider value={value}>
      {children}
    </ShowtimeContext.Provider>
  );
};

export default ShowtimeContext;