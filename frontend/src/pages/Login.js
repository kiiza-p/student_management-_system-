import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [credentials, setCredentials] = useState({
        identifier: '', 
        password: ''
    });
    const [status, setStatus] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('');
        try {
            const response = await axios.post('http://localhost:5000/api/login', credentials);
            
            alert(response.data.message);
            
            // Save token securely to local session memory
            localStorage.setItem('token', response.data.token);

            // Redirect straight to dashboard component
            navigate('/dashboard');
            
        } catch (error) {
            console.error('Error logging in:', error);
            const errorMsg = error.response?.data?.error || 'Invalid credentials.';
            setStatus(errorMsg);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-purple-600 w-full">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-sm space-y-4 flex flex-col">
                <h2 className="text-2xl font-bold mb-2 text-center text-purple-800">Log In</h2>
                
                {status && (
                    <p className="text-center text-sm font-semibold text-red-600 bg-red-50 p-2 rounded">
                        {status}
                    </p>
                )}
                
                <input
                    type="text"
                    name="identifier"
                    placeholder="Username or Email"
                    value={credentials.identifier}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                />
                
                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={credentials.password}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                />

                <button
                    type="submit"
                    className="w-full bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold transition-colors mt-2"
                >
                    Log In
                </button>

                <p className="text-sm text-center text-gray-600 mt-2">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-purple-600 hover:underline font-medium">
                        Register here
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Login;