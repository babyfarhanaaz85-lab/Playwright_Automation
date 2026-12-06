import { Navigate, Route, Routes } from 'react-router-dom';
import { getSession } from './auth';
import LoginPage from './pages/LoginPage';
import NotesPage from './pages/NotesPage';

function RequireAuth({ children }: { children: JSX.Element }) {
  return getSession() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/notes"
        element={
          <RequireAuth>
            <NotesPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to={getSession() ? '/notes' : '/login'} replace />} />
    </Routes>
  );
}
