// Initialize map
let map = L.map('map').setView([20, 0], 2);
let currentMarker = null;

// Add tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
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

// Form submission
addressForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const address = addressInput.value.trim();

    if (!address) return;

    await searchAddress(address);
});

// Geocode address using Nominatim API
async function searchAddress(address) {
    // Clear previous state
    hideError();
    detailsDiv.style.display = 'none';
    loadingDiv.style.display = 'block';

    try {
        // Geocode the address
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
            {
                headers: {
                    'User-Agent': 'AddressMapDisplay/1.0'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Failed to search address');
        }

        const results = await response.json();

        if (results.length === 0) {
            showError('Address not found. Please try a different search.');
            loadingDiv.style.display = 'none';
            return;
        }

        const result = results[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);

        // Update map
        updateMap(lat, lon, result);

        // Display address details
        displayAddressDetails(result);

        loadingDiv.style.display = 'none';
        detailsDiv.style.display = 'block';

    } catch (error) {
        console.error('Error:', error);
        showError('Error searching for address. Please try again.');
        loadingDiv.style.display = 'none';
    }
}

// Update map with marker and center
function updateMap(lat, lon, result) {
    // Remove previous marker
    if (currentMarker) {
        map.removeLayer(currentMarker);
    }

    // Add new marker
    currentMarker = L.marker([lat, lon]).addTo(map);

    // Set popup with address
    currentMarker.bindPopup(`<strong>${result.name || 'Location'}</strong><br>${result.display_name}`).openPopup();

    // Center map on location
    map.setView([lat, lon], 15);
}

// Display detailed address information
function displayAddressDetails(result) {
    const bbox = result.boundingbox;
    const details = {
        'Name': result.name || 'N/A',
        'Type': result.type || 'N/A',
        'Full Address': result.display_name || 'N/A',
        'Latitude': result.lat || 'N/A',
        'Longitude': result.lon || 'N/A',
        'Importance': (parseFloat(result.importance) * 100).toFixed(2) + '%' || 'N/A'
    };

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

// Handle window resize for map
window.addEventListener('resize', () => {
    map.invalidateSize();
});
