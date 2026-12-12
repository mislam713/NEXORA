const API_BASE = (
  import.meta.env.VITE_API_URL || '/api'
).replace(/\/+$/, '')

export async function api(
  endpoint,
  method = 'GET',
  data = null
) {
  const token = localStorage.getItem('access')

  const headers = {
    'Content-Type': 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const options = {
    method,
    headers
  }

  if (data !== null) {
    options.body = JSON.stringify(data)
  }

  const response = await fetch(
    `${API_BASE}/${endpoint}/`,
    options
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.detail ||
      Object.values(result).flat().join(' ') ||
      'Something went wrong'
    )
  }

  return result
}
