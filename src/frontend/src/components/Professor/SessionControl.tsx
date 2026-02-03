import { useState } from 'react';
import { sessionAPI } from '../../services/api';

interface SessionControlProps {
  sessionId: string;
  status: 'active' | 'finished';
  currentType: 'entrada' | 'saida';
  onSessionFinalized: () => void;
}

export function SessionControl({
  sessionId,
  status,
  currentType,
  onSessionFinalized,
}: SessionControlProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSwitchType = async () => {
    setLoading(true);
    setError(null);

    try {
      const newType = currentType === 'entrada' ? 'saida' : 'entrada';
      await sessionAPI.switchQRType(sessionId, newType);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao alternar tipo de QR');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizeSession = async () => {
    if (!confirm('Tem certeza que deseja finalizar a aula?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await sessionAPI.finalizeSession(sessionId);
      onSessionFinalized();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao finalizar aula');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Controle da Aula</h3>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="space-y-3">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-gray-700 text-sm mb-2">
            Tipo atual: <span className="font-bold text-blue-600">{currentType.toUpperCase()}</span>
          </p>
          <button
            onClick={handleSwitchType}
            disabled={loading || status === 'finished'}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Alterando...' : `Alternar para ${currentType === 'entrada' ? 'SAIDA' : 'ENTRADA'}`}
          </button>
        </div>

        <button
          onClick={handleFinalizeSession}
          disabled={loading || status === 'finished'}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'finished' ? '✓ Aula Finalizada' : 'Finalizar Aula'}
        </button>

        <div className="text-sm text-gray-600 text-center">
          Status: <span className={status === 'active' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
            {status === 'active' ? '● Ativa' : '● Finalizada'}
          </span>
        </div>
      </div>
    </div>
  );
}
