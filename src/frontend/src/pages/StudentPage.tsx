import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../services/auth';
import { Scanner } from '../components/Student/Scanner';
import { History } from '../components/Student/History';
import { useState } from 'react';

export function StudentPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'scanner' | 'history'>('scanner');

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
        <div className="max-w-4xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">UFPI Chamada</h1>
            <p className="text-blue-100">Portal do Aluno</p>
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
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('scanner')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === 'scanner'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 border-2 border-gray-300 hover:border-blue-600'
            }`}
          >
            📱 Scanner de QR
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 border-2 border-gray-300 hover:border-blue-600'
            }`}
          >
            📋 Histórico
          </button>
        </div>

        {/* Content */}
        {activeTab === 'scanner' && <Scanner />}
        {activeTab === 'history' && <History />}
      </main>

      {/* Footer Info */}
      <footer className="bg-gray-200 text-gray-700 py-4 mt-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm">
          <p>
            💡 Dica: Mantenha sua localização ativada para poder marcar presença
          </p>
        </div>
      </footer>
    </div>
  );
}

import { Navigate } from 'react-router-dom';
