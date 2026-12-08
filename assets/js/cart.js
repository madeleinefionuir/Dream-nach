/* Mad Shopiee - assets/js/cart.js
 * Static-site cart (GitHub Pages). Works with data/products.json.
 * One-of-a-kind items: each product can be in the cart once.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. SETTINGS - fill these in
   * ------------------------------------------------------------------ */
  const CONFIG = {
    currencyCode: 'EUR',
    currencySymbol: '€',
    productsUrl: 'data/products.json', // relative to the page (cart.html, shop.html ...)
    storageKey: 'madshopiee_cart_v1',

    // Shipping zones: set your real prices
    shipping: [
      { id: 'ie',    label: 'Ireland',   price: 0 },
      { id: 'eu',    label: 'Europe',    price: 0 },
      { id: 'world', label: 'Worldwide', price: 0 },
    ],

    // Payment option 1: PayPal (also takes debit/credit cards without a PayPal account)
    // Get a client ID at developer.paypal.com > Apps & Credentials > Live
    paypalClientId: '',

    // Payment option 2: bank transfer / Revolut (manual, order confirmed when money arrives)
    shopEmail: '', // where order requests are sent
    bank: {
      accountName: '',
      iban: '',
      bic: '',
      revolutTag: '', // e.g. @madshopiee
    },

    // Payment option 3: Stripe Payment Links (card, Apple Pay, Google Pay)
    // Add "stripeLink": "https://buy.stripe.com/..." to a product in products.json
  };

  /* ------------------------------------------------------------------ *
   * 2. HELPERS
   * ------------------------------------------------------------------ */
  const money = (n) =>
    CONFIG.currencySymbol + (Number.isInteger(n) ? String(n) : n.toFixed(2));

  // GitHub Pages project sites live under /Mad_Shopiee/, so "/assets/x.jpg" breaks.
  const fixPath = (s) => (/^(https?:)?\/\//.test(s) ? s : String(s || '').replace(/^\/+/, ''));

  function el(tag, props = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => c && node.append(c));
    return node;
  }

  /* ------------------------------------------------------------------ *
   * 3. PRODUCTS
   * ------------------------------------------------------------------ */
  let productsPromise;
  function getProducts() {
    productsPromise ??= fetch(CONFIG.productsUrl, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error('Could not load ' + CONFIG.productsUrl + ' (' + r.status + ')');
        return r.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.products || [];
        return list.map((p) => ({
          id: String(p.id ?? p.slug ?? p.sku ?? p.name),
          name: p.name ?? p.title ?? 'Item',
          price: Number(p.price) || 0,
          image: fixPath((Array.isArray(p.images) ? p.images[0] : p.image) || ''),
          sold: p.sold === true || p.available === false || p.inStock === false,
          size: p.size || '',
          stripeLink: p.stripeLink || '',
        }));
      });
    return productsPromise;
  }

  /* ------------------------------------------------------------------ *
   * 4. CART STORAGE (list of product ids in localStorage)
   * ------------------------------------------------------------------ */
  function readIds() {
    try {
      const ids = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '[]');
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch {
      return [];
    }
  }

  function writeIds(ids) {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify([...new Set(ids)]));
    } catch {
      /* storage blocked: cart lasts for this page only */
    }
    updateBadge();
  }

  function updateBadge() {
    const n = readIds().length;
    document.querySelectorAll('[data-cart-count]').forEach((b) => {
      b.textContent = n ? String(n) : '';
      b.hidden = !n;
    });
  }

  async function add(id) {
    id = String(id);
    const products = await getProducts();
    const product = products.find((p) => p.id === id);
    if (!product) return { ok: false, reason: 'missing' };
    if (product.sold) return { ok: false, reason: 'sold' };
    const ids = readIds();
    if (ids.includes(id)) return { ok: true, already: true };
    writeIds([...ids, id]);
    return { ok: true };
  }

  function remove(id) {
    writeIds(readIds().filter((x) => x !== String(id)));
  }

  function clear() {
    writeIds([]);
  }

  /* ------------------------------------------------------------------ *
   * 5. ADD-TO-CART BUTTONS (any page)
   *    <button data-add-to-cart data-id="p1">Add to cart</button>
   *    On product.html the id is also read from ?id=p1 if data-id is missing.
   * ------------------------------------------------------------------ */
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.id || new URLSearchParams(location.search).get('id');
    if (!id) return;
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    try {
      const res = await add(id);
      btn.textContent = res.ok
        ? res.already ? 'Already in your cart' : 'Added to your cart'
        : res.reason === 'sold' ? 'Sold' : 'Not available';
    } catch {
      btn.textContent = 'Something went wrong';
    }
    setTimeout(() => (btn.textContent = original), 2000);
  });

  /* ------------------------------------------------------------------ *
   * 6. CART PAGE (needs <div id="cart"></div> on cart.html)
   * ------------------------------------------------------------------ */
  const state = { shipping: CONFIG.shipping[0].id, notice: '' };

  async function renderCart() {
    const root = document.getElementById('cart');
    if (!root) return;

    let products;
    try {
      products = await getProducts();
    } catch (err) {
      root.replaceChildren(el('p', { class: 'cart-error', text: 'The cart could not load. Please refresh the page.' }));
      console.error(err);
      return;
    }

    // Drop items that were removed from the shop or sold in the meantime
    const ids = readIds();
    const items = ids.map((id) => products.find((p) => p.id === id)).filter((p) => p && !p.sold);
    if (items.length !== ids.length) {
      state.notice = 'Some items in your cart were sold or are no longer available, so we removed them.';
      writeIds(items.map((p) => p.id));
    }

    root.replaceChildren();

    if (state.notice) root.append(el('p', { class: 'cart-notice', role: 'status', text: state.notice }));

    if (!items.length) {
      root.append(
        el('p', { class: 'cart-empty', text: 'Your cart is empty.' }),
        el('a', { class: 'cart-btn', href: 'shop.html', text: 'Back to the shop' })
      );
      return;
    }

    // Items
    const list = el('ul', { class: 'cart-items' });
    items.forEach((p) => {
      list.append(
        el('li', { class: 'cart-item' },
          p.image ? el('img', { src: p.image, alt: p.name, width: 80, height: 100 }) : el('div', { class: 'cart-noimg' }),
          el('div', { class: 'cart-info' },
            el('a', { href: 'product.html?id=' + encodeURIComponent(p.id), text: p.name }),
            p.size ? el('span', { class: 'cart-meta', text: 'Size ' + p.size }) : null,
            el('span', { class: 'cart-meta', text: 'One of a kind' })
          ),
          el('span', { class: 'cart-price', text: money(p.price) }),
          el('button', {
            class: 'cart-remove', type: 'button', 'aria-label': 'Remove ' + p.name, text: 'Remove',
            onclick: () => { state.notice = ''; remove(p.id); renderCart(); },
          })
        )
      );
    });
    root.append(list);

    // Shipping + totals
    const zone = CONFIG.shipping.find((z) => z.id === state.shipping) || CONFIG.shipping[0];
    const subtotal = items.reduce((s, p) => s + p.price, 0);
    const total = subtotal + zone.price;

    const select = el('select', {
      id: 'ship-zone',
      onchange: (e) => { state.shipping = e.target.value; renderCart(); },
    }, CONFIG.shipping.map((z) =>
      el('option', { value: z.id, selected: z.id === zone.id, text: z.label + ' (' + (z.price ? money(z.price) : 'free') + ')' })
    ));

    root.append(
      el('div', { class: 'cart-summary' },
        el('label', { for: 'ship-zone', text: 'Deliver to' }),
        select,
        el('p', {}, 'Items ', el('strong', { text: money(subtotal) })),
        el('p', {}, 'Shipping ', el('strong', { text: zone.price ? money(zone.price) : 'Free' })),
        el('p', { class: 'cart-total' }, 'Total ', el('strong', { text: money(total) }))
      )
    );

    root.append(renderPayments(items, zone, total));
  }

  /* ------------------------------------------------------------------ *
   * 7. PAYMENT OPTIONS
   * ------------------------------------------------------------------ */
  function renderPayments(items, zone, total) {
    const wrap = el('section', { class: 'cart-pay' }, el('h2', { text: 'Pay' }));
    let anyMethod = false;

    // --- PayPal / card ---
    if (CONFIG.paypalClientId) {
      anyMethod = true;
      const box = el('div', { class: 'pay-method' },
        el('h3', { text: 'PayPal or card' }),
        el('div', { id: 'paypal-buttons' })
      );
      wrap.append(box);
      mountPayPal(box.querySelector('#paypal-buttons'), items, zone, total);
    }

    // --- Stripe Payment Links (per product) ---
    const linked = items.filter((p) => p.stripeLink);
    if (linked.length) {
      anyMethod = true;
      const box = el('div', { class: 'pay-method' }, el('h3', { text: 'Card, Apple Pay, Google Pay' }));
      if (linked.length === items.length && items.length === 1) {
        box.append(el('a', { class: 'cart-btn', href: linked[0].stripeLink, text: 'Pay ' + money(total) + ' by card' }));
      } else {
        box.append(el('p', { class: 'cart-meta', text: 'Each item is paid for separately by card:' }));
        linked.forEach((p) =>
          box.append(el('a', { class: 'cart-btn', href: p.stripeLink, text: 'Pay for ' + p.name + ' (' + money(p.price) + ')' }))
        );
      }
      wrap.append(box);
    }

    // --- Bank transfer / Revolut ---
    const b = CONFIG.bank;
    if (b.iban || b.revolutTag) {
      anyMethod = true;
      const ref = 'MS-' + Date.now().toString(36).toUpperCase();
      const details = el('div', { class: 'bank-details', hidden: true });
      const rows = [
        ['Account name', b.accountName],
        ['IBAN', b.iban],
        ['BIC', b.bic],
        ['Revolut', b.revolutTag],
        ['Amount', money(total)],
        ['Reference', ref],
      ].filter(([, v]) => v);
      details.append(el('dl', {}, rows.map(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })]).flat()));
      details.append(el('p', { class: 'cart-meta', text: 'Your items are held for you once we have your order request. We post as soon as the payment arrives.' }));

      if (CONFIG.shopEmail) {
        const lines = [
          'Order ' + ref,
          '',
          ...items.map((p) => '- ' + p.name + ' (' + money(p.price) + ')'),
          '',
          'Shipping: ' + zone.label + ' (' + (zone.price ? money(zone.price) : 'free') + ')',
          'Total: ' + money(total),
          '',
          'Name:',
          'Delivery address:',
        ];
        details.append(el('a', {
          class: 'cart-btn',
          href: 'mailto:' + CONFIG.shopEmail + '?subject=' + encodeURIComponent('Order ' + ref) + '&body=' + encodeURIComponent(lines.join('\n')),
          text: 'Email my order and address',
        }));
      }

      const toggle = el('button', {
        class: 'cart-btn', type: 'button', 'aria-expanded': 'false',
        text: 'Pay by bank transfer or Revolut',
        onclick: () => {
          details.hidden = !details.hidden;
          toggle.setAttribute('aria-expanded', String(!details.hidden));
        },
      });
      wrap.append(el('div', { class: 'pay-method' }, el('h3', { text: 'Bank transfer or Revolut' }), toggle, details));
    }

    if (!anyMethod) {
      wrap.append(el('p', { class: 'cart-notice', text: 'Payments are not set up yet. Add a PayPal client ID, bank details or Stripe links in cart.js.' }));
    }
    return wrap;
  }

  let paypalPromise;
  function loadPayPal() {
    paypalPromise ??= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(CONFIG.paypalClientId) +
        '&currency=' + CONFIG.currencyCode + '&intent=capture';
      s.onload = () => resolve(window.paypal);
      s.onerror = () => reject(new Error('PayPal could not be loaded'));
      document.head.append(s);
    });
    return paypalPromise;
  }

  async function mountPayPal(container, items, zone, total) {
    try {
      const paypal = await loadPayPal();
      const fmt = (n) => n.toFixed(2);
      const subtotal = items.reduce((s, p) => s + p.price, 0);
      paypal.Buttons({
        style: { layout: 'vertical', shape: 'rect' },
        createOrder: (data, actions) =>
          actions.order.create({
            purchase_units: [{
              description: 'Mad Shopiee order',
              amount: {
                currency_code: CONFIG.currencyCode,
                value: fmt(total),
                breakdown: {
                  item_total: { currency_code: CONFIG.currencyCode, value: fmt(subtotal) },
                  shipping: { currency_code: CONFIG.currencyCode, value: fmt(zone.price) },
                },
              },
              items: items.map((p) => ({
                name: p.name.slice(0, 120),
                sku: p.id.slice(0, 120),
                quantity: '1',
                unit_amount: { currency_code: CONFIG.currencyCode, value: fmt(p.price) },
              })),
            }],
          }),
        onApprove: async (data, actions) => {
          const order = await actions.order.capture();
          clear();
          const root = document.getElementById('cart');
          root.replaceChildren(
            el('h2', { text: 'Thank you' }),
            el('p', { text: 'Your payment went through. Order ' + order.id + '. You will get a PayPal receipt by email and we will post your items soon.' }),
            el('a', { class: 'cart-btn', href: 'shop.html', text: 'Back to the shop' })
          );
        },
        onError: (err) => {
          console.error(err);
          container.append(el('p', { class: 'cart-error', text: 'The payment did not go through. You have not been charged. Please try again.' }));
        },
      }).render(container);
    } catch (err) {
      console.error(err);
      container.append(el('p', { class: 'cart-error', text: 'PayPal could not load. Please refresh or choose another option.' }));
    }
  }

  /* ------------------------------------------------------------------ *
   * 8. START
   * ------------------------------------------------------------------ */
  window.MadCart = { add, remove, clear };
  window.addEventListener('storage', () => { updateBadge(); renderCart(); });

  const start = () => { updateBadge(); renderCart(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
