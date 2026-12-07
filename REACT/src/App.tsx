import { useState, useEffect } from 'react'
import { API_URL } from '../tools/API_URL'

type HealthResponse = {
  status: string
}

const App = () => {
  const [data, setData] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/health`, {
          credentials: 'include',
        })
        if (!response.ok) throw new Error('Failed to fetch')
        const result: HealthResponse = await response.json()
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  return <div>{data?.status}</div>
}

export default App
