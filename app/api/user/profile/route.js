import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { verifyToken } from '@/lib/auth';
import { buildProfileInsights } from '@/lib/ai';

export async function POST(request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('scoper_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
    
    const profileData = await request.json();
    const { name, age, occupation, goals, challenges, values } = profileData;
    
    // Validate required fields
    if (!name || !age || !occupation || !goals || !challenges || !values) {
      return NextResponse.json(
        { error: 'All profile fields are required' },
        { status: 400 }
      );
    }
    
    await dbConnect();
    
    // Generate AI insights
    let insights = {};
    try {
      insights = await buildProfileInsights(profileData);
    } catch (aiError) {
      console.error('AI insights error:', aiError);
      insights = { raw_insights: 'Insights will be generated after your first conversation.' };
    }
    
    // Update user profile
    const user = await User.findByIdAndUpdate(
      decoded.userId,
      {
        profile: {
          name,
          age,
          occupation,
          goals,
          challenges,
          values,
          isComplete: true,
        },
        insights: {
          ...insights,
          last_updated: new Date(),
        },
      },
      { new: true }
    );
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        profile: user.profile,
        insights: user.insights,
      },
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('scoper_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
    
    await dbConnect();
    
    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      profile: user.profile,
      insights: user.insights,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: 'Failed to get profile' },
      { status: 500 }
    );
  }
}
