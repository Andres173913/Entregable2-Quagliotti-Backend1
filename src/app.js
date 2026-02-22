import express from 'express';
import http from 'http';
import { engine } from 'express-handlebars';
import { Server } from 'socket.io';
import viewRouter from './router/view.Routers.js';
import product from './router/products.Routers.js';
import cart from './router/cart.Routers.js';
import { ProductManager } from './ProductManager.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);
const PORT = 8080;

//Habilitar el uso de JSON y archivos estáticos
app.use(express.json());
app.use(express.static('public'));

// Configuración de Handlebars
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './src/views');

//endpoints
app.use('/', viewRouter);
app.use('/api/products', product);
app.use('/api/carts', cart);

//websocket
const productManager = new ProductManager('./src/data/products.json');
io.on('connection', (socket) => {
    console.log('Nuevo cliente conectado');
    socket.on('newProduct', async (productData) => {
        try {
            const newProduct = await productManager.addProduct(productData);
            // Emitir el nuevo producto a todos los clientes conectados
            io.emit('productAdded', newProduct);
        } catch (error) {
            console.error('Error al agregar producto:', error);
        }
    });
});

// Iniciar el servidor
server.listen(PORT, () => {
    console.log(`Servidor iniciado correctamente en el puerto ${PORT}`);
    console.log(`Accede a la aplicación en http://localhost:${PORT}`);
});