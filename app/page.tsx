'use client'

import { useState } from 'react'

interface AnalysisResult {
  symbol: string
  analysis: string
  caveats: string[]
  sources: string[]
}

export default function Home() {
  const [symbol, setSymbol] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symbol }),
      })

      if (!response.ok) {
        throw new Error('Failed to analyze stock')
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              📈 Stock Analysis AI
            </h1>
            <p className="text-xl text-gray-600">
              AI-powered insights for US and Thai stocks
            </p>
          </div>

          {/* Input Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <form onSubmit={handleSubmit}>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="Enter stock symbol (e.g., AAPL, TSLA, PTT.BK)"
                  className="flex-1 px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Analyzing...' : 'Analyze'}
                </button>
              </div>
              <p className="mt-4 text-sm text-gray-500">
                💡 Tip: For Thai stocks, add .BK suffix (e.g., PTT.BK, CPALL.BK)
              </p>
            </form>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Analyzing stock data and gathering insights...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 text-center">
              <p className="text-red-600 font-semibold">❌ {error}</p>
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <div className="space-y-6">
              {/* Main Analysis */}
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  {result.symbol}
                </h2>
                <div className="prose max-w-none">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    📊 Analysis & Investment Insights
                  </h3>
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {result.analysis}
                  </div>
                </div>
              </div>

              {/* Caveats */}
              {result.caveats && result.caveats.length > 0 && (
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl shadow-lg p-8">
                  <h3 className="text-xl font-semibold text-yellow-800 mb-4">
                    ⚠️ Important Caveats & Risks
                  </h3>
                  <ul className="space-y-2">
                    {result.caveats.map((caveat, idx) => (
                      <li key={idx} className="text-gray-700 flex items-start">
                        <span className="mr-2">•</span>
                        <span>{caveat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sources */}
              {result.sources && result.sources.length > 0 && (
                <div className="bg-gray-50 rounded-2xl shadow-lg p-8">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    📚 Sources & References
                  </h3>
                  <ul className="space-y-2">
                    {result.sources.map((source, idx) => (
                      <li key={idx} className="text-gray-600 text-sm">
                        {source}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              <div className="bg-gray-100 rounded-xl p-6 text-center">
                <p className="text-sm text-gray-600">
                  ⚠️ <strong>Disclaimer:</strong> This analysis is for informational purposes only and should not be considered financial advice. 
                  Always do your own research and consult with a qualified financial advisor before making investment decisions.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
