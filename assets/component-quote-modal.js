/**
 * Quote Modal Web Component
 * Handles opening/closing the per-product RFQ modal and syncing variant data.
 */
if (!customElements.get('quote-modal')) {
  class QuoteModal extends HTMLElement {
    constructor() {
      super();
      this.overlay = this.querySelector('[data-quote-modal-close]');
      this.closeButtons = this.querySelectorAll('[data-quote-modal-close]');
      this.variantField = this.querySelector('[data-quote-variant-field]');
      this.skuField = this.querySelector('[data-quote-sku-field]');
      this.priceField = this.querySelector('[data-quote-price-field]');
    }

    connectedCallback() {
      this.closeButtons.forEach((btn) => {
        btn.addEventListener('click', this.close.bind(this));
      });

      this.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });

      // Listen for variant changes on the product page
      document.addEventListener('variant:changed', this.onVariantChange.bind(this));
    }

    open() {
      this.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
      // Focus the first input
      const firstInput = this.querySelector('input:not([type="hidden"])');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 300);
      }
    }

    close() {
      this.removeAttribute('open');
      document.body.style.overflow = '';
    }

    onVariantChange(event) {
      const variant = event.detail;
      if (!variant) return;

      if (this.variantField) {
        this.variantField.value = variant.title || '';
      }
      if (this.skuField) {
        this.skuField.value = variant.sku || '';
      }
      if (this.priceField && variant.price) {
        this.priceField.value = (variant.price / 100).toFixed(2);
      }

      // Update SKU display
      const skuDisplay = this.querySelector('[data-quote-sku]');
      if (skuDisplay) {
        skuDisplay.textContent = variant.sku ? `SKU: ${variant.sku}` : '';
      }
    }
  }

  customElements.define('quote-modal', QuoteModal);
}

/**
 * Initialize quote buttons — attach click listeners to open the modal
 */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-quote-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = trigger.dataset.productId;
      const modal = document.getElementById(`QuoteModal-${productId}`);
      if (modal) modal.open();
    });
  });
});
