import { useState, useEffect } from 'react';
import { connectSocket, onAttendanceRegistered, offAttendanceRegistered } from '../../services/socket';
import { attendanceAPI } from '../../services/api';
import { SessionSummary } from '../../types';

interface AttendanceListProps {
  sessionId: string;
}

export function AttendanceList({ sessionId }: AttendanceListProps) {
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const response = await attendanceAPI.exportSessionAttendance(sessionId);

      // Create blob and download
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      link.href = url;
      link.download = `attendance-${sessionId}-${dateStr}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setExportError('Erro ao exportar presença. Tente novamente.');
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await attendanceAPI.getSessionAttendance(sessionId);
        setSummary(response.data);
        setError(null);
      } catch (err: any) {
        setError('Erro ao carregar presença');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();

    const socket = connectSocket();
    const handleAttendanceRegistered = () => {
      fetchAttendance();
    };

    onAttendanceRegistered(handleAttendanceRegistered);

    return () => {
      offAttendanceRegistered();
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-600">Nenhum dado de presença disponível</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">Presença em Tempo Real</h3>
        <button
          onClick={handleExport}
          disabled={exporting || !summary || summary.total === 0 || loading}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition"
        >
          {exporting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Exportando...
            </>
          ) : (
            <>
              <span>📥</span>
              Exportar Excel
            </>
          )}
        </button>
      </div>

      {exportError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {exportError}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <p className="text-gray-600 text-sm">Total de Registros</p>
          <p className="text-3xl font-bold text-blue-600">{summary.total}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <p className="text-gray-600 text-sm">Entradas</p>
          <p className="text-3xl font-bold text-green-600">{summary.entrada}</p>
        </div>
        <div className="bg-orange-50 rounded-lg p-4 text-center">
          <p className="text-gray-600 text-sm">Saídas</p>
          <p className="text-3xl font-bold text-orange-600">{summary.saida}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-2 text-left text-gray-700 font-semibold">Aluno</th>
              <th className="px-4 py-2 text-left text-gray-700 font-semibold">Tipo</th>
              <th className="px-4 py-2 text-left text-gray-700 font-semibold">Horário</th>
            </tr>
          </thead>
          <tbody>
            {summary.records.length > 0 ? (
              summary.records.map((record, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-800 font-mono text-xs">
                    {record.studentId.substring(0, 12)}...
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        record.type === 'entrada'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {record.type === 'entrada' ? '📍 Entrada' : '📍 Saída'}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-gray-600">
                    {record.timestamp
                      ? new Date(record.timestamp).toLocaleTimeString('pt-BR')
                      : '-'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-4 py-4 text-center text-gray-500">
                  Aguardando registros de presença...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500 mt-4 text-center">
        A lista é atualizada automaticamente em tempo real
      </p>
    </div>
  );
}
