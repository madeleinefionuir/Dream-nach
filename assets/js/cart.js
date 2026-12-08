/* Mad Shopiee - cart styles. Add to your stylesheet or link as assets/css/cart.css */
:root {
  --cart-ink: #1a1a1a;
  --cart-paper: #f1efe9;
  --cart-line: rgba(241, 239, 233, 0.35);
}

#cart { max-width: 760px; padding: 1rem; color: var(--cart-paper); }

.cart-items { list-style: none; margin: 0 0 1.5rem; padding: 0; }
.cart-item {
  display: grid;
  grid-template-columns: 80px 1fr auto auto;
  gap: 1rem;
  align-items: center;
  background: var(--cart-paper);
  color: var(--cart-ink);
  padding: 0.75rem;
  margin-bottom: 0.5rem;
}
.cart-item img, .cart-noimg { width: 80px; height: 100px; object-fit: cover; background: #ddd; }
.cart-info { display: flex; flex-direction: column; gap: 0.25rem; }
.cart-info a { color: inherit; }
.cart-meta { font-size: 0.8rem; opacity: 0.7; }
.cart-price { font-weight: 700; }

.cart-remove {
  background: none; border: 1px solid currentColor; color: inherit;
  padding: 0.35rem 0.6rem; font: inherit; cursor: pointer;
}

.cart-summary { border-top: 1px solid var(--cart-line); padding-top: 1rem; margin-bottom: 2rem; }
.cart-summary select {
  display: block; margin: 0.25rem 0 1rem; padding: 0.5rem;
  font: inherit; background: var(--cart-paper); color: var(--cart-ink); border: 0;
}
.cart-summary p { display: flex; justify-content: space-between; margin: 0.25rem 0; }
.cart-total { font-size: 1.4rem; border-top: 1px solid var(--cart-line); padding-top: 0.5rem; }

.cart-pay h2 { font-family: 'Barlow Condensed', sans-serif; font-size: 2rem; margin: 0 0 1rem; }
.pay-method { border: 1px solid var(--cart-line); padding: 1rem; margin-bottom: 1rem; }
.pay-method h3 { margin: 0 0 0.75rem; font-size: 1rem; }

.cart-btn {
  display: inline-block; margin: 0 0.5rem 0.5rem 0; padding: 0.7rem 1.1rem;
  background: var(--cart-paper); color: var(--cart-ink);
  border: 0; font: inherit; text-decoration: none; cursor: pointer;
}
.cart-btn:hover { background: #fff; }
.cart-btn:focus-visible, .cart-remove:focus-visible, .cart-summary select:focus-visible {
  outline: 3px solid #4da3ff; outline-offset: 2px;
}

.bank-details dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.25rem 1rem; margin: 1rem 0; }
.bank-details dt { opacity: 0.7; }
.bank-details dd { margin: 0; word-break: break-all; }

.cart-notice { border-left: 3px solid var(--cart-paper); padding-left: 0.75rem; }
.cart-error { color: #ff8a80; }

@media (max-width: 560px) {
  .cart-item { grid-template-columns: 64px 1fr; }
  .cart-item img, .cart-noimg { width: 64px; height: 80px; }
  .cart-price, .cart-remove { grid-column: 2; justify-self: start; }
}
