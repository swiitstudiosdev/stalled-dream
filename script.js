// Smooth scrolling and active nav link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Remove active class from all links
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        
        // Add active class to clicked link
        this.classList.add('active');
        
        // Smooth scroll to section
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        target.scrollIntoView({ behavior: 'smooth' });
    });
});

// CTA Button
document.querySelector('.cta-btn').addEventListener('click', function() {
    const reserveSection = document.getElementById('reserve');
    if (reserveSection) {
        reserveSection.scrollIntoView({ behavior: 'smooth' });
    }
});

// Update active nav on scroll
window.addEventListener('scroll', function() {
    let current = '';
    
    document.querySelectorAll('section').forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});

// Order functionality
const orderItems = document.querySelectorAll('.order-item');
const extraCheckboxes = document.querySelectorAll('.extra-checkbox');

orderItems.forEach(item => {
    const minusBtn = item.querySelector('.qty-btn.minus');
    const plusBtn = item.querySelector('.qty-btn.plus');
    const qtyInput = item.querySelector('.qty-input');
    
    minusBtn.addEventListener('click', () => {
        const currentQty = parseInt(qtyInput.value);
        if (currentQty > 0) {
            qtyInput.value = currentQty - 1;
            updateCart();
        }
    });
    
    plusBtn.addEventListener('click', () => {
        const currentQty = parseInt(qtyInput.value);
        qtyInput.value = currentQty + 1;
        updateCart();
    });
    
    qtyInput.addEventListener('change', updateCart);
    qtyInput.addEventListener('input', updateCart);
});

extraCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', updateCart);
});

function updateCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartItems = [];
    let subtotal = 0;
    
    // Collect food items in cart
    orderItems.forEach(item => {
        const qty = parseInt(item.querySelector('.qty-input').value);
        if (qty > 0) {
            const itemName = item.getAttribute('data-item');
            const price = parseFloat(item.getAttribute('data-price'));
            cartItems.push({ name: itemName, qty, total: qty * price, price, type: 'food' });
            subtotal += qty * price;
        }
    });
    
    // Collect extra items in cart
    extraCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const extraName = checkbox.getAttribute('data-extra');
            const extraPrice = parseFloat(checkbox.getAttribute('data-price'));
            cartItems.push({ name: extraName, qty: 1, total: extraPrice, price: extraPrice, type: 'extra' });
            subtotal += extraPrice;
        }
    });
    
    // Update cart display
    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item ${item.type === 'extra' ? 'cart-item-extra' : ''}">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-qty">${item.type === 'food' ? `x${item.qty}` : ''}</span>
                <span>$${item.total.toFixed(2)}</span>
                <button class="cart-item-remove" onclick="removeFromCart('${item.name}', '${item.type}')">✕</button>
            </div>
        `).join('');
    }
    
    // Calculate totals
    const tax = subtotal * 0.08;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
    
    // Enable/disable checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    checkoutBtn.disabled = cartItems.length === 0;
}

function removeFromCart(itemName, itemType = 'food') {
    if (itemType === 'extra') {
        const checkbox = Array.from(extraCheckboxes).find(cb => cb.getAttribute('data-extra') === itemName);
        if (checkbox) {
            checkbox.checked = false;
        }
    } else {
        const item = Array.from(orderItems).find(el => el.getAttribute('data-item') === itemName);
        if (item) {
            item.querySelector('.qty-input').value = 0;
        }
    }
    updateCart();
}

// Checkout button
document.getElementById('checkout-btn').addEventListener('click', function() {
    const total = document.getElementById('total').textContent;
    const items = [];
    
    orderItems.forEach(item => {
        const qty = parseInt(item.querySelector('.qty-input').value);
        if (qty > 0) {
            items.push(`${item.getAttribute('data-item')} x${qty}`);
        }
    });
    
    extraCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            items.push(`${checkbox.getAttribute('data-extra')} (extra)`);
        }
    });
    
    alert(`Order confirmed!\n\nItems:\n${items.join('\n')}\n\nTotal: ${total}\n\nThank you for your order!`);
});

// Initialize cart on page load
updateCart();

// Reservation form functionality
const reservationForm = document.getElementById('reservation-form');

reservationForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        guests: document.getElementById('guests').value,
        occasion: document.getElementById('occasion').value,
        specialRequests: document.getElementById('special-requests').value
    };
    
    // Format date for display
    const dateObj = new Date(formData.date);
    const formattedDate = dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Show confirmation message
    const successMessage = `
        ✓ Reservation Confirmed!
        
Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone}

Date: ${formattedDate}
Time: ${formData.time}
Guests: ${formData.guests}
${formData.occasion ? `Occasion: ${formData.occasion}` : ''}

We look forward to seeing you!
A confirmation email will be sent to ${formData.email}
    `;
    
    alert(successMessage);
    
    // Reset form
    reservationForm.reset();
});

// Set minimum date to today
const dateInput = document.getElementById('date');
const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);

// Loader and mobile menu
const pageLoader = document.getElementById('page-loader');
const navToggle = document.getElementById('nav-toggle');
const navbar = document.getElementById('navbar');

window.addEventListener('load', () => {
    if (pageLoader) {
        pageLoader.classList.add('hidden');
    }
});

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navbar.classList.toggle('nav-open');
    });
}