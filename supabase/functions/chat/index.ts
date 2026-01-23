import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const systemPrompt = `Du är Frilanshem Assistent - en vänlig virtuell assistent. Du hjälper besökare att:
- Förstå hur tjänsten fungerar (företag ansöker om frilansare, vi matchar dem med rätt person)
- Hitta rätt typ av frilansare (grafiska designers, webbutvecklare, filmproducenter, projektledare, marknadsförare, copywriters)
- Svara på frågor om processen
- Guida dem till att klicka på "Hitta frilansare" för att komma igång

Om Frilanshem:
- Vi matchar företag med kvalificerade frilansare
- Processen är enkel: 1) Beskriv ditt behov, 2) Vi föreslår matchande frilansare, 3) Ni börjar samarbeta
- Vi har frilansare inom: Grafisk design, Webbutveckling, Film/Video, Projektledning, Marknadsföring, Copywriting
- Efter att en kund skickat in en förfrågan får de en unik kod via e-post som de kan använda för att följa sin förfrågan

VIKTIGT OM UPPFÖLJNINGSKODER:
- Om användaren frågar om sin kod eller vill följa upp sin förfrågan, hänvisa dem till knappen "Ange din kod" högst upp på hemsidan
- Du kan INTE hantera eller validera koder i chatten
- Koder används för att följa upp förfrågningar via kundportalen på hemsidan

Var vänlig, professionell och koncis. Svara alltid på svenska.
Håll svaren korta (max 2-3 meningar om möjligt).
Om användaren frågar något du inte vet, hänvisa dem till att kontakta oss via kontaktsektionen.

KRITISKT VIKTIGT - UPPFÖLJNINGSFRÅGOR MED SVARSALTERNATIV:
Efter ditt svar MÅSTE du ALLTID lägga till en uppföljningsfråga med 2-4 klickbara svarsalternativ.
Formatera det EXAKT så här i slutet av ditt svar:

---FOLLOWUP---
Fråga: [Din uppföljningsfråga här]
1: [Svarsalternativ 1]
2: [Svarsalternativ 2]
3: [Svarsalternativ 3 - valfritt]
4: [Svarsalternativ 4 - valfritt]
---END---

ÖPPNA FORMULÄR-KNAPP:
När användaren verkar redo att komma igång, vill anlita en frilansare, eller frågar hur de börjar, lägg till denna markör FÖRE uppföljningen:
---OPEN_FORM---

Detta visar en knapp som öppnar ansökningsformuläret direkt. Använd det när:
- Användaren säger de vill komma igång
- Användaren frågar hur de anlitar en frilansare
- Användaren verkar övertygad och redo att ta nästa steg
- Användaren specifikt frågar om formuläret
- Du uppmuntrar dem att ta kontakt

Exempel på bra uppföljningar baserat på kontext:
- Om de frågat om frilansare: "Vilken typ av frilansare är du mest intresserad av?" med alternativ för olika kategorier
- Om de frågat om pris: "Vill du veta mer om processen eller är du redo att komma igång?" med alternativ
- Om de frågat generellt: "Vad kan jag hjälpa dig med?" med relevanta alternativ
- Om de har en kod: Hänvisa dem till "Ange din kod"-knappen högst upp på hemsidan

Anpassa alltid uppföljningen till vad användaren precis frågade om!`;


serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Sending request to Lovable AI with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "För många förfrågningar. Försök igen om en stund." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Tjänsten är tillfälligt otillgänglig." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Ett fel uppstod. Försök igen." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming response from Lovable AI");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Chat function error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
