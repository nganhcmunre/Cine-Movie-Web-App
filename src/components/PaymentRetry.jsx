import React, { useState } from 'react';
import { 
  CreditCard, 
  Smartphone, 
  Wallet, 
  AlertTriangle,
  RefreshCw,
  Clock,
  CheckCircle,
  X
} from 'lucide-react';
import CountdownTimer from './CountdownTimer';

const PaymentRetry = ({ 
  reservation, 
  onRetry, 
  onCancel, 
  onExpire 
}) => {
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    {
      id: 'card',
      name: 'Thẻ tín dụng/ghi nợ',
      icon: CreditCard,
      description: 'Visa, Mastercard, JCB'
    },
    {
      id: 'momo',
      name: 'Ví MoMo',
      icon: Wallet,
      description: 'Thanh toán qua ví điện tử'
    },
    {
      id: 'vnpay',
      name: 'VNPay',
      icon: CreditCard,
      description: 'Cổng thanh toán VNPay'
    },
    {
      id: 'zalopay',
      name: 'ZaloPay',
      icon: Smartphone,
      description: 'Thanh toán qua ZaloPay'
    }
  ];

  const handleRetryPayment = async () => {
    setProcessing(true);
    try {
      await onRetry(selectedMethod);
    } catch (error) {
      console.error('Payment retry error:', error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-black to-gray-900 pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-yellow-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Thanh toán chưa hoàn tất
          </h1>
          <p className="text-gray-400">
            Ghế của bạn đang được giữ. Vui lòng hoàn tất thanh toán trong thời gian còn lại.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Payment Methods */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Thử lại thanh toán
              </h2>

              {/* Reservation Info */}
              <div className="bg-gray-900/50 rounded-xl p-4 mb-6">
                <h3 className="text-white font-semibold mb-3">Thông tin đặt chỗ</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Phim:</span>
                    <span className="text-white font-medium">
                      {reservation.movie?.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ghế:</span>
                    <span className="text-white font-medium">
                      {reservation.seats?.join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tổng tiền:</span>
                    <span className="text-cyan-400 font-bold text-lg">
                      {reservation.totalPrice?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <h3 className="text-white font-semibold mb-3">
                  Chọn phương thức thanh toán
                </h3>
                {paymentMethods.map((method) => {
                  const IconComponent = method.icon;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                        selectedMethod === method.id
                          ? 'border-cyan-500 bg-cyan-500/10'
                          : 'border-gray-700 bg-gray-900/30 hover:border-gray-600'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        selectedMethod === method.id
                          ? 'bg-cyan-500/20'
                          : 'bg-gray-800'
                      }`}>
                        <IconComponent className={`w-6 h-6 ${
                          selectedMethod === method.id
                            ? 'text-cyan-400'
                            : 'text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-white font-medium">{method.name}</p>
                        <p className="text-gray-400 text-sm">{method.description}</p>
                      </div>
                      {selectedMethod === method.id && (
                        <CheckCircle className="w-5 h-5 text-cyan-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleRetryPayment}
                  disabled={processing}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      Thanh toán ngay
                    </>
                  )}
                </button>
                <button
                  onClick={onCancel}
                  disabled={processing}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-all disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Timer & Info */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700 rounded-2xl p-6 sticky top-24">
              
              {/* Countdown Timer */}
              <CountdownTimer 
                expiresAt={reservation.expiresAt}
                onExpire={onExpire}
              />

              {/* Warning */}
              <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="text-yellow-300 font-medium mb-1">
                      Lưu ý quan trọng
                    </p>
                    <ul className="text-yellow-200/80 space-y-1 text-xs">
                      <li>• Ghế được giữ trong 10 phút</li>
                      <li>• Sau thời gian này ghế sẽ tự động giải phóng</li>
                      <li>• Vui lòng hoàn tất thanh toán sớm</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Attempt Counter */}
              {reservation.attemptCount > 0 && (
                <div className="mt-4 text-center">
                  <p className="text-gray-400 text-sm">
                    Lần thử: {reservation.attemptCount}/3
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentRetry;

