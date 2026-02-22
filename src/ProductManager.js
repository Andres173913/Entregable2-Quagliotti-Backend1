import fs from 'fs/promises';
import crypto  from 'crypto';

export class ProductManager {
    constructor(pathFile){
    this.pathFile = pathFile;
  }

    generateNewId() {
        return crypto.randomUUID();
  }

  async addProduct(newProduct){
    try {
      //recuperar productos existentes
      const fileData= await fs.readFile(this.pathFile, "utf-8");
      const products = JSON.parse(fileData);
      //generar nuevo id
      const newId = this.generateNewId();
      //crear nuevo producto con id
      const product = { id: newId, ...newProduct };
      //agregar nuevo producto a la lista
      products.push(product);

      //guardar lista actualizada en el archivo
      await fs.writeFile(this.pathFile, JSON.stringify(products, null, 2), "utf-8");
      return product;

    } catch (error) {
      throw new Error('Error al agregar producto: ' + error.message);
    }
  }

  async getProducts() {
    try {
      //recuperar productos existentes
      const fileData = await fs.readFile(this.pathFile, "utf-8");
     const products = JSON.parse(fileData);
      return products; 
    } catch (error) {
      throw new Error('Error al obtener productos: ' + error.message);
    }
  }

  async setProductById (pid, updates) {
    try {
      //recuperar los productos
      const products = await this.getProducts();

      const indexProduct = products.findIndex(p => p.id === pid);
      if (indexProduct === -1) throw new Error('Producto no encontrado');

      products[indexProduct] = { ...products[indexProduct], ...updates };

      //guardar lista actualizada en el archivo
      await fs.writeFile(this.pathFile, JSON.stringify(products, null, 2), "utf-8");
      return products;
    } catch (error) {
      throw new Error('Error al actualizar producto: ' + error.message);
    }
  }

  async deleteProduct(pid) {
    try {
      //recuperar los productos
      const products = await this.getProducts();

      const filteredProducts = products.filter(p => p.id !== pid);

      //guardar lista actualizada en el archivo
      await fs.writeFile(this.pathFile, JSON.stringify(filteredProducts, null, 2), "utf-8");
      return filteredProducts;
    } catch (error) {
      throw new Error('Error al eliminar producto: ' + error.message);
    }
  }
  
}

export default ProductManager;