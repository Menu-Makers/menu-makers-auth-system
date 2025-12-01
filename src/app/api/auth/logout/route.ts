import { NextRequest, NextResponse } from 'next/server';
import { logoutUserProcedural } from '@/lib/procedural-auth';

export async function POST(request: NextRequest) {
  try {
    // Get session ID from cookie
    const sessionId = request.cookies.get('sessionId')?.value;

    if (!sessionId) {
      return NextResponse.json(
        { 
          success: false, 
          errors: ['No session found'] 
        },
        { status: 401 }
      );
    }

    // Use procedural programming paradigm for logout
    const result = await logoutUserProcedural(sessionId);

    // Create response
    const response = NextResponse.json({
      success: result.success,
      message: result.message || 'Logout completed',
      errors: result.errors
    });

    // Clear the session cookie
    response.cookies.set('sessionId', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Logout API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Internal server error'] 
      },
      { status: 500 }
    );
  }
}
