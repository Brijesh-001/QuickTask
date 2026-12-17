import { Buffer } from 'node:buffer'
import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

let taskTitle
let taskTitles
let browserErrors
let failedApiRequests
let apiResponses

const taskRow = (page, title) =>
  page.locator('.task-item').filter({ has: page.getByRole('heading', { name: title, exact: true }) })

const statValue = (page, label) =>
  page.locator('.stat-card').filter({ hasText: label }).locator('.stat-value')

const readStat = async (page, label) => Number(await statValue(page, label).innerText())

const addTask = async (page, title) => {
  await page.getByLabel('Task title').fill(title)
  await page.getByLabel('Description (optional)').fill('Created by the Playwright end-to-end suite.')
  await page.getByRole('button', { name: 'Add task' }).click()
  await expect(taskRow(page, title)).toBeVisible()
  taskTitles.push(title)
}

test.beforeEach(async ({ page }) => {
  taskTitle = `Playwright task ${randomUUID()}`
  taskTitles = []
  browserErrors = []
  failedApiRequests = []
  apiResponses = []

  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('requestfailed', (request) => {
    if (request.url().includes('/api/tasks')) {
      failedApiRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`)
    }
  })
  page.on('response', (response) => {
    if (response.url().includes('/api/tasks')) {
      const request = response.request()
      const result = {
        method: request.method(),
        path: new URL(response.url()).pathname,
        status: response.status(),
      }
      apiResponses.push(result)
      if (result.status >= 400) {
        failedApiRequests.push(`${result.method} ${result.path}: HTTP ${result.status}`)
      }
    }
  })

  await page.goto('/')
  await expect(page.getByText('Loading your tasks...')).toHaveCount(0)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test.afterEach(async ({ page }, testInfo) => {
  for (const title of taskTitles) {
    const row = taskRow(page, title)
    if (await row.count()) {
      await row.getByRole('button', { name: `Delete ${title}` }).click()
      await expect(row).toHaveCount(0)
    }
  }

  expect(browserErrors, 'browser console and uncaught page errors').toEqual([])
  expect(failedApiRequests, 'failed task API requests').toEqual([])
  expect(apiResponses).toContainEqual({ method: 'GET', path: '/api/tasks', status: 200 })
  if (taskTitles.length > 0) {
    expect(apiResponses).toContainEqual({ method: 'POST', path: '/api/tasks', status: 201 })
    expect(apiResponses.some(({ method, path, status }) =>
      method === 'DELETE' && /^\/api\/tasks\/[^/]+$/.test(path) && status === 200,
    )).toBe(true)
  }
  if (testInfo.title.startsWith('4.') || testInfo.title.startsWith('6.')) {
    expect(apiResponses.some(({ method, path, status }) =>
      method === 'PUT' && /^\/api\/tasks\/[^/]+$/.test(path) && status === 200,
    )).toBe(true)
  }
  await testInfo.attach('task-api-responses.json', {
    body: Buffer.from(JSON.stringify(apiResponses, null, 2)),
    contentType: 'application/json',
  })
})

test('1. Application loads without errors', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'QuickTask', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Add a task' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /My tasks/ })).toBeVisible()
  await expect(page.getByText('Loading your tasks...')).toHaveCount(0)
})

test('2. Add a task and verify it appears in the task list', async ({ page }) => {
  await addTask(page, taskTitle)
  await expect(taskRow(page, taskTitle).getByText('Created by the Playwright end-to-end suite.')).toBeVisible()
})

test('3. Refresh the page and verify that the task persists', async ({ page }) => {
  await addTask(page, taskTitle)
  await page.reload()
  await expect(taskRow(page, taskTitle)).toBeVisible()
  await expect(taskRow(page, taskTitle).getByText('In progress')).toBeVisible()
})

test('4. Mark a task as completed and verify its status changes', async ({ page }) => {
  await addTask(page, taskTitle)
  const pendingBefore = await readStat(page, 'To do')
  const completedBefore = await readStat(page, 'Completed')
  const row = taskRow(page, taskTitle)

  await row.getByRole('checkbox', { name: `Complete ${taskTitle}` }).click()
  await expect(row.getByRole('checkbox')).toBeChecked()
  await expect(row.getByText('Completed', { exact: true })).toBeVisible()
  await expect(statValue(page, 'To do')).toHaveText(String(pendingBefore - 1))
  await expect(statValue(page, 'Completed')).toHaveText(String(completedBefore + 1))
})

test('5. Delete a task and verify that it disappears', async ({ page }) => {
  await addTask(page, taskTitle)
  const totalBefore = await readStat(page, 'Total tasks')

  await taskRow(page, taskTitle).getByRole('button', { name: `Delete ${taskTitle}` }).click()
  await expect(taskRow(page, taskTitle)).toHaveCount(0)
  await expect(statValue(page, 'Total tasks')).toHaveText(String(totalBefore - 1))
})

test('6. Task counters update correctly', async ({ page }) => {
  const secondTaskTitle = `${taskTitle} second`
  const totalBefore = await readStat(page, 'Total tasks')
  const pendingBefore = await readStat(page, 'To do')
  const completedBefore = await readStat(page, 'Completed')

  await addTask(page, taskTitle)
  await addTask(page, secondTaskTitle)
  await expect(statValue(page, 'Total tasks')).toHaveText(String(totalBefore + 2))
  await expect(statValue(page, 'To do')).toHaveText(String(pendingBefore + 2))

  await taskRow(page, taskTitle).getByRole('checkbox', { name: `Complete ${taskTitle}` }).click()
  await expect(taskRow(page, taskTitle).getByRole('checkbox')).toBeChecked()
  await expect(statValue(page, 'To do')).toHaveText(String(pendingBefore + 1))
  await expect(statValue(page, 'Completed')).toHaveText(String(completedBefore + 1))

  await taskRow(page, secondTaskTitle).getByRole('button', { name: `Delete ${secondTaskTitle}` }).click()
  await expect(taskRow(page, secondTaskTitle)).toHaveCount(0)
  await expect(statValue(page, 'Total tasks')).toHaveText(String(totalBefore + 1))
  await expect(statValue(page, 'To do')).toHaveText(String(pendingBefore))
  await expect(statValue(page, 'Completed')).toHaveText(String(completedBefore + 1))
})
