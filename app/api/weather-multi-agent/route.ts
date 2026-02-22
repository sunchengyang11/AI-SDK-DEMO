import { openai } from '@ai-sdk/openai';
import { generateText, streamText } from 'ai';
import { NextResponse } from 'next/server';

/**
 * 仮想天気データ生成関数
 * @param city 照会する都市名
 * @returns 仮想的な天気データオブジェクト
 */
const generateWeatherData = async (city: string) => {
  const temps = [15, 18, 21, 24, 27];
  const weathers = ['晴れ', '曇り', '小雨', '雷雲', '晴れ時々曇り'];
  const randomTemp = temps[Math.floor(Math.random() * temps.length)];
  const randomWeather = weathers[Math.floor(Math.random() * weathers.length)];

  return {
    city: city,
    temp: randomTemp,
    feelsLike: randomTemp - 3,
    description: randomWeather,
    humidity: 55 + Math.floor(Math.random() * 25),
    windSpeed: 0.5 + Math.floor(Math.random() * 6),
  };
};

/**
 * POSTリクエスト処理
 * 多Agentの核心ロジック：3つのAgentで責任を分担して処理
 */
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const userInput = messages[messages.length - 1].content as string;

    // Agent 1：意図抽出Agent
    const cityExtract = await generateText({
      model: openai('gpt-3.5-turbo'),
      prompt: [
        { role: 'system', content: 'あなたは意図抽出アシスタントです。ユーザーの天気照会リクエストから都市名のみを抽出し、他の内容は返さないでください。都市名が特定できない場合は「都市名を特定できません」を返却してください。' },
        { role: 'user', content: userInput }
      ],
      maxRetries: 2,
    });
    const city = cityExtract.text.trim() || '都市名を特定できません';
    if (city === '都市名を特定できません') {
      return new NextResponse('照会する都市名を明確に入力してください、例：上海', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    // Agent 2：天気生成Agent
    const weatherData = await generateWeatherData(city);

    // Agent 3：結果整形Agent（流式返却）
    const { textStream } = await streamText({
      model: openai('gpt-3.5-turbo'),
      prompt: [
        { role: 'system', content: 'あなたは結果整形アシスタントです。受け取った天気データを親しみやすい日本語に整形し、改行を適切に入れて読みやすくしてください。' },
        { role: 'user', content: `以下の天気データを整形してください：${JSON.stringify(weatherData)}` }
      ],
      maxRetries: 2,
    });

    return new NextResponse(textStream, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } catch (error) {
    console.error('Error in weather-multi-agent:', error);
    return new NextResponse('申し訳ございません。天気情報の取得に失敗しました。もう一度お試しください。', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}