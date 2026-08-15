const BASE_URL = 'http://localhost:4000';
const PRODUCTS_URL = 'http://localhost:4020';
const WEARABLE_URL = 'http://localhost:4030';

async function main() {
  const product = {
    title: `Notificación test ${Date.now()}`,
    description: 'Producto de prueba para validar la notificación al wearable.',
    category: 'Pruebas',
    price: 99.99,
    vendorPrice: 49.5,
    stock: 10,
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1517678032254-fa7be35a5d2c?auto=format&fit=crop&w=1200&q=80'
  };

  console.log('CREATING PRODUCT...');
  const productResp = await fetch(`${PRODUCTS_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product)
  });

  console.log('PRODUCT STATUS:', productResp.status);
  const productData = await productResp.text();
  console.log('PRODUCT BODY:', productData);

  const wearableResp = await fetch(`${WEARABLE_URL}/api/wearable/notifications`);
  console.log('WEARABLE STATUS:', wearableResp.status);
  const wearableText = await wearableResp.text();
  console.log('WEARABLE BODY:', wearableText);
}

main().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
