import fs from 'fs';

export class CartManager {
  constructor(pathFile) {
    this.pathFile = pathFile;
  }

  readFile() {
    try {
      const data = fs.readFileSync(this.pathFile, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  }

  writeFile(data) {
    fs.writeFileSync(this.pathFile, JSON.stringify(data, null, 2), 'utf-8');
  }

  createCart() {
    const carts = this.readFile();
    const maxId = carts.reduce((max, c) => (c.id > max ? c.id : max), 0);
    const newId = maxId + 1;
    const newCart = { id: newId, products: [] };
    carts.push(newCart);
    this.writeFile(carts);
    return newCart;
  }

  getAllCarts() {
    return this.readFile();
  }

  getCartById(cid) {
    const carts = this.readFile();
    const id = typeof cid === 'number' ? cid : Number(cid);
    return carts.find((c) => c.id === id) || null;
  }

  addProductToCart(cid, pid, quantity = 1) {
    const carts = this.readFile();
    const id = typeof cid === 'number' ? cid : Number(cid);
    const cart = carts.find((c) => c.id === id);
    if (!cart) throw new Error('Carrito no encontrado');

    const existing = cart.products.find((p) => String(p.id) === String(pid));
    if (existing) {
      existing.quantity = (existing.quantity || 0) + Number(quantity);
    } else {
      cart.products.push({ id: pid, quantity: Number(quantity) });
    }

    this.writeFile(carts);
    return cart;
  }

  removeProductFromCart(cid, pid) {
    const carts = this.readFile();
    const id = typeof cid === 'number' ? cid : Number(cid);
    const cart = carts.find((c) => c.id === id);
    if (!cart) throw new Error('Carrito no encontrado');

    cart.products = cart.products.filter((p) => String(p.id) !== String(pid));
    this.writeFile(carts);
    return cart;
  }
}

export default CartManager;