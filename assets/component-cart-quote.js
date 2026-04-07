/**
 * Cart Quote Form Web Component
 * Handles the slide-out cart quote panel and serializes cart data into the form.
 */
if (!customElements.get('cart-quote-form')) {
  class CartQuoteForm extends HTMLElement {
    constructor() {
      super();
      this.closeButtons = this.querySelectorAll('[data-cart-quote-close]');
      this.cartDataField = this.querySelector('#CartQuoteData');
    }

    connectedCallback() {
      this.closeButtons.forEach((btn) => {
        btn.addEventListener('click', this.close.bind(this));
      });

      this.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });

      // Serialize cart data when form opens
      const form = this.querySelector('form');
      if (form) {
        form.addEventListener('submit', () => {
          this.serializeCartData();
        });
      }
    }

    open() {
      this.serializeCartData();
      this.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
      const firstInput = this.querySelector('input:not([type="hidden"])');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 300);
      }
    }

    close() {
      this.removeAttribute('open');
      document.body.style.overflow = '';
    }

    serializeCartData() {
      if (!this.cartDataField) return;

      // Fetch fresh cart data
      fetch('/cart.json')
        .then((res) => res.json())
        .then((cart) => {
          let cartText = '';
          cart.items.forEach((item, i) => {
            cartText += `${i + 1}. ${item.title}`;
            if (item.variant_title && item.variant_title !== 'Default Title') {
              cartText += ` (${item.variant_title})`;
            }
            if (item.sku) {
              cartText += ` [SKU: ${item.sku}]`;
            }
            cartText += ` | Qty: ${item.quantity}`;
            cartText += ` | Unit: ${this.formatMoney(item.price)}`;
            cartText += ` | Line Total: ${this.formatMoney(item.final_line_price)}`;
            cartText += '\n';
          });
          cartText += `\nCart Total: ${this.formatMoney(cart.total_price)}`;
          cartText += `\nTotal Items: ${cart.item_count}`;

          this.cartDataField.value = cartText;
        })
        .catch((err) => {
          console.error('Failed to serialize cart:', err);
        });
    }

    formatMoney(cents) {
      return '$' + (cents / 100).toFixed(2);
    }
  }

  customElements.define('cart-quote-form', CartQuoteForm);
}

/**
 * Initialize cart quote trigger buttons
 */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-cart-quote-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const quoteForm = document.getElementById('CartQuoteForm');
      if (quoteForm) quoteForm.open();
    });
  });
});
