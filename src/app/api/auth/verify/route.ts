import { NextRequest, NextResponse } from 'next/server';
import { validateUserSessionProcedural } from '@/lib/procedural-auth';

export async function GET(request: NextRequest) {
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

    // Use procedural programming paradigm for session validation
    const result = await validateUserSessionProcedural(sessionId);

    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          errors: result.errors 
        },
        { status: 401 }
      );
    }

    // Return user information
    return NextResponse.json({
      success: true,
      user: {
        id: result.user!.id,
        email: result.user!.email,
        role: result.user!.getRole(),
        permissions: result.user!.getPermissions(),
        createdAt: result.user!.createdAt,
        lastLoginAt: result.user!.lastLoginAt
      },
      session: {
        expiresAt: result.session!.expiresAt
      }
    });

  } catch (error) {
    console.error('Session verification API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Internal server error'] 
      },
      { status: 500 }
    );
  }
}
