import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

// ── Mocks ─────────────────────────────────────────────────────────────────────
//
// vi.mock factories are hoisted to the top of the file at compile time.
// Variables referenced inside them must also be hoisted with vi.hoisted().

const { mockAuthStore, mockUsersCollection, mockLogout, mockIsAuthenticated } = vi.hoisted(() => {
  const mockUsersCollection = {
    authRefresh: vi.fn(),
  }
  const mockAuthStore = {
    isValid: true,
  }
  const mockLogout = vi.fn()
  const mockIsAuthenticated = { value: true }
  return { mockAuthStore, mockUsersCollection, mockLogout, mockIsAuthenticated }
})

vi.mock('../lib/pocketbase', () => ({
  pb: {
    authStore: mockAuthStore,
    collection: vi.fn(() => mockUsersCollection),
  },
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: mockIsAuthenticated.value,
    logout: mockLogout,
  }),
}))

// react-router-dom is used as-is (real MemoryRouter in tests), only Outlet
// must render children. The real Outlet from react-router-dom works correctly.

import AuthGuard from './AuthGuard'

// ── Helpers ───────────────────────────────────────────────────────────────────

function renderWithRouter(isAuthenticated: boolean) {
  mockIsAuthenticated.value = isAuthenticated
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<AuthGuard />}>
          <Route path="/" element={<div>Protected content</div>} />
        </Route>
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockAuthStore.isValid = true
  mockIsAuthenticated.value = true
  // Restore authRefresh to a resolving promise by default
  mockUsersCollection.authRefresh.mockResolvedValue({})
})

// ── Routing ───────────────────────────────────────────────────────────────────

describe('AuthGuard — routing', () => {
  it('renders the protected outlet when user is authenticated', () => {
    renderWithRouter(true)
    expect(screen.getByText('Protected content')).toBeTruthy()
  })

  it('redirects to /login when user is not authenticated', () => {
    renderWithRouter(false)
    expect(screen.getByText('Login page')).toBeTruthy()
    expect(screen.queryByText('Protected content')).toBeNull()
  })
})

// ── authRefresh — session validation on mount ─────────────────────────────────

describe('AuthGuard — authRefresh behavior', () => {
  it('calls authRefresh with requestKey: null when authStore is valid', async () => {
    mockUsersCollection.authRefresh.mockResolvedValue({})
    renderWithRouter(true)
    await waitFor(() => {
      expect(mockUsersCollection.authRefresh).toHaveBeenCalledWith({ requestKey: null })
    })
  })

  it('does NOT call authRefresh when authStore.isValid is false', () => {
    mockAuthStore.isValid = false
    renderWithRouter(false)
    expect(mockUsersCollection.authRefresh).not.toHaveBeenCalled()
  })

  it('does NOT call logout when authRefresh rejects with status 0 (SDK auto-cancellation)', async () => {
    const cancelError = Object.assign(new Error('autocancelled'), { status: 0 })
    mockUsersCollection.authRefresh.mockRejectedValue(cancelError)

    renderWithRouter(true)

    await waitFor(() => {
      expect(mockUsersCollection.authRefresh).toHaveBeenCalled()
    })
    // status 0 must be silently ignored — no logout
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it('DOES call logout when authRefresh rejects with status 401 (session expired)', async () => {
    const unauthorizedError = Object.assign(new Error('unauthorized'), { status: 401 })
    mockUsersCollection.authRefresh.mockRejectedValue(unauthorizedError)

    renderWithRouter(true)

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })
  })

  it('does NOT call logout when authRefresh rejects with a network error (status undefined)', async () => {
    const networkError = new Error('Network Error')
    // status is undefined — not 401
    mockUsersCollection.authRefresh.mockRejectedValue(networkError)

    renderWithRouter(true)

    await waitFor(() => {
      expect(mockUsersCollection.authRefresh).toHaveBeenCalled()
    })
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it('does NOT call logout when authRefresh rejects with status 0 and a descriptive message', async () => {
    const sdkCancelError = Object.assign(
      new Error('The request was autocancelled. You can find more info in https://pocketbase.io/docs/...'),
      { status: 0 },
    )
    mockUsersCollection.authRefresh.mockRejectedValue(sdkCancelError)

    renderWithRouter(true)

    await waitFor(() => {
      expect(mockUsersCollection.authRefresh).toHaveBeenCalled()
    })
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it('does NOT call logout when authRefresh resolves successfully', async () => {
    mockUsersCollection.authRefresh.mockResolvedValue({ token: 'new-token' })

    renderWithRouter(true)

    await waitFor(() => {
      expect(mockUsersCollection.authRefresh).toHaveBeenCalled()
    })
    expect(mockLogout).not.toHaveBeenCalled()
  })
})
