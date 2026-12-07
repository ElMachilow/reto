import { useEffect, useState } from 'react'

const ORDER_STATUSES = ['Registrado', 'En proceso', 'Completado', 'Cancelado']

function NewOrderModal({ order, onClose, onSave, saving, error }) {
  const [cliente, setCliente] = useState(order?.cliente || '')
  const [estado, setEstado] = useState(order?.estado || ORDER_STATUSES[0])
  const [fecha, setFecha] = useState(() => order ? new Date(order.fecha).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10))
  const [total, setTotal] = useState(order ? String(order.total) : '')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  function handleSubmit(event) {
    event.preventDefault()
    const normalizedClient = cliente.trim()
    const amount = Number(total)

    if (!normalizedClient) {
      setValidationError('Escribe el nombre del cliente para continuar.')
      return
    }
    if (normalizedClient.length > 150) {
      setValidationError('El nombre del cliente no puede superar los 150 caracteres.')
      return
    }
    if (!fecha || Number.isNaN(new Date(`${fecha}T12:00:00`).getTime())) {
      setValidationError('Selecciona una fecha válida para el pedido.')
      return
    }
    if (!total.trim() || !Number.isFinite(amount)) {
      setValidationError('Ingresa el total del pedido. Por ejemplo: 250.75.')
      return
    }
    if (amount < 0.01 || amount > 99999999.99) {
      setValidationError('El total debe estar entre 0.01 y 99,999,999.99.')
      return
    }

    setValidationError('')
    onSave({
      ...(order ? { id: order.id, numeroPedido: order.numeroPedido } : {}),
      cliente: normalizedClient,
      estado,
      fecha: new Date(`${fecha}T12:00:00`).toISOString(),
      total: Number(total),
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section className="new-order-modal" role="dialog" aria-modal="true" aria-labelledby="new-order-title">
        <header className="modal-heading">
          <div><h2 id="new-order-title">{order ? 'Editar pedido' : 'Crear nuevo pedido'}</h2><p>{order ? `Actualiza la información de ${order.numeroPedido}` : 'Completa la información para registrar un pedido'}</p></div>
          <button type="button" className="modal-close" onClick={onClose} disabled={saving} aria-label="Cerrar">×</button>
        </header>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-fields">
            {order && <label className="modal-field"><span>Número de pedido</span><input value={order.numeroPedido} readOnly /></label>}
            <label className="modal-field"><span>Estado <b>*</b></span><select autoFocus={!order} value={estado} onChange={(event) => setEstado(event.target.value)}>{ORDER_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="modal-field modal-field--wide"><span>Cliente <b>*</b></span><input value={cliente} onChange={(event) => { setCliente(event.target.value); setValidationError('') }} placeholder="Nombre completo o razón social" maxLength={150} aria-invalid={Boolean(validationError && !cliente.trim())} /><small>Máximo 150 caracteres.</small></label>
            <label className="modal-field"><span>Fecha del pedido <b>*</b></span><input type="date" value={fecha} onChange={(event) => { setFecha(event.target.value); setValidationError('') }} aria-invalid={Boolean(validationError && !fecha)} /></label>
            <label className="modal-field"><span>Total <b>*</b></span><div className="amount-input"><span>$</span><input type="number" value={total} onChange={(event) => { setTotal(event.target.value); setValidationError('') }} placeholder="0.00" min="0.01" max="99999999.99" step="0.01" aria-invalid={Boolean(validationError && (!total.trim() || Number(total) < 0.01 || Number(total) > 99999999.99))} /></div></label>
          </div>

          {validationError && <p className="modal-error" role="alert">{validationError}</p>}
          {error && <p className="modal-error" role="alert">{error}</p>}
          <footer className="modal-actions"><button type="button" className="modal-cancel" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="modal-submit" disabled={saving}>{saving ? 'Guardando…' : order ? 'Guardar cambios' : 'Guardar pedido'}</button></footer>
        </form>
      </section>
    </div>
  )
}

export default NewOrderModal
