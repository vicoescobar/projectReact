import { test, expect, type Page } from '@playwright/test'

const ADMIN_EMAIL = 'admin@example.com'
const ADMIN_PASSWORD = 'change-me'

async function login(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe').fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL('/')
}

test.describe('Gestion des utilisateurs (CRUD & droits d\'accès)', () => {
  test('cycle complet CRUD : création, recherche, modification, blocage non-admin et suppression', async ({ page }) => {
    const suffix = Date.now()
    const email = `alice-e2e-${suffix}@example.com`
    const initialName = `Alice E2E ${suffix}`
    const updatedName = `Alice Modifiée ${suffix}`
    const password = 'MotDePasse123!'

    // 1. Connexion Admin et accès à /users
    await login(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await page.getByRole('link', { name: 'Utilisateurs', exact: true }).click()
    await expect(page).toHaveURL('/users')
    await expect(page.getByRole('heading', { name: 'Administration des utilisateurs' })).toBeVisible()

    // Le bouton Supprimer de son propre compte est désactivé
    await expect(page.getByRole('button', { name: 'Supprimer Administrateur' })).toBeDisabled()

    // 2. Création d'un nouvel utilisateur
    await page.getByLabel('Nom affiché').fill(initialName)
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Rôle').selectOption('USER')
    await page.getByLabel('Mot de passe initial').fill(password)
    await page.getByRole('button', { name: 'Créer' }).click()

    await expect(page.getByRole('status')).toContainText(`Utilisateur « ${initialName} » créé.`)
    await expect(page.getByRole('row', { name: new RegExp(email) })).toBeVisible()

    // 3. Recherche
    const searchInput = page.getByLabel('Rechercher un utilisateur')
    await searchInput.fill('introuvable-xyz-99999')
    await expect(page.getByText('Aucun utilisateur ne correspond à la recherche.')).toBeVisible()

    await searchInput.fill(email)
    await expect(page.getByRole('row', { name: new RegExp(initialName) })).toBeVisible()

    // 4. Modification
    await page.getByRole('button', { name: `Modifier ${initialName}` }).click()
    await page.getByLabel('Nom affiché').fill(updatedName)
    await page.getByRole('button', { name: 'Enregistrer' }).click()

    await expect(page.getByRole('status')).toContainText(`Utilisateur « ${updatedName} » mis à jour.`)
    await expect(page.getByRole('row', { name: new RegExp(updatedName) })).toBeVisible()

    // 5. Blocage d'accès pour l'utilisateur non-admin créé
    await page.getByRole('button', { name: 'Déconnexion' }).click()
    await expect(page).toHaveURL('/login')

    await login(page, email, password)
    await expect(page.getByText(updatedName)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Administration' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)

    await page.goto('/users')
    await expect(page).toHaveURL('/')
    await page.goto('/admin')
    await expect(page).toHaveURL('/')

    await page.getByRole('button', { name: 'Déconnexion' }).click()

    // 6. Suppression par l'admin (nettoyage)
    await login(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await page.getByRole('link', { name: 'Utilisateurs', exact: true }).click()
    await page.getByLabel('Rechercher un utilisateur').fill(email)
    await expect(page.getByRole('row', { name: new RegExp(updatedName) })).toBeVisible()

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: `Supprimer ${updatedName}` }).click()

    await expect(page.getByRole('status')).toContainText(`Utilisateur « ${updatedName} » supprimé.`)
    await expect(page.getByRole('row', { name: new RegExp(email) })).toHaveCount(0)
  })
})
