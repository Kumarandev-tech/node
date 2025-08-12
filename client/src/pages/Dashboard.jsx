import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' })
        const data = await res.json()
        if (res.ok && data?.authenticated) {
          setUser(data.user)
        } else {
          setUser(null)
        }
      } catch (e) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    fetchMe()
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    navigate('/login')
  }

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>

  if (!user) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Welcome</h2>
        <p>You are not logged in.</p>
        <button onClick={() => navigate('/login')}>Go to Login</button>
      </div>
    )
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>
      <p>Logged in as <strong>{user.email}</strong></p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}