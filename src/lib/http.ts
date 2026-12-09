function csrfHeaders(): Record<string, string> {
  const xsrf = document.cookie.split('; ').find(pair => pair.startsWith('XSRF-TOKEN='))?.slice('XSRF-TOKEN='.length)
  if (xsrf) return { 'X-XSRF-TOKEN': decodeURIComponent(xsrf) }
  const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
  return token ? { 'X-CSRF-TOKEN': token } : {}
}
export async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { ...init, credentials: 'same-origin', headers: { Accept: 'application/json', ...csrfHeaders(), ...init.headers } })
  if (response.ok) return await response.json() as T
  if (response.status === 419 || response.status === 401) throw new Error('Your session expired. Sign in again and retry.')
  if (response.status === 413) throw new Error('This image is too large. Choose a smaller photo.')
  if (response.status === 403) throw new Error('You do not have permission for this action.')
  const failure = await response.json().catch(() => null) as { errors?: Record<string, string[]>; message?: string } | null
  const issue = failure?.errors ? Object.values(failure.errors)[0]?.[0] : null
  throw new Error(response.status === 422 ? issue || 'Check the information and try again.' : 'The request could not be completed. Check the current record before trying again.')
}
