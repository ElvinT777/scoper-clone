import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import Conversation from '@/lib/models/Conversation';
import { verifyToken } from '@/lib/auth';
import { getPersonalizedAdvice, updateInsightsFromConversation } from '@/lib/ai';

// GET - Fetch all conversations for a user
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
    
    const conversations = await Conversation.find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(100);
    
    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}

// POST - Create a new conversation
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
    
    const { scenario } = await request.json();
    
    if (!scenario || scenario.trim().length === 0) {
      return NextResponse.json(
        { error: 'Please provide a scenario or question' },
        { status: 400 }
      );
    }
    
    await dbConnect();
    
    // Get user profile and insights
    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    if (!user.profile?.isComplete) {
      return NextResponse.json(
        { error: 'Please complete your profile first' },
        { status: 400 }
      );
    }
    
    // Get conversation history
    const conversationHistory = await Conversation.find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(10);
    
    // Get personalized advice from AI
    let response;
    try {
      response = await getPersonalizedAdvice(
        scenario,
        user.profile,
        user.insights || {},
        conversationHistory
      );
    } catch (aiError) {
      console.error('AI error:', aiError);
      return NextResponse.json(
        { error: 'Failed to generate advice. Please try again.' },
        { status: 500 }
      );
    }
    
    // Save the conversation
    const conversation = await Conversation.create({
      userId: decoded.userId,
      scenario,
      response,
    });
    
    // Update insights in background (don't wait for it)
    updateInsightsInBackground(user, conversation, conversationHistory);
    
    return NextResponse.json({
      success: true,
      response,
      conversation: {
        id: conversation._id,
        scenario: conversation.scenario,
        response: conversation.response,
        createdAt: conversation.createdAt,
      },
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json(
      { error: 'Failed to process your request' },
      { status: 500 }
    );
  }
}

// Background function to update insights
async function updateInsightsInBackground(user, newConversation, allConversations) {
  try {
    const updatedInsights = await updateInsightsFromConversation(
      user.insights || {},
      newConversation,
      [...allConversations, newConversation]
    );
    
    await User.findByIdAndUpdate(user._id, {
      insights: updatedInsights,
    });
  } catch (error) {
    console.error('Background insights update error:', error);
    // Silently fail - this is a background optimization
  }
}
