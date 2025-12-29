import { NextResponse } from 'next/server';
// @ts-ignore
import googleTrends from 'google-trends-api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');
  
  // Verify API Token
  const authHeader = request.headers.get('Authorization');
  const expectedToken = process.env.NEXT_PUBLIC_TRENDS_API_TOKEN;

  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: 'Unauthorized: Invalid or missing API token' }, { status: 401 });
  }

  if (!keyword) {
    return NextResponse.json({ error: 'Keyword is required' }, { status: 400 });
  }

  try {
    // Fetch related queries and interest by region
    const [queriesResults, regionResults] = await Promise.all([
      googleTrends.relatedQueries({
        keyword: keyword,
        startTime: new Date(new Date().setDate(new Date().getDate() - 7)),
        hl: 'en-US',
      }),
      googleTrends.interestByRegion({
        keyword: keyword,
        startTime: new Date(new Date().setDate(new Date().getDate() - 7)),
        resolution: 'COUNTRY',
        hl: 'en-US',
      })
    ]);

    let parsedQueries, parsedRegions;
    try {
      parsedQueries = JSON.parse(queriesResults);
    } catch (e) {
      console.error('Failed to parse queries results:', queriesResults.substring(0, 100));
      throw new Error('Google Trends returned an invalid response (likely rate limited). Try a different keyword or wait a moment.');
    }

    try {
      parsedRegions = JSON.parse(regionResults);
    } catch (e) {
      console.error('Failed to parse regions results:', regionResults.substring(0, 100));
      throw new Error('Google Trends returned an invalid response for regions.');
    }
    
    const trendingQueries = parsedQueries.default?.rankedList?.[0]?.rankedKeyword || [];
    const risingQueries = parsedQueries.default?.rankedList?.[1]?.rankedKeyword || [];
    const topRegions = parsedRegions.default?.geoMapData || [];

    return NextResponse.json({
      keyword,
      trending: trendingQueries.map((q: any) => ({
        query: q.query,
        value: q.value,
        link: q.link
      })),
      rising: risingQueries.map((q: any) => ({
        query: q.query,
        value: q.value,
        link: q.link
      })),
      regions: topRegions
        .sort((a: any, b: any) => b.value[0] - a.value[0])
        .slice(0, 10)
        .map((r: any) => ({
          geoName: r.geoName,
          value: r.value[0]
        }))
    });
  } catch (error: any) {
    console.error('Google Trends API error:', error);
    return NextResponse.json({ error: 'Failed to fetch trends', details: error.message }, { status: 500 });
  }
}

