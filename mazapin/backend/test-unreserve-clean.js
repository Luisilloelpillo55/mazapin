#!/usr/bin/env node
const fetch = global.fetch;

const BASE_URL = 'http://localhost:4000/api';

async function test() {
  try {
    console.log('=== TEST UNRESERVE FLOW ===');

    // 1. Register a new user
    const email = 'test-unreserve-' + Date.now() + '@example.com';
    const registerResp = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email,
        password: 'TestPass123!',
        role: 'customer'
      })
    });
    
    const registerData = await registerResp.json();
    console.log('REGISTER:', registerResp.status, JSON.stringify(registerData, null, 2));
    
    if (registerResp.status !== 201) {
      console.error('Register failed');
      return;
    }

    const token = registerData.token;
    const user = registerData.user;
    console.log('\nUSER CREATED:', user.id, user.email);

    // 2. Get products
    const productsResp = await fetch(`${BASE_URL}/products`);
    console.log('PRODUCTS RESPONSE:', productsResp.status);
    const productsText = await productsResp.text();
    console.log('PRODUCTS TEXT:', productsText.substring(0, 200));
    
    if (!productsResp.ok) {
      console.error('Products fetch failed');
      return;
    }
    
    const products = JSON.parse(productsText);
    console.log('PRODUCTS:', products.length, 'available');
    
    const product = products[0];
    console.log('SELECTED:', product.id, product.title, '- stock:', product.stock);

    // 3. Add to cart
    const addResp = await fetch(`${BASE_URL}/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        productId: product.id,
        quantity: 1,
        source: 'wearable'
      })
    });

    const addData = await addResp.json();
    console.log('\nADD TO CART:', addResp.status);
    
    if (!addResp.ok) {
      console.error('Add failed:', JSON.stringify(addData));
      return;
    }

    const cartItem = addData.item;
    console.log('CART ITEM:', cartItem.id, cartItem.title, 'qty:', cartItem.quantity, 'reserved:', cartItem.reserved);

    // 4. Reserve
    const reserveResp = await fetch(`${BASE_URL}/cart/${cartItem.id}/reserve`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const reserveData = await reserveResp.json();
    console.log('\nRESERVE:', reserveResp.status);
    console.log('RESERVED ITEM:', JSON.stringify(reserveData.item, null, 2));

    if (!reserveResp.ok) {
      console.error('Reserve failed:', JSON.stringify(reserveData));
      return;
    }

    // 5. Unreserve (THE CRITICAL TEST)
    console.log('\n=== TESTING UNRESERVE (THE BUG) ===');
    const unreserveResp = await fetch(`${BASE_URL}/cart/${cartItem.id}/unreserve`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const unreserveText = await unreserveResp.text();
    console.log('\nUNRESERVE:', unreserveResp.status);
    console.log('RESPONSE:', unreserveText);

    if (unreserveResp.status === 200) {
      const unreserveData = JSON.parse(unreserveText);
      console.log('\nSUCCESS! Unreserved item:', unreserveData.item);
    } else {
      console.error('\nFAILED! Status:', unreserveResp.status);
      console.error('Error:', unreserveText);
    }

  } catch (error) {
    console.error('TEST ERROR:', error);
  }
}

test();
