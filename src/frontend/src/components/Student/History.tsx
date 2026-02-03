import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { attendanceAPI } from '../../services/api';
import { AttendanceRecord } from '../../types';

export function History() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;

      try {
        const response = await attendanceAPI.getStudentHistory(user.uid);
        setRecords(response.data.records);
        setError(null);
      } catch (err: any) {
        setError('Erro ao carregar histórico');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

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

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Histórico de Presença</h2>

      {records.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          Nenhum registro de presença ainda
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-4 py-2 text-left text-gray-700 font-semibold">Tipo</th>
                <th className="px-4 py-2 text-left text-gray-700 font-semibold">Data</th>
                <th className="px-4 py-2 text-left text-gray-700 font-semibold">Hora</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, idx) => {
                const date = new Date(record.timestamp);
                return (
                  <tr key={idx} className="border-b hover:bg-gray-50">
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
                    <td className="px-4 py-2 text-gray-800">
                      {date.toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-2 text-gray-800">
                      {date.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
