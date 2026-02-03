import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useGeolocation } from '../../hooks/useGeolocation';
import { attendanceAPI } from '../../services/api';

export function Scanner() {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [scanning, setScanning] = useState(true);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const { location, error: geoError, loading: geoLoading, requestLocation } = useGeolocation();

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner(
      'qr-scanner',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1,
        disableFlip: false,
      },
      false
    );

    scannerRef.current = scanner;

    const onScanSuccess = async (decodedText: string) => {
      scanner.pause(true);
      setLoading(true);

      try {
        if (!location) {
          setResult({
            success: false,
            message: 'Ative sua localização para marcar presença',
          });
          scanner.resume();
          setLoading(false);
          return;
        }

        const response = await attendanceAPI.scanQRCode(decodedText, location);
        setResult({
          success: true,
          message: response.data.message,
        });

        // Stop scanning for 3 seconds to show success
        setTimeout(() => {
          scanner.resume();
          setResult(null);
        }, 3000);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.error ||
          error.response?.data?.message ||
          'Erro ao processar QR Code';

        setResult({
          success: false,
          message: errorMessage,
        });

        setTimeout(() => {
          scanner.resume();
        }, 2000);
      } finally {
        setLoading(false);
      }
    };

    const onScanFailure = (error: any) => {
      // Ignore repeated messages
      return;
    };

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      scanner.clear();
      scannerRef.current = null;
    };
  }, [scanning, location]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Scanner de Presença</h2>

      {geoError && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
          <p className="font-semibold">Localização desativada</p>
          <p className="text-sm mb-2">{geoError}</p>
          <button
            onClick={requestLocation}
            disabled={geoLoading}
            className="text-red-700 hover:text-red-900 font-semibold text-sm"
          >
            {geoLoading ? 'Tentando...' : 'Tentar novamente'}
          </button>
        </div>
      )}

      {!location && !geoError && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg mb-4">
          <p className="font-semibold text-sm">Obtendo sua localização...</p>
        </div>
      )}

      {location && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
          ✓ Localização obtida com sucesso
        </div>
      )}

      {result && (
        <div
          className={`px-4 py-3 rounded-lg mb-4 font-semibold ${
            result.success
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-600'
          }`}
        >
          {result.success ? '✓' : '✗'} {result.message}
        </div>
      )}

      <div id="qr-scanner" className="mb-4 rounded-lg overflow-hidden bg-gray-100"></div>

      <div className="text-center text-gray-600 text-sm">
        <p>Aponte a câmera para o QR Code</p>
        <p>para marcar sua presença automaticamente</p>
      </div>

      <button
        onClick={() => setScanning(!scanning)}
        className="w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
      >
        {scanning ? 'Pausar Scanner' : 'Retomar Scanner'}
      </button>
    </div>
  );
}
