import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from '../../tools/API_URL'

const Register = () => {
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [display_name, setDisplay_name] = useState<string>('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const navigate = useNavigate()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setIsLoading(true)
        try {
            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password,
                    display_name
                })
            })

            const data = await res.json()

            if (!res.ok) {
                setError(data.message ?? 'Registration failed')
                return
            }
        
            navigate('/login?registered=true')
        } catch (err) {
            setError('Something went wrong, please try again')
        } finally {
            setIsLoading(false)
        }
    }

    
    return (
        <>
            <h1 className="text-black">Register</h1>
            <form onSubmit={handleSubmit}>
                <input className="text-black bg-gray-300" 
                placeholder="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

                <input className="text-black  bg-white" 
                placeholder="display name"
                type="text"
                value={display_name}
                onChange={(e) => setDisplay_name(e.target.value)}
                />

                <input className="text-black bg-white" 
                placeholder="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <a href={`${API_URL}/api/auth/google`} className="text-white">Register through google?</a>
                <button className="text-green bg-purple-500">
                    <p>Submit</p>
                </button>

                {error && <p className="text-red-600">{error}</p>}
            </form>


        </>
    );
}

export default Register;
