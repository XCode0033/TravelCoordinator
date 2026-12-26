import { useState, useEffect } from "react";
import { API_URL } from "../../tools/API_URL";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
type Me = {
  user_id: number
  email: string
  display_name: string
}

const Home = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    async function checkAuth() {
      setIsLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          credentials: 'include'
        })
        const data = await res.json()

        if (!res.ok) {
          setError(data.message ?? 'Could not gather data.')
          return
        }

        setMe(data.user)
        setIsLoggedIn(true)
      } catch (err) {
        console.error('Session failed', err)
        setError('Session failed')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  return (
    <>
      <div>
        <div>
          <Link to={'/Expenses'} className="text-white"> To Expenses</Link>
          <h1>Home (/me for now)</h1>
          
          {isLoading && <p>Loading...</p>}
          {error && <p className="text-red-600">{error}</p>}
          {isLoggedIn && me && (
            <p>Welcome, {me.display_name} ({me.email})</p>
          )}
        </div>
      </div>
    </>
  );
}

export default Home;
