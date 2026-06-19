import fs from 'fs/promises';
import path from 'path';
import { Product } from '@/types';

// Use a local JSON file to act as the database
const DB_PATH = path.join(process.cwd(), 'local_database.json');

// Initialize DB if it doesn't exist
async function initDB() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify([]), 'utf-8');
  }
}

export async function getProductsFromDB(): Promise<Product[]> {
  await initDB();
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

export async function addProductToDB(product: Product) {
  await initDB();
  const products = await getProductsFromDB();
  products.push(product);
  await fs.writeFile(DB_PATH, JSON.stringify(products, null, 2), 'utf-8');
}

export async function deleteProductFromDB(productId: string) {
  await initDB();
  const products = await getProductsFromDB();
  const newProducts = products.filter(p => p.id !== productId);
  await fs.writeFile(DB_PATH, JSON.stringify(newProducts, null, 2), 'utf-8');
}

export async function updateProductInDB(updatedProduct: Product) {
  await initDB();
  const products = await getProductsFromDB();
  const index = products.findIndex(p => p.id === updatedProduct.id);
  if (index !== -1) {
    products[index] = updatedProduct;
    await fs.writeFile(DB_PATH, JSON.stringify(products, null, 2), 'utf-8');
  }
}
