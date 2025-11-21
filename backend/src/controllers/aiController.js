const { getMovieRecommendations } = require('../services/aiService');

const getAIRecommendations = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mô tả phim bạn muốn xem'
      });
    }

    if (query.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Mô tả quá dài, vui lòng nhập ngắn gọn hơn'
      });
    }

    const result = await getMovieRecommendations(query);

    res.json(result);
  } catch (error) {
    console.error('AI recommendation controller error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Có lỗi xảy ra khi tìm kiếm phim, vui lòng thử lại',
      error: error.message
    });
  }
};

module.exports = {
  getAIRecommendations
};

