// Utilizar la api gratuita de  https://www.themealdb.com
//La app tendra dos secciones principales, inicio y favoritos
//La pantalla de inicio deberá mostrar el listado de recetas al random
//Crear una pantalla con los detalles de la receta, la cual tendra un boton de añadir a Favoritos
//Finalmente la seccion de Favoritos mostrara las recetas favoritas
//Guardar el estado de favoritos ya sea en un archivo json o localstorage

const container = document.getElementById('app-container');
const detalleView = document.getElementById('detalle-view');
const detalleContent = document.getElementById('detalle-content');
const btnInicio = document.getElementById('btn-inicio');
const btnFavoritos = document.getElementById('btn-favoritos');
const btnVolver = document.getElementById('btn-volver'); 

let recetasActuales = [];
let vistaActual = 'inicio';

window.onload = () => {
    cargarInicio();
};

async function cargarInicio() {
    container.classList.remove('hidden');
    detalleView.classList.add('hidden');

    container.innerHTML = '<h2 style="margin-left:20px">Descubre nuevas recetas</h2><div class="recetas-grid" id="grid"></div>';
    const grid = document.getElementById('grid');

    const promesas = [];
    for (let i=0; i<8; i++) {
        promesas.push(fetch('https://www.themealdb.com/api/json/v1/1/random.php').then(res => res.json()));
    }

    try {
        const resultados = await Promise.all(promesas);
        recetasActuales = resultados.map(r => r.meals[0]);

        recetasActuales.forEach(receta => {
            const card = crearTarjeta(receta);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error("Error al cargar recetas: ", error);
        container.innerHTML = "<p>Hubo un error cargando las recetas. Revisa tu internet.</p>";
    }
}

function cargarFavoritos() {
    container.classList.remove('hidden');
    detalleView.classList.add('hidden');

    container.innerHTML = '<h2 style="margin-left:20px">Tus recetas guardadas</h2><div class="recetas-grid" id="grid"></div>';
    const grid = document.getElementById('grid');

    const favoritos = JSON.parse(localStorage.getItem('misFavoritos')) || [];

    if (favoritos.lenght === 0) {
        container.innerHTML += '<p style="margin-left:20px">Aún no tienes favoritos guardados.</p>';
        return;
    }

    favoritos.forEach(receta => {
        const card = crearTarjeta(receta);
        grid.appendChild(card);
    });
}

function crearTarjeta(receta) {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
        <img src="${receta.strMealThumb}" alt="${receta.strMeal}">
        <h3>${receta.strMeal}</h3>
        <p style="padding: 0 10px; color: #666; font-size: 0.9em">${receta.strArea} - ${receta.strCategory}</p>`;

        div.addEventListener('click', () => mostrarDetalle(receta));
        return div;
} 

function mostrarDetalle(receta) {
    container.classList.add('hidden');
    detalleView.classList.remove('hidden');

    const favoritos = JSON.parse(localStorage.getItem('misFavoritos')) || [];
    const esFav = favoritos.some(f => f.idMeal === receta.idMeal);

    const textoBoton= esFav ? "Quitar de Favoritos" : "Añadir a Favoritos";
    const claseExtra = esFav ? "es-favorito" : "";

    detalleContent.innerHTML = `
        <div class="detalle-header">
            <img src="${receta.strMealThumb}">
            <div>
                <h1>${receta.strMeal}</h1>
                <p><strong>Categoría:</strong> ${receta.strCategory}</p>
                <p><strong>Origen:</strong> ${receta.strArea}</p>
                <button id="btn-toggle-fav" class="fav-btn ${claseExtra}">${textoBoton}</button>
            </div>
        </div>
        <div class="instrucciones">
            <h3>Instrucciones</h3>
            <p style="line-height: 1.6;">${receta.strInstructions}</p>
        </div>
    `;

    document.getElementById('btn-toggle-fav').addEventListener('click', () => {
        toggleFavorito(receta);
    });
}

function toggleFavorito(receta) {
    let favoritos = JSON.parse(localStorage.getItem('misFavoritos')) || [];
    
    const existe = favoritos.find(f => f.idMeal === receta.idMeal);

    if (existe) {
        favoritos = favoritos.filter(f => f.idMeal !== receta.idMeal);
        alert("Eliminado de favoritos");
    } else {
        favoritos.push(receta);
        alert("¡Guardado en favoritos!");
    }

    localStorage.setItem('misFavoritos', JSON.stringify(favoritos));
    
    mostrarDetalle(receta);
}

function actualizarMenu() {
    if(vistaActual === 'inicio') {
        btnInicio.classList.add('active');
        btnFavoritos.classList.remove('active');
    } else {
        btnInicio.classList.remove('active');
        btnFavoritos.classList.add('active');
    }
}

btnInicio.addEventListener('click', () => {
    vistaActual = 'inicio';
    actualizarMenu();
    cargarInicio();
});

btnFavoritos.addEventListener('click', () => {
    vistaActual = 'favoritos';
    actualizarMenu();
    cargarFavoritos();
});

btnVolver.addEventListener('click', () => {
    detalleView.classList.add('hidden');
    container.classList.remove('hidden');
});