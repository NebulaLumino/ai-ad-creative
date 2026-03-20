import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { product, audience, platform, goal } = await req.json();
    if (!product?.trim()) {
      return NextResponse.json({ error: "Product description is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert performance marketer specializing in digital advertising. Create compelling, conversion-focused ad creative copy for multiple platforms and formats.`,
        },
        {
          role: "user",
          content: `Generate high-converting ad creative copy for:

**Product/Offer:** ${product}
**Target Audience:** ${audience || "General audience"}
**Primary Platform:** ${platform || "Facebook/Instagram"}
**Campaign Goal:** ${goal || "Conversions / Sales"}

Generate ALL of the following ad creative formats:

## SEARCH ADS (Google)

### Ad Headlines (up to 3, each 30 chars max)
1. [headline 1]
2. [headline 2]
3. [headline 3]

### Ad Descriptions (up to 2, each 90 chars max)
1. [description 1]
2. [description 2]

### Display URL: [display-url]

---

## SOCIAL MEDIA ADS

### Facebook/Instagram Feed Ad
**Primary Text (125 chars):** [body copy]
**Headline:** [headline]
**Description:** [tagline]

### Facebook/Instagram Carousel (3 cards)
Card 1: [headline] — [body copy 1-2 sentences]
Card 2: [headline] — [body copy 1-2 sentences]
Card 3: [headline] — [body copy 1-2 sentences]

---

## SEARCH AD — Google Responsive Search Ad
Provide 15 headlines and 4 descriptions in rotational format.

Headlines:
1. [headline]
2. [headline]
3. [headline]
... (up to 15)

Descriptions:
1. [description]
2. [description]
3. [description]
4. [description]

---

## VIDEO AD HOOKS (3 versions, 6 seconds each)
Hook 1: [visually compelling opening line]
Hook 2: [question-based hook]
Hook 3: [statement/proof hook]

---

## AD COPY BEST PRACTICES NOTES
[Brief notes on why these creatives are designed this way]

Be specific, benefit-driven, and action-oriented. Focus on specific outcomes and results.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.75,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate ad creatives." }, { status: 500 });
  }
}
