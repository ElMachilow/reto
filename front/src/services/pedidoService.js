const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export async function obtenerPedidos(token) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/pedidos`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que la API esté disponible.')
  }

  if (response.status === 401) {
    throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
  }

  if (!response.ok) {
    throw new Error('No se pudieron cargar los pedidos. Inténtalo de nuevo.')
  }

  return response.json()
}

export async function crearPedido(token, pedido) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/pedidos`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pedido),
    })
  } catch {
    throw new Error('No se pudo conectar con la API. Verifica que el back esté disponible.')
  }

  if (response.status === 401) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
  if (response.status === 409) throw new Error('Ya existe un pedido con ese número.')
  if (response.status === 400) throw new Error('Revisa los datos ingresados e inténtalo nuevamente.')
  if (!response.ok) throw new Error('No se pudo guardar el pedido. Inténtalo de nuevo.')

  return response.json()
}

async function enviarCambio(token, url, method, pedido) {
  let response
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(pedido ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(pedido ? { body: JSON.stringify(pedido) } : {}),
    })
  } catch {
    throw new Error('No se pudo conectar con la API. Verifica que el back esté disponible.')
  }

  if (response.status === 401) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
  if (response.status === 404) throw new Error('El pedido ya no existe. Actualiza la lista e inténtalo de nuevo.')
  if (response.status === 409) throw new Error('Ya existe un pedido con ese número.')
  if (response.status === 400) throw new Error('Revisa los datos ingresados e inténtalo nuevamente.')
  if (!response.ok) throw new Error('No se pudo completar la operación. Inténtalo de nuevo.')
}

export function actualizarPedido(token, pedido) {
  return enviarCambio(token, `${API_BASE_URL}/api/pedidos/${pedido.id}`, 'PUT', pedido)
}

export function eliminarPedido(token, id) {
  return enviarCambio(token, `${API_BASE_URL}/api/pedidos/${id}`, 'DELETE')
}
