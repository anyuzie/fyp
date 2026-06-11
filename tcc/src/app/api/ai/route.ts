// SHIFTED ROUTE TO BACKEND

// import { NextRequest, NextResponse } from 'next/server';

// export async function POST(req: NextRequest) {
//     if (!process.env.GEMINI_API_KEY) {
//         return NextResponse.json({ error: 'Missing API key' }, { status: 500 });
//     }

//     const { system, messages, max_tokens } = await req.json();

//     const res = await fetch(
//         `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
//         {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//                 systemInstruction: { parts: [{ text: system }] },
//                 contents: messages.map((m: { role: string; content: string }) => ({
//                     role: m.role === 'assistant' ? 'model' : 'user',
//                     parts: [{ text: m.content }],
//                 })),
//                 generationConfig: { maxOutputTokens: max_tokens },
//             }),
//         }
//     );

//     const data = await res.json();

//     if (!res.ok) {
//         console.error('Gemini error:', JSON.stringify(data, null, 2));
//         return NextResponse.json(data, { status: res.status });
//     }

//     return NextResponse.json(data);
// }
