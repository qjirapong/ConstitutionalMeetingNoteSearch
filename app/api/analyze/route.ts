import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

// OpenAI Configuration Constants
const OPENAI_MODEL = 'gpt-4o-mini'
const OPENAI_TEMPERATURE = 0.7
const OPENAI_MAX_TOKENS = 2000

// Type Definitions
interface AnalysisData {
  overview?: string
  investmentThesis?: string
  risks?: string
  caveats?: string[]
  sources?: string[]
}

interface AnalysisResult {
  symbol: string
  analysis: string
  caveats: string[]
  sources: string[]
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

// Helper function to search for stock information
async function searchStockInfo(symbol: string): Promise<string> {
  // Determine if it's a Thai stock
  const isThai = symbol.endsWith('.BK')
  const cleanSymbol = symbol.replace('.BK', '')
  
  let searchContext = ''
  
  if (isThai) {
    searchContext = `
Thai Stock: ${cleanSymbol}
Market: Stock Exchange of Thailand (SET)

Please analyze this Thai stock considering:
- Recent performance on the SET
- Company fundamentals and business model
- Thai market conditions and regulations
- Currency considerations (THB)
- Any relevant news from Thai financial sources
`
  } else {
    searchContext = `
US Stock: ${symbol}
Market: US Stock Exchanges (NYSE/NASDAQ)

Please analyze this US stock considering:
- Recent performance and market trends
- Company fundamentals and business model
- SEC filings and regulatory compliance
- Recent news and market sentiment
- Any controversies or red flags
`
  }
  
  return searchContext
}

// Main analysis function using OpenAI
async function analyzeStock(symbol: string) {
  try {
    // Get search context
    const searchContext = await searchStockInfo(symbol)
    const isThai = symbol.endsWith('.BK')
    
    // Create the AI agent prompt
    const systemPrompt = `You are a professional stock market analyst and financial advisor. Your role is to provide comprehensive, balanced analysis of stocks including both opportunities and risks.

When analyzing a stock, you should:
1. Provide an overview of the company and its business model
2. Discuss why someone might want to invest (growth potential, fundamentals, market position)
3. Highlight important risks, caveats, and red flags
4. Reference relevant sources like SEC filings, financial news, and market data
5. Maintain objectivity and provide balanced perspective

IMPORTANT: Format your response as valid JSON with this structure:
{
  "overview": "Brief company description and business model",
  "investmentThesis": "Why someone might invest - discuss growth potential, fundamentals, market position",
  "risks": "Key risks and concerns",
  "caveats": ["Specific caveat 1", "Specific caveat 2", "Specific caveat 3", "Specific caveat 4", "Specific caveat 5"],
  "sources": ["Source 1", "Source 2", "Source 3"]
}

Be honest about data limitations. If you lack recent data, mention it in the overview.`

    const userPrompt = `${searchContext}

Analyze ${symbol} and provide a comprehensive JSON response covering:
1. Company overview and business model
2. Investment thesis with specific reasons to invest
3. Key risks and concerns
4. 5 specific caveats or warnings investors should know
5. Sources referenced (SEC filings, market data, financial news, etc.)

Respond ONLY with valid JSON matching the required structure.`

    // Call OpenAI API with JSON mode
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: OPENAI_TEMPERATURE,
      max_tokens: OPENAI_MAX_TOKENS,
      response_format: { type: 'json_object' },
    })

    const responseText = completion.choices[0].message.content || '{}'
    let analysisData: AnalysisData
    
    try {
      analysisData = JSON.parse(responseText)
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
      throw new Error('Failed to parse analysis response')
    }
    
    // Format the analysis text
    const analysisText = formatAnalysis(analysisData)
    
    // Get caveats with fallbacks based on stock type
    const caveats = analysisData.caveats && analysisData.caveats.length > 0
      ? analysisData.caveats
      : getDefaultCaveats(isThai)
    
    // Get sources
    const sources = analysisData.sources && analysisData.sources.length > 0
      ? analysisData.sources
      : getDefaultSources(isThai)
    
    return {
      symbol,
      analysis: analysisText,
      caveats,
      sources,
    }
  } catch (error) {
    console.error('Error analyzing stock:', error)
    throw error
  }
}

// Helper function to format analysis from structured data
function formatAnalysis(data: AnalysisData): string {
  const sections = []
  
  if (data.overview) {
    sections.push(`📊 Company Overview\n${data.overview}`)
  }
  
  if (data.investmentThesis) {
    sections.push(`💡 Investment Thesis\n${data.investmentThesis}`)
  }
  
  if (data.risks) {
    sections.push(`⚠️ Risks & Concerns\n${data.risks}`)
  }
  
  return sections.join('\n\n')
}

// Helper function to get default caveats based on stock type
function getDefaultCaveats(isThai: boolean): string[] {
  if (isThai) {
    return [
      'Past performance does not guarantee future results',
      'Thai market volatility and currency risk (THB) should be considered',
      'Limited English-language information may be available',
      'Always conduct your own due diligence and check SET filings',
      'Consider consulting with a financial advisor familiar with Thai markets'
    ]
  }
  
  return [
    'Past performance does not guarantee future results',
    'Market conditions and company fundamentals can change rapidly',
    'Review SEC filings and recent quarterly reports before investing',
    'Consider your risk tolerance and investment timeline',
    'Always consult with a qualified financial advisor before making investment decisions'
  ]
}

// Helper function to get default sources based on stock type
function getDefaultSources(isThai: boolean): string[] {
  const sources = ['OpenAI GPT-4 Analysis']
  
  if (isThai) {
    sources.push('Stock Exchange of Thailand (SET)', 'Thai financial market data')
  } else {
    sources.push('SEC Filings and Reports', 'US financial market data')
  }
  
  sources.push('Public financial news and market sentiment')
  
  return sources
}

export async function POST(request: NextRequest) {
  try {
    const { symbol } = await request.json()
    
    if (!symbol || typeof symbol !== 'string') {
      return NextResponse.json(
        { error: 'Invalid stock symbol' },
        { status: 400 }
      )
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Clean the symbol
    const cleanedSymbol = symbol.trim().toUpperCase()
    
    // Analyze the stock
    const result = await analyzeStock(cleanedSymbol)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze stock. Please try again.' },
      { status: 500 }
    )
  }
}
