import { NextRequest, NextResponse } from 'next/server';
import { registerUserProcedural } from '@/lib/procedural-auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, confirmPassword, isAdmin } = body;
    
    // Get client IP address
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     '127.0.0.1';

    // Use procedural programming paradigm for registration
    const result = await registerUserProcedural(
      email,
      password,
      confirmPassword,
      ipAddress,
      isAdmin || false
    );

    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          errors: result.errors 
        },
        { status: 400 }
      );
    }

    // Return success without sensitive data
    return NextResponse.json({
      success: true,
      message: result.message,
      user: {
        id: result.user!.id,
        email: result.user!.email,
        role: result.user!.getRole(),
        createdAt: result.user!.createdAt
      }
    });

  } catch (error) {
    console.error('Registration API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Internal server error'] 
      },
      { status: 500 }
    );
  }
}
