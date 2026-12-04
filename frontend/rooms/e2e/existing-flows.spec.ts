import { test, expect, type Page } from '@playwright/test'

const ADMIN_EMAIL = 'admin@example.com'
const ADMIN_PASSWORD = 'change-me'

async function loginAsAdmin(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(ADMIN_EMAIL)
  await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL('/')
}

test.describe('Parcours existants connectés au backend Java', () => {
  test.describe.configure({ mode: 'serial' })

  const roomName = `Turing-${Date.now()}`

  test('Login : redirection si non connecté, erreur sur mauvais identifiants et connexion admin', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('heading', { name: 'Réservation de salles' })).toBeVisible()

    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Mot de passe').fill('mauvais-mot-de-passe')
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page.getByRole('alert')).toBeVisible()

    await loginAsAdmin(page)
    await expect(page.getByText('Administrateur')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Administration' })).toBeVisible()

    await page.getByRole('button', { name: 'Déconnexion' }).click()
    await expect(page).toHaveURL('/login')
  })

  test('Parcours complet : Admin création salle -> Salles filtres -> Planning -> Trouver une salle -> Mes réservations', async ({ page }) => {
    await loginAsAdmin(page)

    // 1. Administration : création et modification d'une salle
    await page.getByRole('link', { name: 'Administration' }).click()
    await expect(page).toHaveURL('/admin')
    await expect(page.getByRole('heading', { name: 'Administration des salles' })).toBeVisible()

    await page.getByLabel('Nom').fill(roomName)
    await page.getByLabel('Étage').fill('2e étage')
    await page.getByLabel('Capacité').fill('10')
    await page.getByLabel('Écran').check()
    await page.getByLabel('Visio').check()
    await page.getByRole('button', { name: 'Créer' }).click()

    await expect(page.getByRole('row', { name: new RegExp(`${roomName}.*10 places`) })).toBeVisible()

    await page.getByRole('row', { name: new RegExp(roomName) }).getByRole('button', { name: 'Modifier' }).click()
    await page.getByLabel('Capacité').fill('14')
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByRole('row', { name: new RegExp(`${roomName}.*14 places`) })).toBeVisible()
    await expect(page.getByRole('group', { name: `Occupation ${roomName}` })).toBeVisible()

    // 2. Salles : affichage et filtres
    await page.getByRole('link', { name: 'Salles', exact: true }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: new RegExp(roomName) })).toBeVisible()

    await page.getByLabel('Équipement').selectOption('VISIO')
    await page.getByLabel('Places minimum').fill('14')
    await expect(page.getByRole('link', { name: new RegExp(roomName) })).toBeVisible()

    await page.getByLabel('Places minimum').fill('200')
    await expect(page.getByText('Aucune salle ne correspond à ces critères.')).toBeVisible()

    await page.getByLabel('Places minimum').fill('')
    await page.getByLabel('Équipement').selectOption('')

    // 3. Planning de la salle : réservation sur J+1 à 16:00
    await page.getByRole('link', { name: new RegExp(roomName) }).click()
    await expect(page.getByRole('heading', { name: roomName })).toBeVisible()

    await page.getByRole('button', { name: 'Lendemain →' }).click()
    const slot16 = page.locator('li', { hasText: '16:00' })
    await slot16.getByRole('button', { name: 'Libre' }).click()
    await page.getByLabel('Objet').fill('Atelier architecture')
    await page.getByLabel(/Participants/).fill('4')
    await page.getByRole('button', { name: 'Réserver' }).click()

    await expect(page.getByText(/Salle réservée de 16:00 à 17:00/)).toBeVisible()
    await expect(page.getByText(/Atelier architecture — Administrateur \(vous\)/).first()).toBeVisible()

    // 4. Trouver une salle libre : recherche et réservation directe à 10:00
    await page.getByRole('link', { name: 'Trouver une salle', exact: true }).click()
    await expect(page).toHaveURL('/find')
    await page.getByLabel('Participants').fill('5')
    await page.getByLabel('Écran').check()
    await page.getByLabel('Visio').check()
    await page.getByLabel('Objet de la réunion').fill('Revue sprint')
    await page.getByRole('button', { name: 'Rechercher' }).click()

    const roomResultCard = page.getByRole('article').filter({ hasText: roomName })
    await expect(roomResultCard).toBeVisible()
    await roomResultCard.getByRole('button', { name: 'Réserver' }).click()
    await expect(page.getByText(new RegExp(`Salle ${roomName} réservée\\.`))).toBeVisible()

    // 5. Mes réservations : modification et annulation (nettoyage)
    await page.getByRole('link', { name: 'Mes réservations', exact: true }).click()
    await expect(page).toHaveURL('/me')

    const atelierCard = page.getByRole('article').filter({ hasText: roomName }).filter({ hasText: 'Atelier architecture' })
    await expect(atelierCard).toBeVisible()
    await atelierCard.getByRole('button', { name: 'Modifier' }).click()
    await page.getByLabel('Objet de la réservation').fill('Atelier modifié')
    await page.getByLabel('Nombre de participants').fill('6')
    await page.getByRole('button', { name: 'Enregistrer' }).click()

    const updatedCard = page.getByRole('article').filter({ hasText: roomName }).filter({ hasText: 'Atelier modifié' })
    await expect(updatedCard).toBeVisible()
    await expect(updatedCard.getByText(/6 participant\(s\)/)).toBeVisible()

    page.once('dialog', (dialog) => dialog.accept())
    await updatedCard.getByRole('button', { name: 'Annuler' }).click()
    await expect(updatedCard).toHaveCount(0)

    const revueCard = page.getByRole('article').filter({ hasText: roomName }).filter({ hasText: 'Revue sprint' })
    page.once('dialog', (dialog) => dialog.accept())
    await revueCard.getByRole('button', { name: 'Annuler' }).click()
    await expect(revueCard).toHaveCount(0)

    // Désactiver la salle de test pour laisser le backend propre
    await page.getByRole('link', { name: 'Administration' }).click()
    await page.getByRole('row', { name: new RegExp(roomName) }).getByRole('button', { name: 'Modifier' }).click()
    await page.getByLabel('Active').uncheck()
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByRole('row', { name: new RegExp(`${roomName}.*désactivée`) })).toBeVisible()
  })
})
