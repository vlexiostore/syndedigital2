import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// Country to currency mapping
const countryCurrencyMap: Record<string, string> = {
  'PK': 'PKR', // Pakistan
  'IN': 'INR', // India
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get the client's IP from various headers
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = forwardedFor?.split(',')[0]?.trim() || realIp || null;
    
    console.log('Headers received:', {
      'x-forwarded-for': forwardedFor,
      'x-real-ip': realIp,
      'cf-ipcountry': req.headers.get('cf-ipcountry'),
    });
    
    let country: string | null = null;
    
    // First try Cloudflare header if available
    const cfCountry = req.headers.get('cf-ipcountry');
    if (cfCountry && cfCountry !== 'XX') {
      country = cfCountry;
      console.log('Country from CF header:', country);
    }
    
    // If no CF header, use IP geolocation API
    if (!country && clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.')) {
      try {
        // Using ip-api.com (free, no API key needed, 45 requests/minute)
        const geoResponse = await fetch(`http://ip-api.com/json/${clientIp}?fields=countryCode,status`);
        const geoData = await geoResponse.json();
        
        console.log('IP-API response:', geoData);
        
        if (geoData.status === 'success' && geoData.countryCode) {
          country = geoData.countryCode;
          console.log('Country from IP-API:', country);
        }
      } catch (geoError) {
        console.error('IP geolocation error:', geoError);
      }
    }
    
    // If still no country, try ipapi.co as backup
    if (!country && clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.')) {
      try {
        const backupResponse = await fetch(`https://ipapi.co/${clientIp}/country/`);
        const countryCode = await backupResponse.text();
        
        if (countryCode && countryCode.length === 2 && !countryCode.includes('error')) {
          country = countryCode.trim();
          console.log('Country from ipapi.co:', country);
        }
      } catch (backupError) {
        console.error('Backup geolocation error:', backupError);
      }
    }

    console.log('Final detected country:', country);

    // Determine currency based on country
    // Default is PKR for Pakistan, everything else gets USDT except India
    let currency = 'USDT'; // Default for all other countries
    
    if (country) {
      if (country === 'PK') {
        currency = 'PKR';
      } else if (country === 'IN') {
        currency = 'INR';
      }
      // All other countries get USDT (default)
    } else {
      // If no country detected, default to PKR (assuming most users are from Pakistan)
      currency = 'PKR';
    }

    console.log('Assigned currency:', currency);

    return new Response(
      JSON.stringify({ 
        currency,
        country: country || 'unknown',
        clientIp: clientIp || 'unknown',
        detected: !!country
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error detecting currency:', error);
    
    return new Response(
      JSON.stringify({ 
        currency: 'PKR', // Default fallback to PKR
        country: 'unknown',
        detected: false,
        error: 'Detection failed'
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: 200 // Still return 200 with fallback
      }
    );
  }
});