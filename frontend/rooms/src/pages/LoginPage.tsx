import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../App'
import { AuthLayout } from '../components/layout'
import { Alert, Badge, Button, Input, Stack, Table, Text } from '../components/ui'
import { mockApi, type ApiError } from '../mocks/api'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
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
      footerTitle="Comptes de démonstration"
      footerNote="Données en mémoire : elles sont réinitialisées à chaque rechargement de la page."
      footerContent={
        <Table compact ariaLabel="Comptes de démonstration">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Mot de passe</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.email}>
                <td>
                  {a.displayName}
                  {a.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
                  {a.note && (
                    <Text as="div" tone="muted" size="sm">
                      {a.note}
                    </Text>
                  )}
                </td>
                <td>{a.email}</td>
                <td>
                  <code>{a.password}</code>
                </td>
                <td>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEmail(a.email)
                      setPassword(a.password)
                    }}
                  >
                    Utiliser
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      }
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
