import { cookies } from 'next/headers';

// Numele cookie-ului trebuie să coincidă cu cel setat în route.ts
const COOKIE_NAME = 'admin_session';

export interface AdminSession {
  isAdmin: true;
}

// Verifică dacă utilizatorul este admin (folosit în Dashboard)
export async function isAdmin(): Promise<boolean> {
  // În Next.js App Router recent, cookies() trebuie așteptat cu await
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME);

  // Dacă avem cookie-ul, înseamnă că ești logat
  return !!session;
}

// Funcție pentru Logout (folosită de butonul de ieșire)
export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// --- Funcții Helper (Păstrate pentru compatibilitate) ---

// Verificarea parolei se face acum direct în route.ts, 
// dar lăsăm funcția aici în caz că o refolosești altundeva.
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
  return password === ADMIN_PASSWORD;
}

// Această funcție nu mai e necesară critic, deoarece setăm cookie-ul manual în route.ts,
// dar o lăsăm definită ca să nu ai erori de import în alte fișiere.
export async function setAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, 'true', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 ore
    path: '/',
  });
}