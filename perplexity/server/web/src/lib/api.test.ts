import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  apiCall,
  downloadSingleTokenConfig,
  fetchPoolStatus,
  updateFallbackConfig
} from './api'

const jsonResponse = (data: unknown, options: Partial<Response> = {}) =>
  ({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: vi.fn().mockResolvedValue(data),
    ...options
  }) as Response

describe('admin API client', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('fetches pool status from the current origin', async () => {
    const status = { total: 1, available: 1, mode: 'auto', clients: [] }
    fetchMock.mockResolvedValue(jsonResponse(status))

    await expect(fetchPoolStatus()).resolves.toEqual(status)
    expect(fetchMock).toHaveBeenCalledWith(
      `${window.location.origin}/pool/status`
    )
  })

  it('routes monitor and pool actions to their correct namespaces', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ status: 'ok' }))

    await apiCall('monitor/check', { force: true })
    await apiCall('refresh', { client: 'main' })

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `${window.location.origin}/monitor/check`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ force: true })
      })
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `${window.location.origin}/pool/refresh`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ client: 'main' })
      })
    )
  })

  it('sends fallback updates as JSON', async () => {
    const response = { status: 'ok', config: { fallback_to_auto: false } }
    fetchMock.mockResolvedValue(jsonResponse(response))

    await expect(
      updateFallbackConfig({ fallback_to_auto: false })
    ).resolves.toEqual(response)
    expect(fetchMock).toHaveBeenCalledWith(
      `${window.location.origin}/fallback/config`,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fallback_to_auto: false })
      })
    )
  })

  it('surfaces sanitized export errors', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { message: 'Token not found' },
        { ok: false, status: 404, statusText: 'Not Found' }
      )
    )

    await expect(downloadSingleTokenConfig('missing/token')).rejects.toThrow(
      'Token not found'
    )
    expect(fetchMock).toHaveBeenCalledWith(
      `${window.location.origin}/pool/export/missing%2Ftoken`
    )
  })
})
