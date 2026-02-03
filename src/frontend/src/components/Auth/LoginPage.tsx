import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithGoogle, registerUser, auth, forceRefreshUser } from '../../services/auth';
import { useAuth } from '../../contexts/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: '',
    role: 'student' as 'professor' | 'student',
  });

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await loginWithGoogle();

      // If user is new, show registration form
      if (result.isNewUser) {
        console.log('New user detected, showing registration form');
        setShowRegister(true);
        setRegisterData({
          ...registerData,
          name: result.user.displayName || result.user.email?.split('@')[0] || '',
        });
      } else {
        // User already exists, refresh context and redirect
        console.log('Existing user detected, refreshing auth context');
        await refreshUser();

        const token = await result.user.getIdToken();
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/verify`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const userData = await response.json();
        console.log('User data from backend:', userData);
        const userRole = userData.role || 'student';
        const redirectPath = userRole === 'professor' ? '/professor' : '/student';
        console.log('Redirecting to:', redirectPath);
        navigate(redirectPath, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao fazer login com Google');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setError(null);

    try {
      if (!registerData.name) {
        setError('Nome é obrigatório');
        setLoading(false);
        return;
      }

      // Get ID token from current user
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setError('Sessão expirada. Faça login novamente');
        setShowRegister(false);
        return;
      }

      const idToken = await currentUser.getIdToken();

      console.log('Registering user with role:', registerData.role);
      const registrationResult = await registerUser(
        idToken,
        registerData.name,
        registerData.role
      );
      console.log('Registration result:', registrationResult);

      // Force user data refresh in context
      console.log('Forcing user data refresh...');
      await forceRefreshUser();
      await refreshUser();

      // Redirect based on role from registration result or registerData
      const userRole = registrationResult?.role || registerData.role;
      const redirectPath = userRole === 'professor' ? '/professor' : '/student';
      console.log('Redirecting to:', redirectPath, 'with role:', userRole);
      navigate(redirectPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar usuário');
    } finally {
      setLoading(false);
    }
  };

  if (showRegister) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Complete seu Perfil</h1>
          <p className="text-gray-600 mb-6">Finalize seu registro para acessar o sistema</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                value={registerData.name}
                onChange={(e) =>
                  setRegisterData({ ...registerData, name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Usuário
              </label>
              <select
                value={registerData.role}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    role: e.target.value as 'professor' | 'student',
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="student">Aluno</option>
                <option value="professor">Professor</option>
              </select>
            </div>

            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Registrando...' : 'Completar Registro'}
            </button>

            <button
              onClick={() => {
                setShowRegister(false);
                setError(null);
              }}
              disabled={loading}
              className="w-full text-gray-600 hover:text-gray-800 font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">UFPI Chamada</h1>
          <p className="text-gray-600">Sistema de Chamada com QR Code</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white hover:bg-gray-50 text-gray-800 font-semibold py-3 px-4 rounded-lg border-2 border-gray-300 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {loading ? 'Entrando...' : 'Entrar com Google'}
        </button>

        <p className="text-center text-gray-600 text-sm mt-6">
          Use sua conta UFPI (nome@ufpi.edu.br) para acessar o sistema
        </p>
      </div>
    </div>
  );
}
