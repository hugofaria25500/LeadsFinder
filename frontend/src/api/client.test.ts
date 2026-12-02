import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch } from './client'

afterEach(() => vi.restoreAllMocks())

describe('apiFetch', () => {
  it('sends the token header and returns parsed JSON', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ status: 'UP' }), { status: 200 }))

    const result = await apiFetch<{ status: string }>('/api/health')

    expect(result.status).toBe('UP')
    const headers = (fetchMock.mock.calls[0][1] as RequestInit).headers as Record<string, string>
    expect(headers).toHaveProperty('X-Api-Token')
  })

  it('throws ApiError on non-2xx responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 401 }))
    await expect(apiFetch('/api/health')).rejects.toBeInstanceOf(ApiError)
  })
})
