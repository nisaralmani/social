import { supabase } from '../config/supabase';

interface PromptVariables {
  productTitle: string;
  productDescription: string;
  productPrice: number;
  brandTone: string;
  writingStyle?: string;
  ctaStyle?: string;
  emojiToggle: boolean;
  contentLength: 'short' | 'medium' | 'long';
  templateCategory?: 'emotional_selling' | 'problem_solution' | 'luxury_branding' | 'viral_hook' | 'ugc_format';
  customTemplateId?: string;
}

export const promptService = {
  // =========================================================================
  // BUILD MODULAR SYSTEM & USER PROMPTS
  // =========================================================================
  buildPrompt: async (vars: PromptVariables) => {
    let systemPrompt = `You are a world-class social media copywriter and growth expert. 
Your goal is to generate extremely engaging, high-converting social media creatives for the e-commerce product provided. 
Adapt your styling strictly to the requested tone:
- Luxury: High-end, elite styling, minimalistic, focused on craftsmanship and sensory appeal.
- Minimal: Understated, clean, elegant, concise.
- Funny: Witty, playful, self-aware, highly humorous.
- Viral: High hook value, uses modern trend formats, clicky but valuable.
- Professional: Trustworthy, detailed, value-driven, authoritative.
- Gen-Z: Dynamic slang, self-deprecating humor, visual emojis, lowercase text, internet native style.

You must return a raw JSON object containing the exact keys listed in the user instruction. Do not wrap your response in markdown blocks or comments. Return ONLY clean JSON.`;

    let userPrompt = '';

    // Check custom template in database if provided
    if (vars.customTemplateId) {
      const { data: customTemplate } = await supabase
        .from('prompt_templates')
        .select('*')
        .eq('id', vars.customTemplateId)
        .single();

      if (customTemplate) {
        systemPrompt = customTemplate.system_prompt;
        userPrompt = customTemplate.user_prompt;
        
        // Safety guard: Ensure system prompt always requires raw JSON return to prevent parsing crashes
        if (!systemPrompt.toLowerCase().includes('json')) {
          systemPrompt += '\n\nYou must return a raw JSON object. Do not wrap your response in markdown blocks or comments. Return ONLY clean JSON.';
        }
      }
    }

    // Fallback to pre-installed prompt blueprints if no custom template matches
    if (!userPrompt) {
      const category = vars.templateCategory || 'problem_solution';

      if (category === 'emotional_selling') {
        userPrompt = `Generate a copywriting suite focusing on emotional selling. Reach deep into user desires, highlighting comfort, status, identity, and relief.
Product Title: "{productTitle}"
Product Description: "{productDescription}"
Price: "${vars.productPrice}"`;
      } else if (category === 'problem_solution') {
        userPrompt = `Generate a direct response suite using the PAS (Problem-Agitate-Solve) marketing framework. Focus on highlighting a frustration, agitating it, and introducing the product as the hero.
Product Title: "{productTitle}"
Product Description: "{productDescription}"
Price: "${vars.productPrice}"`;
      } else if (category === 'luxury_branding') {
        userPrompt = `Generate an upscale brand copy suite emphasizing exquisite details, premium value, and exclusivity.
Product Title: "{productTitle}"
Product Description: "{productDescription}"
Price: "${vars.productPrice}"`;
      } else if (category === 'viral_hook') {
        userPrompt = `Generate highly shareable viral post packages focusing on dynamic trend formats and click-stopping hooks.
Product Title: "{productTitle}"
Product Description: "{productDescription}"
Price: "${vars.productPrice}"`;
      } else {
        // ugc_format
        userPrompt = `Generate UGC script blocks describing visual action panels, sound effects (SFX), and spoken content for short-form ads.
Product Title: "{productTitle}"
Product Description: "{productDescription}"
Price: "${vars.productPrice}"`;
      }
    }

    // Apply global length, emoji, and brand setting overrides to prompt instructions
    const lengthGuide = vars.contentLength === 'short' 
      ? 'Ensure copy remains extremely brief, tight, and concise (under 2 sentences).'
      : vars.contentLength === 'long'
      ? 'Provide deep value context, detailed bullet point specifications, and rich outlines.'
      : 'Maintain standard medium length (4-5 sentences).';

    const emojiGuide = vars.emojiToggle
      ? 'Sprinkle appropriate, highly visual emojis throughout the text for visual highlights.'
      : 'DO NOT use any emojis. Maintain clean character-based texts only.';

    const brandGuides = `Writing style guideline: "${vars.writingStyle || 'Warm, design-focused'}"
Call-to-action formula: "${vars.ctaStyle || 'Shop Now'}"`;

    // Format final instructions
    const formattedUserPrompt = `${userPrompt}

[FORMAT RULES]
${lengthGuide}
${emojiGuide}
${brandGuides}

Return your output strictly as a JSON object containing:
{
  "instagramCaption": "Caption matching length/emoji guidelines",
  "tiktokCaption": "Short punchy TikTok post",
  "pinterestDescription": "Pinterest lifestyle pin description",
  "facebookPost": "Conversational Facebook update",
  "ctaText": "Optimized call to action tag",
  "seoTitle": "SEO title tag within 60 chars",
  "seoDescription": "SEO meta description under 150 chars",
  "viralHooks": ["Hook 1", "Hook 2", "Hook 3"],
  "hashtags": ["tag1", "tag2", "tag3"]
}`;

    // Inline variable replacements
    const finalUserPrompt = formattedUserPrompt
      .replace(/{productTitle}/g, vars.productTitle || '')
      .replace(/{productDescription}/g, vars.productDescription || '')
      .replace(/{productPrice}/g, vars.productPrice !== undefined ? vars.productPrice.toString() : '')
      .replace(/{brandTone}/g, vars.brandTone || '')
      .replace(/{brand_tone}/g, vars.brandTone || '');

    return { systemPrompt, userPrompt: finalUserPrompt };
  }
};
