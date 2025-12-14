import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    const ADMIN_HASH = process.env.ADMIN_HASH_SAFE;

    console.log('=== DEBUG LOGIN ===');
    console.log('Password primit:', password);
    console.log('Hash din env:', ADMIN_HASH);
    console.log('Lungime hash:', ADMIN_HASH?.length);

    if (!password || !ADMIN_HASH) {
      return NextResponse.json(
        { error: 'Parolă incorectă' },
        { status: 401 }
      );
    }

    // Verificăm hash-ul bcrypt
    console.log('Înainte de bcrypt.compare...');
    const isValid = await bcrypt.compare(password, ADMIN_HASH);
    console.log('Rezultat bcrypt.compare:', isValid);
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Parolă incorectă' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set('admin_session', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error CATCH:', error);
    return NextResponse.json(
      { error: 'Eroare internă server' },
      { status: 500 }
    );
  }
}