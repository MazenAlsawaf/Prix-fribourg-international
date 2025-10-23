// Language translations
const translations = {
    en: {
        searchPlaceholder: "Search by name or sector...",
        sortLabel: "Sort by:",
        sortName: "Name",
        sortSector: "Sector",
        sortCountries: "Export Countries",
        exportCountries: "Export Countries",
        noResults: "No companies found matching your search.",
        formSuccess: "Thank you! Your message has been sent successfully.",
        formError: "Sorry, there was an error sending your message. Please try again."
    },
    fr: {
        searchPlaceholder: "Rechercher par nom ou secteur...",
        sortLabel: "Trier par:",
        sortName: "Nom",
        sortSector: "Secteur",
        sortCountries: "Pays d'exportation",
        exportCountries: "Pays d'exportation",
        noResults: "Aucune entreprise trouvée correspondant à votre recherche.",
        formSuccess: "Merci! Votre message a été envoyé avec succès.",
        formError: "Désolé, une erreur s'est produite lors de l'envoi de votre message. Veuillez réessayer."
    }
};

let currentLang = 'en';
let companiesData = [];
let map = null;
let markers = [];

// Country coordinates for map
const countryCoordinates = {
    'Germany': {lat: 51.1657, lng: 10.4515},
    'France': {lat: 46.2276, lng: 2.2137},
    'UK': {lat: 55.3781, lng: -3.4360},
    'Japan': {lat: 36.2048, lng: 138.2529},
    'USA': {lat: 37.0902, lng: -95.7129},
    'UAE': {lat: 23.4241, lng: 53.8478},
    'Austria': {lat: 47.5162, lng: 14.5501},
    'Italy': {lat: 41.8719, lng: 12.5674},
    'Spain': {lat: 40.4637, lng: -3.7492},
    'Netherlands': {lat: 52.1326, lng: 5.2913},
    'China': {lat: 35.8617, lng: 104.1954},
    'Singapore': {lat: 1.3521, lng: 103.8198},
    'Russia': {lat: 61.5240, lng: 105.3188},
    'Portugal': {lat: 39.3999, lng: -8.2245},
    'Greece': {lat: 39.0742, lng: 21.8243},
    'Belgium': {lat: 50.5039, lng: 4.4699},
    'Sweden': {lat: 60.1282, lng: 18.6435},
    'Norway': {lat: 60.4720, lng: 8.4689},
    'Brazil': {lat: -14.2350, lng: -51.9253},
    'India': {lat: 20.5937, lng: 78.9629},
    'Australia': {lat: -25.2744, lng: 133.7751},
    'Canada': {lat: 56.1304, lng: -106.3468},
    'South Korea': {lat: 35.9078, lng: 127.7669},
    'Switzerland': {lat: 46.8182, lng: 8.2275}
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initLanguageToggle();
    loadCompanies();
    initContactForm();
    initSearch();
    initSort();
    initMap();
});

// Language Toggle
function initLanguageToggle() {
    const langBtn = document.getElementById('lang-btn');
    if (!langBtn) return;

    langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'fr' : 'en';
        langBtn.textContent = currentLang === 'en' ? 'FR' : 'EN';
        langBtn.dataset.lang = currentLang;
        updateLanguage();
    });
}

function updateLanguage() {
    // Update all elements with data-en and data-fr attributes
    document.querySelectorAll('[data-en]').forEach(el => {
        const text = el.dataset[currentLang];
        if (text) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = text;
            } else if (el.tagName === 'BUTTON' && el.type === 'submit') {
                el.textContent = text;
            } else if (el.tagName === 'OPTION') {
                el.textContent = text;
            } else {
                el.textContent = text;
            }
        }
    });

    // Update dynamic content
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.placeholder = translations[currentLang].searchPlaceholder;
    }

    // Re-render companies if on companies page
    if (document.getElementById('companies-grid')) {
        renderCompanies(companiesData);
    }
}

// Load companies from JSON
async function loadCompanies() {
    try {
        const response = await fetch('companies.json');
        companiesData = await response.json();
        
        // Update stats on home page
        updateStats(companiesData);
        
        // Render companies on companies page
        if (document.getElementById('companies-grid')) {
            renderCompanies(companiesData);
        }
        
        // Update map if it exists
        if (map) {
            updateMap(companiesData);
        }
    } catch (error) {
        console.error('Error loading companies:', error);
        companiesData = getSampleData();
        updateStats(companiesData);
        if (document.getElementById('companies-grid')) {
            renderCompanies(companiesData);
        }
        if (map) {
            updateMap(companiesData);
        }
    }
}

// Sample data fallback
function getSampleData() {
    return [
        {
            name: "Liebherr Machines Bulle SA",
            sector: "Manufacturing",
            website: "https://www.liebherr.com",
            countries: ["Germany", "France", "USA", "China", "Brazil"]
        },
        {
            name: "Meggitt SA",
            sector: "Aerospace",
            website: "https://www.meggitt.com",
            countries: ["UK", "USA", "France", "Singapore"]
        },
        {
            name: "Bovet Fleurier",
            sector: "Luxury Watches",
            website: "https://www.bovet.com",
            countries: ["UAE", "China", "USA", "Russia", "Japan"]
        }
    ];
}

// Initialize Map
function initMap() {
    const mapElement = document.getElementById('world-map');
    if (!mapElement || typeof L === 'undefined') return;

    // Create map centered on Europe
    map = L.map('world-map').setView([48, 10], 4);

    // Add tile layer with dark theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19
    }).addTo(map);

    // Add Fribourg marker (home base)
    const fribourgMarker = L.circleMarker([46.8007, 7.1527], {
        radius: 10,
        fillColor: "#e74c3c",
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(map);

    fribourgMarker.bindPopup("<b>Fribourg, Switzerland</b><br>Home Base");

    // Update map with company data
    if (companiesData.length > 0) {
        updateMap(companiesData);
    }
}

// Update map with company destinations
function updateMap(companies) {
    if (!map) return;

    // Clear existing destination markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    // Get all unique countries
    const allCountries = new Set();
    companies.forEach(company => {
        company.countries.forEach(country => allCountries.add(country));
    });

    // Add markers for each destination country
    allCountries.forEach(country => {
        const coords = countryCoordinates[country];
        if (coords) {
            const marker = L.circleMarker([coords.lat, coords.lng], {
                radius: 6,
                fillColor: "#4a90e2",
                color: "#fff",
                weight: 2,
                opacity: 1,
                fillOpacity: 0.7
            }).addTo(map);

            // Count companies exporting to this country
            const companyCount = companies.filter(c => c.countries.includes(country)).length;
            marker.bindPopup(`<b>${country}</b><br>${companyCount} ${companyCount === 1 ? 'company' : 'companies'} export here`);
            
            markers.push(marker);
        }
    });
}

// Update statistics
function updateStats(companies) {
    const companyCount = document.getElementById('company-count');
    const countryCount = document.getElementById('country-count');
    const sectorCount = document.getElementById('sector-count');

    if (!companyCount) return;

    const totalCompanies = companies.length;
    const allCountries = new Set();
    const allSectors = new Set();

    companies.forEach(company => {
        company.countries.forEach(country => allCountries.add(country));
        allSectors.add(company.sector);
    });

    animateNumber(companyCount, 0, totalCompanies, 1000);
    animateNumber(countryCount, 0, allCountries.size, 1000);
    animateNumber(sectorCount, 0, allSectors.size, 1000);
}

function animateNumber(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + '+';
        }
    }, 16);
}

// Render companies
// Render companies
function renderCompanies(companies) {
    const grid = document.getElementById('companies-grid');
    const noResults = document.getElementById('no-results');
    
    if (!grid) return;

    if (companies.length === 0) {
        grid.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    noResults.style.display = 'none';

    grid.innerHTML = companies.map(company => `
        <div class="company-card">
            <div class="company-header">
                <h3 class="company-name">${company.name}</h3>
                <span class="company-sector">${company.sector}</span>
                
                ${company.international_activity ? `
                    <span class="info-tooltip">
                        ℹ️
                        <span class="tooltip-text">${company.international_activity}</span>
                    </span>
                ` : ''}
            </div>
    
            <div class="company-website">
                <a href="${company.website}" target="_blank" rel="noopener">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                    ${new URL(company.website).hostname}
                </a>
            </div>
    
            <div class="company-countries">
                <h4>${translations[currentLang].exportCountries}</h4>
                <div class="country-flags">
                    ${company.countries.map(country => `
                        <span class="country-flag">${getCountryFlag(country)} ${country}</span>
                    `).join('')}
                </div>
            </div>
        </div>
    `).join('');    
}


// Get country flag emoji
function getCountryFlag(countryName) {
    const flags = {
        'Germany': '🇩🇪', 'France': '🇫🇷', 'USA': '🇺🇸', 'China': '🇨🇳', 'Brazil': '🇧🇷',
        'UK': '🇬🇧', 'Singapore': '🇸🇬', 'UAE': '🇦🇪', 'Russia': '🇷🇺', 'Japan': '🇯🇵',
        'Spain': '🇪🇸', 'Italy': '🇮🇹', 'Portugal': '🇵🇹', 'Greece': '🇬🇷', 'Austria': '🇦🇹',
        'Australia': '🇦🇺', 'Switzerland': '🇨🇭', 'Belgium': '🇧🇪', 'Netherlands': '🇳🇱',
        'Sweden': '🇸🇪', 'Norway': '🇳🇴', 'Denmark': '🇩🇰', 'Finland': '🇫🇮',
        'Poland': '🇵🇱', 'Canada': '🇨🇦', 'Mexico': '🇲🇽', 'India': '🇮🇳',
        'South Korea': '🇰🇷', 'Thailand': '🇹🇭', 'Vietnam': '🇻🇳', 'Indonesia': '🇮🇩'
    };
    return flags[countryName] || '🌍';
}

// Search functionality
function initSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = companiesData.filter(company => 
            company.name.toLowerCase().includes(query) ||
            company.sector.toLowerCase().includes(query)
        );
        renderCompanies(filtered);
    });
}

// Sort functionality
function initSort() {
    const sortSelect = document.getElementById('sort-select');
    if (!sortSelect) return;

    sortSelect.addEventListener('change', (e) => {
        const sortBy = e.target.value;
        let sorted = [...companiesData];

        switch(sortBy) {
            case 'name':
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'sector':
                sorted.sort((a, b) => a.sector.localeCompare(b.sector));
                break;
            case 'countries':
                sorted.sort((a, b) => b.countries.length - a.countries.length);
                break;
        }

        renderCompanies(sorted);
    });
}

// Contact form
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formMessage = document.getElementById('form-message');
        const formData = new FormData(form);
        
        // Simulate form submission
        setTimeout(() => {
            formMessage.textContent = translations[currentLang].formSuccess;
            formMessage.className = 'form-message success';
            form.reset();
            
            setTimeout(() => {
                formMessage.style.display = 'none';
            }, 5000);
        }, 500);
    });
}