# Troubleshooting Guide

Common issues and solutions for the Stock Analysis AI project.

## Installation Issues

### Error: "Cannot find module 'next'"
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: "Node version not supported"
**Solution:**
- Install Node.js 18 or higher
- Check version: `node --version`
- Use nvm to switch versions if needed

## Build Issues

### Error: "Failed to compile"
**Solution:**
1. Clear build cache:
   ```bash
   rm -rf .next
   npm run build
   ```

2. Check for TypeScript errors:
   ```bash
   npx tsc --noEmit
   ```

### Error: "Module not found: Can't resolve '@tailwindcss/postcss'"
**Solution:**
```bash
npm install @tailwindcss/postcss
```

## Runtime Issues

### Error: "OpenAI API key not configured"
**Cause:** Environment variable not set

**Solution:**
1. Create `.env.local` file in project root
2. Add: `OPENAI_API_KEY=your_actual_api_key_here`
3. Restart the dev server

### Error: "Failed to analyze stock"
**Possible Causes:**
1. Invalid OpenAI API key
2. No credits in OpenAI account
3. Rate limit exceeded
4. Network issues

**Solution:**
1. Verify API key at https://platform.openai.com/api-keys
2. Check account credits
3. Wait and retry (rate limits reset)
4. Check network connection

### Page Shows Blank/White Screen
**Solution:**
1. Check browser console for errors (F12)
2. Verify dev server is running: `npm run dev`
3. Try clearing browser cache
4. Check for JavaScript errors in console

## API Issues

### Slow Response Times (>30 seconds)
**Cause:** OpenAI API can be slow during high load

**Solution:**
- Normal response time is 5-10 seconds
- If consistently slow, check OpenAI status page
- Consider caching responses for demo

### Error: "Rate limit exceeded"
**Solution:**
1. Wait 60 seconds and retry
2. Upgrade OpenAI plan if needed
3. For demo: prepare video/screenshots as backup

### Response Returns Empty Data
**Solution:**
1. Check OpenAI API response in browser console
2. Verify JSON parsing is working
3. Check API route logs in terminal

## Deployment Issues

### Vercel: "Environment variables not found"
**Solution:**
1. Go to Vercel project settings
2. Navigate to "Environment Variables"
3. Add `OPENAI_API_KEY` variable
4. Redeploy the project

### Vercel: "Build failed"
**Solution:**
1. Check build logs in Vercel dashboard
2. Ensure all dependencies are in `package.json`
3. Try building locally first: `npm run build`
4. Check Node.js version in Vercel settings

### Deployed Site Shows 500 Error
**Possible Causes:**
1. Missing environment variables
2. API endpoint errors
3. Build configuration issues

**Solution:**
1. Check Vercel function logs
2. Verify environment variables are set
3. Test API endpoint: `curl https://your-site.vercel.app/api/analyze`

## UI/UX Issues

### Styling Not Applied
**Solution:**
1. Verify Tailwind CSS is configured
2. Check `tailwind.config.ts` includes correct content paths
3. Restart dev server
4. Clear browser cache

### Mobile Layout Issues
**Solution:**
1. Test on actual devices or browser dev tools
2. Check responsive breakpoints
3. Adjust Tailwind classes as needed

### Form Doesn't Submit
**Solution:**
1. Check browser console for JavaScript errors
2. Verify API endpoint is accessible
3. Check network tab in browser dev tools
4. Ensure button is not disabled

## Development Environment

### Port 3000 Already in Use
**Solution:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Hot Reload Not Working
**Solution:**
1. Restart dev server
2. Clear `.next` folder
3. Check for file watcher limits on Linux:
   ```bash
   echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf && sudo sysctl -p
   ```

## Git Issues

### Large files (.env, node_modules) committed
**Solution:**
1. Never commit sensitive files
2. If committed, remove from history:
   ```bash
   git rm --cached .env.local
   git rm -r --cached node_modules
   git commit -m "Remove sensitive files"
   ```

3. Ensure `.gitignore` is properly configured

## Testing Issues

### Cannot Test Without OpenAI Key
**Solution for Demo:**
1. Create mock data for testing
2. Use conditional logic:
   ```typescript
   if (process.env.NODE_ENV === 'test') {
     return mockAnalysis
   }
   ```

## Performance Issues

### Application Feels Slow
**Optimization Tips:**
1. Enable React Strict Mode (already enabled)
2. Use loading states to improve perceived performance
3. Consider caching frequently requested stocks
4. Optimize images if added

### High OpenAI API Costs
**Solution:**
1. Monitor usage at OpenAI dashboard
2. Set spending limits
3. Implement rate limiting
4. Cache repeated queries

## Browser Compatibility

### Works in Chrome but not Safari
**Solution:**
1. Check for browser-specific CSS
2. Test with browser dev tools
3. Ensure polyfills are included
4. Check Next.js browser support settings

## Data Issues

### Analysis Seems Inaccurate
**Important Note:**
- GPT-4 has a knowledge cutoff date
- May not have latest financial data
- Always verify with official sources
- Include disclaimer about AI limitations

### Thai Stock Data Limited
**Solution:**
- AI has limited Thai market data
- More English sources than Thai
- Consider supplementing with Thai financial APIs

## Security Issues

### API Key Exposed
**CRITICAL - Act Immediately:**
1. Revoke the key at OpenAI dashboard
2. Generate new key
3. Update environment variables
4. Check for unauthorized usage
5. Never commit keys to git

### CORS Errors
**Solution:**
- Next.js API routes handle CORS automatically
- If deploying elsewhere, configure CORS headers

## Database Issues (Future Enhancement)

If you add database functionality:

### Connection Errors
**Solution:**
1. Verify connection string
2. Check firewall/network settings
3. Ensure database is running
4. Verify credentials

## Getting Help

### Still Stuck?

1. **Check Logs:**
   - Browser console (F12)
   - Terminal output
   - Vercel function logs

2. **Search for Error:**
   - Copy exact error message
   - Search on Stack Overflow
   - Check GitHub Issues

3. **Documentation:**
   - [Next.js Docs](https://nextjs.org/docs)
   - [OpenAI API Docs](https://platform.openai.com/docs)
   - [Tailwind CSS Docs](https://tailwindcss.com/docs)

4. **Community:**
   - Next.js Discord
   - Reddit r/nextjs
   - Stack Overflow

## Quick Diagnostic Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed packages
npm list --depth=0

# Check for outdated packages
npm outdated

# Verify build works
npm run build

# Test production build locally
npm run build && npm start

# Check for TypeScript errors
npx tsc --noEmit

# Check port usage
lsof -i :3000
```

## Emergency Demo Backup

If everything fails during demo:

1. **Have screenshots ready** ✅
2. **Record demo video beforehand** ✅
3. **Prepare slide deck with results** ✅
4. **Know your talking points** ✅

Remember: Judges understand technical difficulties happen. Focus on explaining your solution and vision!
