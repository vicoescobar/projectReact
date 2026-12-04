import { useEffect, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/layout'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Grid,
  Input,
  LoadingState,
  Row,
  Select,
  Stack,
  Table,
  Text,
} from '../components/ui'
import { usersApi } from '../api'
import { useAuth } from '../context/AuthContext'
import type { ApiError, Role, UserDto } from '../types'

interface UserFormState {
  email: string
  displayName: string
  password: string
  role: Role
  enabled: boolean
}

const EMPTY_FORM: UserFormState = {
  email: '',
  displayName: '',
  password: '',
  role: 'USER',
  enabled: true,
}

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'USER', label: 'Utilisateur (USER)' },
  { value: 'ADMIN', label: 'Administrateur (ADMIN)' },
]

const PAGE_SIZE = 20

export default function UsersAdminPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserDto[] | null>(null)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM)
  const [editingUser, setEditingUser] = useState<UserDto | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    setUsers(null)
    usersApi
      .listUsers({
        page,
        size: PAGE_SIZE,
        search: search.trim() || undefined,
      })
      .then((res) => {
        if (cancelled) return
        setUsers(res.content)
        setTotalPages(res.totalPages)
        setTotalElements(res.totalElements)
      })
      .catch((e: ApiError) => {
        if (!cancelled) setError(e)
      })
    return () => {
      cancelled = true
    }
  }, [page, search, reload])

  function startEdit(target: UserDto) {
    setError(null)
    setSuccess(null)
    setEditingUser(target)
    setForm({
      email: target.email,
      displayName: target.displayName,
      password: '',
      role: target.role,
      enabled: target.enabled,
    })
  }

  function cancelEdit() {
    setEditingUser(null)
    setForm(EMPTY_FORM)
    setError(null)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      if (editingUser) {
        const updated = await usersApi.updateUser(editingUser.id, {
          email: form.email.trim(),
          displayName: form.displayName.trim(),
          role: form.role,
          enabled: form.enabled,
        })
        setSuccess(`Utilisateur « ${updated.displayName} » mis à jour.`)
        setEditingUser(null)
      } else {
        const created = await usersApi.createUser({
          email: form.email.trim(),
          displayName: form.displayName.trim(),
          password: form.password,
          role: form.role,
        })
        setSuccess(`Utilisateur « ${created.displayName} » créé.`)
      }
      setForm(EMPTY_FORM)
      setReload((n) => n + 1)
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(target: UserDto) {
    if (!window.confirm(`Supprimer l'utilisateur « ${target.displayName} » (${target.email}) ?`)) return
    setDeletingId(target.id)
    setError(null)
    setSuccess(null)
    try {
      await usersApi.deleteUser(target.id)
      if (editingUser?.id === target.id) {
        setEditingUser(null)
        setForm(EMPTY_FORM)
      }
      setSuccess(`Utilisateur « ${target.displayName} » supprimé.`)
      if (users && users.length === 1 && page > 0) {
        setPage((p) => p - 1)
      } else {
        setReload((n) => n + 1)
      }
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setDeletingId(null)
    }
  }

  const fieldErrors = error?.fields

  return (
    <div>
      <PageHeader
        title="Administration des utilisateurs"
        description="Gérez les comptes, rôles et statuts d'accès à la plateforme."
      />

      {error && (
        <Alert variant="error">
          {error.fields && Object.keys(error.fields).length > 0
            ? `${error.message} : ${Object.values(error.fields).join(' · ')}`
            : error.message}
        </Alert>
      )}
      {success && <Alert variant="success">{success}</Alert>}

      <Grid variant="twoColumns">
        <Card as="form" stack onSubmit={onSubmit}>
          <h2>{editingUser ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}</h2>
          <Grid variant="twoColumns">
            <Input
              label="Nom affiché"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              required
              maxLength={100}
              error={fieldErrors?.displayName}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              maxLength={255}
              error={fieldErrors?.email}
            />
            <Select
              label="Rôle"
              value={form.role}
              options={ROLE_OPTIONS}
              onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              error={fieldErrors?.role}
            />
            {editingUser ? (
              <Checkbox
                label="Compte actif"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              />
            ) : (
              <Input
                label="Mot de passe initial"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
                maxLength={100}
                hint="8 à 100 caractères"
                error={fieldErrors?.password}
              />
            )}
          </Grid>

          <Row>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Enregistrement…' : editingUser ? 'Enregistrer' : 'Créer'}
            </Button>
            {editingUser && (
              <Button variant="ghost" disabled={submitting} onClick={cancelEdit}>
                Annuler
              </Button>
            )}
          </Row>
        </Card>

        <Card stack>
          <Row justify="between">
            <h2>Utilisateurs</h2>
            {users && (
              <Text tone="muted" size="sm">
                {totalElements} compte(s)
              </Text>
            )}
          </Row>

          <Input
            label="Rechercher un utilisateur"
            type="search"
            placeholder="Nom ou email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
          />

          {!users ? (
            <LoadingState label="Chargement des utilisateurs…" />
          ) : users.length === 0 ? (
            <EmptyState>Aucun utilisateur ne correspond à la recherche.</EmptyState>
          ) : (
            <Stack gap="sm">
              <Table compact ariaLabel="Utilisateurs">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id
                    return (
                      <tr key={u.id}>
                        <td>
                          {u.displayName}
                          {u.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
                          {isSelf && (
                            <Text tone="muted" size="sm">
                              {' '}
                              (vous)
                            </Text>
                          )}
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <Badge variant={u.enabled ? 'success' : 'warning'}>
                            {u.enabled ? 'Actif' : 'Désactivé'}
                          </Badge>
                        </td>
                        <td>
                          <Row>
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Modifier ${u.displayName}`}
                              onClick={() => startEdit(u)}
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={deletingId === u.id || isSelf}
                              aria-label={`Supprimer ${u.displayName}`}
                              onClick={() => handleDelete(u)}
                            >
                              {deletingId === u.id ? 'Suppression…' : 'Supprimer'}
                            </Button>
                          </Row>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </Table>

              {totalPages > 1 && (
                <Row justify="between">
                  <Button
                    size="sm"
                    disabled={page <= 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    ← Précédent
                  </Button>
                  <Text tone="muted" size="sm">
                    Page {page + 1} / {totalPages}
                  </Text>
                  <Button
                    size="sm"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Suivant →
                  </Button>
                </Row>
              )}
            </Stack>
          )}
        </Card>
      </Grid>
    </div>
  )
}
