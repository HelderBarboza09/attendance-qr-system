import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: 'professor' | 'student';
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  console.log('ProtectedRoute check:', {
    loading,
    user: user ? { uid: user.uid, email: user.email, role: user.role } : null,
    requireRole,
    roleMatch: user?.role === requireRole
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireRole && user.role !== requireRole) {
    console.log(`Role mismatch: expected ${requireRole}, got ${user.role}. Redirecting...`);
    // Redirect to the correct page based on actual role
    const correctPath = user.role === 'professor' ? '/professor' : '/student';
    return <Navigate to={correctPath} replace />;
  }

  return <>{children}</>;
}
