import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '../components/layout'
import { Alert, Button, Input, Stack } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import type { ApiError } from '../types'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Réservation de salles"
      subtitle="Réservez une salle de réunion par créneaux de 30 minutes"
    >
      {error && <Alert variant="error">{error}</Alert>}

      <Stack as="form" onSubmit={onSubmit}>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />
        <Input
          label="Mot de passe"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </Button>
      </Stack>
    </AuthLayout>
  )
}
