// === API ADAPTER (адаптація старого API) ===
class APIAdapter {
    constructor() {
        this.cache = {};
        this.cacheTimeout = 5 * 60 * 1000; // 5 хвилин
    }

    async fetchEvents() {
        const cacheKey = 'events';
        const now = Date.now();

        // Перевірка кешу
        if (this.cache[cacheKey] && (now - this.cache[cacheKey].timestamp < this.cacheTimeout)) {
            this.log('Дані завантажено з кешу');
            this.updateCacheInfo('Дані з кешу (актуальні)');
            return this.cache[cacheKey].data;
        }

        this.log('Завантаження даних з API...');
        this.updateCacheInfo('Завантаження з сервера...');

        // Імітація API запиту (в реальності тут був би fetch)
        await this.delay(1500);

        const events = this.generateMockEvents();

        // Збереження в кеш
        this.cache[cacheKey] = {
            data: events,
            timestamp: now
        };

        this.log('Дані завантажено та закешовано');
        this.updateCacheInfo('Дані оновлено та закешовано');

        return events;
    }

    generateMockEvents() {
        return [{
                id: 1,
                name: 'Океан Ельзи',
                type: 'concert',
                date: '2025-11-15',
                time: '19:00',
                venue: 'НСК Олімпійський',
                price: 1200,
                available: 150,
                icon: '🎸'
            },
            {
                id: 2,
                name: 'Лускунчик',
                type: 'theater',
                date: '2025-12-20',
                time: '18:00',
                venue: 'Національна опера',
                price: 800,
                available: 80,
                icon: '🩰'
            },
            {
                id: 3,
                name: 'Дюна: Частина третя',
                type: 'cinema',
                date: '2025-11-10',
                time: '20:30',
                venue: 'Планета Кіно',
                price: 250,
                available: 45,
                icon: '🎬'
            },
            {
                id: 4,
                name: 'The Hardkiss',
                type: 'concert',
                date: '2025-11-22',
                time: '20:00',
                venue: 'Atlas',
                price: 900,
                available: 200,
                icon: '🎤'
            },
            {
                id: 5,
                name: 'Гамлет',
                type: 'theater',
                date: '2025-11-18',
                time: '19:00',
                venue: 'Театр ім. Франка',
                price: 600,
                available: 60,
                icon: '🎭'
            },
            {
                id: 6,
                name: 'Аватар 3',
                type: 'cinema',
                date: '2025-11-25',
                time: '21:00',
                venue: 'Multiplex',
                price: 300,
                available: 100,
                icon: '🎥'
            }
        ];
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    log(message) {
        console.log(`[${new Date().toLocaleTimeString()}] ${message}`);
    }

    updateCacheInfo(text) {
        const cacheInfo = document.getElementById('cacheInfo');
        if (cacheInfo) {
            cacheInfo.textContent = `📦 ${text}`;
        }
    }
}