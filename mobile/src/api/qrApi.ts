// src/api/qrApi.ts
// ─────────────────────────────────────────────────────────
// ÚNICO lugar donde se configura la conexión con P1.
// Para pasar a producción hacer DOS cambios:
//   1. Cambiar API_BASE por la URL real de P1
//   2. Cambiar USE_MOCK a false
// ─────────────────────────────────────────────────────────

import axios from 'axios';
import { useSessionStore } from '../store/useSessionStore';

// ↓↓↓ CAMBIAR cuando P1 entregue la URL de deploy ↓↓↓
const API_BASE = 'https://iushpay.onrender.com';
// ↑↑↑ ─────────────────────────────────────────── ↑↑↑

const USE_MOCK = false; // ← cambiar a false cuando P1 esté listo

// ─── Cliente axios ────────────────────────────────────────
const client = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: agrega el Bearer token en cada petición
// Cuando P1 integre auth, el token vendrá del store de sesión
client.interceptors.request.use((config) => {
  const token = getSessionToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// TODO: reemplazar por useSessionStore cuando P1 integre auth
function getSessionToken(): string | null {
  return useSessionStore.getState().token;
}

// ─── Tipos — contrato real de P1 ─────────────────────────

// GET /api/access/qr/{userId}
// Respuesta: string (el JWT directamente)
export type GenerateQRResponse = {
  token: string;
};

// POST /api/access/validate
// Body:
export type ValidateQRRequest = {
  token: string;
  method: AccessMethod;
  fee: number;
};

// AccessMethod enum — igual que en P1
export type AccessMethod = 'QR' | 'Carnet';

// Respuesta exitosa de P1: { authorized, remainingBalance }
export type ValidateQRSuccess = {
  valid: true;
  authorized: boolean;
  remainingBalance: number;
};

export type ValidateQRFailure = {
  valid: false;
  reason: 'expired' | 'invalid' | 'insufficient_balance' | 'wallet_not_found';
};

export type ValidateQRResponse = ValidateQRSuccess | ValidateQRFailure;

// ─── Mock local (semana 1-2) ──────────────────────────────

async function mockGenerateQR(): Promise<GenerateQRResponse> {
  await new Promise(r => setTimeout(r, 400));
  return { token: 'mock.jwt.token.' + Date.now() };
}

async function mockValidateQR(token: string): Promise<ValidateQRResponse> {
  await new Promise(r => setTimeout(r, 600));
  if (token.includes('expired')) {
    return { valid: false, reason: 'expired' };
  }
  return {
    valid: true,
    authorized: true,
    remainingBalance: 45500,
  };
}

// ─── Funciones reales (se activan con USE_MOCK = false) ───

async function realGenerateQR(userId: string): Promise<GenerateQRResponse> {
  console.log('Llamando QR endpoint:', `/api/access/qr/${userId}`);
  try {
    const res = await client.get(`/api/access/qr`);
    console.log('QR response status:', res.status);
    console.log('QR response data:', JSON.stringify(res.data));
    return { token: typeof res.data === 'string' ? res.data : JSON.stringify(res.data) };
  } catch (err: any) {
    console.log('QR error message:', err?.message);
    console.log('QR error status:', err?.response?.status);
    console.log('QR error data:', JSON.stringify(err?.response?.data));
    throw err;
  }
}

async function realValidateQR(token: string): Promise<ValidateQRResponse> {
  try {
    const body = {
      token,
      method: 0,
      fee: 3800,
    };
    console.log('Validando QR con body:', JSON.stringify(body));
    const res = await client.post('/api/access/validate', body);
    console.log('Validate response:', JSON.stringify(res.data));
    const data = res.data as { authorized: boolean; remainingBalance: number };
    return {
      valid: true,
      authorized: data.authorized,
      remainingBalance: data.remainingBalance,
    };
  } catch (err: any) {
    console.log('Validate error status:', err?.response?.status);
    console.log('Validate error data:', JSON.stringify(err?.response?.data));
    const message: string = err?.response?.data?.message ?? '';
    if (message.toLowerCase().includes('inválido') || message.toLowerCase().includes('invalid')) {
      return { valid: false, reason: 'invalid' };
    }
    if (message.toLowerCase().includes('saldo') || message.toLowerCase().includes('balance')) {
      return { valid: false, reason: 'insufficient_balance' };
    }
    if (message.toLowerCase().includes('wallet')) {
      return { valid: false, reason: 'wallet_not_found' };
    }
    return { valid: false, reason: 'invalid' };
  }
}

// ─── Exports públicos ─────────────────────────────────────

export async function generateQR(userId: string): Promise<GenerateQRResponse> {
  if (USE_MOCK) return mockGenerateQR();
  return realGenerateQR(userId);
}

export async function validateQR(token: string): Promise<ValidateQRResponse> {
  if (USE_MOCK) return mockValidateQR(token);
  return realValidateQR(token);
}
