import { useEffect, useState } from 'react'

const ORDER_STATUSES = ['Registrado', 'En proceso', 'Completado', 'Cancelado']

function NewOrderModal({ order, onClose, onSave, saving, error }) {
  const [cliente, setCliente] = useState(order?.cliente || '')
  const [estado, setEstado] = useState(order?.estado || ORDER_STATUSES[0])
  const [fecha, setFecha] = useState(() => order ? new Date(order.fecha).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10))
  const [total, setTotal] = useState(order ? String(order.total) : '')

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      ...(order ? { id: order.id, numeroPedido: order.numeroPedido } : {}),
      cliente: cliente.trim(),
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

        <form onSubmit={handleSubmit}>
          <div className="modal-fields">
            {order && <label className="modal-field"><span>Número de pedido</span><input value={order.numeroPedido} readOnly /></label>}
            <label className="modal-field"><span>Estado <b>*</b></span><select autoFocus={!order} value={estado} onChange={(event) => setEstado(event.target.value)}>{ORDER_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="modal-field modal-field--wide"><span>Cliente <b>*</b></span><input value={cliente} onChange={(event) => setCliente(event.target.value)} placeholder="Nombre completo o razón social" maxLength={150} required /><small>Máximo 150 caracteres.</small></label>
            <label className="modal-field"><span>Fecha del pedido <b>*</b></span><input type="date" value={fecha} onChange={(event) => setFecha(event.target.value)} required /></label>
            <label className="modal-field"><span>Total <b>*</b></span><div className="amount-input"><span>$</span><input type="number" value={total} onChange={(event) => setTotal(event.target.value)} placeholder="0.00" min="0.01" max="99999999.99" step="0.01" required /></div></label>
          </div>

          {error && <p className="modal-error" role="alert">{error}</p>}
          <footer className="modal-actions"><button type="button" className="modal-cancel" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="modal-submit" disabled={saving}>{saving ? 'Guardando…' : order ? 'Guardar cambios' : 'Guardar pedido'}</button></footer>
        </form>
      </section>
    </div>
  )
}

export default NewOrderModal
