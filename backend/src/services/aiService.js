const OpenAI = require('openai');
const Movie = require('../models/Movie');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const getMovieRecommendations = async (userQuery) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OPENAI_API_KEY not configured, using fallback recommendation');
      return await fallbackRecommendation(userQuery);
    }

    const allMovies = await Movie.find({ status: 'showing' })
      .select('title genre overview vote_average runtime')
      .limit(50);

    if (allMovies.length === 0) {
      return {
        success: false,
        message: 'Không có phim nào trong hệ thống'
      };
    }

    const moviesContext = allMovies.map(m => ({
      title: m.title,
      genre: m.genre,
      overview: m.overview,
      rating: m.vote_average
    }));

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `Bạn là trợ lý AI chuyên gợi ý phim. Nhiệm vụ: phân tích yêu cầu của người dùng và gợi ý 3-5 bộ phim phù hợp nhất từ danh sách có sẵn.
          
Trả lời bằng JSON format:
{
  "recommendations": [
    {
      "title": "Tên phim",
      "reason": "Lý do gợi ý ngắn gọn (1-2 câu)"
    }
  ],
  "summary": "Tóm tắt ngắn về gợi ý"
}

Chỉ gợi ý phim có trong danh sách. Lý do phải cụ thể và liên quan đến yêu cầu.`
        },
        {
          role: "user",
          content: `Danh sách phim hiện có:\n${JSON.stringify(moviesContext, null, 2)}\n\nYêu cầu của người dùng: "${userQuery}"\n\nHãy gợi ý phim phù hợp.`
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const aiResponse = completion.choices[0].message.content;
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(aiResponse);
    } catch (e) {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Cannot parse AI response');
      }
    }

    const recommendedMovies = [];
    for (const rec of parsedResponse.recommendations) {
      const movie = allMovies.find(m => 
        m.title.toLowerCase() === rec.title.toLowerCase() ||
        m.title.toLowerCase().includes(rec.title.toLowerCase()) ||
        rec.title.toLowerCase().includes(m.title.toLowerCase())
      );
      
      if (movie) {
        recommendedMovies.push({
          ...movie.toObject(),
          aiReason: rec.reason
        });
      }
    }

    return {
      success: true,
      query: userQuery,
      recommendations: recommendedMovies,
      summary: parsedResponse.summary,
      totalFound: recommendedMovies.length
    };

  } catch (error) {
    console.error('AI recommendation error:', error);
    
    if (error.code === 'insufficient_quota' || error.status === 429) {
      return await fallbackRecommendation(userQuery);
    }
    
    throw error;
  }
};

const fallbackRecommendation = async (userQuery) => {
  try {
    const query = userQuery.toLowerCase();
    const keywords = query.split(/\s+/);
    
    const movies = await Movie.find({
      status: 'showing',
      $or: [
        { genre: { $regex: keywords.join('|'), $options: 'i' } },
        { title: { $regex: keywords.join('|'), $options: 'i' } },
        { overview: { $regex: keywords.join('|'), $options: 'i' } }
      ]
    })
    .sort({ vote_average: -1 })
    .limit(5);

    if (movies.length === 0) {
      const topMovies = await Movie.find({ status: 'showing' })
        .sort({ vote_average: -1 })
        .limit(5);
      
      return {
        success: true,
        query: userQuery,
        recommendations: topMovies.map(m => ({
          ...m.toObject(),
          aiReason: 'Phim được đánh giá cao nhất hiện tại'
        })),
        summary: 'Không tìm thấy phim phù hợp chính xác, đây là những phim hot nhất!',
        totalFound: topMovies.length,
        fallback: true
      };
    }

    return {
      success: true,
      query: userQuery,
      recommendations: movies.map(m => ({
        ...m.toObject(),
        aiReason: `Phù hợp với thể loại ${m.genre}`
      })),
      summary: `Tìm thấy ${movies.length} phim phù hợp với yêu cầu của bạn`,
      totalFound: movies.length,
      fallback: true
    };

  } catch (error) {
    console.error('Fallback recommendation error:', error);
    throw error;
  }
};

module.exports = {
  getMovieRecommendations
};

