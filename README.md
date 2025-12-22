# Stock Analysis AI

An AI-powered stock analysis website for US and Thai markets. Get instant insights, investment thesis, and risk analysis for any stock symbol.

## 🚀 Features

- **Stock Symbol Input**: Enter any US (AAPL, TSLA, etc.) or Thai stock symbol (PTT.BK, CPALL.BK, etc.)
- **AI-Powered Analysis**: Uses GPT-4 to provide comprehensive stock analysis
- **Investment Insights**: Understand why you should consider investing in a stock
- **Risk Assessment**: Identifies caveats and potential risks
- **Source References**: Links to reliable sources like SEC filings and market data
- **Beautiful UI**: Modern, responsive design built with Next.js and Tailwind CSS

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 with React 19, TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI GPT-4o-mini
- **Deployment**: Ready for Vercel, Netlify, or any Node.js hosting

## 📋 Prerequisites

- Node.js 18+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd stock-content
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Then edit `.env.local` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

1. Enter a stock symbol in the input field:
   - For US stocks: `AAPL`, `TSLA`, `MSFT`, etc.
   - For Thai stocks: `PTT.BK`, `CPALL.BK`, `KBANK.BK`, etc.

2. Click "Analyze" and wait for the AI to generate insights

3. Review the analysis which includes:
   - Company overview and business model
   - Investment thesis and reasons to invest
   - Key risks and concerns
   - Important caveats to consider
   - Source references

## 📚 Additional Documentation

- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Detailed deployment instructions for various platforms
- **[EXAMPLES.md](EXAMPLES.md)** - Sample outputs and example stock analyses
- **[HACKATHON.md](HACKATHON.md)** - Tips for presenting at hackathons and quick enhancements
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Solutions to common issues

## 🏗️ Project Structure

```
stock-content/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts          # API endpoint for stock analysis
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page with stock input form
├── .env.example                  # Environment variables template
├── .gitignore                    # Git ignore rules
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies
├── postcss.config.js             # PostCSS configuration
├── tailwind.config.ts            # Tailwind CSS configuration
└── tsconfig.json                 # TypeScript configuration
```

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add your `OPENAI_API_KEY` environment variable in Vercel settings
4. Deploy!

### Deploy to Other Platforms

The app can be deployed to any platform that supports Next.js:

```bash
# Build the production version
npm run build

# Start the production server
npm start
```

## ⚠️ Disclaimer

This tool is for informational and educational purposes only. The analysis provided should not be considered financial advice. Always:

- Conduct your own research
- Consult with qualified financial advisors
- Understand that investing involves risk of loss
- Never invest money you cannot afford to lose

## 🤝 Contributing

This project was built for the SiamSquared AI Week hackathon. Feel free to fork and enhance it!

## 📄 License

ISC

## 🎯 Hackathon Notes

This project was designed to be completed in a 3-day hackathon and includes:

- ✅ Simple, clean UI that's easy to use
- ✅ AI agent integration for intelligent stock analysis
- ✅ Support for both US and Thai markets
- ✅ Risk and caveat identification
- ✅ Source citation and reliability
- ✅ Fast development with modern tools
- ✅ Easy deployment

Built with ❤️ for SiamSquared AI Week

