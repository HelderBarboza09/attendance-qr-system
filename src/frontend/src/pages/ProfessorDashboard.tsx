import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../services/auth';
import { sessionAPI } from '../services/api';
import { QRDisplay } from '../components/Professor/QRDisplay';
import { SessionControl } from '../components/Professor/SessionControl';
import { AttendanceList } from '../components/Professor/AttendanceList';

export function ProfessorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);

  const handleCreateSession = async () => {
    setLoading(true);
    setError(null);

    try {
      const classId = prompt('Digite o ID da sala de aula:');
      if (!classId) return;

      const response = await sessionAPI.createSession(classId);
      setSessionId(response.data.sessionId);
      setSessionData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao criar sessão');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">UFPI Chamada</h1>
            <p className="text-blue-100">Painel do Professor</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-blue-100">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition font-semibold"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!sessionId ? (
          // Create Session Screen
          <div className="flex items-center justify-center min-h-96">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Nenhuma Aula em Andamento</h2>
              <p className="text-gray-600 mb-6">Clique no botão abaixo para iniciar uma nova aula</p>
              <button
                onClick={handleCreateSession}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Iniciando...' : '▶️ Iniciar Aula'}
              </button>
            </div>
          </div>
        ) : (
          // Active Session Screen
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* QR Display - Main Area */}
            <div className="lg:col-span-2">
              <QRDisplay sessionId={sessionId} />
            </div>

            {/* Controls - Sidebar */}
            <div className="space-y-6">
              <SessionControl
                sessionId={sessionId}
                status={sessionData?.status || 'active'}
                currentType={sessionData?.currentQRType || 'entrada'}
                onSessionFinalized={() => {
                  setSessionId(null);
                  setSessionData(null);
                }}
              />

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Informações da Aula</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold">ID da Sessão:</span>
                    <br />
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded block mt-1">
                      {sessionId}
                    </code>
                  </p>
                  <p>
                    <span className="font-semibold">Status:</span> {sessionData?.status}
                  </p>
                  <p>
                    <span className="font-semibold">Início:</span> {sessionData?.startTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Attendance List - Full Width */}
            <div className="lg:col-span-3">
              <AttendanceList sessionId={sessionId} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import { Navigate } from 'react-router-dom';
