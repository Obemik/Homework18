// === MAIN APP ===
const api = new APIAdapter();
const logger = new Logger();
const notifier = new NotificationSystem();
let allEvents = [];
let cart = [];

async function init() {
    try {
        allEvents = await api.fetchEvents();
        logger.log('INIT', 'Додаток ініціалізовано');
        document.getElementById('loadingState').style.display = 'none';
        renderEvents(allEvents);
        setupEventListeners();
    } catch (error) {
        logger.log('ERROR', error.message);
        notifier.show('Помилка', 'Не вдалося завантажити події', 'error');
    }
}

function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterEvents);
    document.getElementById('typeFilter').addEventListener('change', filterEvents);
    document.getElementById('sortSelect').addEventListener('change', filterEvents);
}

function filterEvents() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const type = document.getElementById('typeFilter').value;
    const sort = document.getElementById('sortSelect').value;

    let filtered = allEvents.filter(event => {
        const matchesSearch = event.name.toLowerCase().includes(search) ||
            event.venue.toLowerCase().includes(search);
        const matchesType = !type || event.type === type;
        return matchesSearch && matchesType;
    });

    // Сортування
    filtered.sort((a, b) => {
        switch (sort) {
            case 'date':
                return new Date(a.date) - new Date(b.date);
            case 'price-asc':
                return a.price - b.price;
            case 'price-desc':
                return b.price - a.price;
            case 'name':
                return a.name.localeCompare(b.name);
            default:
                return 0;
        }
    });

    logger.log('FILTER', {
        search,
        type,
        sort,
        results: filtered.length
    });
    renderEvents(filtered);
}

function renderEvents(events) {
    const grid = document.getElementById('eventsGrid');

    if (events.length === 0) {
        grid.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">🔍</div>
                        <div class="empty-state-text">Подій не знайдено</div>
                    </div>
                `;
        return;
    }

    grid.innerHTML = events.map(event => `
                <div class="event-card" onclick="viewEvent(${event.id})">
                    <div class="event-image">${event.icon}</div>
                    <div class="event-content">
                        <span class="event-type type-${event.type}">${getTypeName(event.type)}</span>
                        <h3 class="event-title">${event.name}</h3>
                        <div class="event-details">
                            📅 ${formatDate(event.date)} о ${event.time}<br>
                            📍 ${event.venue}<br>
                            🎟️ Доступно: ${event.available} квитків
                        </div>
                        <div class="event-price">${event.price} ₴</div>
                        <button class="btn btn-primary" onclick="addToCart(event, ${event.id})" ${event.available === 0 ? 'disabled' : ''}>
                            ${event.available === 0 ? 'Розпродано' : 'Купити квиток'}
                        </button>
                    </div>
                </div>
            `).join('');
}

function getTypeName(type) {
    const names = {
        concert: 'Концерт',
        theater: 'Театр',
        cinema: 'Кіно'
    };
    return names[type] || type;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function addToCart(e, eventId) {
    e.stopPropagation();
    const event = allEvents.find(ev => ev.id === eventId);

    if (!event || event.available === 0) return;

    cart.push(event);
    event.available--;

    logger.log('ADD_TO_CART', {
        eventId,
        eventName: event.name
    });
    notifier.show('Додано до кошика', `Квиток на "${event.name}" додано до кошика`);

    updateCart();
    renderEvents(allEvents);
}

function updateCart() {
    const cartSection = document.getElementById('cartSection');
    const cartBadge = document.getElementById('cartBadge');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartSection.style.display = 'none';
        return;
    }

    cartSection.style.display = 'block';
    cartBadge.textContent = cart.length;

    cartItems.innerHTML = cart.map((item, index) => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.icon} ${item.name}</div>
                        <div class="cart-item-details">${formatDate(item.date)} • ${item.venue}</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <strong>${item.price} ₴</strong>
                        <button class="btn" style="background: #d63031; color: white; padding: 5px 10px; width: auto;" onclick="removeFromCart(${index})">✕</button>
                    </div>
                </div>
            `).join('');

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartTotal.textContent = `${total} ₴`;
}

function removeFromCart(index) {
    const item = cart[index];
    const event = allEvents.find(ev => ev.id === item.id);
    if (event) event.available++;

    cart.splice(index, 1);
    logger.log('REMOVE_FROM_CART', {
        eventId: item.id
    });

    updateCart();
    renderEvents(allEvents);
}

function checkout() {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    logger.log('CHECKOUT', {
        items: cart.length,
        total
    });

    notifier.show('Замовлення оформлено', `Ви придбали ${cart.length} квитків на суму ${total} ₴`);

    cart = [];
    updateCart();
}

function viewEvent(eventId) {
    const event = allEvents.find(ev => ev.id === eventId);
    logger.log('VIEW_EVENT', {
        eventId,
        eventName: event.name
    });
}

// Ініціалізація при завантаженні
init();