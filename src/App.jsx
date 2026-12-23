import { Route, Routes } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import { GuestOnly, RequireAuth } from './routes/guards';
import Dashboard from './pages/Dashboard';
import Days from './pages/Days';
import DayDetail from './pages/DayDetail';
import Words from './pages/Words';
import WordDetail from './pages/WordDetail';
import Sources from './pages/Sources';
import { Login, Register } from './pages/Auth';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="days" element={<Days />} />
          <Route path="days/:id" element={<DayDetail />} />
          <Route path="words" element={<Words />} />
          <Route path="words/:id" element={<WordDetail />} />
          <Route path="sources" element={<Sources />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
