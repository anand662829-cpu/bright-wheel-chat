import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    console.log("WhatsApp webhook received:", JSON.stringify(payload, null, 2));

    // WhatsApp verification webhook
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');

      const VERIFY_TOKEN = Deno.env.get('WHATSAPP_VERIFY_TOKEN') || 'your_verify_token';

      if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('Webhook verified');
        return new Response(challenge, { status: 200 });
      } else {
        return new Response('Forbidden', { status: 403 });
      }
    }

    // Handle incoming WhatsApp messages
    if (payload.entry?.[0]?.changes?.[0]?.value?.messages) {
      const message = payload.entry[0].changes[0].value.messages[0];
      const from = message.from;
      const text = message.text?.body;

      console.log(`Message from ${from}: ${text}`);

      // TODO: Parse message using AI
      // TODO: Extract booking intent, service, date, time
      // TODO: Check availability
      // TODO: Create booking in database
      // TODO: Send confirmation via WhatsApp API

      // Placeholder response
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Webhook received',
          note: 'AI booking logic to be implemented when API key is provided'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
