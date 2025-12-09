// script.js
// =============================================================================
// Frontend logic for the Gourmet Recipe Explorer.
// Handles API fetching, DOM manipulation, and user interactions.
// =============================================================================

// Configuration
const API_BASE_URL = '/api/recipes';
const ITEMS_PER_PAGE = 9;
let currentPage = 1;

// -----------------------------------------------------------------------------
// DOM Elements
// -----------------------------------------------------------------------------
const elements = {
    searchBtn: document.getElementById('searchBtn'),
    searchInput: document.getElementById('searchInput'),
    searchWrapper: document.querySelector('.search-box'), // Updated selector if needed
    recipeGrid: document.getElementById('recipeList'), // Updated to match likely ID
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    pageDisplay: document.getElementById('pageDisplay')
};

// -----------------------------------------------------------------------------
// Initialization
// -----------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    loadRecipes();
    setupEventListeners();
});

function setupEventListeners() {
    // Search Button Click
    elements.searchBtn.addEventListener('click', () => {
        currentPage = 1;
        loadRecipes();
    });

    // Enter Key in Search Input
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            currentPage = 1;
            loadRecipes();
        }
    });

    // Pagination Controls
    elements.prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadRecipes();
        }
    });

    elements.nextBtn.addEventListener('click', () => {
        currentPage++;
        loadRecipes();
    });
}

// -----------------------------------------------------------------------------
// Core Logic
// -----------------------------------------------------------------------------

/**
 * Fetches recipes from the backend API.
 * Adapts to search mode vs list mode automatically based on input.
 */
async function loadRecipes() {
    // Show a loading state
    elements.recipeGrid.innerHTML = '<div class="loading">Loading deliciousness...</div>';

    const query = elements.searchInput.value.trim();

    // Construct the API URL
    // If we have a query, hit the search endpoint. Otherwise, standard listing.
    const url = query
        ? `${API_BASE_URL}/search?title=${encodeURIComponent(query)}&page=${currentPage}`
        : `${API_BASE_URL}?page=${currentPage}&limit=${ITEMS_PER_PAGE}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');

        const result = await response.json();

        // robustly handle different response shapes (search vs list)
        // Search endpoint returns { data: [] }
        // List endpoint returns { data: [], total: ... }
        const recipes = result.data || [];

        displayRecipes(recipes);
        updatePaginationDisplay(currentPage);

    } catch (error) {
        console.error("Failed to load recipes:", error);
        elements.recipeGrid.innerHTML = '<li class="error">⚠️ Unable to load recipes. Please try again.</li>';
    }
}

/**
 * Renders the list of recipe cards to the DOM.
 * @param {Array} recipes - List of recipe objects
 */
function displayRecipes(recipes) {
    elements.recipeGrid.innerHTML = ''; // Clear current list

    if (recipes.length === 0) {
        elements.recipeGrid.innerHTML = '<li class="empty">No recipes found matching your taste! 😔</li>';
        return;
    }

    // Generate HTML for each recipe
    const fragment = document.createDocumentFragment();
    recipes.forEach(recipe => {
        const li = document.createElement('li');
        li.className = 'recipe-item';

        // Truncate description if too long
        const description = recipe.description
            ? (recipe.description.length > 100 ? recipe.description.substring(0, 100) + '...' : recipe.description)
            : 'No description available for this delicious dish.';

        li.innerHTML = `
            <h3>${recipe.title}</h3>
            <div class="recipe-meta">
                <span class="rating">⭐ ${recipe.rating || 'N/A'}</span>
                <span class="separator">•</span>
                <span class="time">⏱️ ${recipe.total_time || '?'} min</span>
            </div>
            <p>${description}</p>
        `;
        fragment.appendChild(li);
    });

    elements.recipeGrid.appendChild(fragment);
}

function updatePaginationDisplay(page) {
    elements.pageDisplay.textContent = `Page ${page}`;
    elements.prevBtn.disabled = page <= 1;
    // Note: To properly disable 'Next', we need total count from search API, 
    // which is a future enhancement. For now, it remains always enabled unless we track items count.
}
