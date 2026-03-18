import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Chat from './pages/Chat';
import useAuth from './hooks/useAuth';

const App = () => {
	const { isAuthenticated, isLoading } = useAuth();

	if (isLoading) {
		return <main style={{ padding: '12px' }}>Loading...</main>;
	}

	return (
		<>
			<Navbar />
			<Routes>
				<Route path="/login" element={isAuthenticated ? <Navigate to="/chat" replace /> : <Login />} />
				<Route path="/register" element={isAuthenticated ? <Navigate to="/chat" replace /> : <Register />} />
				<Route path="/chat" element={isAuthenticated ? <Chat /> : <Navigate to="/login" replace />} />
				<Route
					path="*"
					element={<Navigate to={isAuthenticated ? '/chat' : '/login'} replace />}
				/>
			</Routes>
		</>
	);
};

export default App;
