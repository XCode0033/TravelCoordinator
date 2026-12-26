import {useState} from 'react'
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../tools/API_URL';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
const Login = () => {
  const { setUser } = useAuth()
  const [email, setEmail] = useState<string>('')

  const [password, setPassword] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null >(null)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [searchParams] = useSearchParams();
  const justRegistered = 
  searchParams.get('registered') === 'true'
  const navigate = useNavigate()
  async function handleSubmit(e:React.FormEvent){
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    setIsLoggedIn(false)
    try{
      const res = await fetch(`${API_URL}/api/auth/login`, {
        credentials:'include',
        method:'POST',
        headers: {
          "Content-Type":"application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      })
      const data = await res.json()

      if(!res.ok){
        setError(data.message ?? 'Login failed.')
        return
      }

      setUser(data.user)
      setIsLoggedIn(true)
      navigate('/home?loggedIn=true')
    }catch(error){
      setError('Something went wrong. Please try again.')
    }finally{
      setIsLoading(false)
    }
  }
  return ( 
    <>
    <div className='flex flex-col '>
    </div>
    <h1>Login</h1>
    {justRegistered && (
      <p className='text-green-500'>Account created! Please log in.</p>
    )}
    <form onSubmit={handleSubmit} className="bg-black-300 flex flex-col gap-2 w-60 text-black">
      <input className='bg-gray-300 placeholder:text-red-600 text-black'
        placeholder='email'
        type='email'
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      
       <input className='bg-gray-300 placeholder:text-red-600'
        placeholder='password'
        type='password'
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && <p className='text-red-600'>{error}</p>}

      
        <div>
        <a href={`${API_URL}/api/auth/google`} className='text-white'>Login with Google</a>

        </div>
      
      <button className='bg-green-500 rounded-lg'
      type='submit'
      disabled={isLoading}
      >
        <p className='text-black'>{isLoading ? 'Logging in...' : 'Login'}</p>
      </button>
    

    </form>
      
    
    </>
   );
}
 
export default Login;

