//conectando websocket del lado cliente
const socket = io();

const formNewProduct = document.getElementById('formNewProduct');

formNewProduct.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(formNewProduct);
    const productData = {};

    formData.forEach((value, key) => {
        productData[key] = value;
    });

    //enviando datos del producto al servidor a través del websocket
    socket.emit('newProduct', productData);
});


//escuchando el evento 'productAdded' para actualizar la lista de productos en tiempo real
socket.on('productAdded', (newProduct) => {
    const productList = document.getElementById('productsList');
    if (!productList) return;
    const li = document.createElement('li');
    if (newProduct.id !== undefined) li.dataset.id = newProduct.id;
    // Si estamos en la vista de realtime (existe el formulario), mostrar solo título y precio
    if (formNewProduct) {
        li.innerHTML = `
            <div class="meta">
                <div>
                    <div class="title">${newProduct.title || ''}</div>
                    <div class="price">$${newProduct.price ?? ''}</div>
                </div>
            </div>
            <button class="delete-btn" data-id="${newProduct.id}">Eliminar</button>
        `;
    } else {
        // En otras vistas (ej. home) mostrar descripción y stock
        li.innerHTML = `
            <div class="meta">
                <div>
                    <div class="title">${newProduct.title || ''}</div>
                    <div class="price">$${newProduct.price ?? ''}</div>
                </div>
            </div>
            <div class="description">${newProduct.description || ''}</div>
            <div class="stock">Stock disponible: ${newProduct.stock ?? 0}</div>
            <button class="delete-btn" data-id="${newProduct.id}">Eliminar</button>
        `;
    }
    productList.appendChild(li);
});

// Escuchar eliminación de producto y remover del DOM
socket.on('productDeleted', (pid) => {
    const productList = document.getElementById('productsList');
    if (!productList) return;
    const item = productList.querySelector(`li[data-id="${pid}"]`);
    if (item) item.remove();
});

// Delegación: manejar click en botones eliminar dentro de la lista
const productsListEl = document.getElementById('productsList');
if (productsListEl) {
    productsListEl.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('.delete-btn');
        if (!btn) return;
        const pid = btn.dataset.id;
        if (!pid) return;
        btn.disabled = true;
        try {
            const res = await fetch(`/api/products/${pid}`, { method: 'DELETE' });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                console.error('Error deleting product:', err);
                btn.disabled = false;
                return;
            }
            // remove immediately (server also emits `productDeleted` as fallback)
            const li = btn.closest('li');
            if (li) li.remove();
        } catch (error) {
            console.error('Network error deleting product:', error);
            btn.disabled = false;
        }
    });
}