import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import type { AuthModel } from 'pocketbase'

// ── Mock PocketBase singleton ─────────────────────────────────────────────────
// vi.mock factories are hoisted to the top of the file, so variables they
// reference must also be hoisted via vi.hoisted().

const { mockAuthStore, mockUsersCollection, getOnChangeCallback, setOnChangeCallback } =
  vi.hoisted(() => {
    let _onChangeCb: ((token: string, record: AuthModel | null) => void) | null = null

    const mockUsersCollection = {
      authWithPassword: vi.fn(),
    }

    const mockAuthStore = {
      record: null as AuthModel | null,
      isValid: false,
      onChange: vi.fn((cb: (token: string, record: AuthModel | null) => void) => {
        _onChangeCb = cb
        return () => { _onChangeCb = null }
      }),
      clear: vi.fn(() => {
        mockAuthStore.record = null
        mockAuthStore.isValid = false
        if (_onChangeCb) _onChangeCb('', null)
      }),
    }

    return {
      mockAuthStore,
      mockUsersCollection,
      getOnChangeCallback: () => _onChangeCb,
      setOnChangeCallback: (cb: ((token: string, record: AuthModel | null) => void) | null) => {
        _onChangeCb = cb
      },
    }
  })

vi.mock('../lib/pocketbase', () => ({
  pb: {
    authStore: mockAuthStore,
    collection: vi.fn(() => mockUsersCollection),
  },
}))

import { useAuth } from './useAuth'

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeAuthModel(overrides: Record<string, unknown> = {}): AuthModel {
  return {
    id: 'user1',
    collectionId: '_pb_users_auth_',
    collectionName: 'users',
    created: '',
    updated: '',
    username: 'testuser',
    verified: true,
    emailVisibility: false,
    email: 'test@example.com',
    ...overrides,
  } as AuthModel
}

beforeEach(() => {
  vi.clearAllMocks()
  setOnChangeCallback(null)
  mockAuthStore.record = null
  mockAuthStore.isValid = false
  // Restore onChange mock implementation after clearAllMocks wipes it
  mockAuthStore.onChange.mockImplementation(
    (cb: (token: string, record: AuthModel | null) => void) => {
      setOnChangeCallback(cb)
      return () => setOnChangeCallback(null)
    },
  )
  mockAuthStore.clear.mockImplementation(() => {
    mockAuthStore.record = null
    mockAuthStore.isValid = false
    const cb = getOnChangeCallback()
    if (cb) cb('', null)
  })
})

// ── Initial state ─────────────────────────────────────────────────────────────

describe('useAuth — initial state', () => {
  it('returns null user when authStore.record is null', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.user).toBeNull()
  })

  it('reflects the pre-existing authStore record on mount', () => {
    const user = makeAuthModel()
    mockAuthStore.record = user
    mockAuthStore.isValid = true

    const { result } = renderHook(() => useAuth())
    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('starts with loading=false and error=null', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })
})

// ── login ─────────────────────────────────────────────────────────────────────

describe('useAuth — login', () => {
  it('sets loading=true while the request is in-flight', async () => {
    let resolve!: () => void
    const pending = new Promise<void>(r => { resolve = r })
    mockUsersCollection.authWithPassword.mockReturnValue(pending)

    const { result } = renderHook(() => useAuth())

    // Start the login without awaiting — capture intermediate loading state
    void act(() => { result.current.login('a@b.com', 'pass') })
    expect(result.current.loading).toBe(true)

    // Resolve the pending promise and wait for the hook to settle
    await act(async () => { resolve() })
  })

  it('clears loading and error on success', async () => {
    mockUsersCollection.authWithPassword.mockResolvedValue({})

    const { result } = renderHook(() => useAuth())
    await act(() => result.current.login('a@b.com', 'pass'))

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('calls authWithPassword with the provided email and password', async () => {
    mockUsersCollection.authWithPassword.mockResolvedValue({})

    const { result } = renderHook(() => useAuth())
    await act(() => result.current.login('test@example.com', 'secret123'))

    expect(mockUsersCollection.authWithPassword).toHaveBeenCalledWith(
      'test@example.com',
      'secret123',
    )
  })

  it('sets error message on failed login', async () => {
    mockUsersCollection.authWithPassword.mockRejectedValue(new Error('401'))

    const { result } = renderHook(() => useAuth())
    await act(() => result.current.login('bad@example.com', 'wrong'))

    expect(result.current.error).toBe('Credenciales incorrectas')
    expect(result.current.loading).toBe(false)
  })

  it('updates user state when authStore.onChange fires after successful login', async () => {
    const authedUser = makeAuthModel()
    mockUsersCollection.authWithPassword.mockResolvedValue({})

    const { result } = renderHook(() => useAuth())

    await act(async () => {
      await result.current.login('a@b.com', 'pass')
      const cb = getOnChangeCallback()
      if (cb) cb('token123', authedUser)
    })

    await waitFor(() => expect(result.current.user).toEqual(authedUser))
  })
})

// ── logout ────────────────────────────────────────────────────────────────────

describe('useAuth — logout', () => {
  it('calls pb.authStore.clear', () => {
    const { result } = renderHook(() => useAuth())
    act(() => { result.current.logout() })
    expect(mockAuthStore.clear).toHaveBeenCalledTimes(1)
  })

  it('sets user to null after logout via onChange callback', async () => {
    const user = makeAuthModel()
    mockAuthStore.record = user
    mockAuthStore.isValid = true

    const { result } = renderHook(() => useAuth())
    expect(result.current.user).toEqual(user)

    act(() => { result.current.logout() })

    await waitFor(() => expect(result.current.user).toBeNull())
  })
})

// ── rol and can ────────────────────────────────────────────────────────────────

describe('useAuth — rol and can', () => {
  it('defaults to "operario" when user has no rol field', () => {
    mockAuthStore.record = makeAuthModel()
    const { result } = renderHook(() => useAuth())
    expect(result.current.rol).toBe('operario')
  })

  it('returns the user rol when present', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'admin' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.rol).toBe('admin')
  })

  it('can("personal","editar") is true for admin', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'admin' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('personal', 'editar')).toBe(true)
  })

  it('can("personal","editar") is false for supervisor', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'supervisor' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('personal', 'editar')).toBe(false)
  })

  it('can("servicios","ver") is true for supervisor, but can("servicios","editar") is false', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'supervisor' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('servicios', 'ver')).toBe(true)
    expect(result.current.can('servicios', 'editar')).toBe(false)
  })

  it('can("personal","editar") is true for gerencia', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'gerencia' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('personal', 'editar')).toBe(true)
  })

  it('can returns false for operario on management modules', () => {
    mockAuthStore.record = makeAuthModel({ rol: 'operario' })
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('personal', 'editar')).toBe(false)
  })

  it('can returns false when no user (unauthenticated, defaults to operario)', () => {
    mockAuthStore.record = null
    const { result } = renderHook(() => useAuth())
    expect(result.current.can('personal', 'editar')).toBe(false)
  })
})

// ── isAuthenticated ───────────────────────────────────────────────────────────

describe('useAuth — isAuthenticated', () => {
  it('mirrors pb.authStore.isValid', () => {
    mockAuthStore.isValid = true
    const { result } = renderHook(() => useAuth())
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('is false when authStore is invalid', () => {
    mockAuthStore.isValid = false
    const { result } = renderHook(() => useAuth())
    expect(result.current.isAuthenticated).toBe(false)
  })
})
