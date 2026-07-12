/* ═══════════════════════════════════════════════════
   PRIX CHOC TOUFIK & HAMZA — MAIN APPLICATION JS
   GSAP, 3D Tilt, Cart System, Checkout, etc.
   ═══════════════════════════════════════════════════ */

; (function () {
    'use strict';

    // ── CONFIG ──
    const CONFIG = {
        whatsappNumber: '213772810956',
        storeName: 'Prix Choc Toufik & Hamza',
        storeLocation: 'Béni Saf, Algérie',
        productsPerPage: 8,
        sliderAutoplay: true,
        sliderInterval: 5000,
        deliveryFee: 600,
        freeDeliveryMin: 5000,
    };

    // ── STATE ──
    const state = {
        products: [],
        filteredProducts: [],
        cart: [],
        currentFilter: 'all',
        currentPage: 1,
        lastScroll: 0,
        isLoaded: false,
        isSiteRevealed: false,
        selectedModalSize: null,
        deliveryFee: 0,
    };

    // ═══════════════════════════════════════
    //  CART SYSTEM — localStorage persistence
    // ═══════════════════════════════════════

    function loadCart() {
        try {
            const saved = localStorage.getItem('prixchoc_cart');
            if (saved) state.cart = JSON.parse(saved);
        } catch (e) { state.cart = []; }
    }

    function saveCart() {
        try { localStorage.setItem('prixchoc_cart', JSON.stringify(state.cart)); } catch (e) { }
    }

    function addToCart(productId, size) {
        const product = state.products.find(p => p.id === productId);
        if (!product) return;

        if (!size && product.sizes.length > 0) {
            // Open modal so user can select size
            openModal(productId);
            showToast('⚠️ Veuillez choisir une taille', 'warning');
            return;
        }

        const existingIndex = state.cart.findIndex(item => item.productId === productId && item.size === size);

        if (existingIndex > -1) {
            state.cart[existingIndex].qty += 1;
        } else {
            state.cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                oldPrice: product.oldPrice,
                image: product.image,
                category: product.category,
                size: size || '',
                qty: 1,
            });
        }

        saveCart();
        updateCartUI();
        showToast(`✅ ${product.name} ajouté au panier !`);
        animateCartIcon();
    }

    function removeFromCart(index) {
        state.cart.splice(index, 1);
        saveCart();
        updateCartUI();
        renderCartSidebar();
        renderCheckoutProducts();
    }

    function updateCartQty(index, delta) {
        if (!state.cart[index]) return;
        state.cart[index].qty += delta;
        if (state.cart[index].qty <= 0) {
            removeFromCart(index);
            return;
        }
        saveCart();
        updateCartUI();
        renderCartSidebar();
        renderCheckoutProducts();
    }

    function getCartTotal() {
        return state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    }

    function getCartCount() {
        return state.cart.reduce((sum, item) => sum + item.qty, 0);
    }

    function clearCart() {
        state.cart = [];
        saveCart();
        updateCartUI();
        renderCartSidebar();
    }

    function updateCartUI() {
        const count = getCartCount();
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = count;
            el.classList.toggle('show', count > 0);
        });
    }

    function animateCartIcon() {
        document.querySelectorAll('.cart-toggle').forEach(btn => {
            btn.classList.add('cart-bounce');
            setTimeout(() => btn.classList.remove('cart-bounce'), 600);
        });
    }

    // ═══════════════ TOAST NOTIFICATIONS ═══════════════
    function showToast(message, type = 'success') {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // ═══════════════ CART SIDEBAR ═══════════════
    function openCartSidebar() {
        renderCartSidebar();
        document.getElementById('cartSidebar').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCartSidebar() {
        document.getElementById('cartSidebar').classList.remove('active');
        document.body.style.overflow = '';
    }

    function renderCartSidebar() {
        const body = document.getElementById('cartSidebarBody');
        const footer = document.getElementById('cartSidebarFooter');
        if (!body) return;

        if (state.cart.length === 0) {
            body.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-bag"></i>
                    <h4>Votre panier est vide</h4>
                    <p>Ajoutez des produits pour commencer</p>
                </div>
            `;
            if (footer) footer.innerHTML = '';
            return;
        }

        body.innerHTML = state.cart.map((item, i) => `
            <div class="cart-item" data-index="${i}">
                <div class="cart-item-img">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <p class="cart-item-cat">${getCategoryLabel(item.category)}</p>
                    <h4 class="cart-item-name">${item.name}</h4>
                    ${item.size ? `<span class="cart-item-size">Taille: ${item.size}</span>` : ''}
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="window.app.updateCartQty(${i}, -1)"><i class="fas fa-minus"></i></button>
                        <span>${item.qty}</span>
                        <button class="qty-btn" onclick="window.app.updateCartQty(${i}, 1)"><i class="fas fa-plus"></i></button>
                    </div>
                </div>
                <button class="cart-item-remove" onclick="window.app.removeFromCart(${i})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');

        const total = getCartTotal();
        const delivery = total >= CONFIG.freeDeliveryMin ? 0 : CONFIG.deliveryFee;

        if (footer) {
            footer.innerHTML = `
                <div class="cart-summary">
                    <div class="cart-summary-row">
                        <span>Sous-total</span>
                        <span>${formatPrice(total)}</span>
                    </div>
                    <div class="cart-summary-row">
                        <span>Livraison</span>
                        <span class="${delivery === 0 ? 'gold' : ''}">${delivery === 0 ? 'GRATUITE' : formatPrice(delivery)}</span>
                    </div>
                    ${total < CONFIG.freeDeliveryMin ? `<p class="cart-free-delivery-hint">🚚 Plus que <strong>${formatPrice(CONFIG.freeDeliveryMin - total)}</strong> pour la livraison gratuite !</p>` : ''}
                    <div class="cart-summary-row cart-total-row">
                        <span>Total</span>
                        <span>${formatPrice(total + delivery)}</span>
                    </div>
                </div>
                <button class="btn btn-primary btn-full" onclick="window.app.openCheckout()">
                    <i class="fas fa-credit-card"></i>
                    <span>Passer la commande</span>
                </button>
                <button class="btn btn-outline btn-full" onclick="window.app.closeCartSidebar()" style="margin-top:8px;">
                    <span>Continuer les achats</span>
                </button>
            `;
        }
    }

    // ═══════════════ CHECKOUT PAGE ═══════════════
    function openCheckout() {
        if (state.cart.length === 0) {
            showToast('⚠️ Votre panier est vide', 'warning');
            return;
        }
        closeCartSidebar();
        closeModal();
        renderCheckoutProducts();
        populateWilayas();
        document.getElementById('checkoutModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCheckout() {
        document.getElementById('checkoutModal').classList.remove('active');
        document.body.style.overflow = '';
    }

    function renderCheckoutProducts() {
        const container = document.getElementById('checkoutProducts');
        if (!container) return;

        container.innerHTML = state.cart.map((item, i) => `
            <div class="checkout-product">
                <div class="checkout-product-img">
                    <img src="${item.image}" alt="${item.name}">
                    <span class="checkout-product-qty-badge">${item.qty}</span>
                </div>
                <div class="checkout-product-info">
                    <h4>${item.name}</h4>
                    ${item.size ? `<span class="checkout-product-size">Taille: ${item.size}</span>` : ''}
                    <div class="checkout-product-price">${formatPrice(item.price * item.qty)}</div>
                </div>
                <button class="checkout-product-remove" onclick="window.app.removeFromCart(${i})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');

        // Update summary
        const total = getCartTotal();
        const delivery = getSelectedDeliveryFee('checkout');
        const summaryEl = document.getElementById('checkoutSummary');
        if (summaryEl) {
            summaryEl.innerHTML = `
                <div class="cart-summary-row">
                    <span>Sous-total (${getCartCount()} article${getCartCount() > 1 ? 's' : ''})</span>
                    <span>${formatPrice(total)}</span>
                </div>
                <div class="cart-summary-row">
                    <span>Livraison</span>
                    <span class="${delivery === 0 ? 'gold' : ''}">${delivery === 0 ? 'À calculer' : formatPrice(delivery)}</span>
                </div>
                <div class="cart-summary-row cart-total-row gold">
                    <span>Total à payer</span>
                    <span>${formatPrice(total + delivery)}</span>
                </div>
            `;
        }

        // If cart is empty close checkout
        if (state.cart.length === 0) {
            closeCheckout();
            showToast('Votre panier est vide', 'warning');
        }
    }

    function populateWilayas() {
        const selects = document.querySelectorAll('.dynamic-wilaya');
        if (selects.length === 0 || typeof ALGERIA_WILAYAS === 'undefined') return;

        selects.forEach(select => {
            if (select.options.length > 1) return;
            Object.keys(ALGERIA_WILAYAS).forEach(w => {
                const opt = document.createElement('option');
                opt.value = w;
                opt.textContent = w;
                select.appendChild(opt);
            });

            select.addEventListener('change', (e) => {
                const formId = select.id.startsWith('order') ? 'order' : 'checkout';
                updateCommunes(formId);
                updateDeliveryFeeUI(formId);
            });
        });

        // Listen for delivery type changes too
        document.querySelectorAll('input[name$="DeliveryType"]').forEach(input => {
            input.addEventListener('change', () => {
                const formId = input.name.startsWith('order') ? 'order' : 'checkout';
                updateDeliveryFeeUI(formId);
            });
        });
    }

    function updateCommunes(formId) {
        const wilayaSelect = document.getElementById(formId === 'order' ? 'orderWilaya' : 'checkoutWilaya');
        const communeSelect = document.getElementById(formId === 'order' ? 'orderCommune' : 'checkoutCommune');
        if (!wilayaSelect || !communeSelect) return;

        communeSelect.innerHTML = '<option value="">Sélectionner une commune</option>';

        const selectedWilaya = wilayaSelect.value;
        if (!selectedWilaya || typeof ALGERIA_WILAYAS === 'undefined') return;

        const communes = ALGERIA_WILAYAS[selectedWilaya] || [];
        communes.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = c;
            communeSelect.appendChild(opt);
        });
    }

    function getSelectedDeliveryFee(formId) {
        const wilayaSelect = document.getElementById(formId === 'order' ? 'orderWilaya' : 'checkoutWilaya');
        const typeInput = document.querySelector(`input[name="${formId}DeliveryType"]:checked`);

        if (!wilayaSelect || !wilayaSelect.value || !typeInput || typeof DELIVERY_PRICES === 'undefined') return 0;

        const wilaya = wilayaSelect.value;
        const type = typeInput.value; // 'home' or 'office'

        return (DELIVERY_PRICES[wilaya] && DELIVERY_PRICES[wilaya][type]) || 0;
    }

    function updateDeliveryFeeUI(formId) {
        const fee = getSelectedDeliveryFee(formId);

        if (formId === 'order') {
            const summary = document.getElementById('orderDeliverySummary');
            if (summary) {
                summary.style.display = fee > 0 ? 'block' : 'none';
                summary.querySelector('.fee-value').textContent = formatPrice(fee);
            }
        } else {
            renderCheckoutProducts(); // This will rebuild the summary with the correct fee
        }
    }

    function initCheckoutForm() {
        const wilayaSelect = document.getElementById('checkoutWilaya');
        if (wilayaSelect) {
            wilayaSelect.addEventListener('change', updateCommunes);
        }

        const form = document.getElementById('checkoutForm');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nom = document.getElementById('checkoutNom').value.trim();
            const prenom = document.getElementById('checkoutPrenom').value.trim();
            const phone = document.getElementById('checkoutPhone').value.trim();
            const wilaya = document.getElementById('checkoutWilaya').value;
            const commune = document.getElementById('checkoutCommune').value;
            const adresse = document.getElementById('checkoutAdresse').value.trim();
            const note = document.getElementById('checkoutNote').value.trim();

            if (!nom || !prenom || !phone || !wilaya || !commune) {
                showToast('⚠️ Veuillez remplir tous les champs obligatoires', 'warning');
                return;
            }

            // Build products summary
            const productsList = state.cart.map(item =>
                `📦 ${item.name} | Taille: ${item.size || 'N/A'} | Qté: ${item.qty} | ${formatPrice(item.price * item.qty)}`
            ).join('\n');

            const total = getCartTotal();
            const delivery = getSelectedDeliveryFee('checkout');
            const typeInput = document.querySelector('input[name="checkoutDeliveryType"]:checked');
            const typeLabel = typeInput.value === 'home' ? 'À Domicile' : 'Bureau / Stop-Desk';

            // Save to Table API
            try {
            // Ligne ~419 (envoi des commandes)
await fetch('https://prixchoc-admin.lovable.app/api/public/storefront/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        client_name: `${prenom} ${nom}`,
                        client_phone: phone,
                        product_name: state.cart.map(i => `${i.name} (x${i.qty})`).join(', '),
                        size: state.cart.map(i => i.size).join(', '),
                        note: `Type: ${typeLabel} | Wilaya: ${wilaya} | Commune: ${commune} | Adresse: ${adresse} | Note: ${note}`,
                        status: 'new'
                    })
                });
            } catch (err) { }

            // Send via WhatsApp
            const msg = encodeURIComponent(
                `🛍️ *NOUVELLE COMMANDE*\n` +
                `━━━━━━━━━━━━━━━━\n` +
                `👤 *Client:* ${prenom} ${nom}\n` +
                `📱 *Tél:* ${phone}\n` +
                `📍 *Wilaya:* ${wilaya}\n` +
                `🏘️ *Commune:* ${commune}\n` +
                `🚚 *Type:* ${typeLabel}\n` +
                `${adresse ? `🏠 *Adresse:* ${adresse}\n` : ''}` +
                `━━━━━━━━━━━━━━━━\n` +
                `📋 *PRODUITS:*\n${productsList}\n` +
                `━━━━━━━━━━━━━━━━\n` +
                `💰 *Sous-total:* ${formatPrice(total)}\n` +
                `🚚 *Frais Livraison:* ${delivery === 0 ? 'a partir de votre wilaya' : formatPrice(delivery)}\n` +
                `💎 *TOTAL:* ${formatPrice(total + delivery)}\n` +
                `${note ? `\n📝 *Note:* ${note}` : ''}\n` +
                `\n🏪 ${CONFIG.storeName}`
            );
            window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`, '_blank');

            // Success
            document.getElementById('checkoutSuccess').classList.add('show');
            clearCart();
            form.reset();

            setTimeout(() => {
                document.getElementById('checkoutSuccess').classList.remove('show');
                closeCheckout();
            }, 4000);
        });
    }

    function initOrderForm() {
        const form = document.getElementById('orderForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('clientName').value.trim();
            const phone = document.getElementById('clientPhone').value.trim();
            const product = document.getElementById('clientProduct').value.trim();
            const wilaya = document.getElementById('orderWilaya').value;
            const commune = document.getElementById('orderCommune').value;
            const size = document.getElementById('clientSize').value.trim();
            const note = document.getElementById('clientNote').value.trim();
            const typeInput = document.querySelector('input[name="orderDeliveryType"]:checked');
            const typeLabel = typeInput.value === 'home' ? 'À Domicile' : 'Bureau / Stop-Desk';
            const delivery = getSelectedDeliveryFee('order');

            if (!name || !phone || !product || !wilaya || !commune) {
                showToast('⚠️ Veuillez remplir tous les champs obligatoires', 'warning');
                return;
            }

            const msg = encodeURIComponent(
                `🛍️ *NOUVELLE COMMANDE (Contact)*\n` +
                `━━━━━━━━━━━━━━━━\n` +
                `👤 *Client:* ${name}\n` +
                `📱 *Tél:* ${phone}\n` +
                `📦 *Produit:* ${product}\n` +
                `${size ? `📏 *Taille:* ${size}\n` : ''}` +
                `📍 *Wilaya:* ${wilaya}\n` +
                `🏘️ *Commune:* ${commune}\n` +
                `🚚 *Type:* ${typeLabel}\n` +
                `💰 *Livraison:* ${formatPrice(delivery)}\n` +
                `${note ? `📝 *Note:* ${note}\n` : ''}` +
                `━━━━━━━━━━━━━━━━\n` +
                `\n🏪 ${CONFIG.storeName}`
            );

            window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`, '_blank');
            form.reset();
            document.getElementById('formSuccess').classList.add('show');
            setTimeout(() => document.getElementById('formSuccess').classList.remove('show'), 4000);
        });
    }

    // ═══════════════ PRODUCTS DATA ═══════════════
    async function loadProducts() {
        try {
            const res = await fetch('tables/products?limit=100');
          // Ligne ~517 (chargement des produits)
const res = await fetch('https://prixchoc-admin.lovable.app/api/public/storefront/products');
            if (json.data && json.data.length > 0) {
                state.products = json.data.map(p => ({
                    id: p.id,
                    name: p.name || '',
                    price: p.price || 0,
                    oldPrice: p.old_price || null,
                    category: p.category || '',
                    image: p.image || '',
                    sizes: p.sizes ? (typeof p.sizes === 'string' ? p.sizes.split(',').map(s => s.trim()) : p.sizes) : [],
                    description: p.description || '',
                    isNew: p.is_new || false,
                    isPopular: p.is_popular || false,
                    isPromo: p.is_promo || false,
                }));
            } else {
                loadFallbackProducts();
            }
        } catch (e) {
            loadFallbackProducts();
        }
        state.filteredProducts = [...state.products];
    }

    function loadFallbackProducts() {
        state.products = [
            { id: '1', name: 'Nike Air Max 90 Premium', price: 12500, oldPrice: 15000, category: 'chaussures', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', sizes: ['40', '41', '42', '43', '44', '45'], description: 'Sneakers Nike Air Max 90 — confort et style premium.', isNew: false, isPopular: true, isPromo: true },
            { id: '2', name: 'Adidas Ultra Boost Core', price: 11000, oldPrice: null, category: 'chaussures', image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80', sizes: ['39', '40', '41', '42', '43'], description: 'Adidas Ultra Boost pour un confort maximal.', isNew: true, isPopular: true, isPromo: false },
            { id: '3', name: 'Jordan Retro High OG', price: 14500, oldPrice: 17000, category: 'chaussures', image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=600&q=80', sizes: ['40', '41', '42', '43', '44'], description: 'Air Jordan Retro — l\'icône du streetwear.', isNew: false, isPopular: true, isPromo: true },
            { id: '4', name: 'New Balance 550 White', price: 9800, oldPrice: null, category: 'chaussures', image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&q=80', sizes: ['39', '40', '41', '42', '43', '44'], description: 'NB 550 blanc — tendance rétro revisitée.', isNew: true, isPopular: false, isPromo: false },
            { id: '5', name: 'Veste Bomber Noire Premium', price: 7500, oldPrice: 9000, category: 'vetements', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80', sizes: ['S', 'M', 'L', 'XL', 'XXL'], description: 'Bomber jacket noir — look street chic garanti.', isNew: false, isPopular: true, isPromo: true },
            { id: '6', name: 'T-Shirt Oversize Essential', price: 2800, oldPrice: null, category: 'vetements', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', sizes: ['S', 'M', 'L', 'XL'], description: 'T-shirt oversize en coton premium.', isNew: true, isPopular: true, isPromo: false },
            { id: '7', name: 'Hoodie Street Classic', price: 5500, oldPrice: 6500, category: 'vetements', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80', sizes: ['S', 'M', 'L', 'XL', 'XXL'], description: 'Hoodie streetwear — confort ultime.', isNew: false, isPopular: false, isPromo: true },
            { id: '8', name: 'Pantalon Cargo Slim Fit', price: 4800, oldPrice: null, category: 'vetements', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80', sizes: ['S', 'M', 'L', 'XL'], description: 'Pantalon cargo coupe slim.', isNew: true, isPopular: false, isPromo: false },
            { id: '9', name: 'Montre Classique Acier Doré', price: 6500, oldPrice: 8000, category: 'accessoires', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600&q=80', sizes: ['Unique'], description: 'Montre classique en acier doré.', isNew: false, isPopular: true, isPromo: true },
            { id: '10', name: 'Sac Bandoulière Urban', price: 3800, oldPrice: null, category: 'accessoires', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80', sizes: ['Unique'], description: 'Sac bandoulière compact.', isNew: true, isPopular: false, isPromo: false },
            { id: '11', name: 'Lunettes de Soleil Aviator', price: 3200, oldPrice: 4000, category: 'accessoires', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80', sizes: ['Unique'], description: 'Lunettes aviator polarisées.', isNew: false, isPopular: true, isPromo: true },
            { id: '12', name: 'Ceinture Cuir Premium', price: 2500, oldPrice: null, category: 'accessoires', image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&q=80', sizes: ['S', 'M', 'L', 'XL'], description: 'Ceinture en cuir véritable.', isNew: true, isPopular: false, isPromo: false },
            { id: '13', name: 'Puma RS-X Reinvention', price: 10500, oldPrice: 12000, category: 'chaussures', image: 'https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=600&q=80', sizes: ['40', '41', '42', '43', '44'], description: 'Puma RS-X — design futuriste.', isNew: false, isPopular: false, isPromo: true },
            { id: '14', name: 'Chemise Lin Premium', price: 4200, oldPrice: null, category: 'vetements', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80', sizes: ['S', 'M', 'L', 'XL'], description: 'Chemise en lin premium pour l\'été.', isNew: true, isPopular: true, isPromo: false },
            { id: '15', name: 'Casquette New Era Black', price: 2200, oldPrice: 2800, category: 'accessoires', image: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=600&q=80', sizes: ['M', 'L'], description: 'Casquette New Era — streetwear essentiel.', isNew: false, isPopular: true, isPromo: true },
            { id: '16', name: 'Survêtement Tech Fleece', price: 8500, oldPrice: 10000, category: 'vetements', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80', sizes: ['S', 'M', 'L', 'XL', 'XXL'], description: 'Survêtement tech fleece — style urbain.', isNew: true, isPopular: true, isPromo: true },
        ];
    }

    // ═══════════════ LOADER ═══════════════
    function initLoader() {
        document.body.classList.add('loading');
        const bar = document.querySelector('.loader-bar');
        const percent = document.querySelector('.loader-percent');
        let progress = 0;

        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress > 100) progress = 100;
            bar.style.width = progress + '%';
            percent.textContent = Math.floor(progress) + '%';

            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    const loader = document.getElementById('loader');
                    loader.classList.add('hide');

                    setTimeout(() => {
                        revealSite();
                    }, 400);
                }, 400);
            }
        }, 80);
    }

    function revealSite() {
        if (state.isSiteRevealed) return;
        state.isSiteRevealed = true;

        document.body.classList.remove('loading');

        // Final fade into the site
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(['#navbar', '.hero', '.marquee-section', 'section', 'footer'],
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out' }
            );
        }

        initHeroAnimations();
    }

    // ═══════════════ CUSTOM CURSOR ═══════════════
    function initCursor() {
        const cursor = document.querySelector('.custom-cursor');
        const follower = document.querySelector('.custom-cursor-follower');
        if (!cursor || !follower || 'ontouchstart' in window) return;

        let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

        document.addEventListener('mousemove', e => {
            mouseX = e.clientX; mouseY = e.clientY;
            cursor.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
        });

        (function animateFollower() {
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;
            follower.style.transform = `translate(${followerX - 18}px, ${followerY - 18}px)`;
            requestAnimationFrame(animateFollower);
        })();

        document.querySelectorAll('a, button, .product-card, .category-card, input, select, textarea').forEach(el => {
            el.addEventListener('mouseenter', () => {
                follower.style.width = '50px'; follower.style.height = '50px';
                follower.style.background = 'rgba(201,168,76,0.05)';
            });
            el.addEventListener('mouseleave', () => {
                follower.style.width = '36px'; follower.style.height = '36px';
                follower.style.background = 'transparent';
            });
        });
    }

    // ═══════════════ PARTICLES ═══════════════
    function initParticles() {
        const container = document.getElementById('particles');
        if (!container) return;
        const count = window.innerWidth < 768 ? 20 : 40;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDelay = Math.random() * 8 + 's';
            p.style.animationDuration = (Math.random() * 6 + 6) + 's';
            p.style.width = p.style.height = (Math.random() * 3 + 1) + 'px';
            container.appendChild(p);
        }
    }

    // ═══════════════ NAVBAR ═══════════════
    function initNavbar() {
        const navbar = document.getElementById('navbar');
        const hamburger = document.getElementById('hamburger');
        const mobileMenu = document.getElementById('mobileMenu');
        const searchToggle = document.querySelector('.search-toggle');
        const searchOverlay = document.getElementById('searchOverlay');
        const searchClose = document.getElementById('searchClose');
        const searchInput = document.getElementById('searchInput');

        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const s = window.scrollY;
                    navbar.classList.toggle('scrolled', s > 50);
                    if (s > state.lastScroll && s > 200) navbar.classList.add('hidden');
                    else navbar.classList.remove('hidden');
                    state.lastScroll = s;
                    ticking = false;
                });
                ticking = true;
            }
        });

        // Active link tracking
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    const al = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
                    if (al) al.classList.add('active');
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('section[id]').forEach(s => observer.observe(s));

        // Hamburger
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // Cart toggle
        document.querySelectorAll('.cart-toggle').forEach(btn => {
            btn.addEventListener('click', openCartSidebar);
        });

        // Search
        if (searchToggle) {
            searchToggle.addEventListener('click', () => {
                searchOverlay.classList.add('active');
                setTimeout(() => searchInput.focus(), 300);
            });
        }
        if (searchClose) {
            searchClose.addEventListener('click', () => searchOverlay.classList.remove('active'));
        }
        if (searchInput) {
            searchInput.addEventListener('input', e => {
                const q = e.target.value.toLowerCase().trim();
                if (q.length > 1) {
                    state.currentFilter = 'all';
                    state.filteredProducts = state.products.filter(p =>
                        p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
                    );
                    state.currentPage = 1;
                    renderProducts();
                    document.getElementById('produits').scrollIntoView({ behavior: 'smooth' });
                } else if (q.length === 0) {
                    state.filteredProducts = [...state.products];
                    state.currentPage = 1;
                    renderProducts();
                }
            });
        }
    }

    // ═══════════════ HERO ANIMATIONS (GSAP) ═══════════════
    function initHeroAnimations() {
        if (typeof gsap === 'undefined') return;
        gsap.registerPlugin(ScrollTrigger);

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo('.hero-badge', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 })
            .fromTo('.title-line:nth-child(1)', { opacity: 0, y: 60, skewY: 3 }, { opacity: 1, y: 0, skewY: 0, duration: 0.9 }, '-=0.3')
            .fromTo('.title-line:nth-child(2)', { opacity: 0, y: 60, skewY: 3 }, { opacity: 1, y: 0, skewY: 0, duration: 0.9 }, '-=0.5')
            .fromTo('.title-line:nth-child(3)', { opacity: 0, y: 60, skewY: 3 }, { opacity: 1, y: 0, skewY: 0, duration: 0.9 }, '-=0.5')
            .fromTo('.hero-desc', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
            .fromTo('.hero-actions .btn', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15 }, '-=0.3')
            .fromTo('.hero-stats .stat', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
            .fromTo('.hero-stats .stat-divider', { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.4, stagger: 0.1 }, '-=0.4');

        document.querySelectorAll('.stat-num[data-count]').forEach(el => {
            const target = parseInt(el.getAttribute('data-count'));
            gsap.to(el, {
                textContent: target, duration: 2, ease: 'power2.out', snap: { textContent: 1 }, delay: 1.5,
                scrollTrigger: { trigger: el, start: 'top 90%', once: true }
            });
        });

        gsap.to('.hero-content', {
            y: 100, opacity: 0.3, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });
    }

    // ═══════════════ SCROLL ANIMATIONS ═══════════════
    function initScrollAnimations() {
        if (typeof gsap === 'undefined') return;
        document.querySelectorAll('[data-animate]').forEach(el => {
            const delay = parseFloat(el.getAttribute('data-delay')) || 0;
            ScrollTrigger.create({
                trigger: el, start: 'top 85%', once: true,
                onEnter: () => setTimeout(() => el.classList.add('animated'), delay * 1000)
            });
        });
        gsap.utils.toArray('.section').forEach(section => {
            const cards = section.querySelectorAll('.product-card');
            if (cards.length === 0) return;
            gsap.fromTo(cards, { opacity: 0, y: 50 }, {
                opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out',
                scrollTrigger: { trigger: section, start: 'top 75%', once: true }
            });
        });
    }

    // ═══════════════ 3D TILT ═══════════════
    function initTilt() {
        document.querySelectorAll('[data-tilt], .product-card').forEach(el => {
            if (el._tiltInit) return;
            el._tiltInit = true;
            const maxT = 8, persp = 1000, spd = 400;

            const glareEl = document.createElement('div');
            glareEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:3;border-radius:inherit;overflow:hidden;';
            const glareInner = document.createElement('div');
            glareInner.style.cssText = 'position:absolute;top:50%;left:50%;width:200%;height:200%;transform:translate(-50%,-50%) rotate(180deg);background:linear-gradient(0deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.08) 100%);opacity:0;transition:opacity 0.3s;';
            glareEl.appendChild(glareInner);
            el.style.position = 'relative';
            el.appendChild(glareEl);
            el._glareInner = glareInner;

            el.addEventListener('mouseenter', function () {
                this.style.transition = `transform ${spd}ms cubic-bezier(0.03,0.98,0.52,0.99)`;
            });
            el.addEventListener('mousemove', function (e) {
                const r = this.getBoundingClientRect();
                const x = e.clientX - r.left, y = e.clientY - r.top;
                const cx = r.width / 2, cy = r.height / 2;
                this.style.transform = `perspective(${persp}px) rotateX(${((y - cy) / cy) * -maxT}deg) rotateY(${((x - cx) / cx) * maxT}deg) scale3d(1.02,1.02,1.02)`;
                if (this._glareInner) {
                    this._glareInner.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(y - cy, x - cx) * (180 / Math.PI) + 180}deg)`;
                    this._glareInner.style.opacity = '1';
                }
            });
            el.addEventListener('mouseleave', function () {
                this.style.transition = `transform ${spd}ms cubic-bezier(0.03,0.98,0.52,0.99)`;
                this.style.transform = `perspective(${persp}px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)`;
                if (this._glareInner) this._glareInner.style.opacity = '0';
            });
        });
    }

    // ═══════════════ RENDER PRODUCTS ═══════════════
    function createProductCard(product) {
        const badges = [];
        if (product.isNew) badges.push('<span class="card-badge new">NOUVEAU</span>');
        if (product.isPopular) badges.push('<span class="card-badge popular">POPULAIRE</span>');
        if (product.isPromo) badges.push('<span class="card-badge promo">PROMO</span>');

        const sizesHTML = product.sizes.slice(0, 5).map(s => `<span class="card-size">${s}</span>`).join('');
        const oldPriceHTML = product.oldPrice ? `<span class="old">${formatPrice(product.oldPrice)}</span>` : '';

        const defaultSize = product.sizes.length === 1 ? product.sizes[0] : '';

        return `
            <div class="product-card" data-category="${product.category}" data-id="${product.id}">
                <div class="card-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="card-badges">${badges.join('')}</div>
                    <button class="card-quick-view" onclick="window.app.openModal('${product.id}')">APERÇU RAPIDE</button>
                </div>
                <div class="card-info">
                    <div class="card-category">${getCategoryLabel(product.category)}</div>
                    <h3 class="card-name">${product.name}</h3>
                    <div class="card-price">
                        <span class="current">${formatPrice(product.price)}</span>
                        ${oldPriceHTML}
                    </div>
                    <div class="card-sizes">${sizesHTML}</div>
                    <div class="card-actions">
                        <button class="card-btn card-btn-cart" onclick="event.stopPropagation();window.app.addToCart('${product.id}','${defaultSize}')">
                            <i class="fas fa-cart-plus"></i> Ajouter
                        </button>
                        <button class="card-btn card-btn-view" onclick="window.app.openModal('${product.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderProducts() {
        const grid = document.getElementById('productsGrid');
        if (!grid) return;
        const end = state.currentPage * CONFIG.productsPerPage;
        const visible = state.filteredProducts.slice(0, end);
        grid.innerHTML = visible.map(p => createProductCard(p)).join('');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) loadMoreBtn.style.display = end >= state.filteredProducts.length ? 'none' : 'inline-flex';
        requestAnimationFrame(() => { initTilt(); initCursor(); });
    }

    function renderSlider(id, products) {
        const track = document.getElementById(id);
        if (!track || products.length === 0) return;
        track.innerHTML = products.map(p => createProductCard(p)).join('');
    }

    function renderPopularProducts() { renderSlider('popularTrack', state.products.filter(p => p.isPopular)); }
    function renderNewProducts() { renderSlider('newTrack', state.products.filter(p => p.isNew)); }

    function updateCategoryCounts() {
        const cats = { chaussures: 0, vetements: 0, accessoires: 0 };
        state.products.forEach(p => { if (cats[p.category] !== undefined) cats[p.category]++; });
        document.querySelectorAll('.category-card').forEach(card => {
            const countEl = card.querySelector('.category-count');
            if (countEl) countEl.textContent = `${cats[card.getAttribute('data-category')] || 0} produits`;
        });
    }

    // ═══════════════ FILTERS ═══════════════
    function filterProducts(category) {
        state.currentFilter = category;
        state.currentPage = 1;
        state.filteredProducts = category === 'all' ? [...state.products] : state.products.filter(p => p.category === category);
        renderProducts();
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#productsGrid .product-card', { opacity: 0, y: 30, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: 'power2.out' });
        }
    }

    function initFilters() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filterProducts(btn.getAttribute('data-filter'));
            });
        });
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const cat = card.getAttribute('data-category');
                filterProducts(cat);
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === cat));
                document.getElementById('produits').scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
        document.querySelectorAll('[data-filter-cat]').forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                const cat = link.getAttribute('data-filter-cat');
                filterProducts(cat);
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-filter') === cat));
                document.getElementById('produits').scrollIntoView({ behavior: 'smooth' });
            });
        });
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                state.currentPage++;
                renderProducts();
                if (typeof gsap !== 'undefined') {
                    const start = (state.currentPage - 1) * CONFIG.productsPerPage;
                    gsap.fromTo(Array.from(document.querySelectorAll('#productsGrid .product-card')).slice(start),
                        { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' });
                }
            });
        }
    }

    // ═══════════════ SLIDERS ═══════════════
    function initSliders() { initSlider('popular'); initSlider('new'); }

    function initSlider(name) {
        const track = document.getElementById(name === 'popular' ? 'popularTrack' : 'newTrack');
        if (!track) return;
        const prevBtn = document.querySelector(`.slider-prev[data-slider="${name}"]`);
        const nextBtn = document.querySelector(`.slider-next[data-slider="${name}"]`);
        let index = 0;

        function cardW() { const c = track.querySelector('.product-card'); return c ? c.offsetWidth + 24 : 324; }
        function maxI() { const v = Math.floor(track.parentElement.offsetWidth / cardW()); return Math.max(0, track.querySelectorAll('.product-card').length - v); }
        function slide(d) { index = Math.max(0, Math.min(index + d, maxI())); track.style.transform = `translateX(-${index * cardW()}px)`; }

        if (prevBtn) prevBtn.addEventListener('click', () => slide(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => slide(1));

        let startX = 0, dragging = false;
        track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; dragging = true; }, { passive: true });
        track.addEventListener('touchend', e => { if (!dragging) return; dragging = false; const d = startX - e.changedTouches[0].clientX; if (Math.abs(d) > 50) slide(d > 0 ? 1 : -1); }, { passive: true });

        if (CONFIG.sliderAutoplay) {
            let timer = setInterval(() => { if (index >= maxI()) index = -1; slide(1); }, CONFIG.sliderInterval);
            track.parentElement.addEventListener('mouseenter', () => clearInterval(timer));
            track.parentElement.addEventListener('mouseleave', () => { timer = setInterval(() => { if (index >= maxI()) index = -1; slide(1); }, CONFIG.sliderInterval); });
        }
    }

    // ═══════════════ PRODUCT MODAL ═══════════════
    function openModal(productId) {
        const product = state.products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.getElementById('productModal');
        document.getElementById('modalImage').src = product.image;
        document.getElementById('modalImage').alt = product.name;
        document.getElementById('modalCategory').textContent = getCategoryLabel(product.category);
        document.getElementById('modalName').textContent = product.name;
        document.getElementById('modalPrice').textContent = formatPrice(product.price);
        document.getElementById('modalDesc').textContent = product.description;

        state.selectedModalSize = product.sizes[0] || '';

        const sizesContainer = document.getElementById('modalSizes');
        sizesContainer.innerHTML = '<p style="font-size:0.8rem;color:var(--gray-400);margin-bottom:8px;">Tailles disponibles :</p>' +
            product.sizes.map((s, i) => `<button class="modal-size-btn ${i === 0 ? 'active' : ''}" data-size="${s}">${s}</button>`).join('');

        sizesContainer.querySelectorAll('.modal-size-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                sizesContainer.querySelectorAll('.modal-size-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.selectedModalSize = btn.getAttribute('data-size');
            });
        });

        // Update modal add to cart button
        const modalAddCart = document.getElementById('modalAddToCart');
        if (modalAddCart) {
            modalAddCart.onclick = () => {
                addToCart(product.id, state.selectedModalSize);
            };
        }

        // WhatsApp link
        const msg = encodeURIComponent(`Bonjour, je veux commander :\n📦 ${product.name}\n💰 ${formatPrice(product.price)}\n🏪 ${CONFIG.storeName}`);
        document.getElementById('modalWhatsApp').href = `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        document.getElementById('productModal').classList.remove('active');
        document.body.style.overflow = '';
    }

    function initModal() {
        const modal = document.getElementById('productModal');
        modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') { closeModal(); closeCartSidebar(); closeCheckout(); }
        });
    }

    // ═══════════════ BACK TO TOP ═══════════════
    function initBackToTop() {
        const btn = document.getElementById('backToTop');
        if (!btn) return;
        window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 500));
        btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // ═══════════════ UTILITIES ═══════════════
    function formatPrice(price) { return new Intl.NumberFormat('fr-DZ').format(price) + ' DA'; }
    function getCategoryLabel(cat) {
        return { chaussures: 'Chaussures Homme', vetements: 'Vêtements Homme', accessoires: 'Accessoires' }[cat] || cat;
    }

    // ═══════════════ INIT ═══════════════
    async function init() {
        initLoader();
        initParticles();
        loadCart();
        await loadProducts();

        renderPopularProducts();
        renderNewProducts();
        renderProducts();
        updateCategoryCounts();
        updateCartUI();

        initNavbar();
        initFilters();
        initSliders();
        initModal();
        initCheckoutForm();
        initOrderForm();
        populateWilayas();
        initBackToTop();
        initCursor();

        // Cart sidebar close handlers
        const sidebarOverlay = document.querySelector('#cartSidebar .cart-sidebar-overlay');
        if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeCartSidebar);
        const sidebarClose = document.querySelector('#cartSidebar .cart-sidebar-close');
        if (sidebarClose) sidebarClose.addEventListener('click', closeCartSidebar);

        // Checkout close handlers
        const checkoutOverlay = document.querySelector('#checkoutModal .checkout-overlay');
        if (checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckout);
        const checkoutClose = document.querySelector('#checkoutModal .checkout-close');
        if (checkoutClose) checkoutClose.addEventListener('click', closeCheckout);

        setTimeout(() => { initScrollAnimations(); initTilt(); }, 1500);
    }

    // Expose globally
    window.app = {
        openModal, closeModal, filterProducts,
        addToCart, removeFromCart, updateCartQty,
        openCartSidebar, closeCartSidebar,
        openCheckout, closeCheckout,
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

})();
