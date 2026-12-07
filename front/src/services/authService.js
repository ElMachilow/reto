const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export async function login(credentials) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
  } catch {
    throw new Error('No se pudo conectar con la API (localhost:5084). Inicia el back y vuelve a intentarlo.')
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('El correo electrónico o la contraseña no son correctos.')
    }

    if (response.status === 400) {
      throw new Error('Revisa el formato del correo y la contraseña e inténtalo de nuevo.')
    }

    throw new Error(`La API respondió con error ${response.status}. Revisa que el back esté disponible e inténtalo de nuevo.`)
  }

  return response.json()
}
