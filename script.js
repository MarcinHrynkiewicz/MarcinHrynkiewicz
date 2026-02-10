// Initialize map centered on Poland
let map = L.map('map').setView([52.0, 19.0], 6);
let currentMarker = null;

// Add tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    minZoom: 2
}).addTo(map);

// DOM elements
const addressForm = document.getElementById('addressForm');
const addressInput = document.getElementById('addressInput');
const detailsDiv = document.getElementById('addressDetails');
const detailsContent = document.getElementById('detailsContent');
const errorDiv = document.getElementById('errorMessage');
const loadingDiv = document.getElementById('loadingMessage');
const geolocateBtn = document.getElementById('geolocateBtn');

// Geolocation button click
geolocateBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
        showError('Twoja przeglądarka nie obsługuje geolokalizacji.');
        return;
    }

    hideError();
    detailsDiv.style.display = 'none';
    loadingDiv.style.display = 'block';
    loadingDiv.textContent = 'Pobieranie lokalizacji GPS...';
    geolocateBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const accuracy = position.coords.accuracy;

            await reverseGeocode(lat, lon, accuracy);
            geolocateBtn.disabled = false;
        },
        (error) => {
            geolocateBtn.disabled = false;
            loadingDiv.style.display = 'none';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    showError('Odmówiono dostępu do lokalizacji. Zezwól na dostęp w ustawieniach przeglądarki.');
                    break;
                case error.POSITION_UNAVAILABLE:
                    showError('Informacja o lokalizacji jest niedostępna.');
                    break;
                case error.TIMEOUT:
                    showError('Upłynął czas oczekiwania na lokalizację.');
                    break;
                default:
                    showError('Wystąpił nieznany błąd podczas pobierania lokalizacji.');
                    break;
            }
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
});

// Reverse geocoding — get address from coordinates
async function reverseGeocode(lat, lon, accuracy) {
    loadingDiv.textContent = 'Wyszukiwanie adresu...';

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&accept-language=pl`,
            {
                headers: {
                    'User-Agent': 'LocationMapApp/1.0'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Błąd serwera geokodowania');
        }

        const result = await response.json();

        if (result.error) {
            showError('Nie udało się znaleźć adresu dla tej lokalizacji.');
            loadingDiv.style.display = 'none';
            return;
        }

        updateMap(lat, lon, result);
        displayReverseDetails(lat, lon, result, accuracy);

        loadingDiv.style.display = 'none';
        detailsDiv.style.display = 'block';
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        showError('Błąd podczas wyszukiwania adresu. Spróbuj ponownie.');
        loadingDiv.style.display = 'none';
    }
}

// Display details from reverse geocoding
function displayReverseDetails(lat, lon, result, accuracy) {
    const addr = result.address || {};

    const parts = [
        addr.road,
        addr.house_number,
    ].filter(Boolean);

    const locationLine = [
        addr.postcode,
        addr.city || addr.town || addr.village || addr.hamlet,
    ].filter(Boolean);

    const details = {};

    if (parts.length > 0) {
        details['Ulica'] = parts.join(' ');
    }
    if (locationLine.length > 0) {
        details['Miejscowość'] = locationLine.join(' ');
    }
    if (addr.county) {
        details['Powiat'] = addr.county;
    }
    if (addr.state) {
        details['Województwo'] = addr.state;
    }
    if (addr.country) {
        details['Kraj'] = addr.country;
    }

    details['Pełny adres'] = result.display_name || 'Brak danych';
    details['Szerokość geo.'] = lat.toFixed(6);
    details['Długość geo.'] = lon.toFixed(6);

    if (accuracy !== undefined) {
        details['Dokładność GPS'] = accuracy < 1000
            ? Math.round(accuracy) + ' m'
            : (accuracy / 1000).toFixed(1) + ' km';
    }

    let html = '';
    for (const [label, value] of Object.entries(details)) {
        html += `
            <div class="detail-row">
                <span class="detail-label">${label}:</span>
                <span class="detail-value">${value}</span>
            </div>
        `;
    }

    detailsContent.innerHTML = html;
}

// Form submission — search address
addressForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const address = addressInput.value.trim();
    if (!address) return;
    await searchAddress(address);
});

// Forward geocode address using Nominatim API
async function searchAddress(address) {
    hideError();
    detailsDiv.style.display = 'none';
    loadingDiv.style.display = 'block';
    loadingDiv.textContent = 'Wyszukiwanie adresu...';

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&addressdetails=1&accept-language=pl`,
            {
                headers: {
                    'User-Agent': 'LocationMapApp/1.0'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Błąd wyszukiwania adresu');
        }

        const results = await response.json();

        if (results.length === 0) {
            showError('Nie znaleziono adresu. Spróbuj innego zapytania.');
            loadingDiv.style.display = 'none';
            return;
        }

        const result = results[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);

        updateMap(lat, lon, result);
        displaySearchDetails(result);

        loadingDiv.style.display = 'none';
        detailsDiv.style.display = 'block';
    } catch (error) {
        console.error('Search error:', error);
        showError('Błąd wyszukiwania. Spróbuj ponownie.');
        loadingDiv.style.display = 'none';
    }
}

// Display details from forward geocoding search
function displaySearchDetails(result) {
    const addr = result.address || {};

    const parts = [
        addr.road,
        addr.house_number,
    ].filter(Boolean);

    const locationLine = [
        addr.postcode,
        addr.city || addr.town || addr.village || addr.hamlet,
    ].filter(Boolean);

    const details = {};

    if (parts.length > 0) {
        details['Ulica'] = parts.join(' ');
    }
    if (locationLine.length > 0) {
        details['Miejscowość'] = locationLine.join(' ');
    }
    if (addr.county) {
        details['Powiat'] = addr.county;
    }
    if (addr.state) {
        details['Województwo'] = addr.state;
    }
    if (addr.country) {
        details['Kraj'] = addr.country;
    }

    details['Pełny adres'] = result.display_name || 'Brak danych';
    details['Szerokość geo.'] = result.lat;
    details['Długość geo.'] = result.lon;

    let html = '';
    for (const [label, value] of Object.entries(details)) {
        html += `
            <div class="detail-row">
                <span class="detail-label">${label}:</span>
                <span class="detail-value">${value}</span>
            </div>
        `;
    }

    detailsContent.innerHTML = html;
}

// Update map with marker
function updateMap(lat, lon, result) {
    if (currentMarker) {
        map.removeLayer(currentMarker);
    }

    currentMarker = L.marker([lat, lon]).addTo(map);
    currentMarker.bindPopup(
        `<strong>${result.display_name || 'Lokalizacja'}</strong>`
    ).openPopup();

    map.setView([lat, lon], 17);
}

// Show error message
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

// Hide error message
function hideError() {
    errorDiv.style.display = 'none';
    errorDiv.textContent = '';
}

// Handle window resize
window.addEventListener('resize', () => {
    map.invalidateSize();
});
