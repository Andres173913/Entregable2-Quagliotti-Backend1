import express from 'express';
import { ProductManager } from '../ProductManager.js';

const productManager = new ProductManager('./src/data/products.json');

const products = express.Router();

// Endpoint para obtener todos los productos
products.get('/', async (req, res) => {
  try {
    const productsList = await productManager.getProducts();
    res.json(productsList);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /:pid - Obtener producto por ID
products.get('/:pid', async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getProductById(pid);

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST / - Crear nuevo producto
products.post('/', async (req, res) => {
  try {
    const productData = req.body;
    const newProduct = await productManager.addProduct(productData);
    const io = req.app.get('io');
    if (io) io.emit('productAdded', newProduct);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /:pid - Actualizar producto
products.put('/:pid', async (req, res) => {
  try {
    const { pid } = req.params;
    const updates = req.body;
    const updatedProduct = await productManager.updateProduct(pid, updates);
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /:pid - Eliminar producto
products.delete('/:pid', async (req, res) => {
  try {
    const { pid } = req.params;
    await productManager.deleteProduct(pid);

    const io = req.app.get('io');
    if (io) io.emit('productDeleted', pid);

    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default products;