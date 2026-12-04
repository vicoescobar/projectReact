import { test, expect, type Page } from '@playwright/test'

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe').fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL('/')
}

test.describe('Parcours existants (non-régression)', () => {
  test('Login : redirection si non connecté, erreur sur mauvais identifiants, bouton démo et déconnexion', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('heading', { name: 'Réservation de salles' })).toBeVisible()

    // Mauvais identifiants
    await page.getByLabel('Email').fill('alice@example.com')
    await page.getByLabel('Mot de passe').fill('mauvais')
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()

    // Bouton « Utiliser » sur le compte Alice
    const aliceRow = page.getByRole('row', { name: /Alice Martin/ })
    await aliceRow.getByRole('button', { name: 'Utiliser' }).click()
    await expect(page.getByLabel('Email')).toHaveValue('alice@example.com')
    await expect(page.getByLabel('Mot de passe')).toHaveValue('alice123')

    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByText('Alice Martin')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Administration' })).toHaveCount(0)

    // Déconnexion
    await page.getByRole('button', { name: 'Déconnexion' }).click()
    await expect(page).toHaveURL('/login')
  })

  test('Salles : liste des salles actives et filtres par équipement / capacité', async ({ page }) => {
    await loginAs(page, 'alice@example.com', 'alice123')

    await expect(page.getByRole('heading', { name: 'Salles de réunion' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Turing/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Lovelace/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Hopper/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Curie/ })).toBeVisible()
    // Babbage est désactivée : ne doit pas apparaître
    await expect(page.getByRole('link', { name: /Babbage/ })).toHaveCount(0)

    // Filtre équipement Visio
    await page.getByLabel('Équipement').selectOption('VISIO')
    await expect(page.getByRole('link', { name: /Lovelace/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Hopper/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Curie/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Turing/ })).toHaveCount(0)

    // Filtre capacité minimum
    await page.getByLabel('Places minimum').fill('15')
    await expect(page.getByRole('link', { name: /Curie/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Lovelace/ })).toHaveCount(0)

    // Critères sans résultat
    await page.getByLabel('Places minimum').fill('100')
    await expect(page.getByText('Aucune salle ne correspond à ces critères.')).toBeVisible()
  })

  test('Planning d\'une salle : navigation de date et réservation d\'un créneau', async ({ page }) => {
    await loginAs(page, 'alice@example.com', 'alice123')

    await page.getByRole('link', { name: /Turing/ }).click()
    await expect(page).toHaveURL('/rooms/r-turing')
    await expect(page.getByRole('heading', { name: 'Turing' })).toBeVisible()

    // Aller au lendemain (J+1) où Turing a des réservations de démonstration
    await page.getByRole('button', { name: 'Lendemain →' }).click()
    await expect(page.getByText("Point d'équipe").first()).toBeVisible()
    await expect(page.getByText('Entretien candidat').first()).toBeVisible()

    // Sélectionner le créneau libre de 16:00
    const slot16 = page.locator('li', { hasText: '16:00' })
    await slot16.getByRole('button', { name: 'Libre' }).click()

    await expect(page.getByText(/Début : 16:00 — fin : 17:00/)).toBeVisible()
    await page.getByLabel('Objet').fill('Atelier architecture')
    await page.getByLabel(/Participants/).fill('4')
    await page.getByRole('button', { name: 'Réserver' }).click()

    await expect(page.getByText(/Salle réservée de 16:00 à 17:00/)).toBeVisible()
    await expect(page.getByText(/Atelier architecture — Alice Martin \(vous\)/).first()).toBeVisible()
  })

  test('Trouver une salle libre : recherche et réservation directe', async ({ page }) => {
    await loginAs(page, 'alice@example.com', 'alice123')

    await page.getByRole('link', { name: 'Trouver une salle', exact: true }).click()
    await expect(page).toHaveURL('/find')
    await expect(page.getByRole('heading', { name: 'Trouver une salle libre' })).toBeVisible()

    await page.getByLabel('Participants').fill('5')
    await page.getByLabel('Écran').check()
    await page.getByLabel('Tableau blanc').check()
    await page.getByLabel('Objet de la réunion').fill('Revue sprint')
    await page.getByRole('button', { name: 'Rechercher' }).click()

    await expect(page.getByRole('heading', { name: '2 salle(s) libre(s)' })).toBeVisible()
    const curieCard = page.getByRole('article').filter({ hasText: 'Curie' })
    await expect(curieCard).toBeVisible()
    await curieCard.getByRole('button', { name: 'Réserver' }).click()

    await expect(page.getByText(/Salle Curie réservée\./)).toBeVisible()
    await expect(page.getByRole('heading', { name: '1 salle(s) libre(s)' })).toBeVisible()
  })

  test('Mes réservations : affichage, modification et annulation', async ({ page }) => {
    await loginAs(page, 'alice@example.com', 'alice123')

    await page.getByRole('link', { name: 'Mes réservations' }).click()
    await expect(page).toHaveURL('/me')
    await expect(page.getByRole('heading', { name: 'Mes réservations' })).toBeVisible()

    const firstBooking = page.getByRole('article').filter({ hasText: "Point d'équipe" })
    await expect(firstBooking).toBeVisible()
    await expect(page.getByRole('article').filter({ hasText: 'Réunion mensuelle' })).toBeVisible()

    // Modifier la première réservation
    await firstBooking.getByRole('button', { name: 'Modifier' }).click()
    await page.getByLabel('Objet de la réservation').fill('Point synchro')
    await page.getByLabel('Nombre de participants').fill('6')
    await page.getByRole('button', { name: 'Enregistrer' }).click()

    const updatedBooking = page.getByRole('article').filter({ hasText: 'Point synchro' })
    await expect(updatedBooking).toBeVisible()
    await expect(page.getByText(/6 participant\(s\)/)).toBeVisible()

    // Annuler la réservation modifiée
    page.once('dialog', (dialog) => dialog.accept())
    await updatedBooking.getByRole('button', { name: 'Annuler' }).click()
    await expect(updatedBooking).toHaveCount(0)
  })

  test('Administration : accès restreint, création/modification de salle et taux d\'occupation', async ({ page }) => {
    // Non connecté sur /admin redirigé vers /login
    await page.goto('/admin')
    await expect(page).toHaveURL('/login')

    // Connexion en admin
    await loginAs(page, 'admin@example.com', 'admin123')
    await expect(page.getByRole('link', { name: 'Administration' })).toBeVisible()

    await page.getByRole('link', { name: 'Administration' }).click()
    await expect(page).toHaveURL('/admin')
    await expect(page.getByRole('heading', { name: 'Administration des salles' })).toBeVisible()

    // La salle inactive Babbage est visible avec le badge désactivée
    await expect(page.getByRole('row', { name: /Babbage.*désactivée/ })).toBeVisible()

    // Création d'une nouvelle salle
    await page.getByLabel('Nom').fill('Neumann')
    await page.getByLabel('Étage').fill('3e étage')
    await page.getByLabel('Capacité').fill('10')
    await page.getByLabel('Visio').check()
    await page.getByRole('button', { name: 'Créer' }).click()

    await expect(page.getByRole('row', { name: /Neumann.*10 places/ })).toBeVisible()

    // Modification d'une salle existante
    await page.getByRole('row', { name: /Neumann/ }).getByRole('button', { name: 'Modifier' }).click()
    await page.getByLabel('Capacité').fill('14')
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByRole('row', { name: /Neumann.*14 places/ })).toBeVisible()

    // Taux d'occupation affiché
    await expect(page.getByRole('heading', { name: "Taux d'occupation" })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Occupation Turing' })).toBeVisible()

    // Vérifier que Neumann apparaît dans Salles
    await page.getByRole('link', { name: 'Salles' }).click()
    await expect(page.getByRole('link', { name: /Neumann/ })).toBeVisible()
  })
})
