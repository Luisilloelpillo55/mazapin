const base = 'http://localhost:4010/api';

(async () => {
  const email = `demo-unreserve-${Date.now()}@test.com`;
  const password = 'Secret123!';
  const reg = await fetch(base + '/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Demo User', email, password, role: 'customer' })
  });
  const regJson = await reg.json();
  console.log('REGISTER', reg.status, JSON.stringify(regJson));

  const token = regJson.token;
  const productsResp = await fetch(base + '/products');
  const products = await productsResp.json();
  console.log('PRODUCTS', productsResp.status, products.length);

  const product = products[0];
  const addResp = await fetch(base + '/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: product.id, quantity: 1, source: 'wearable' })
  });
  const addJson = await addResp.json();
  console.log('ADD', addResp.status, JSON.stringify(addJson));

  const itemId = addJson.item.id;

  const reserveResp = await fetch(base + '/cart/' + itemId + '/reserve', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });
  const reserveText = await reserveResp.text();
  console.log('RESERVE', reserveResp.status, reserveText);

  const unreserveResp = await fetch(base + '/cart/' + itemId + '/unreserve', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });
  const unreserveText = await unreserveResp.text();
  console.log('UNRESERVE', unreserveResp.status, unreserveText);
})();
