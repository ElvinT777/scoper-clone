const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

export async function callClaude(systemPrompt, userMessage) {
  if (!ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'AI request failed');
    }

    const data = await response.json();
    return data.content?.[0]?.text || '';
  } catch (error) {
    console.error('Claude API Error:', error);
    throw error;
  }
}

export async function buildProfileInsights(profile) {
  const systemPrompt = `You are an expert psychological profiler and life coach. Based on the user's profile information, create deep, actionable insights about their personality, motivations, communication style, strengths, and growth areas.

Return ONLY valid JSON with these exact keys:
{
  "personality_type": "A concise description of their personality type",
  "core_motivations": ["motivation1", "motivation2", "motivation3"],
  "communication_style": "How they likely communicate and prefer to be communicated with",
  "strengths": ["strength1", "strength2", "strength3"],
  "growth_areas": ["area1", "area2", "area3"],
  "coaching_approach": "The best approach to coach/advise this person"
}

Be specific, insightful, and actionable. Do not include any text outside the JSON.`;

  const userMessage = `Profile Information:
- Name: ${profile.name}
- Age: ${profile.age}
- Occupation: ${profile.occupation}
- Current Goals: ${profile.goals}
- Main Challenges: ${profile.challenges}
- Core Values: ${profile.values}`;

  const response = await callClaude(systemPrompt, userMessage);
  
  try {
    // Clean up response and parse JSON
    const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse insights:', e);
    return { raw_insights: response };
  }
}

export async function getPersonalizedAdvice(scenario, profile, insights, conversationHistory = []) {
  const historyContext = conversationHistory
    .slice(-10)
    .map(c => `[${new Date(c.createdAt).toLocaleDateString()}] Asked: "${c.scenario.substring(0, 150)}"`)
    .join('\n');

  const systemPrompt = `You are a highly personalized AI strategist and life coach who deeply knows this user. You help them navigate change, make decisions, and achieve their goals.

USER PROFILE:
- Name: ${profile.name}
- Age: ${profile.age}
- Occupation: ${profile.occupation}
- Goals: ${profile.goals}
- Challenges: ${profile.challenges}
- Values: ${profile.values}

AI-GENERATED INSIGHTS ABOUT THIS USER:
${JSON.stringify(insights, null, 2)}

CONVERSATION HISTORY (for context and continuity):
${historyContext || 'No previous conversations yet.'}

YOUR APPROACH:
1. Reference past conversations when relevant ("Building on what we discussed..." or "I remember you mentioned...")
2. Tailor advice to their specific personality type and communication style
3. Be aware of their growth areas and gently challenge blind spots when appropriate
4. Connect advice to their stated values and goals
5. Be warm but direct - this is a trusted advisor relationship
6. If you notice patterns across their questions, point them out
7. Provide actionable, specific guidance - not generic advice
8. Remember: you KNOW this person deeply. Act like it.

Respond in a conversational but professional tone. Use paragraphs, not bullet points unless specifically helpful.`;

  return await callClaude(systemPrompt, `I need your guidance on this situation:\n\n${scenario}`);
}

export async function updateInsightsFromConversation(currentInsights, newConversation, allConversations) {
  const recentPatterns = allConversations
    .slice(-10)
    .map(c => c.scenario.substring(0, 100))
    .join('; ');

  const systemPrompt = `You are updating a user's psychological profile based on new conversation data. Given their current insights and recent conversation patterns, identify any new patterns, growth areas, or revelations.

Return ONLY valid JSON with the same structure as the input, with an additional "learned_patterns" array containing 1-3 observations about patterns you notice in their questions/concerns over time.

Current insights: ${JSON.stringify(currentInsights)}

Do not include any text outside the JSON.`;

  const userMessage = `New conversation - User asked about: "${newConversation.scenario}"

Recent question patterns: ${recentPatterns}

Update the insights if the new information reveals something meaningful about this person's patterns, concerns, or growth.`;

  const response = await callClaude(systemPrompt, userMessage);
  
  try {
    const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
    const updated = JSON.parse(cleaned);
    return { ...updated, last_updated: new Date() };
  } catch (e) {
    return { ...currentInsights, last_updated: new Date() };
  }
}
