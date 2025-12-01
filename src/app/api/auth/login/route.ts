import { NextRequest, NextResponse } from 'next/server';
import { loginUserProcedural } from '@/lib/procedural-auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;
    
    // Get client information
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'Unknown';

    // Use procedural programming paradigm for login
    const result = await loginUserProcedural(
      email,
      password,
      ipAddress,
      userAgent
    );

    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          errors: result.errors 
        },
        { status: 401 }
      );
    }

    // Create response with session cookie
    const response = NextResponse.json({
      success: true,
      message: result.message,
      user: {
        id: result.user!.id,
        email: result.user!.email,
        role: result.user!.getRole(),
        permissions: result.user!.getPermissions(),
        lastLoginAt: result.user!.lastLoginAt
      }
    });

    // Set HTTPOnly cookie for session
    response.cookies.set('sessionId', result.session!.sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Internal server error'] 
      },
      { status: 500 }
    );
  }
}
