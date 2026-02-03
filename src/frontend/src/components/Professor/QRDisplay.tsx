import { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { connectSocket, joinSession, onQRUpdated, offQRUpdated } from '../../services/socket';

interface QRDisplayProps {
  sessionId: string;
}

export function QRDisplay({ sessionId }: QRDisplayProps) {
  const [qrCode, setQrCode] = useState('');
  const [type, setType] = useState<'entrada' | 'saida'>('entrada');
  const [timeRemaining, setTimeRemaining] = useState(20);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qrSize, setQrSize] = useState(400);

  useEffect(() => {
    const socket = connectSocket();
    joinSession(sessionId);

    const handleQRUpdated = (data: any) => {
      setQrCode(data.qrCode);
      setType(data.type);
      setTimeRemaining(20);
    };

    onQRUpdated(handleQRUpdated);

    return () => {
      offQRUpdated();
    };
  }, [sessionId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const calculateQrSize = () => {
      if (document.fullscreenElement) {
        const screenHeight = window.innerHeight;
        const screenWidth = window.innerWidth;
        // Reserva espaço para header, timer e margens (aproximadamente 200px)
        const availableHeight = screenHeight - 200;
        const availableWidth = screenWidth - 80;
        const maxSize = Math.min(availableHeight, availableWidth);
        setQrSize(Math.max(maxSize, 300));
        setIsFullscreen(true);
      } else {
        setQrSize(400);
        setIsFullscreen(false);
      }
    };

    const handleFullscreenChange = () => {
      calculateQrSize();
    };

    const handleResize = () => {
      if (document.fullscreenElement) {
        calculateQrSize();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleFullscreen = () => {
    const element = document.getElementById('qr-display-container');
    if (!isFullscreen && element) {
      element.requestFullscreen?.();
      setIsFullscreen(true);
    } else if (isFullscreen) {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      id="qr-display-container"
      className={`bg-white text-center ${
        isFullscreen
          ? 'min-h-screen flex flex-col justify-center items-center p-4'
          : 'rounded-lg shadow-lg p-8'
      }`}
    >
      <button
        onClick={handleFullscreen}
        className={`px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition ${
          isFullscreen ? 'absolute top-4 right-4 text-sm' : 'mb-4 text-sm'
        }`}
      >
        {isFullscreen ? '✕ Sair' : '🖥️ Tela Cheia'}
      </button>

      <h2 className={`font-bold text-gray-800 ${isFullscreen ? 'text-4xl mb-4' : 'text-2xl mb-4'}`}>
        QR Code de <span className="text-blue-600">{type.toUpperCase()}</span>
      </h2>

      {qrCode ? (
        <div className="flex flex-col items-center gap-4">
          <div className={`bg-gray-100 rounded-lg ${isFullscreen ? 'p-4' : 'p-8'}`}>
            <QRCode
              value={qrCode}
              size={qrSize}
              level="H"
              includeMargin={true}
              renderAs="canvas"
            />
          </div>

          <div className="text-center">
            <p className={`font-bold text-red-600 ${isFullscreen ? 'text-6xl' : 'text-4xl'}`}>
              ⏱️ {timeRemaining}s
            </p>
          </div>

          <div className={`bg-gray-200 rounded-full h-3 ${isFullscreen ? 'w-full max-w-2xl' : 'w-full'}`}>
            <div
              className="bg-blue-600 h-3 rounded-full transition-all"
              style={{ width: `${(timeRemaining / 20) * 100}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <div className="text-gray-500 py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Gerando código QR...</p>
        </div>
      )}

    </div>
  );
}
