import React, { createContext, useContext, useState, useEffect } from 'react';
import { bookingAPI } from '../services/apiServices';

const BookingContext = createContext();

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load bookings from API
  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await bookingAPI.getAll();
      if (response.success) {
        setBookings(response.data);
      } else {
        setError(response.message || 'Failed to load bookings');
      }
    } catch (err) {
      console.error('Error loading bookings:', err);
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  // Load bookings on mount
  useEffect(() => {
    loadBookings();
  }, []);

  const addBooking = async (bookingData) => {
    try {
      const response = await bookingAPI.create(bookingData);
      if (response.success) {
        // Reload bookings to get the latest data
        await loadBookings();
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create booking');
      }
    } catch (err) {
      console.error('Error creating booking:', err);
      throw err;
    }
  };

  const updateBooking = async (bookingId, updatedData) => {
    try {
      const response = await bookingAPI.update(bookingId, updatedData);
      if (response.success) {
        // Reload bookings to get the latest data
        await loadBookings();
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update booking');
      }
    } catch (err) {
      console.error('Error updating booking:', err);
      throw err;
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await bookingAPI.update(bookingId, { status: newStatus });
      if (response.success) {
        // Reload bookings to get the latest data
        await loadBookings();
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update booking status');
      }
    } catch (err) {
      console.error('Error updating booking status:', err);
      throw err;
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await bookingAPI.cancel(bookingId);
      if (response.success) {
        // Reload bookings to get the latest data
        await loadBookings();
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to cancel booking');
      }
    } catch (err) {
      console.error('Error cancelling booking:', err);
      throw err;
    }
  };

  const getBookingById = (bookingId) => {
    return bookings.find(booking => booking._id === bookingId);
  };

  const getBookingsByStatus = (status) => {
    return bookings.filter(booking => booking.status === status);
  };

  const getBookingsByDate = (date) => {
    return bookings.filter(booking => 
      new Date(booking.createdAt).toISOString().split('T')[0] === date
    );
  };

  const getBookingsByCustomer = (customerEmail) => {
    return bookings.filter(booking => 
      booking.user?.email === customerEmail
    );
  };

  const getTotalRevenue = () => {
    return bookings
      .filter(booking => booking.status === 'confirmed' || booking.status === 'completed')
      .reduce((total, booking) => total + booking.totalPrice, 0);
  };

  const getTodayRevenue = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings
      .filter(booking => 
        new Date(booking.createdAt).toISOString().split('T')[0] === today && 
        (booking.status === 'confirmed' || booking.status === 'completed')
      )
      .reduce((total, booking) => total + booking.totalPrice, 0);
  };

  const getBookingStats = () => {
    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    
    return {
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      totalRevenue: getTotalRevenue(),
      todayRevenue: getTodayRevenue()
    };
  };

  const value = {
    bookings,
    loading,
    error,
    loadBookings,
    addBooking,
    updateBooking,
    updateBookingStatus,
    cancelBooking,
    getBookingById,
    getBookingsByStatus,
    getBookingsByDate,
    getBookingsByCustomer,
    getTotalRevenue,
    getTodayRevenue,
    getBookingStats
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};