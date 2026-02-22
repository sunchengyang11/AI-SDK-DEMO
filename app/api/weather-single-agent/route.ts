import { openai } from '@ai-sdk/openai';
import { generateText, streamText } from 'ai';
import { NextResponse } from 'next/server';


/**
 * POSTリクエスト処理
 * 単Agentの核心ロジック：LLMで都市名抽出→天気データ生成→結果を流で返却
 */
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1].content as string;

    // LLM一回で都市名抽出+天気生成+説明を行う
    const temps = [18, 20, 22, 25, 28];
    const weathers = ['晴れ', '曇り', '小雨', '曇時々晴れ', '風が強い'];
    const randomTemp = temps[Math.floor(Math.random() * temps.length)];
    const randomWeather = weathers[Math.floor(Math.random() * weathers.length)];
    const humidity = 60 + Math.floor(Math.random() * 20);
    const wind = 1 + Math.floor(Math.random() * 5);

    const { textStream } = await streamText({
      model: openai('gpt-3.5-turbo'),
      prompt: [
        {
          role: 'system',
          content:
            'あなたは天気照会アシスタントです。ユーザーの質問から都市名を抽出し、もし都市名が特定できれば、以下の仮想天気データを使って親しみやすい日本語で天気を説明してください。都市名が特定できない場合は「照会する都市名を明確に入力してください、例：北京の天気を教えて」とだけ返してください。\n' +
            `仮想天気データ例: \n【{{city}}のリアルタイム天気】\n気温：${randomTemp}℃\n体感温度：${randomTemp - 2}℃\n天気状況：${randomWeather}\n湿度：${humidity}%\n風速：${wind}m/s`
        },
        {
          role: 'user',
          content: lastMessage
        }
      ],
      maxRetries: 2,
    });

    return new NextResponse(textStream, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } catch (error) {
    console.error('Error in weather-single-agent:', error);
    return new NextResponse('申し訳ございません。天気情報の取得に失敗しました。もう一度お試しください。', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}