import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useMovies } from '../contexts/MovieContext';

export const useSeatBooking = () => {
  const { movieId, showId } = useParams();
  const location = useLocation();
  const { movies, loading: moviesLoading } = useMovies();
  
  const [movie, setMovie] = useState(null);
  const [showDetails, setShowDetails] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState({});
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookingStep, setBookingStep] = useState('select');
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      if (!moviesLoading && movies.length > 0) {
        try {
          setLoading(true);
          setError(null);

          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 1000));

          const selectedMovie = movies.find(m => m._id === movieId);
        
        if (!selectedMovie) {
          throw new Error('Movie not found');
        }

        setMovie(selectedMovie);

        // Load showtime details from API
        await loadShowtimeDetails(showId);

        // Load occupied seats from API
        await loadOccupiedSeats(showId, 'theater_1');
        
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }
    };

    loadData();
  }, [movieId, showId, location.state, movies, moviesLoading]);

  // Load showtime details from API
  const loadShowtimeDetails = async (showtimeId) => {
    if (!showtimeId) return;
    
    try {
      const response = await fetch(`/api/showtimes/${showtimeId}`);
      const data = await response.json();
      
      if (data.success) {
        const showtime = data.data;
        setShowDetails({
          id: showtime._id,
          movieId: showtime.movie._id,
          date: new Date(showtime.date),
          time: showtime.time,
          price: showtime.price,
          cinema: showtime.theater.name,
          room: showtime.theater.rooms?.[0]?.name || 'Phòng chiếu 1',
          availableSeats: showtime.availableSeats,
          totalSeats: showtime.totalSeats
        });
        console.log('🎬 Loaded showtime details:', showtime);
      }
    } catch (error) {
      console.error('Error loading showtime details:', error);
      // Fallback to demo data
      const today = new Date();
      setShowDetails({
        id: showtimeId,
        movieId: movieId,
        date: today,
        time: "19:30",
        price: 100000,
        cinema: "CineMax Theater",
        room: "Phòng chiếu 1",
        availableSeats: 140,
        totalSeats: 140
      });
    }
  };

  // Load occupied seats from API
  const loadOccupiedSeats = async (showtimeId, theaterId) => {
    if (!showtimeId || !theaterId) return;
    
    setLoadingSeats(true);
    try {
      const response = await fetch(`/api/bookings/occupied-seats?showtimeId=${showtimeId}&theaterId=${theaterId}`);
      const data = await response.json();
      
      if (data.success) {
        setOccupiedSeats(data.data.occupiedSeats);
        console.log('🪑 Loaded occupied seats:', data.data.totalOccupied);
      }
    } catch (error) {
      console.error('Error loading occupied seats:', error);
      // Fallback to demo data if API fails
      const occupied = generateOccupiedSeats();
      setOccupiedSeats(occupied);
    } finally {
      setLoadingSeats(false);
    }
  };

  // Generate random occupied seats for demo (fallback)
  const generateOccupiedSeats = () => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const occupied = {};
    
    // Add some realistic occupied seat patterns
    const occupiedPatterns = [
      ['A3', 'A4', 'A5'], // Group of 3
      ['B8', 'B9'], // Couple
      ['C12', 'C13'], // Couple
      ['F5', 'F6', 'F7', 'F8'], // Group of 4
      ['G10', 'G11'], // Couple
      ['I3', 'I4'], // Couple seats
      ['J7', 'J8'] // Couple seats
    ];

    occupiedPatterns.flat().forEach(seat => {
      occupied[seat] = `user_${Math.random().toString(36).substring(7)}`;
    });

    return occupied;
  };

  return {
    movie,
    showDetails,
    selectedSeats,
    setSelectedSeats,
    occupiedSeats,
    setOccupiedSeats,
    loading,
    loadingSeats,
    bookingStep,
    setBookingStep,
    error
  };
};