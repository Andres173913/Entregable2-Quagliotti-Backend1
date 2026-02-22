import express from 'express';
import { CartManager } from '../CartManager.js';

const cartManager = new CartManager('./src/data/carts.json');

const carts = express.Router();

// POST / - Crear nuevo carrito
carts.post('/', (req, res) => {
  try {
    const newCart = cartManager.createCart();
    res.status(201).json(newCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET / - Obtener todos los carritos con todos sus productos
carts.get('/', (req, res) => {
  try {
    const allCarts = cartManager.getAllCarts();
    res.json(allCarts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /:cid - Obtener productos del carrito
carts.get('/:cid', (req, res) => {
  try {
    const { cid } = req.params;
    const cart = cartManager.getCartById(cid);
    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }
    res.json(cart);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// POST /:cid/product/:pid - Agregar producto al carrito
carts.post('/:cid/product/:pid', (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity = 1 } = req.body;
    
    const updatedCart = cartManager.addProductToCart(cid, pid, quantity);
    res.json(updatedCart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /:cid/product/:pid - Eliminar producto del carrito
carts.delete('/:cid/product/:pid', (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = cartManager.removeProductFromCart(cid, pid);
    res.json(updatedCart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default carts;