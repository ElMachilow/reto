import { useCallback, useEffect, useMemo, useState } from 'react'
import { actualizarPedido, crearPedido, eliminarPedido, obtenerPedidos } from '../../services/pedidoService.js'
import NewOrderModal from './NewOrderModal.jsx'
import './OrdersPage.css'

const PAGE_SIZE = 8
const ESTADOS = ['Todos los estados', 'Registrado', 'En proceso', 'Completado', 'Cancelado']

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="13" y="3" width="6" height="6" rx="1" /><rect x="3" y="13" width="6" height="6" rx="1" /><rect x="13" y="13" width="6" height="6" rx="1" /></>,
    orders: <><rect x="5" y="4" width="14" height="16" rx="2" /><path d="M9 4.5h6M8 10h8M8 14h8" /><path d="M3 7v12a2 2 0 0 0 2 2" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m7 9 5 5 5-5" />,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></>,
    filter: <><path d="M4 5h16l-6.3 7.4V18l-3.4 1v-6.6L4 5Z" /><path d="m16 16 2 2 4-4" /></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
  }
  return <svg className={`icon icon--${name}`} viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function estadoClass(estado) {
  const value = estado.toLowerCase()
  if (value.includes('complet')) return 'completed'
  if (value.includes('proceso')) return 'processing'
  if (value.includes('cancel')) return 'cancelled'
  return 'registered'
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value))
}

function formatMoney(value) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD' }).format(value)
}

function OrdersPage({ token, onLogout }) {
  const [orders, setOrders] = useState([])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ESTADOS[0])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editingOrder, setEditingOrder] = useState(null)
  const [openActionsId, setOpenActionsId] = useState(null)
  const [actionsPosition, setActionsPosition] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [orderPendingDeletion, setOrderPendingDeletion] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const actionError = ''

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setOrders(await obtenerPedidos(token))
    } catch (loadError) {
      setError(loadError.message)
      if (loadError.message.includes('sesión expiró')) onLogout()
    } finally {
      setLoading(false)
    }
  }, [token, onLogout])

  useEffect(() => {
    let active = true
    obtenerPedidos(token)
      .then((data) => { if (active) setOrders(data) })
      .catch((loadError) => {
        if (!active) return
        setError(loadError.message)
        if (loadError.message.includes('sesión expiró')) onLogout()
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, onLogout])

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const term = query.trim().toLowerCase()
    const orderDate = new Date(order.fecha)
    const matchesTerm = !term || order.numeroPedido.toLowerCase().includes(term) || order.cliente.toLowerCase().includes(term)
    const matchesStatus = status === ESTADOS[0] || order.estado.toLowerCase() === status.toLowerCase()
    const matchesFrom = !from || orderDate >= new Date(`${from}T00:00:00`)
    const matchesTo = !to || orderDate <= new Date(`${to}T23:59:59`)
    return matchesTerm && matchesStatus && matchesFrom && matchesTo
  }), [orders, query, status, from, to])

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const pageOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const rangeStart = filteredOrders.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(page * PAGE_SIZE, filteredOrders.length)

  function clearFilters() { setQuery(''); setStatus(ESTADOS[0]); setFrom(''); setTo(''); setPage(1) }

  async function handleCreateOrder(order) {
    setIsSaving(true)
    setCreateError('')
    try {
      const createdOrder = await crearPedido(token, order)
      setOrders((current) => [createdOrder, ...current])
      setIsCreateModalOpen(false)
      setQuery('')
      setStatus(ESTADOS[0])
      setFrom('')
      setTo('')
      setPage(1)
    } catch (saveError) {
      setCreateError(saveError.message)
      if (saveError.message.includes('sesión expiró')) onLogout()
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSaveOrder(order) {
    if (!editingOrder) return handleCreateOrder(order)
    setIsSaving(true)
    setCreateError('')
    try {
      await actualizarPedido(token, order)
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, ...order } : item))
      setEditingOrder(null)
    } catch (saveError) {
      setCreateError(saveError.message)
      if (saveError.message.includes('sesión expiró')) onLogout()
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteOrder(order) {
    setDeletingId(order.id)
    setDeleteError('')
    try {
      await eliminarPedido(token, order.id)
      setOrders((current) => current.filter((item) => item.id !== order.id))
      setOpenActionsId(null)
      setOrderPendingDeletion(null)
    } catch (deleteError) {
      setDeleteError(deleteError.message)
      if (deleteError.message.includes('sesión expiró')) onLogout()
    } finally {
      setDeletingId(null)
    }
  }

  function toggleActions(event, orderId) {
    if (openActionsId === orderId) {
      setOpenActionsId(null)
      setActionsPosition(null)
      return
    }
    const bounds = event.currentTarget.getBoundingClientRect()
    const menuHeight = 84
    const shouldOpenUp = window.innerHeight - bounds.bottom < menuHeight + 12
    setActionsPosition({
      top: Math.max(12, Math.min(shouldOpenUp ? bounds.top - menuHeight - 8 : bounds.bottom + 8, window.innerHeight - menuHeight - 12)),
      left: Math.max(12, Math.min(bounds.right - 164, window.innerWidth - 176)),
    })
    setOpenActionsId(orderId)
  }

  return (
    <main className="orders-app">
      <aside className="sidebar">
        <a className="orders-brand" href="#inicio"><span className="orders-brand__mark"><svg viewBox="0 0 24 24"><path d="m12 3 8 4-8 4-8-4 8-4Zm-8 8 8 4 8-4m-16 4 8 4 8-4" /></svg></span><strong>OrderFlow</strong></a>
        <nav className="side-nav" aria-label="Navegación principal">
          <a href="#dashboard"><Icon name="grid" />Dashboard</a>
          <a className="is-active" href="#pedidos" aria-current="page"><Icon name="orders" />Gestión de pedidos</a>
        </nav>
        <button className="logout-button" type="button" onClick={onLogout}>Cerrar sesión</button>
      </aside>

      <section className="orders-main">
        <header className="topbar">
          <div className="breadcrumbs"><span>Inicio</span><b>›</b><strong>Gestión de pedidos</strong></div>
          <button className="user-menu" type="button" onClick={onLogout} title="Cerrar sesión"><span>CM</span><strong>Usuario</strong><Icon name="chevron" /></button>
        </header>

        <div className="orders-content">
          <div className="page-heading">
            <div><h1>Gestión de pedidos</h1><p>Administra y realiza el seguimiento de todos tus pedidos</p></div>
            <button className="new-order-button" type="button" onClick={() => { setCreateError(''); setIsCreateModalOpen(true) }}><Icon name="plus" />Nuevo pedido</button>
          </div>

          {actionError && <p className="orders-action-error" role="alert">{actionError}</p>}
          <section className="orders-card" aria-label="Listado de pedidos">
            <div className="filters">
              <label className="filter-field filter-field--search"><span>Buscar</span><div className="control"><Icon name="search" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Número de pedido o cliente..." /></div></label>
              <label className="filter-field filter-field--status"><span>Estado</span><div className="control"><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}>{ESTADOS.map((item) => <option key={item}>{item}</option>)}</select><Icon name="chevron" /></div></label>
              <label className="filter-field filter-field--date"><span>Desde</span><input className="control" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1) }} /></label>
              <label className="filter-field filter-field--date"><span>Hasta</span><input className="control" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1) }} /></label>
              <div className="filter-actions"><button type="button" className="clear-button" onClick={clearFilters}><Icon name="filter" />Limpiar</button><button type="button" className="icon-button" onClick={loadOrders} aria-label="Actualizar pedidos"><Icon name="refresh" /></button></div>
            </div>

            <div className="results-count">{loading ? 'Cargando pedidos…' : error || `Mostrando ${rangeStart}–${rangeEnd} de ${filteredOrders.length} pedidos encontrados`}</div>

            <div className="table-scroll"><table className="orders-table">
              <thead><tr><th>Número de pedido <span>↕</span></th><th>Cliente <span>↕</span></th><th>Fecha <span>↕</span></th><th className="numeric">Total <span>↕</span></th><th>Estado</th><th className="actions-heading">Acciones</th></tr></thead>
              <tbody>
                {!loading && !error && pageOrders.map((order) => <tr key={order.id}><td className="order-number">{order.numeroPedido}</td><td>{order.cliente}</td><td className="date-cell">{formatDate(order.fecha)}</td><td className="numeric total-cell">{formatMoney(order.total)}</td><td><span className={`status-pill status-pill--${estadoClass(order.estado)}`}><i />{order.estado}</span></td><td className="row-actions"><div className="row-actions-menu"><button type="button" aria-label={`Acciones para ${order.numeroPedido}`} aria-expanded={openActionsId === order.id} onClick={(event) => toggleActions(event, order.id)} disabled={deletingId === order.id}><Icon name="more" /></button></div></td></tr>)}
                {!loading && !error && pageOrders.length === 0 && <tr><td className="empty-cell" colSpan="6">No se encontraron pedidos con esos filtros.</td></tr>}
                {loading && <tr><td className="empty-cell" colSpan="6">Cargando pedidos…</td></tr>}
                {error && !loading && <tr><td className="empty-cell" colSpan="6">{error} <button type="button" className="retry-button" onClick={loadOrders}>Reintentar</button></td></tr>}
              </tbody>
            </table></div>

            <footer className="table-footer"><label>Registros por página: <select value={PAGE_SIZE} disabled aria-label="Registros por página"><option>{PAGE_SIZE}</option></select></label><div className="pagination"><span>Página {page} de {pageCount}</span><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} aria-label="Página anterior">‹</button><button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} aria-label="Página siguiente">›</button></div></footer>
          </section>
        </div>
      </section>
      {openActionsId && actionsPosition && <><button className="actions-dismiss" type="button" aria-label="Cerrar menú de acciones" onClick={() => { setOpenActionsId(null); setActionsPosition(null) }} /><div className="actions-popover actions-popover--floating" style={{ top: actionsPosition.top, left: actionsPosition.left }}><button type="button" onClick={() => { setEditingOrder(orders.find((item) => item.id === openActionsId)); setCreateError(''); setOpenActionsId(null); setActionsPosition(null) }}><span className="action-option-icon action-option-icon--edit">✎</span><span>Editar pedido</span></button><button type="button" className="delete-action" onClick={() => { setOrderPendingDeletion(orders.find((item) => item.id === openActionsId)); setDeleteError(''); setOpenActionsId(null); setActionsPosition(null) }}><span className="action-option-icon action-option-icon--delete">×</span><span>Anular pedido</span></button></div></>}
      {orderPendingDeletion && <div className="modal-backdrop delete-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !deletingId) setOrderPendingDeletion(null) }}>
        <section className="delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description">
          <div className="delete-modal__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.8 19a1.4 1.4 0 0 0 1.2 2.1h16a1.4 1.4 0 0 0 1.2-2.1L12 3Z" /><path d="M12 9v5m0 3h.01" /></svg></div>
          <h2 id="delete-title">¿Anular este pedido?</h2>
          <p id="delete-description">Se anulará <strong>{orderPendingDeletion.numeroPedido}</strong> de <strong>{orderPendingDeletion.cliente}</strong>. Esta acción no se puede deshacer.</p>
          {deleteError && <p className="delete-modal__error" role="alert">{deleteError}</p>}
          <div className="delete-modal__actions"><button type="button" className="delete-modal__cancel" onClick={() => setOrderPendingDeletion(null)} disabled={Boolean(deletingId)}>Volver</button><button type="button" className="delete-modal__confirm" onClick={() => handleDeleteOrder(orderPendingDeletion)} disabled={Boolean(deletingId)}>{deletingId ? 'Anulando…' : 'Sí, anular pedido'}</button></div>
        </section>
      </div>}
      {(isCreateModalOpen || editingOrder) && <NewOrderModal key={editingOrder?.id ?? 'new'} order={editingOrder} onClose={() => { setIsCreateModalOpen(false); setEditingOrder(null) }} onSave={handleSaveOrder} saving={isSaving} error={createError} />}
    </main>
  )
}

export default OrdersPage
