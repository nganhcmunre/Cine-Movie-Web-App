import React, { useState } from 'react';
import { Sparkles, Search, Loader2, ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AIMovieRecommendation = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!query.trim()) {
      setError('Vui lòng nhập mô tả phim bạn muốn xem');
      return;
    }

    setLoading(true);
    setError('');
    setRecommendations(null);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/ai/recommend`, {
        query: query.trim()
      }, {
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (response.data.success) {
        setRecommendations(response.data);
      } else {
        setError(response.data.message || 'Không tìm thấy phim phù hợp');
      }
    } catch (err) {
      console.error('AI recommendation error:', err);
      setError('Có lỗi xảy ra, vui lòng thử lại sau');
    } finally {
      setLoading(false);
    }
  };

  const suggestedQueries = [
    'Phim hành động gay cấn',
    'Phim tình cảm nhẹ nhàng',
    'Phim kinh dị đáng sợ',
    'Phim hài hước vui nhộn',
    'Phim khoa học viễn tưởng',
    'Phim gia đình cuối tuần'
  ];

  return (
    <div className="py-16 bg-gradient-to-b from-black via-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-purple-300 text-sm font-medium">AI-Powered</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text mb-4">
            Gợi Ý Phim Thông Minh
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Chỉ cần mô tả phim bạn muốn xem, AI sẽ tìm kiếm và gợi ý những bộ phim phù hợp nhất! ✨
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20"></div>
            <div className="relative flex items-center bg-gray-800/50 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-2">
              <Search className="w-6 h-6 text-purple-400 ml-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="VD: Phim hành động hay, phim kinh dị, phim tình cảm Hàn Quốc..."
                className="flex-1 bg-transparent text-white placeholder-gray-400 px-4 py-4 focus:outline-none"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Đang tìm...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Tìm Phim</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Suggested Queries */}
        {!recommendations && !loading && (
          <div className="max-w-3xl mx-auto mb-12">
            <p className="text-gray-400 text-sm mb-3 text-center">Gợi ý tìm kiếm:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {suggestedQueries.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => setQuery(suggestion)}
                  className="px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 hover:border-purple-500/50 rounded-full text-gray-300 text-sm transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-3xl mx-auto mb-8">
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
              <p className="text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
            <p className="text-gray-400">AI đang phân tích và tìm kiếm phim phù hợp...</p>
          </div>
        )}

        {/* Recommendations */}
        {recommendations && recommendations.recommendations.length > 0 && (
          <div className="max-w-6xl mx-auto">
            {/* Summary */}
            <div className="mb-8 text-center">
              <div className="inline-block px-6 py-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl">
                <p className="text-purple-300">
                  <Sparkles className="w-4 h-4 inline mr-2" />
                  {recommendations.summary}
                </p>
              </div>
            </div>

            {/* Movies Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.recommendations.map((movie) => (
                <Link
                  key={movie._id}
                  to={`/movies/${movie._id}`}
                  className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl border border-purple-500/20 hover:border-purple-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20"
                >
                  {/* Movie Poster */}
                  <div className="relative h-80 overflow-hidden">
                    <img
                      src={movie.poster_path || movie.backdrop_path || '/placeholder-poster.svg'}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                    
                    {/* Rating Badge */}
                    {movie.vote_average && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1.5 bg-black/70 backdrop-blur-sm rounded-full">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-white text-sm font-bold">{movie.vote_average}</span>
                      </div>
                    )}
                  </div>

                  {/* Movie Info */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">
                      {movie.title}
                    </h3>
                    
                    {/* Genre */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {movie.genre?.split(',').slice(0, 2).map((g, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full"
                        >
                          {g.trim()}
                        </span>
                      ))}
                    </div>

                    {/* AI Reason */}
                    <div className="mb-4 p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-300 text-sm italic line-clamp-2">
                          {movie.aiReason}
                        </p>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="flex items-center justify-between text-purple-400 group-hover:text-purple-300 transition-colors">
                      <span className="text-sm font-medium">Xem chi tiết</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Try Again */}
            <div className="text-center mt-12">
              <button
                onClick={() => {
                  setQuery('');
                  setRecommendations(null);
                }}
                className="px-6 py-3 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 hover:border-purple-500/50 text-gray-300 rounded-xl transition-all"
              >
                Tìm kiếm phim khác
              </button>
            </div>
          </div>
        )}

        {/* No Results */}
        {recommendations && recommendations.recommendations.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              Không tìm thấy phim phù hợp
            </h3>
            <p className="text-gray-400 mb-6">
              Thử mô tả chi tiết hơn hoặc thay đổi yêu cầu của bạn
            </p>
            <button
              onClick={() => {
                setQuery('');
                setRecommendations(null);
              }}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl transition-all"
            >
              Thử lại
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIMovieRecommendation;

