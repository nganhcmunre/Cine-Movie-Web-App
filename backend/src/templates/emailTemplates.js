const getNewMovieEmailTemplate = (userName, movie) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Phim Mới Tại CineMax</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: rgba(0, 0, 0, 0.3);
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          color: white;
          margin: 0;
          font-size: 28px;
        }
        .content {
          background: white;
          padding: 40px 30px;
        }
        .movie-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 10px;
          padding: 20px;
          margin: 20px 0;
          color: white;
        }
        .movie-title {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        .movie-info {
          margin: 10px 0;
          opacity: 0.9;
        }
        .movie-description {
          margin-top: 15px;
          line-height: 1.6;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: #06b6d4;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin-top: 20px;
          font-weight: bold;
        }
        .button:hover {
          background: #0891b2;
        }
        .footer {
          background: #333;
          color: white;
          text-align: center;
          padding: 20px;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎬 CineMax Cinema</h1>
        </div>
        <div class="content">
          <h2>Xin chào ${userName}!</h2>
          <p>Chúng tôi rất vui được thông báo về bộ phim mới vừa được thêm vào CineMax:</p>
          
          <div class="movie-card">
            <div class="movie-title">${movie.title}</div>
            <div class="movie-info">
              <strong>Thể loại:</strong> ${movie.genre || 'Đang cập nhật'}
            </div>
            <div class="movie-info">
              <strong>Thời lượng:</strong> ${movie.duration || 'Đang cập nhật'} phút
            </div>
            <div class="movie-info">
              <strong>Đánh giá:</strong> ${movie.rating || 'Chưa có'} ⭐
            </div>
            ${movie.description ? `
              <div class="movie-description">
                <strong>Mô tả:</strong><br>
                ${movie.description}
              </div>
            ` : ''}
          </div>
          
          <p>Đừng bỏ lỡ cơ hội thưởng thức bộ phim tuyệt vời này!</p>
          
          <center>
            <a href="${process.env.CLIENT_URL}/movies/${movie._id}" class="button">
              Đặt Vé Ngay
            </a>
          </center>
        </div>
        <div class="footer">
          <p>CineMax Cinema - Trải nghiệm điện ảnh đẳng cấp</p>
          <p style="font-size: 12px; opacity: 0.8;">
            Email này được gửi tự động, vui lòng không trả lời.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getBookingConfirmationEmailTemplate = (userName, booking) => {
  const { movie, showtime, seats, totalPrice, bookingCode } = booking;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Xác Nhận Đặt Vé</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
          padding: 30px;
          text-align: center;
          color: white;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
        }
        .success-icon {
          font-size: 60px;
          margin-bottom: 10px;
        }
        .content {
          padding: 40px 30px;
        }
        .booking-code {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px;
          text-align: center;
          margin: 20px 0;
        }
        .booking-code h2 {
          margin: 0 0 10px 0;
          font-size: 16px;
          opacity: 0.9;
        }
        .booking-code .code {
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 3px;
        }
        .details {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 20px;
          margin: 20px 0;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-label {
          font-weight: bold;
          color: #666;
        }
        .detail-value {
          color: #333;
          text-align: right;
        }
        .total-price {
          background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
          color: white;
          padding: 15px;
          border-radius: 10px;
          text-align: center;
          margin: 20px 0;
          font-size: 24px;
          font-weight: bold;
        }
        .note {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin: 20px 0;
          border-radius: 5px;
        }
        .footer {
          background: #333;
          color: white;
          text-align: center;
          padding: 20px;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✅</div>
          <h1>Đặt Vé Thành Công!</h1>
        </div>
        <div class="content">
          <h2>Xin chào ${userName}!</h2>
          <p>Cảm ơn bạn đã đặt vé tại CineMax. Dưới đây là thông tin chi tiết về đặt vé của bạn:</p>
          
          <div class="booking-code">
            <h2>MÃ ĐẶT VÉ</h2>
            <div class="code">${bookingCode}</div>
          </div>
          
          <div class="details">
            <div class="detail-row">
              <span class="detail-label">Phim:</span>
              <span class="detail-value">${movie?.title || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Rạp:</span>
              <span class="detail-value">${showtime?.theater?.name || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Ngày chiếu:</span>
              <span class="detail-value">${showtime?.date ? new Date(showtime.date).toLocaleDateString('vi-VN') : 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Giờ chiếu:</span>
              <span class="detail-value">${showtime?.time || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Ghế:</span>
              <span class="detail-value">${seats?.join(', ') || 'N/A'}</span>
            </div>
          </div>
          
          <div class="total-price">
            Tổng tiền: ${totalPrice?.toLocaleString('vi-VN') || '0'}đ
          </div>
          
          <div class="note">
            <strong>📌 Lưu ý quan trọng:</strong>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Vui lòng có mặt tại rạp trước giờ chiếu 15 phút</li>
              <li>Mang theo mã đặt vé để nhận vé tại quầy</li>
              <li>Không được hoàn vé sau khi đã đặt</li>
            </ul>
          </div>
          
          <p style="text-align: center; margin-top: 30px;">
            Chúc bạn có trải nghiệm xem phim tuyệt vời tại CineMax! 🎬🍿
          </p>
        </div>
        <div class="footer">
          <p>CineMax Cinema - Trải nghiệm điện ảnh đẳng cấp</p>
          <p style="font-size: 12px; opacity: 0.8;">
            Hotline: 1900-xxxx | Email: support@cinemax.com
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getShowtimeReminderEmailTemplate = (userName, booking) => {
  const { movie, showtime, seats } = booking;
  const showtimeDate = new Date(showtime.date);
  const [hours, minutes] = showtime.time.split(':');
  showtimeDate.setHours(parseInt(hours), parseInt(minutes));
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nhắc Nhở Suất Chiếu</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          padding: 30px;
          text-align: center;
          color: white;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
        }
        .reminder-icon {
          font-size: 60px;
          margin-bottom: 10px;
        }
        .content {
          padding: 40px 30px;
        }
        .countdown {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 30px;
          border-radius: 10px;
          text-align: center;
          margin: 20px 0;
        }
        .countdown h2 {
          margin: 0 0 10px 0;
          font-size: 18px;
        }
        .countdown .time {
          font-size: 48px;
          font-weight: bold;
        }
        .movie-info {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 20px;
          margin: 20px 0;
        }
        .info-row {
          display: flex;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-icon {
          font-size: 24px;
          margin-right: 15px;
        }
        .info-content {
          flex: 1;
        }
        .info-label {
          font-size: 12px;
          color: #666;
          margin-bottom: 3px;
        }
        .info-value {
          font-size: 16px;
          font-weight: bold;
          color: #333;
        }
        .checklist {
          background: #e0f2fe;
          border-left: 4px solid #06b6d4;
          padding: 20px;
          margin: 20px 0;
          border-radius: 5px;
        }
        .checklist h3 {
          margin: 0 0 15px 0;
          color: #0891b2;
        }
        .checklist-item {
          padding: 8px 0;
          display: flex;
          align-items: center;
        }
        .checklist-item::before {
          content: "✓";
          color: #06b6d4;
          font-weight: bold;
          margin-right: 10px;
          font-size: 18px;
        }
        .footer {
          background: #333;
          color: white;
          text-align: center;
          padding: 20px;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="reminder-icon">⏰</div>
          <h1>Nhắc Nhở Suất Chiếu</h1>
        </div>
        <div class="content">
          <h2>Xin chào ${userName}!</h2>
          <p>Suất chiếu của bạn sắp bắt đầu. Đừng quên chuẩn bị để có trải nghiệm xem phim tuyệt vời!</p>
          
          <div class="countdown">
            <h2>SẮP BẮT ĐẦU</h2>
            <div class="time">2 Giờ Nữa</div>
          </div>
          
          <div class="movie-info">
            <div class="info-row">
              <div class="info-icon">🎬</div>
              <div class="info-content">
                <div class="info-label">Phim</div>
                <div class="info-value">${movie?.title || 'N/A'}</div>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon">🏢</div>
              <div class="info-content">
                <div class="info-label">Rạp</div>
                <div class="info-value">${showtime?.theater?.name || 'N/A'}</div>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon">📅</div>
              <div class="info-content">
                <div class="info-label">Ngày & Giờ</div>
                <div class="info-value">
                  ${showtimeDate.toLocaleDateString('vi-VN')} - ${showtime?.time || 'N/A'}
                </div>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon">💺</div>
              <div class="info-content">
                <div class="info-label">Ghế</div>
                <div class="info-value">${seats?.join(', ') || 'N/A'}</div>
              </div>
            </div>
          </div>
          
          <div class="checklist">
            <h3>📋 Checklist trước khi đến rạp:</h3>
            <div class="checklist-item">Mang theo mã đặt vé hoặc điện thoại</div>
            <div class="checklist-item">Đến rạp trước 15 phút</div>
            <div class="checklist-item">Kiểm tra vị trí rạp và phòng chiếu</div>
            <div class="checklist-item">Chuẩn bị giấy tờ tùy thân (nếu cần)</div>
          </div>
          
          <p style="text-align: center; font-size: 18px; margin-top: 30px;">
            <strong>Hẹn gặp bạn tại CineMax! 🎉🍿</strong>
          </p>
        </div>
        <div class="footer">
          <p>CineMax Cinema - Trải nghiệm điện ảnh đẳng cấp</p>
          <p style="font-size: 12px; opacity: 0.8;">
            Hotline: 1900-xxxx | Email: support@cinemax.com
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
  getNewMovieEmailTemplate,
  getBookingConfirmationEmailTemplate,
  getShowtimeReminderEmailTemplate
};

