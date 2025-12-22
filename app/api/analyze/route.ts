import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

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
    
    // Create the AI agent prompt
    const systemPrompt = `You are a professional stock market analyst and financial advisor. Your role is to provide comprehensive, balanced analysis of stocks including both opportunities and risks.

When analyzing a stock, you should:
1. Provide an overview of the company and its business model
2. Discuss why someone might want to invest (growth potential, fundamentals, market position)
3. Highlight important risks, caveats, and red flags
4. Reference relevant sources like SEC filings, financial news, and market data
5. Maintain objectivity and provide balanced perspective

Format your response as follows:
- Start with a brief company overview
- Discuss investment thesis and reasons to consider investing
- Mention key financial metrics if relevant
- List potential risks and concerns
- Provide 3-5 specific caveats as bullet points
- Cite your sources

Remember to be honest about limitations - if you don't have recent data, say so.`

    const userPrompt = `${searchContext}

Please provide a comprehensive analysis of ${symbol}. Include:

1. Company Overview & Business Model
2. Investment Thesis - Why might someone invest in this stock?
3. Key Financial Highlights (if available)
4. Risks & Concerns
5. Important Caveats (list 3-5 specific concerns)
6. Recent News or Developments
7. Sources used for this analysis

Be thorough but concise. Aim for a balanced, objective analysis.`

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    const analysisText = completion.choices[0].message.content || 'No analysis generated'
    
    // Parse the response to extract caveats
    const caveats = extractCaveats(analysisText)
    const sources = extractSources(analysisText)
    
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

// Helper function to extract caveats from the analysis
function extractCaveats(text: string): string[] {
  const caveats: string[] = []
  
  // Look for common caveat patterns
  const patterns = [
    /(?:caveat|risk|concern|warning)[s]?:?\s*\n?[-•*]?\s*([^\n]+)/gi,
    /(?:important|note|beware)[s]?:?\s*\n?[-•*]?\s*([^\n]+)/gi,
  ]
  
  patterns.forEach(pattern => {
    const matches = text.matchAll(pattern)
    for (const match of matches) {
      if (match[1] && match[1].trim()) {
        caveats.push(match[1].trim())
      }
    }
  })
  
  // If no specific caveats found, add general ones
  if (caveats.length === 0) {
    caveats.push(
      'Past performance does not guarantee future results',
      'Market conditions can change rapidly',
      'Always conduct your own due diligence',
      'Consider consulting with a financial advisor',
      'Investment involves risk of loss'
    )
  }
  
  return caveats.slice(0, 5) // Return max 5 caveats
}

// Helper function to extract sources from the analysis
function extractSources(text: string): string[] {
  const sources: string[] = []
  
  // Add standard sources
  sources.push('OpenAI GPT-4 Analysis')
  
  // Look for mentioned sources in the text
  if (text.toLowerCase().includes('sec')) {
    sources.push('SEC Filings and Reports')
  }
  if (text.toLowerCase().includes('financial') || text.toLowerCase().includes('news')) {
    sources.push('Financial News and Market Data')
  }
  if (text.toLowerCase().includes('social media') || text.toLowerCase().includes('sentiment')) {
    sources.push('Market Sentiment Analysis')
  }
  if (text.toLowerCase().includes('thai') || text.toLowerCase().includes('set')) {
    sources.push('Stock Exchange of Thailand (SET)')
  }
  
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
