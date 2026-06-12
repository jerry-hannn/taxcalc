import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticker: string }> }
) {
  let ticker = '';
  try {
    const resolvedParams = await params;
    ticker = resolvedParams.ticker;
    
    if (!ticker) {
      return NextResponse.json({ error: 'Ticker is required' }, { status: 400 });
    }

    // Version 2.x method (if configured correctly by library) or 
    // modern constructor pattern.
    let quote;
    try {
      // @ts-ignore
      quote = await yahooFinance.quote(ticker);
    } catch (e: any) {
      if (e.message?.includes('new YahooFinance()')) {
         // @ts-ignore
         const YahooFinance = require('yahoo-finance2').default || require('yahoo-finance2').YahooFinance;
         const yf = new YahooFinance();
         quote = await yf.quote(ticker);
      } else {
        throw e;
      }
    }
    
    if (!quote || !quote.regularMarketPrice) {
      return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
    }

    return NextResponse.json({
      ticker: quote.symbol,
      price: quote.regularMarketPrice,
      currency: quote.currency,
      name: quote.shortName || quote.longName
    });
  } catch (error: any) {
    console.error(`Error fetching stock price for ${ticker}:`, error);
    return NextResponse.json({ 
      error: 'Failed to fetch stock price',
      details: error.message 
    }, { status: 500 });
  }
}
