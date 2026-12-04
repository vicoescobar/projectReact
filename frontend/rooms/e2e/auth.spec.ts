import { test, expect } from '@playwright/test'

const ADMIN_EMAIL = 'admin@example.com'
const ADMIN_PASSWORD = 'change-me'

test.describe('Authentification, persistance et Refresh Token', () => {
  test('stocke les tokens, restaure la session au rechargement et nettoie au logout', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/')

    const tokens = await page.evaluate(() => ({
      access: localStorage.getItem('rooms.accessToken'),
      refresh: localStorage.getItem('rooms.refreshToken'),
    }))
    expect(tokens.access).toBeTruthy()
    expect(tokens.refresh).toBeTruthy()

    // Le rechargement conserve la session via GET /api/auth/me
    await page.reload()
    await expect(page).toHaveURL('/')
    await expect(page.getByText('Administrateur')).toBeVisible()

    // Déconnexion purge localStorage et redirige vers /login
    await page.getByRole('button', { name: 'Déconnexion' }).click()
    await expect(page).toHaveURL('/login')
    const afterLogout = await page.evaluate(() => ({
      access: localStorage.getItem('rooms.accessToken'),
      refresh: localStorage.getItem('rooms.refreshToken'),
    }))
    expect(afterLogout.access).toBeNull()
    expect(afterLogout.refresh).toBeNull()
  })

  test('intercepte 401 sur requêtes concurrentes, appelle /api/auth/refresh une seule fois et rejoue', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/')

    let refreshCount = 0
    let expiredRoomsOnce = false
    let expiredOccupancyOnce = false

    await page.route('**/api/auth/refresh', async (route) => {
      refreshCount += 1
      await route.continue()
    })

    await page.route('**/api/rooms?*', async (route) => {
      if (!expiredRoomsOnce) {
        expiredRoomsOnce = true
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            status: 401,
            code: 'INVALID_TOKEN',
            message: 'Jeton expiré',
            path: '/api/rooms',
          }),
        })
        return
      }
      await route.continue()
    })

    await page.route('**/api/rooms/admin/occupancy*', async (route) => {
      if (!expiredOccupancyOnce) {
        expiredOccupancyOnce = true
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            status: 401,
            code: 'INVALID_TOKEN',
            message: 'Jeton expiré',
            path: '/api/rooms/admin/occupancy',
          }),
        })
        return
      }
      await route.continue()
    })

    // RoomAdminPage lance simultanément listRooms et occupancy
    await page.getByRole('link', { name: 'Administration' }).click()
    await expect(page).toHaveURL('/admin')
    await expect(page.getByRole('heading', { name: 'Administration des salles' })).toBeVisible()
    await expect(page.getByRole('heading', { name: "Taux d'occupation" })).toBeVisible()
    await expect(page.getByRole('status')).toHaveCount(0)
    await expect(page.getByRole('table', { name: 'Salles' })).toBeAttached()
    await expect(page.getByRole('alert')).toHaveCount(0)

    expect(refreshCount).toBe(1)
  })

  test('purge la session et redirige vers /login si /api/auth/refresh échoue', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/')

    await page.route('**/api/rooms*', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          status: 401,
          code: 'INVALID_TOKEN',
          message: 'Jeton expiré',
          path: '/api/rooms',
        }),
      })
    })

    await page.route('**/api/auth/refresh', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          status: 401,
          code: 'INVALID_TOKEN',
          message: 'Refresh token invalide',
          path: '/api/auth/refresh',
        }),
      })
    })

    await page.getByRole('link', { name: 'Salles', exact: true }).click()
    await page.getByLabel('Équipement').selectOption('SCREEN')

    await expect(page).toHaveURL('/login')
    const tokens = await page.evaluate(() => ({
      access: localStorage.getItem('rooms.accessToken'),
      refresh: localStorage.getItem('rooms.refreshToken'),
    }))
    expect(tokens.access).toBeNull()
    expect(tokens.refresh).toBeNull()
  })
})
