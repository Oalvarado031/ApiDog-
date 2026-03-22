// =============================================
// CLIENTE: Código que corre en el navegador
// Hace peticiones HTTP al servidor (dog.ceo)
// =============================================

class DogAPI {
    constructor() {
        // URL base del servidor (API pública)
        this.baseURL = 'https://dog.ceo/api';
        
        // Obtener referencias a elementos del DOM
        this.dogContainer = document.getElementById('dogContainer');
        this.requestUrl = document.getElementById('requestUrl');
        this.jsonResponse = document.getElementById('jsonResponse');
        this.breedInput = document.getElementById('breedInput');
        this.breedList = document.getElementById('razas');
        
        // Botones
        document.getElementById('randomDog').addEventListener('click', () => {
            this.fetchRandomDog();
        });
        
        document.getElementById('multipleDogs').addEventListener('click', () => {
            this.fetchMultipleDogs(5);
        });
        
        document.getElementById('searchBreed').addEventListener('click', () => {
            this.fetchByBreed();
        });
        
        // Cargar lista de razas al iniciar
        this.loadBreeds();
    }

    // =========================================
    // MÉTODO: Cargar razas desde el servidor
    // =========================================
    async loadBreeds() {
        try {
            this.dogContainer.innerHTML = '<div class="loading">🔄 Cargando razas...</div>';
            
            const url = `${this.baseURL}/breeds/list/all`;
            this.requestUrl.textContent = `GET ${url}`;
            
            console.log('📤 Enviando petición a:', url);
            
            const response = await fetch(url);
            const data = await response.json();
            
            console.log('📦 Respuesta recibida:', data);
            
            this.jsonResponse.textContent = JSON.stringify(data, null, 2);
            
            const breeds = Object.keys(data.message);
            
            this.breedList.innerHTML = '';
            breeds.forEach(breed => {
                const option = document.createElement('option');
                option.value = breed;
                this.breedList.appendChild(option);
            });
            
            this.breedInput.disabled = false;
            document.getElementById('searchBreed').disabled = false;
            
            this.dogContainer.innerHTML = '<div class="placeholder">✅ Razas cargadas. ¡Haz clic en un botón!</div>';
            
        } catch (error) {
            console.error('❌ Error:', error);
            this.showError('Error cargando razas');
        }
    }

    // =========================================
    // MÉTODO: Obtener un perrito aleatorio
    // =========================================
    async fetchRandomDog() {
        try {
            const url = `${this.baseURL}/breeds/image/random`;
            
            this.dogContainer.innerHTML = '<div class="loading">🔄 Cargando perrito...</div>';
            this.requestUrl.textContent = `GET ${url}`;
            
            console.log('📤 Solicitando:', url);
            
            const response = await fetch(url);
            const data = await response.json();
            
            console.log('📦 Respuesta:', data);
            
            this.jsonResponse.textContent = JSON.stringify(data, null, 2);
            this.displayImages(data.message);
            
        } catch (error) {
            console.error('❌ Error:', error);
            this.showError('Error obteniendo perrito');
        }
    }

    // =========================================
    // MÉTODO: Obtener múltiples perritos
    // =========================================
    async fetchMultipleDogs(count) {
        try {
            const url = `${this.baseURL}/breeds/image/random/${count}`;
            
            this.dogContainer.innerHTML = '<div class="loading">🔄 Cargando perritos...</div>';
            this.requestUrl.textContent = `GET ${url}`;
            
            console.log('📤 Solicitando múltiples:', url);
            
            const response = await fetch(url);
            const data = await response.json();
            
            console.log('📦 Respuesta múltiple:', data);
            this.jsonResponse.textContent = JSON.stringify(data, null, 2);
            
            this.displayImages(data.message);
            
        } catch (error) {
            console.error('❌ Error:', error);
            this.showError('Error obteniendo perritos');
        }
    }

    // =========================================
    // MÉTODO: Obtener perritos por raza
    // =========================================
    async fetchByBreed() {
        const breed = this.breedInput.value.trim().toLowerCase();

        if (!breed) {
            alert('¡Escribe o selecciona una raza!');
            return;
        }
        
        try {
            const url = `${this.baseURL}/breed/${breed}/images/random/3`;
            
            this.dogContainer.innerHTML = '<div class="loading">🔄 Buscando perritos...</div>';
            this.requestUrl.textContent = `GET ${url}`;
            
            console.log(`📤 Buscando raza: ${breed}`);
            
            const response = await fetch(url);
            const data = await response.json();

            if (data.status !== 'success') {
                throw new Error('Raza no encontrada');
            }
            
            console.log('📦 Respuesta por raza:', data);
            this.jsonResponse.textContent = JSON.stringify(data, null, 2);
            
            this.displayImages(data.message);
            
        } catch (error) {
            console.error('❌ Error:', error);
            this.showError(`Error obteniendo raza ${breed}`);
        }
    }

    extractBreedFromUrl(imgUrl) {
        const parts = imgUrl.split('/');
        const breedIndex = parts.findIndex(part => part === 'breeds');

        if (breedIndex !== -1 && parts[breedIndex + 1]) {
            const breedPath = parts[breedIndex + 1];
            return breedPath.replace('-', ' ');
        }

        return 'Raza desconocida';
    }

    extractImageId(imgUrl) {
        const fileName = imgUrl.split('/').pop() || '';
        return fileName.split('.')[0];
    }

    getCuriousFact(breed) {
        return `La raza ${breed} suele destacar por su energía, lealtad y personalidad única.`;
    }

    // =========================================
    // MÉTODO: Mostrar imágenes en el DOM
    // =========================================
    displayImages(images) {
        const imageArray = Array.isArray(images) ? images : [images];
        
        const html = imageArray.map((imgUrl, index) => {
            const breed = this.extractBreedFromUrl(imgUrl);
            const imageId = this.extractImageId(imgUrl);
            const curiousFact = this.getCuriousFact(breed);

            return `
                <article class="dog-card" data-raza="${breed}">
                    <header class="dog-card-header">
                        <h3>Perrito ${index + 1}</h3>
                    </header>

                    <figure>
                        <abbr title="${breed}">
                            <img src="${imgUrl}" alt="Imagen de un perro de raza ${breed}" loading="lazy">
                        </abbr>
                        <figcaption>${breed}</figcaption>
                    </figure>

                    <details class="dog-details">
                        <summary>Ver detalles de la raza</summary>
                        <p><strong>Raza:</strong> ${breed}</p>
                        <p><strong>Dato curioso:</strong> ${curiousFact}</p>
                        <p><strong>ID de imagen:</strong> ${imageId}</p>
                    </details>

                    <footer class="dog-card-footer">
                        <span>🐾 ${breed}</span>
                    </footer>
                </article>
            `;
        }).join('');
        
        this.dogContainer.innerHTML = html;
    }

    showError(message) {
        this.dogContainer.innerHTML = `<div class="error">❌ ${message}</div>`;
    }
}

// Iniciar la app cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new DogAPI();
});