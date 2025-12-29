'use client';

import { useState } from 'react';

interface TrendResult {
  query: string;
  value: number | string;
  link: string;
}

interface RegionResult {
  geoName: string;
  value: number;
}

interface TrendsData {
  keyword: string;
  trending: TrendResult[];
  rising: TrendResult[];
  regions: RegionResult[];
}

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [data, setData] = useState<TrendsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const token = process.env.NEXT_PUBLIC_TRENDS_API_TOKEN;
      const response = await fetch(`/api/trends?keyword=${encodeURIComponent(keyword)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Failed to fetch trends');
      }
      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            Trend Finder
          </h1>
          <p className="text-lg text-gray-600">
            Discover what's trending around your keywords using Google Trends.
          </p>
        </div>

        <form onSubmit={fetchTrends} className="mb-12">
          <div className="flex gap-4">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Enter a keyword (e.g. AI, Crypto, Cooking)"
              className="flex-1 min-w-0 block w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Find Trends'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {data && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-bold text-gray-900">Top Trending Queries</h2>
                </div>
                <ul className="divide-y divide-gray-200">
                  {data.trending.length > 0 ? (
                    data.trending.map((item, idx) => (
                      <li key={idx} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-900 font-medium">{item.query}</span>
                          <span className="text-gray-500 text-sm">Score: {item.value}</span>
                        </div>
                        <a
                          href={`https://www.google.com${item.link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 text-xs hover:underline mt-1 block"
                        >
                          View on Google Trends
                        </a>
                      </li>
                    ))
                  ) : (
                    <li className="px-6 py-4 text-gray-500 italic">No top queries found.</li>
                  )}
                </ul>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-bold text-gray-900">Rising Queries</h2>
                </div>
                <ul className="divide-y divide-gray-200">
                  {data.rising.length > 0 ? (
                    data.rising.map((item, idx) => (
                      <li key={idx} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-900 font-medium">{item.query}</span>
                          <span className="text-blue-600 text-sm font-semibold">{item.value}</span>
                        </div>
                        <a
                          href={`https://www.google.com${item.link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 text-xs hover:underline mt-1 block"
                        >
                          View on Google Trends
                        </a>
                      </li>
                    ))
                  ) : (
                    <li className="px-6 py-4 text-gray-500 italic">No rising queries found.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900">Trending by Region</h2>
              </div>
              <div className="px-6 py-4">
                {data.regions.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                    {data.regions.map((region, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <div className="text-sm font-semibold text-gray-900 truncate" title={region.geoName}>
                          {region.geoName}
                        </div>
                        <div className="text-blue-600 font-bold">{region.value}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: `${region.value}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No regional data available.</p>
                )}
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
              <h2 className="text-lg font-bold text-blue-900 mb-4">Explore More Sources for "{data.keyword}"</h2>
              <div className="flex flex-wrap gap-4">
                <a
                  href={`https://www.reddit.com/search/?q=${encodeURIComponent(data.keyword)}&t=day`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  Reddit Discussions
                </a>
                <a
                  href={`https://twitter.com/search?q=${encodeURIComponent(data.keyword)}&src=typed_query&f=live`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  Twitter / X Live
                </a>
                <a
                  href={`https://news.google.com/search?q=${encodeURIComponent(data.keyword)}&hl=en-US&gl=US&ceid=US:en`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  Google News
                </a>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(data.keyword)}&sp=CAI%253D`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  YouTube Trends
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
