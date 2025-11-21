import React from 'react';
import { Mail, CheckCircle, Clock, Film } from 'lucide-react';

const EmailNotification = ({ type, visible, onClose }) => {
  if (!visible) return null;

  const notifications = {
    'movie-created': {
      icon: Film,
      title: 'Email gửi thành công!',
      message: 'Thông báo về phim mới đã được gửi đến tất cả người dùng.',
      color: 'from-purple-500 to-pink-500'
    },
    'booking-confirmed': {
      icon: CheckCircle,
      title: 'Xác nhận đặt vé!',
      message: 'Email xác nhận đặt vé đã được gửi đến địa chỉ email của bạn.',
      color: 'from-green-500 to-emerald-500'
    },
    'reminder-scheduled': {
      icon: Clock,
      title: 'Lên lịch nhắc nhở!',
      message: 'Email nhắc nhở sẽ được gửi 2 giờ trước suất chiếu.',
      color: 'from-yellow-500 to-orange-500'
    }
  };

  const config = notifications[type] || notifications['booking-confirmed'];
  const IconComponent = config.icon;

  return (
    <div className="fixed top-24 right-4 z-50 animate-slide-in">
      <div className={`bg-gradient-to-r ${config.color} rounded-lg shadow-2xl p-4 min-w-[320px] max-w-md`}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <IconComponent className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold text-sm mb-1">
              {config.title}
            </h3>
            <p className="text-white/90 text-xs">
              {config.message}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-white/70 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-2 flex items-center gap-2 text-white/80 text-xs">
          <Mail className="w-4 h-4" />
          <span>Kiểm tra hộp thư của bạn</span>
        </div>
      </div>
    </div>
  );
};

export default EmailNotification;

