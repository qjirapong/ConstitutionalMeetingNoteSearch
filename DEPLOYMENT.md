# Deployment Guide

This guide covers deploying your Stock Analysis AI website to various platforms.

## Deploy to Vercel (Recommended - Free Tier Available)

Vercel is the easiest way to deploy Next.js applications.

### Prerequisites
- GitHub account
- Vercel account (free at [vercel.com](https://vercel.com))
- OpenAI API key

### Steps

1. **Push to GitHub** (if not already done)
   ```bash
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings

3. **Add Environment Variables**
   - In project settings, go to "Environment Variables"
   - Add: `OPENAI_API_KEY` = `your_api_key_here`
   - Apply to Production, Preview, and Development

4. **Deploy**
   - Click "Deploy"
   - Wait 1-2 minutes
   - Your site is live! 🎉

### Continuous Deployment
Every push to your main branch automatically deploys to production.

## Deploy to Netlify

### Steps

1. **Build Command**: `npm run build`
2. **Publish Directory**: `.next`
3. **Environment Variables**: Add `OPENAI_API_KEY`

Note: You may need to install the Next.js plugin for Netlify.

## Deploy to Railway

1. Connect your GitHub repo
2. Set build command: `npm run build`
3. Set start command: `npm start`
4. Add environment variable: `OPENAI_API_KEY`

## Deploy to Your Own Server

### Requirements
- Node.js 18+ installed
- Process manager (PM2 recommended)

### Steps

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set environment variables**
   ```bash
   export OPENAI_API_KEY=your_api_key_here
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Use PM2 for production** (recommended)
   ```bash
   npm install -g pm2
   pm2 start npm --name "stock-analysis" -- start
   pm2 startup
   pm2 save
   ```

5. **Set up reverse proxy** (Nginx example)
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Environment Variables

Required for all deployments:

- `OPENAI_API_KEY`: Your OpenAI API key from [platform.openai.com](https://platform.openai.com/api-keys)

## Custom Domain

Most platforms support custom domains:
- **Vercel**: Project Settings → Domains
- **Netlify**: Site Settings → Domain Management
- **Railway**: Project Settings → Domains

## Troubleshooting

### Build Failures
- Ensure Node.js version is 18+
- Check that all dependencies are installed
- Verify environment variables are set

### Runtime Errors
- Check that `OPENAI_API_KEY` is properly set
- Review application logs
- Ensure the OpenAI API key has sufficient credits

### Performance
- The app uses serverless functions - cold starts may take 1-2 seconds
- Consider upgrading to paid tiers for better performance
- Add caching for frequently requested stocks (future enhancement)

## Cost Considerations

### Hosting
- **Vercel**: Free tier includes 100GB bandwidth
- **Netlify**: Free tier includes 100GB bandwidth
- **Railway**: Free tier with limitations, paid plans start at $5/month

### OpenAI API
- GPT-4o-mini costs approximately $0.15 per 1M input tokens
- Average analysis uses ~1000 tokens = $0.00015 per request
- 1000 requests ≈ $0.15

## Security Notes

- Never commit `.env` or `.env.local` files
- Use environment variables for all secrets
- Rotate API keys periodically
- Monitor usage to prevent unexpected charges

## Support

For issues:
1. Check the GitHub repository issues
2. Review Next.js documentation
3. Check Vercel/Netlify documentation
4. Review OpenAI API status
