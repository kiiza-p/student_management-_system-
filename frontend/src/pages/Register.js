import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
    const [user, setUser] = useState({ fullname: '', username: '', email: '', password: '' });
    const [status, setStatus] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('');
        try {
            const response = await axios.post('http://localhost:5000/api/register', user);
            alert(response.data.message);
            localStorage.setItem('token', response.data.token);
            navigate('/dashboard'); // Direct routing redirect step active
        } catch (error) {
            setStatus(error.response?.data?.error || 'Failed to register.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-purple-700 w-full">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-sm space-y-4 flex flex-col">
                <h2 className="text-2xl font-bold text-center text-purple-800">Register</h2>
                {status && <p className="text-center text-sm font-semibold text-red-600 bg-red-50 p-2 rounded">{status}</p>}
                <input type="text" name="fullname" placeholder="Full Name" value={user.fullname} onChange={handleChange} className="w-full border border-gray-300 rounded py-2 px-4" required />
                <input type="text" name="username" placeholder="Username" value={user.username} onChange={handleChange} className="w-full border border-gray-300 rounded py-2 px-4" required />
                <input type="email" name="email" placeholder="Email" value={user.email} onChange={handleChange} className="w-full border border-gray-300 rounded py-2 px-4" required />
                <input type="password" name="password" placeholder="Password" value={user.password} onChange={handleChange} className="w-full border border-gray-300 rounded py-2 px-4" required />
                <button type="submit" className="w-full bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700 font-semibold">Register</button>
                <p className="text-sm text-center text-gray-600 mt-2">Already have an account? <Link to="/login" className="text-purple-600 hover:underline font-medium">Log in here</Link></p>
            </form>
        </div>
    );
}
export default Register;