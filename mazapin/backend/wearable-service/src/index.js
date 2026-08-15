require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.WEARABLE_SERVICE_PORT || 4030);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || 'http://localhost:4010';
const ALLOWED_ORIGINS = [FRONTEND_URL, 'http://127.0.0.1:3000', 'http://[::1]:3000'];

app.use(helmet());
app.use(cors({ origin: ALLOWED_ORIGINS }));
app.options('*', cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

let pairedToken = null;
let pairedCode = null;
let pairedUserId = null;
const wearableNotifications = [];
const connectedWearables = [];

function upsertConnectedWearable(token, code = null, user = null) {
  if (!token) return null;
  const existing = connectedWearables.find(item => item.token === token);
  if (existing) {
    if (code) existing.code = code;
    if (user) {
      existing.user = user;
      existing.userId = user.id || null;
    }
    return existing;
  }

  const entry = {
    token,
    code: code || null,
    user: user || null,
    userId: user?.id || null
  };
  connectedWearables.push(entry);
  return entry;
}

function removeConnectedWearable(token) {
  const index = connectedWearables.findIndex(item => item.token === token);
  if (index >= 0) connectedWearables.splice(index, 1);
}

function pushNotification(notification, tokenOverride = null) {
  const normalized = {
    id: notification.id || `notif-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    type: notification.type || 'info',
    title: notification.title || 'Actualización',
    message: notification.message || 'Hay una actualización disponible.',
    productId: notification.productId || null,
    product: notification.product || null,
    token: tokenOverride || notification.token || pairedToken || null,
    createdAt: notification.createdAt || new Date().toISOString()
  };

  wearableNotifications.push(normalized);
  while (wearableNotifications.length > 200) {
    wearableNotifications.shift();
  }

  return normalized;
}

app.get('/api/wearable/status', (req, res) => {
  const connected = Boolean(pairedToken) || connectedWearables.length > 0;
  const latest = wearableNotifications[wearableNotifications.length - 1] || null;
  res.json({
    connected,
    battery: connected ? 84 : 0,
    lastSync: pairedToken ? new Date().toISOString() : null,
    message: connected ? 'Wearable sincronizado y listo.' : 'Wearable desconectado. Sincroniza desde tu cuenta web.',
    latestNotification: latest,
    connectedWearables: connectedWearables.length,
    alerts: connected
      ? [
          { level: 'info', message: 'Pulsera lista para recibir actualizaciones del inventario.' },
          { level: 'warning', message: 'Solicitud de sincronización de datos de ventas pendientes.' }
        ]
      : []
  });
});

app.post('/api/wearable/pair', async (req, res) => {
  const { pairingCode, code, userId } = req.body || {};
  const normalizedCode = String(pairingCode || code || '').trim().toUpperCase();

  if (!normalizedCode) {
    return res.status(400).json({ error: 'Código de sincronización requerido.' });
  }

  try {
    const usersResponse = await fetch(`${USERS_SERVICE_URL}/api/wearable/resolve-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: normalizedCode })
    });

    if (!usersResponse.ok) {
      const errorBody = await usersResponse.json().catch(() => null);
      return res.status(usersResponse.status).json({
        error: errorBody?.error || 'Código de sincronización inválido.'
      });
    }

    const data = await usersResponse.json();
    const resolvedUserId = data.user?.id || userId || null;
    pairedToken = data.token || null;
    pairedCode = normalizedCode;
    pairedUserId = resolvedUserId;
    upsertConnectedWearable(pairedToken, normalizedCode, data.user || null);

    if (resolvedUserId) {
      const existingOwned = connectedWearables.find(item => item.userId && item.userId !== resolvedUserId);
      if (existingOwned) {
        existingOwned.userId = resolvedUserId;
      }
    }

    return res.json({
      success: true,
      message: 'Wearable sincronizado correctamente con el usuario asociado a ese código.',
      pairingCode: normalizedCode,
      token: data.token || null,
      user: data.user || null,
      userId: resolvedUserId
    });
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo resolver el código de sincronización.' });
  }
});

app.post('/api/wearable/unpair', (req, res) => {
  const { token, userId } = req.body || {};
  const targetToken = token || pairedToken;

  if (targetToken) {
    const wearableEntry = connectedWearables.find(item => item.token === targetToken);
    if (wearableEntry && userId && wearableEntry.userId && wearableEntry.userId !== userId) {
      return res.status(403).json({ error: 'Este usuario no puede desconectar el wearable de otra sesión.' });
    }
    removeConnectedWearable(targetToken);
  }

  if (targetToken === pairedToken) {
    pairedToken = null;
    pairedCode = null;
    pairedUserId = null;
  }

  res.json({ success: true, message: 'Wearable desconectado correctamente.' });
});


app.post('/api/wearable/notify', (req, res) => {
  const { type, title, message, productId, product, token, notifyAll, targets, userId } = req.body || {};
  const rawTargets = Array.isArray(targets) ? targets.filter(Boolean) : [];

  const fallbackTargets = notifyAll
    ? connectedWearables
        .filter(item => !userId || !item.userId || item.userId === userId)
        .map(item => item.token)
        .filter(Boolean)
    : [token || pairedToken].filter(Boolean);

  const uniqueTargets = [...new Set([...rawTargets, ...fallbackTargets])];

  if (uniqueTargets.length === 0) {
    const notification = pushNotification({ type, title, message, productId, product }, null);
    return res.json({ success: true, delivered: 0, notification });
  }

  const notifications = uniqueTargets.map(targetToken => pushNotification({
    type,
    title,
    message,
    productId,
    product
  }, targetToken));

  res.json({ success: true, delivered: notifications.length, notifications });
});

app.get('/api/wearable/notifications', (req, res) => {
  const requestedToken = String(req.query.token || req.headers.authorization?.replace(/^Bearer\s+/i, '') || '').trim();
  const filtered = requestedToken
    ? wearableNotifications.filter(notification => !notification.token || notification.token === requestedToken)
    : wearableNotifications;

  res.json({
    success: true,
    count: filtered.length,
    notifications: filtered.slice(-10).reverse()
  });
});

app.get('/api/wearable/token', (req, res) => {
  if (!pairedToken) {
    return res.status(404).json({ error: 'No hay token sincronizado.' });
  }
  res.json({ token: pairedToken });
});

async function reserveProductFromWearable(productId, quantity, token) {
  if (!productId || !token) {
    throw new Error('Falta productId o token de usuario para reservar desde el wearable.');
  }

  const addResponse = await fetch(`${USERS_SERVICE_URL}/api/cart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ productId, quantity: Number(quantity || 1), source: 'wearable' })
  });

  if (!addResponse.ok) {
    const errorBody = await addResponse.json().catch(() => null);
    throw new Error(errorBody?.error || 'No se pudo crear el artículo en el carrito del wearable.');
  }

  const cartData = await addResponse.json();
  const cartItem = cartData.item;
  if (!cartItem || !cartItem.id) {
    throw new Error('El wearable no devolvió un item válido del carrito.');
  }

  const reserveResponse = await fetch(`${USERS_SERVICE_URL}/api/cart/${cartItem.id}/reserve`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!reserveResponse.ok) {
    const errorBody = await reserveResponse.json().catch(() => null);
    throw new Error(errorBody?.error || 'No se pudo reservar el artículo desde el wearable.');
  }

  const reserveData = await reserveResponse.json();
  return {
    cartItem,
    reservedItem: reserveData.item,
    wearableResponse: reserveData.wearableResponse || null
  };
}

app.post('/api/wearable/interaction', async (req, res) => {
  const { action, productId, quantity, token } = req.body || {};
  const activeToken = token || pairedToken;

  if (typeof action === 'string' && action.startsWith('reserve:')) {
    try {
      const resolvedProductId = action.split(':')[1] || productId;
      const result = await reserveProductFromWearable(resolvedProductId, quantity, activeToken);
      return res.json({
        action,
        success: true,
        message: `Reserva '${resolvedProductId}' aplicada desde wearable y sincronizada con la web.`,
        timestamp: new Date().toISOString(),
        ...result
      });
    } catch (error) {
      return res.status(400).json({
        action,
        success: false,
        message: error.message || 'No se pudo procesar la reserva del wearable.',
        timestamp: new Date().toISOString()
      });
    }
  }

  res.json({
    action,
    success: true,
    message: `Acción '${action}' procesada por el servicio wearable.`,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Mazapin Wearable Service running on http://localhost:${PORT}`);
});
