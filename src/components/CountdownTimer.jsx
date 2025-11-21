import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

const CountdownTimer = ({ expiresAt, onExpire }) => {
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    const calculateRemaining = () => {
      const now = new Date();
      const expires = new Date(expiresAt);
      const diff = expires - now;
      return Math.max(0, Math.floor(diff / 1000));
    };

    setRemainingTime(calculateRemaining());

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setRemainingTime(remaining);

      if (remaining === 0 && onExpire) {
        onExpire();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  const isLowTime = remainingTime < 120;
  const isVeryLowTime = remainingTime < 60;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
      isVeryLowTime 
        ? 'bg-red-500/20 border-red-500/50' 
        : isLowTime 
          ? 'bg-yellow-500/20 border-yellow-500/50'
          : 'bg-cyan-500/20 border-cyan-500/50'
    }`}>
      <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
        isVeryLowTime
          ? 'bg-red-500/30'
          : isLowTime
            ? 'bg-yellow-500/30'
            : 'bg-cyan-500/30'
      }`}>
        {isLowTime ? (
          <AlertCircle className={`w-5 h-5 ${
            isVeryLowTime ? 'text-red-400 animate-pulse' : 'text-yellow-400'
          }`} />
        ) : (
          <Clock className="w-5 h-5 text-cyan-400" />
        )}
      </div>
      
      <div className="flex-1">
        <p className={`text-xs font-medium ${
          isVeryLowTime 
            ? 'text-red-300' 
            : isLowTime 
              ? 'text-yellow-300'
              : 'text-cyan-300'
        }`}>
          {isVeryLowTime 
            ? '⚠️ Sắp hết thời gian!'
            : isLowTime
              ? '⏰ Vui lòng hoàn tất thanh toán'
              : 'Thời gian giữ chỗ'}
        </p>
        <div className={`text-2xl font-bold tabular-nums ${
          isVeryLowTime
            ? 'text-red-400'
            : isLowTime
              ? 'text-yellow-400'
              : 'text-cyan-400'
        }`}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;

