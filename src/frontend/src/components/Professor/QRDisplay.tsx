import { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { connectSocket, joinSession, onQRUpdated, offQRUpdated } from '../../services/socket';

interface QRDisplayProps {
  sessionId: string;
}

export function QRDisplay({ sessionId }: QRDisplayProps) {
  const [qrCode, setQrCode] = useState('');
  const [type, setType] = useState<'entrada' | 'saida'>('entrada');
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const socket = connectSocket();
    joinSession(sessionId);

    const handleQRUpdated = (data: any) => {
      setQrCode(data.qrCode);
      setType(data.type);
      setTimeRemaining(60);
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
    <div id="qr-display-container" className="bg-white rounded-lg shadow-lg p-8 text-center">
      <button
        onClick={handleFullscreen}
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
      >
        {isFullscreen ? '📋 Sair de Tela Cheia' : '🖥️ Tela Cheia (F11)'}
      </button>

      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        QR Code de <span className="text-blue-600">{type.toUpperCase()}</span>
      </h2>

      {qrCode ? (
        <div className="flex flex-col items-center gap-6 mb-6">
          <div className="bg-gray-100 p-8 rounded-lg">
            <QRCode
              value={qrCode}
              size={400}
              level="H"
              includeMargin={true}
              renderAs="canvas"
            />
          </div>

          <div className="text-center">
            <p className="text-4xl font-bold text-red-600 mb-2">⏱️ {timeRemaining}s</p>
            <p className="text-gray-600">Código expira em {timeRemaining} segundos</p>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${(timeRemaining / 60) * 100}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <div className="text-gray-500 py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Gerando código QR...</p>
        </div>
      )}

      <p className="text-gray-600 text-sm">
        O código é renovado automaticamente a cada 20 segundos
      </p>
    </div>
  );
}
