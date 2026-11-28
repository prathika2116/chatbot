import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const DEMO = import.meta.env.VITE_DEMO_MODE === 'true'
const BASE_URL = import.meta.env.BASE_URL
const DEMO_PRODUCTS = [
  { id: 1, name: 'Vanilla Nuts Cake', description: 'Soft vanilla sponge layered with toasted nuts and a delicate buttercream finish. Baked fresh to order.', price: 650, imageUrl: `${BASE_URL}products/vanilla-nuts.svg`, available: true },
  { id: 2, name: 'Ragi Nut Brownie', description: 'Rich, fudgy chocolate brownie made without maida, with wholesome ragi and crunchy nuts.', price: 120, imageUrl: `${BASE_URL}products/ragi-brownie.svg`, available: true },
  { id: 3, name: 'Korean Cheese Bun', description: 'Pillowy golden bun with a warm, savory cheese center. Best enjoyed fresh from the oven.', price: 80, imageUrl: `${BASE_URL}products/cheese-bun.svg`, available: true }
]
const productImage = imageUrl => imageUrl ? (imageUrl.startsWith('/') ? `${BASE_URL}${imageUrl.slice(1)}` : imageUrl) : `${BASE_URL}products/vanilla-nuts.svg`
const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
const today = () => new Date().toLocaleDateString('en-CA')

async function call(path, options = {}, auth) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (auth) headers.Authorization = `Basic ${btoa(`${auth.username}:${auth.password}`)}`
  const response = await fetch(`${API}${path}`, { ...options, headers })
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('Login failed. Check your admin username and password.')
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail || body.message || `Request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

function App() {
  const [adminMode, setAdminMode] = useState(location.hash === '#admin')
  const [products, setProducts] = useState([])
  const [catalogError, setCatalogError] = useState('')
  const [cart, setCart] = useState({})
  const [selected, setSelected] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [fulfillment, setFulfillment] = useState('DELIVERY')
  const [placed, setPlaced] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const loadProducts = async () => {
    if (DEMO) { setProducts(DEMO_PRODUCTS); setCatalogError(''); return }
    try { setProducts(await call('/products')); setCatalogError('') }
    catch (e) { if (DEMO) { setProducts(DEMO_PRODUCTS); setCatalogError('') } else setCatalogError(e.message); }
  }
  useEffect(() => {
    loadProducts()
    const hash = () => setAdminMode(location.hash === '#admin')
    window.addEventListener('hashchange', hash)
    return () => window.removeEventListener('hashchange', hash)
  }, [])
  const cartItems = useMemo(() => Object.entries(cart).map(([id, quantity]) => ({ product: products.find(p => p.id === Number(id)), quantity })).filter(x => x.product), [cart, products])
  const count = cartItems.reduce((n, item) => n + item.quantity, 0)
  const total = cartItems.reduce((n, item) => n + item.product.price * item.quantity, 0)
  const add = product => { setCart(c => ({ ...c, [product.id]: (c[product.id] || 0) + 1 })); setNotice(`${product.name} added to your basket`); setTimeout(() => setNotice(''), 2200) }
  const change = (id, delta) => setCart(c => { const next = { ...c, [id]: (c[id] || 0) + delta }; if (next[id] <= 0) delete next[id]; return next })

  if (adminMode) return <Admin onBack={() => { location.hash = ''; setAdminMode(false) }} />

  async function placeOrder(event) {
    event.preventDefault(); setBusy(true)
    const form = new FormData(event.currentTarget)
    const payload = {
      customerName: form.get('name'), mobile: form.get('mobile'), address: form.get('address') || '',
      fulfillment: form.get('fulfillment'), preferredDate: form.get('date'),
      items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity }))
    }
    try {
      setPlaced(await call('/orders', { method: 'POST', body: JSON.stringify(payload) })); setCart({}); setCheckout(false); setCartOpen(false)
    } catch (e) { setNotice(e.message); setTimeout(() => setNotice(''), 5000) }
    finally { setBusy(false) }
  }

  return <div className="app-shell">
    <div className="announcement">A little something lovely, baked fresh for you <span>✿</span></div>
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Little Oven home"><span className="brand-mark">lo</span><span>LITTLE OVEN<small>HOME BAKED WITH LOVE</small></span></a>
      <nav><a href="#shop">The menu</a><a href="#story">Our little story</a><a href="mailto:hello@littleoven.example">Say hello</a></nav>
      <div className="header-actions">{!DEMO && <a className="admin-link" href="#admin">Bakery login</a>}<button className="basket-button" onClick={() => { setCartOpen(true); setCheckout(false) }} aria-label={`Open basket with ${count} items`}>Basket <span>{count}</span></button></div>
    </header>
    {DEMO && <div className="demo-banner">Interactive preview · ordering is disabled on this demo</div>}

    {placed ? <main className="confirmation page-width"><div className="success-seal">✓</div><p className="eyebrow">IT'S OFFICIAL</p><h1>Something lovely is on its way.</h1><p>Thank you, {placed.customer.name}. We've received your order and will be in touch shortly.</p><div className="confirmation-ticket"><span>Your order number</span><strong>{placed.orderCode}</strong><span>{placed.fulfillment === 'PICKUP' ? 'Pickup' : 'Delivery'} · {placed.preferredDate}</span><b>{money(placed.total)}</b></div><button className="button button-dark" onClick={() => setPlaced(null)}>Back to the bakery</button></main> : <>
      <section className="hero" id="top"><div className="hero-copy"><p className="eyebrow">A SMALL BATCH OF HAPPINESS</p><h1>Good things<br />come <em>from the oven.</em></h1><p>Thoughtful little bakes, made by hand in our home kitchen and shared with a whole lot of love.</p><a className="button button-dark" href="#shop">Find your favorite <span>↗</span></a><div className="hero-note"><span>✳</span><span>Made fresh in small batches<br /><b>Just for you</b></span></div></div><div className="hero-art"><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div><div className="hero-sun"></div><div className="hero-cake"><img src={BASE_URL+"products/vanilla-nuts.svg"} alt="Illustration of a vanilla nut cake" /></div><div className="hero-sticker">a little<br />extra love <span>♡</span></div><span className="hero-sparkle sparkle-a">✳</span><span className="hero-sparkle sparkle-b">✦</span></div><div className="hero-bottom">HANDMADE WITH HEART <span>·</span> FRESH FROM OUR OVEN <span>·</span> MADE FOR SHARING</div></section>
      <section className="shop-section page-width" id="shop"><div className="section-heading"><div><p className="eyebrow">THE GOOD STUFF</p><h2>A little menu of joy</h2></div><p>Three small-batch favorites, each made fresh with the good stuff.</p></div>
        {catalogError && <div className="api-message"><span>We couldn't reach the bakery menu just now. Check that the API and MySQL are running.</span><button onClick={loadProducts}>Try again</button><small>{catalogError}</small></div>}
        <div className="product-grid">{products.map((product, index) => <article className={`product-card card-${index + 1}`} key={product.id}><button className="product-image" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}><img src={productImage(product.imageUrl)} alt={product.name} /><span className="image-open">↗</span></button><div className="product-meta"><div><span className="product-kind">{['THE CELEBRATION ONE', 'A LITTLE BETTER BROWNIE', 'SAVORY & SOFT'][index % 3]}</span><h3>{product.name}</h3></div><strong>{money(product.price)}</strong></div><p className="product-description">{product.description}</p><div className="product-actions"><button className="text-button" onClick={() => setSelected(product)}>A closer look <span>↗</span></button><button className="add-button" onClick={() => add(product)}>Add to basket <span>＋</span></button></div></article>)}</div>
        {!catalogError && products.length === 0 && <p className="empty-menu">Our oven is warming up. The menu will be here in a moment.</p>}
      </section>
      <section className="promise-band" id="story"><span className="promise-flower">✿</span><p className="eyebrow">A NOTE FROM OUR KITCHEN</p><h2>Not made in a factory.<br /><em>Made with feeling.</em></h2><p>We believe the best bakes start with good ingredients, a warm oven, and nowhere else you'd rather be. Everything is made in little batches, right here at home.</p><div className="signature">With love, from our oven <span>♡</span></div></section>
      <footer className="site-footer"><a className="brand" href="#top"><span className="brand-mark">lo</span><span>LITTLE OVEN<small>HOME BAKED WITH LOVE</small></span></a><span>Small batches, big love. © {new Date().getFullYear()}</span>{!DEMO && <a href="#admin">Bakery admin ↗</a>}</footer>
    </>}

    {notice && <div className="toast" role="status">{notice}</div>}
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="product-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button><img src={productImage(selected.imageUrl)} alt={selected.name} /><div><p className="eyebrow">FRESH FROM OUR OVEN</p><h2>{selected.name}</h2><p>{selected.description}</p><strong>{money(selected.price)}</strong><button className="button button-dark" onClick={() => { add(selected); setSelected(null) }}>Add to your basket</button></div></div></div>}
    {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">YOUR LITTLE BASKET</p><h2>{checkout ? 'A few details' : 'The good stuff'}</h2></div><button className="modal-close" onClick={() => setCartOpen(false)}>×</button></div>
      {checkout ? <form className="checkout-form" onSubmit={placeOrder}><label>Your name<input name="name" required maxLength="120" autoComplete="name" /></label><label>Mobile number<input name="mobile" type="tel" required pattern="[+]?[0-9\s()\-]{7,20}" title="Enter a valid mobile number" autoComplete="tel" /></label><label>How would you like it?<select name="fulfillment" value={fulfillment} onChange={e => setFulfillment(e.target.value)}><option value="DELIVERY">Delivery</option><option value="PICKUP">Pickup</option></select></label>{fulfillment === 'DELIVERY' && <label className="address-label">Delivery address<textarea name="address" required maxLength="500" rows="3" autoComplete="street-address" /></label>}<label>Preferred date<input name="date" type="date" min={today()} defaultValue={today()} required /></label><div className="checkout-total"><span>Total · {count} {count === 1 ? 'item' : 'items'}</span><strong>{money(total)}</strong></div><button className="button button-dark full-button" disabled={busy}>{busy ? 'Sending your order…' : 'Place my order'}</button><p className="secure-note">No payment needed now. We'll confirm your order by phone.</p></form> : <>{cartItems.length === 0 ? <div className="empty-basket"><span>♡</span><h3>Your basket is taking a little nap.</h3><p>Add a fresh bake and we'll save it here.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Explore the menu</button></div> : <><div className="cart-list">{cartItems.map(({ product, quantity }) => <div className="cart-row" key={product.id}><img src={productImage(product.imageUrl)} alt=""/><div className="cart-row-info"><strong>{product.name}</strong><span>{money(product.price)} each</span><div className="quantity-control"><button onClick={() => change(product.id, -1)} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={() => change(product.id, 1)} aria-label="Increase quantity">＋</button></div></div><b>{money(product.price * quantity)}</b></div>)}</div><div className="cart-bottom"><div><span>Subtotal</span><strong>{money(total)}</strong></div><button className="button button-dark full-button" onClick={() => setCheckout(true)} disabled={DEMO}>{DEMO ? "Ordering unavailable in this demo" : "Continue to checkout"} <span>→</span></button><p>We'll confirm the details with you before baking.</p></div></>}</>}
    </aside></div>}
  </div>
}

function Admin({ onBack }) {
  const [auth, setAuth] = useState(null)
  const [loginError, setLoginError] = useState('')
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function refresh(credentials = auth) {
    if (!credentials) return
    try {
      const [o, p] = await Promise.all([call('/admin/orders', {}, credentials), call('/admin/products', {}, credentials)])
      setOrders(o); setProducts(p); setError('')
    } catch (e) { setError(e.message); if (/login failed/i.test(e.message)) setAuth(null) }
  }
  async function login(e) {
    e.preventDefault(); const data = new FormData(e.currentTarget)
    const credentials = { username: data.get('username'), password: data.get('password') }
    setBusy(true); setLoginError('')
    try { await Promise.all([call('/admin/orders', {}, credentials), call('/admin/products', {}, credentials)]); setAuth(credentials); refresh(credentials) }
    catch (err) { setLoginError(err.message) } finally { setBusy(false) }
  }
  async function updateStatus(id, status) {
    try { await call(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, auth); refresh() }
    catch (e) { setError(e.message) }
  }
  async function saveProduct(e) {
    e.preventDefault(); setBusy(true); const data = new FormData(e.currentTarget)
    const body = { name: data.get('name'), description: data.get('description'), price: Number(data.get('price')), imageUrl: data.get('imageUrl'), available: data.get('available') === 'on' }
    try { await call(editing.id ? `/admin/products/${editing.id}` : '/admin/products', { method: editing.id ? 'PUT' : 'POST', body: JSON.stringify(body) }, auth); setEditing(null); refresh() }
    catch (e2) { setError(e2.message) } finally { setBusy(false) }
  }
  return <div className="admin-page"><header className="admin-header"><a className="brand" href="#" onClick={e => { e.preventDefault(); onBack() }}><span className="brand-mark">lo</span><span>LITTLE OVEN<small>BAKERY ADMIN</small></span></a><button className="text-button" onClick={onBack}>← Back to the shop</button></header>
    {!auth ? <main className="login-card"><span className="login-icon">✿</span><p className="eyebrow">THE KITCHEN DOOR</p><h1>Welcome back.</h1><p>Sign in to keep an eye on the oven.</p><form onSubmit={login}><label>Username<input name="username" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{loginError && <p className="form-error">{loginError}</p>}<button className="button button-dark full-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form><small className="login-hint">Use the admin credentials configured for your API.</small></main> : <main className="admin-content"><div className="admin-title"><div><p className="eyebrow">YOUR LITTLE DASHBOARD</p><h1>Good morning, baker.</h1></div><button className="text-button" onClick={() => { setAuth(null); setOrders([]); setProducts([]) }}>Sign out</button></div>{error && <div className="admin-error">{error}<button onClick={() => refresh()}>Retry</button></div>}<div className="admin-tabs"><button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Orders <span>{orders.length}</span></button><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Menu <span>{products.length}</span></button></div>
      {tab === 'orders' ? <section className="admin-panel"><div className="panel-heading"><div><h2>Orders from your lovely customers</h2><p>Update a status as each order makes its way through the kitchen.</p></div><button className="text-button" onClick={() => refresh()}>↻ Refresh</button></div>{orders.length === 0 ? <div className="admin-empty">No orders just yet. They'll show up here when someone places one.</div> : <div className="orders-table">{orders.map(order => <details className="order-card" key={order.id}><summary><div><strong>{order.customer.name}</strong><span>{order.orderCode} · {new Date(order.createdAt).toLocaleDateString()}</span></div><div className="order-summary-end"><b>{money(order.total)}</b><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status.toLowerCase()}</span></div></summary><div className="order-details"><div className="order-customer"><span>{order.customer.mobile}</span><span>{order.fulfillment.toLowerCase()} · {order.preferredDate}</span>{order.customer.address && <span>{order.customer.address}</span>}</div><ul>{order.items.map((item, i) => <li key={i}>{item.quantity} × {item.productName} <span>{money(item.lineTotal)}</span></li>)}</ul><label className="status-select">Update status<select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>{['PENDING', 'CONFIRMED', 'PREPARING', 'COMPLETED', 'CANCELLED'].map(s => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}</select></label></div></details>)}</div>}</section> : <section className="admin-panel"><div className="panel-heading"><div><h2>What's coming out of the oven</h2><p>Edit the menu, update prices, or pause an item when you need to.</p></div><button className="button button-dark" onClick={() => setEditing({ name: '', description: '', price: '', imageUrl: '', available: true })}>＋ Add a bake</button></div>{editing && <form className="product-edit-form" onSubmit={saveProduct}><h3>{editing.id ? 'Edit this bake' : 'Add a new bake'}</h3><label>Name<input name="name" defaultValue={editing.name} required maxLength="120" /></label><label>Description<textarea name="description" defaultValue={editing.description} required maxLength="2000" rows="3" /></label><label>Price in rupees<input name="price" type="number" min="0.01" step="0.01" defaultValue={editing.price} required /></label><label>Image URL or path<input name="imageUrl" defaultValue={editing.imageUrl} maxLength="500" placeholder="/products/my-bake.svg" /></label><label className="checkbox-label"><input type="checkbox" name="available" defaultChecked={editing.available} /> Available to order</label><div className="edit-actions"><button type="button" className="text-button" onClick={() => setEditing(null)}>Cancel</button><button className="button button-dark" disabled={busy}>Save bake</button></div></form>}<div className="menu-admin-list">{products.map(p => <div className="menu-admin-row" key={p.id}><img src={p.imageUrl || '/products/vanilla-nuts.svg'} alt=""/><div><strong>{p.name}</strong><span>{money(p.price)} · <i className={p.available ? 'available' : 'unavailable'}>{p.available ? 'Available' : 'Paused'}</i></span></div><button className="text-button" onClick={() => setEditing(p)}>Edit ↗</button></div>)}</div></section>}
    </main>}
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
