import { NextRequest, NextResponse } from 'next/server';

let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: 'https://api.deepseek.com/v1',
      });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();
    const income = inputs?.income || '';
    const expenses = inputs?.expenses || '';
    const goals = inputs?.goals || '';
    const timeframe = inputs?.timeframe || 'monthly';

    const prompt = `You are an expert personal finance advisor. Create a comprehensive monthly budget and savings plan based on:

Monthly Net Income: $${income}
Current Monthly Expenses: ${expenses || 'Not specified'}
Financial Goals: ${goals || 'Not specified'}
Planning Timeframe: ${timeframe}

Provide:
1. A detailed monthly budget breakdown (needs vs wants, 50/30/20 rule application)
2. Suggested savings allocation targeting ${goals || 'financial stability'}
3. Specific actionable steps to reduce expenses
4. A prioritized savings roadmap with milestones
5. Warning signs of overspending to watch for
6. Best savings strategies for the timeframe selected

Format with clear sections, dollar amounts, and percentages. Be practical and motivating.`;

    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
