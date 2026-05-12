// URL base de la API
const API_URL = "https://rickandmortyapi.com/api/character";

// Variables globales de estado
let currentPage = 1;
let totalPages = 1;

// Referencias a los elementos del DOM
const charactersContainer = document.getElementById("charactersContainer");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageInfo = document.getElementById("pageInfo");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const searchBtn = document.getElementById("searchBtn");

/**
 * Realiza la petición a la API manejando errores de red y filtros.
 */
async function fetchCharacters(page, name = "", status = "") {
    try {
        const url = new URL(API_URL);
        url.searchParams.append("page", page);
        
        if (name.trim() !== "") {
            url.searchParams.append("name", name);
        }
        if (status !== "") {
            url.searchParams.append("status", status);
        }

        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 404) {
                return null; // Es un 404 real: no hay personajes con esos filtros
            }
            // Si la API tira otro error (ej. demasiadas peticiones seguidas)
            throw new Error("Error HTTP: " + response.status);
        }

        return await response.json();
    } catch (error) {
        console.error("Error en fetchCharacters:", error);
        // Retornamos un objeto indicando que falló la red, para no confundirlo con un 404
        return { error: true }; 
    }
}

/**
 * Renderiza el listado de personajes en el HTML
 */
function renderCharacters(characters) {
    charactersContainer.innerHTML = "";

    if (!characters || characters.length === 0) {
        charactersContainer.innerHTML = "<p style='grid-column: 1 / -1; text-align: center; font-size: 1.2rem;'>No se encontraron personajes con esos filtros.</p>";
        return;
    }

    characters.forEach((character) => {
        const article = document.createElement("article");
        article.classList.add("card");

        const statusClass = character.status.toLowerCase();

        article.innerHTML = `
            <img src="${character.image}" alt="Imagen de ${character.name}">
            <div class="card-info">
                <h2>${character.name}</h2>
                <div class="status">
                    <span class="status-dot ${statusClass}"></span>
                    <span>${character.status} - ${character.species}</span>
                </div>
                <div class="origin">
                    <small>Origen:</small>
                    <p>${character.origin.name}</p>
                </div>
            </div>
        `;

        charactersContainer.appendChild(article);
    });
}

/**
 * Actualiza la información de la paginación y el estado de los botones
 */
function updatePaginationInfo() {
    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

/**
 * Orquesta la carga de la página
 */
async function loadPage(page) {
    // 1. ESTADO DE CARGA: Bloqueamos botones y mostramos feedback para evitar spam de clics
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    charactersContainer.innerHTML = "<p style='grid-column: 1 / -1; text-align: center; font-size: 1.2rem;'>Cargando personajes...</p>";

    const nameQuery = searchInput.value;
    const statusQuery = statusFilter.value;

    const data = await fetchCharacters(page, nameQuery, statusQuery);

    // 2. PROCESAR RESPUESTA
    if (data && !data.error) {
        // Carga exitosa
        totalPages = data.info.pages;
        currentPage = page;
        renderCharacters(data.results);
    } else if (data && data.error) {
        // Error de red o bloqueo por la API (mantenemos la página actual intacta)
        charactersContainer.innerHTML = "<p style='grid-column: 1 / -1; text-align: center; font-size: 1.2rem; color: #ff9800;'>Hubo un error de conexión con la API. Intenta nuevamente.</p>";
    } else {
        // Retornó null de forma controlada (Búsqueda vacía / 404)
        totalPages = 1;
        currentPage = 1;
        renderCharacters([]);
    }
    
    // 3. ACTUALIZAR INTERFAZ
    updatePaginationInfo();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        loadPage(currentPage - 1);
    }
});

nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages) {
        loadPage(currentPage + 1);
    }
});

searchBtn.addEventListener("click", () => {
    loadPage(1);
});

// ==========================================
// INICIALIZACIÓN
// ==========================================
loadPage(currentPage);