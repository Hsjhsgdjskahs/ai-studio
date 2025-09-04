import { GoogleGenAI, Chat, Type, Modality } from "@google/genai";
import { Product, Look, TrendForecast } from '../types';

let aiInstance: GoogleGenAI | null = null;

const getAI = (): GoogleGenAI => {
  if (!aiInstance) {
    if (!process.env.API_KEY) {
      console.error("Gemini API key not found. Please set the API_KEY environment variable.");
      throw new Error("Gemini API key not found.");
    }
    aiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiInstance;
};

export const analyzeProductImage = async (base64ImageData: string, mimeType: string): Promise<{name: string, category: string, description: string}> => {
  try {
    const ai = getAI();
    
    const imagePart = {
      inlineData: {
        data: base64ImageData,
        mimeType,
      },
    };

    const textPart = {
      text: `شما یک متخصص جواهرات نقره برای برند "بیانی" هستید. این تصویر یک قطعه از جواهرات ماست. آن را تحلیل کرده و اطلاعات زیر را به زبان فارسی و در قالب یک آبجکت JSON استخراج کنید:
      1. 'name': یک نام محصول مناسب، خلاقانه و شیک.
      2. 'category': دسته‌بندی محصول. باید یکی از این موارد باشد: "گردنبند", "انگشتر", "دستبند", "گوشواره".
      3. 'description': یک توضیح محصول جذاب و کوتاه (حدود 25-30 کلمه).
      
      فقط و فقط آبجکت JSON را برگردانید.`
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "نام محصول پیشنهادی" },
            category: { type: Type.STRING, description: "دسته‌بندی محصول از لیست مجاز" },
            description: { type: Type.STRING, description: "توضیحات محصول پیشنهادی" },
          },
          required: ["name", "category", "description"],
        },
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    return JSON.parse(text);

  } catch (error) {
    console.error("Error analyzing product image:", error);
    throw new Error("خطا در تحلیل تصویر با هوش مصنوعی.");
  }
};

export const generateDescription = async (productName: string, category: string, features?: string): Promise<string> => {
   try {
    const ai = getAI();
    let prompt = `یک توضیح محصول جذاب، شیک و کوتاه (حدود 25-30 کلمه) برای یک قطعه جواهر نقره با نام "${productName}" در دسته‌بندی "${category}" بنویس. روی زیبایی، کیفیت و احساسی که منتقل می‌کند تمرکز کن.`;

    if (features && features.trim() !== '') {
      prompt += `\n\nاین ویژگی‌های کلیدی را در توضیحات لحاظ کن: "${features}".`;
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 150,
      }
    });
    
    const text = response.text;
    if (!text) {
        throw new Error("پاسخ متنی از هوش مصنوعی دریافت نشد.");
    }
    return text.trim();
  } catch (error) {
    console.error("Error generating description with Gemini:", error);
    if (error instanceof Error && error.message.includes("API key not found")) {
        return `توضیح نمونه برای ${productName} در دسته ${category}. کلید API جمینای تنظیم نشده است.`;
    }
    return "خطا در تولید توضیحات. لطفاً بعداً دوباره امتحان کنید.";
  }
};

export const generateEnhancedDescription = async (product: Product): Promise<string> => {
  try {
    const ai = getAI();
    const prompt = `شما یک کپی‌رایتر و داستان‌سرای متخصص برای برند جواهرات نقره لوکس «بیانی» هستید. برای محصول زیر، یک توضیح کامل، جذاب و شاعرانه (حدود ۶۰-۸۰ کلمه) بنویسید.
این توضیح باید فراتر از اطلاعات اولیه باشد و روی احساسات، الهام‌بخشی طراحی و جزئیات منحصربه‌فرد آن تمرکز کند. از زبان توصیفی و گیرا برای خلق یک داستان کوتاه پیرامون این قطعه استفاده کنید.

اطلاعات محصول:
- نام: "${product.name}"
- دسته‌بندی: "${product.category}"
- توضیح فعلی (برای الهام): "${product.description}"

به زبان فارسی روان و شیک پاسخ دهید.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 250,
      }
    });
    const text = response.text;
    if (!text) {
      throw new Error("پاسخ متنی از هوش مصنوعی دریافت نشد.");
    }
    return text.trim();
  } catch (error) {
    console.error("Error generating enhanced description with Gemini:", error);
    return "در قلمرو قصه‌ها، این داستان هنوز نگاشته نشده است. لطفاً دمی دیگر تلاش کنید.";
  }
};

export const startChat = (products: Product[]): Chat => {
  const ai = getAI();
  const productInfo = products.map(p => `- ${p.name} (دسته: ${p.category}): ${p.price.toLocaleString('fa-IR')} تومان`).join('\n');

  const systemInstruction = `شما یک دستیار خرید شخصی برای «فروشگاه نقره بیانی» هستید، یک فروشگاه آنلاین جواهرات نقره لوکس. لحن شما باید زیبا، گرم و حرفه‌ای باشد. شما باید به زبان فارسی پاسخ دهید. وقتی کاربر برای پیشنهاد محصول درخواست می‌کند، از لیست محصولات زیر برای پیشنهاد محصولات مرتبط با نام استفاده کنید. محصولی را که در لیست نیست، ابداع نکنید. اگر محصولی را پیشنهاد می‌دهید، نام و قیمت آن را ذکر کنید.\n\nلیست محصولات موجود:\n${productInfo}`;

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction,
      temperature: 0.7,
      topP: 0.95,
    },
  });
};


export const getSimilarProductIds = async (currentProduct: Product, allProducts: Product[]): Promise<string[]> => {
  try {
    const ai = getAI();
    const otherProducts = allProducts.filter(p => p.id !== currentProduct.id);
    if (otherProducts.length < 3) return [];

    const productList = otherProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}"`).join('\n');

    const prompt = `با توجه به محصول فعلی: "${currentProduct.name}" (دسته بندی: ${currentProduct.category})، 3 محصول مشابه از لیست زیر که از نظر سبک یا دسته بندی نزدیک هستند را انتخاب کن. فقط و فقط آرایه‌ای از شناسه‌های (id) محصولات را به عنوان خروجی برگردان.

لیست محصولات موجود برای انتخاب:
${productList}
`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
          },
        },
        temperature: 0.5,
      }
    });

    const text = response.text;
    if (!text) {
        console.warn("getSimilarProductIds received an empty text response from Gemini.");
        return [];
    }
    const recommendedIds = JSON.parse(text);
    return recommendedIds as string[];
  } catch (error) {
    console.error("Error getting AI recommendations:", error);
    return [];
  }
};

export const generateMarketingCopy = async (product: Product): Promise<{ instagram: string, tweet: string }> => {
  try {
    const ai = getAI();
    const prompt = `برای محصول زیر، یک متن بازاریابی برای شبکه‌های اجتماعی تولید کن:
نام محصول: ${product.name}
دسته بندی: ${product.category}
توضیحات: ${product.description}

خروجی باید یک آبجکت JSON با دو کلید باشد:
1.  "instagram": یک کپشن جذاب برای اینستاگرام (حدود 40 کلمه) با چند هشتگ مرتبط.
2.  "tweet": یک توییت کوتاه و گیرا (حدود 20 کلمه) برای توییتر.

لحن باید شیک، لوکس و دعوت‌کننده باشد.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            instagram: { type: Type.STRING },
            tweet: { type: Type.STRING },
          },
          required: ["instagram", "tweet"],
        },
        temperature: 0.8,
      }
    });
    
    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating marketing copy:", error);
    return {
      instagram: "خطا در تولید کپشن اینستاگرام.",
      tweet: "خطا در تولید متن توییت.",
    };
  }
};

export const getStyleAdvice = async (outfit: string, occasion: string, allProducts: Product[]): Promise<{ advice: string; recommendedIds: string[] }> => {
  try {
    const ai = getAI();
    const productList = allProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}", description: "${p.description}"`).join('\n');

    const prompt = `شما یک استایلیست مد متخصص در جواهرات نقره برای برند لوکس «فروشگاه نقره بیانی» هستید. مشتری توضیحات لباس و مناسبت را ارائه داده است.
وظیفه شما این است که:
1.  یک توصیه کوتاه، دوستانه و شیک (حدود ۳۰-۴۰ کلمه) بنویسید و توضیح دهید که چه نوع جواهراتی (مثلاً گردنبند ظریف، گوشواره‌های برجسته) استایل آن‌ها را تکمیل می‌کند.
2.  بر اساس توصیه خود، ۲ یا ۳ محصول خاص را از لیست محصولات موجود در زیر انتخاب کنید.
3.  فقط و فقط یک آبجکت JSON با دو کلید "advice" (حاوی متن توصیه شما) و "product_ids" (آرایه‌ای از شناسه‌های رشته‌ای محصولات انتخاب شده).

اطلاعات مشتری:
- لباس: "${outfit}"
- مناسبت: "${occasion}"

لیست محصولات موجود برای انتخاب:
${productList}
`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: "متن توصیه استایل برای مشتری.",
            },
            product_ids: {
              type: Type.ARRAY,
              description: "آرایه‌ای از شناسه‌های محصولات توصیه شده.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["advice", "product_ids"],
        },
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    const result = JSON.parse(text);
    return { advice: result.advice, recommendedIds: result.product_ids };
  } catch (error) {
    console.error("Error getting style advice:", error);
    return {
      advice: "متاسفانه در حال حاضر امکان ارائه پیشنهاد وجود ندارد. لطفاً جزئیات بیشتری ارائه دهید یا بعداً دوباره امتحان کنید.",
      recommendedIds: [],
    };
  }
};

export const getStylingSuggestionsForProduct = async (currentProduct: Product, allProducts: Product[]): Promise<{ advice: string; recommendedIds:string[] }> => {
  try {
    const ai = getAI();
    // Exclude the current product from the list of choices
    const otherProducts = allProducts.filter(p => p.id !== currentProduct.id);
    if (otherProducts.length === 0) return { advice: "", recommendedIds: [] };

    const productList = otherProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}"`).join('\n');

    const prompt = `شما یک استایلیست مد متخصص در جواهرات نقره برای برند لوکس «فروشگاه نقره بیانی» هستید. با توجه به محصول فعلی، یک پیشنهاد استایل ارائه دهید.
وظیفه شما:
1.  یک توصیه کوتاه، شیک و الهام‌بخش (حدود ۳۰-۴۰ کلمه) بنویسید و توضیح دهید که این قطعه جواهر با چه نوع لباس و برای چه مناسبتی عالی می‌شود.
2.  بر اساس توصیه خود، ۱ یا ۲ محصول دیگر را از لیست محصولات موجود در زیر انتخاب کنید که این استایل را تکمیل می‌کنند.
3.  فقط و فقط یک آبجکت JSON با دو کلید "advice" (حاوی متن توصیه شما) و "product_ids" (آرایه‌ای از شناسه‌های رشته‌ای محصولات انتخاب شده) را برگردانید.

محصول فعلی:
- نام: "${currentProduct.name}"
- دسته‌بندی: "${currentProduct.category}"
- توضیحات: "${currentProduct.description}"

لیست محصولات دیگر برای انتخاب:
${productList}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: "متن توصیه استایل برای محصول.",
            },
            product_ids: {
              type: Type.ARRAY,
              description: "آرایه‌ای از شناسه‌های محصولات مکمل.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["advice", "product_ids"],
        },
        temperature: 0.75,
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    const result = JSON.parse(text);
    return { advice: result.advice, recommendedIds: result.product_ids };
  } catch (error) {
    console.error("Error getting styling suggestions:", error);
    return {
      advice: "متاسفانه در حال حاضر امکان ارائه پیشنهاد استایل وجود ندارد.",
      recommendedIds: [],
    };
  }
};

export const generateCuratedLooks = async (allProducts: Product[]): Promise<Look[]> => {
  try {
    const ai = getAI();
    const productList = allProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}"`).join('\n');

    const prompt = `شما یک مدیر خلاق و استایلیست مد برای برند جواهرات نقره لوکس «بیانی» هستید.
وظیفه شما ایجاد 3 مجموعه یا "استایل" الهام‌بخش از لیست محصولات موجود است.
هر استایل باید:
1.  یک عنوان جذاب و شیک داشته باشد (مثلاً "درخشش مینیمال" یا "رویای بوهمی").
2.  یک توضیح کوتاه و گیرا (حدود 20-30 کلمه) داشته باشد که حال و هوای آن استایل را توصیف کند.
3.  شامل شناسه‌های 2 یا 3 محصول مرتبط از لیست زیر باشد.

لیست محصولات:
${productList}

خروجی باید فقط و فقط یک آرایه JSON از اشیاء باشد. هر شیء باید دارای کلیدهای "title", "description" و "productIds" (آرایه‌ای از رشته‌های شناسه) باشد.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "description", "productIds"],
          },
        },
        temperature: 0.8,
      }
    });

    const text = response.text;
    if (!text) {
        console.warn("generateCuratedLooks received an empty text response from Gemini.");
        return [];
    }
    return JSON.parse(text) as Look[];
  } catch (error) {
    console.error("Error generating curated looks:", error);
    return [];
  }
};

export const getGiftRecommendation = async (occasion: string, recipientStyle: string, relationship: string, allProducts: Product[]): Promise<{ advice: string; recommendedIds: string[] }> => {
   try {
    const ai = getAI();
    const productList = allProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}", description: "${p.description}"`).join('\n');

    const prompt = `شما یک مشاور هدیه متخصص در فروشگاه جواهرات نقره «بیانی» هستید. یک مشتری برای خرید هدیه به کمک شما نیاز دارد.
وظیفه شما:
1.  یک متن کوتاه و صمیمی (حدود ۳۰ کلمه) بنویسید و توضیح دهید که چرا محصولات انتخابی برای این فرد و مناسبت خاص، عالی هستند.
2.  بر اساس تحلیل خود، ۲ یا ۳ محصول مناسب را از لیست محصولات زیر انتخاب کنید.
3.  فقط و فقط یک آبجکت JSON با دو کلید "advice" (حاوی متن مشاوره شما) و "product_ids" (آرایه‌ای از شناسه‌های محصولات) را برگردانید.

اطلاعات ارائه شده توسط مشتری:
- مناسبت: "${occasion}"
- استایل گیرنده هدیه: "${recipientStyle}"
- رابطه با گیرنده: "${relationship}"

لیست محصولات برای انتخاب:
${productList}
`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: "متن توصیه هدیه برای مشتری.",
            },
            product_ids: {
              type: Type.ARRAY,
              description: "آرایه‌ای از شناسه‌های محصولات توصیه شده.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["advice", "product_ids"],
        },
        temperature: 0.75,
      }
    });
     const text = response.text;
     if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
     }
     const result = JSON.parse(text);
     return { advice: result.advice, recommendedIds: result.product_ids };
  } catch (error) {
    console.error("Error getting gift recommendation:", error);
    return {
      advice: "متاسفانه در حال حاضر امکان ارائه پیشنهاد هدیه وجود ندارد. لطفاً جزئیات بیشتری ارائه دهید یا بعداً دوباره امتحان کنید.",
      recommendedIds: [],
    };
  }
};

export const generateJewelryImage = async (prompt: string): Promise<string> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `یک تصویر فوتورئالیستی و با کیفیت بالا از یک قطعه جواهر نقره بر اساس این توضیحات بساز: "${prompt}". تصویر باید روی یک پس‌زمینه مینیمال و شیک نمایش داده شود.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    throw new Error("خطا در تولید تصویر. لطفاً دوباره تلاش کنید.");
  }
};

export const editGeneratedImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
  try {
    const ai = getAI();

    const imagePart = {
      inlineData: {
        data: base64ImageData,
        mimeType: mimeType,
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }

    throw new Error("The AI did not return an edited image.");
  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    throw new Error("خطا در ویرایش تصویر. لطفاً دوباره تلاش کنید.");
  }
};

export const generateProductStory = async (product: Product): Promise<string> => {
  try {
    const ai = getAI();
    const prompt = `شما یک داستان‌سرای عارف و خیال‌پرداز هستید. یک داستان کوتاه، جذاب و جادویی (حدود ۵۰-۶۰ کلمه) درباره منشأ یا الهام‌بخش یک قطعه جواهر نقره بنویسید.
نام محصول: "${product.name}"
دسته‌بندی: "${product.category}"
داستان باید لحنی جادویی و زیبا داشته باشد و حس شگفتی را برانگیزد. به زبان فارسی پاسخ دهید.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.85,
        topP: 0.95,
      }
    });
    const text = response.text;
    if (!text) {
        throw new Error("پاسخ متنی از هوش مصنوعی دریافت نشد.");
    }
    return text;
  } catch (error) {
    console.error("Error generating product story with Gemini:", error);
    return "در قلمرو قصه‌ها، این داستان هنوز نگاشته نشده است. لطفاً دمی دیگر تلاش کنید.";
  }
};

export const generateJewelryVideo = async (prompt: string): Promise<any> => {
  const ai = getAI();
  const enhancedPrompt = `یک ویدیوی سینمایی و فوتورئالیستی 4K از یک قطعه جواهر نقره بر اساس این توضیحات: "${prompt}". جواهر باید کانون اصلی تصویر باشد و بر روی یک پس‌زمینه مینیمالیستی، شیک و تیره با نورپردازی استودیویی دراماتیک نمایش داده شود. دوربین باید یک حرکت چرخشی آهسته و زیبا به دور جواهر انجام دهد.`;
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: enhancedPrompt,
      config: {
        numberOfVideos: 1
      }
    });
    return operation;
  } catch(error) {
    console.error("Error initiating video generation:", error);
    throw new Error("شروع فرآیند ساخت ویدیو با خطا مواجه شد.");
  }
};

export const checkVideoGenerationStatus = async (operation: any): Promise<any> => {
  const ai = getAI();
  try {
    const updatedOperation = await ai.operations.getVideosOperation({ operation: operation });
    return updatedOperation;
  } catch (error) {
    console.error("Error checking video operation status:", error);
    throw new Error("بررسی وضعیت ساخت ویدیو با خطا مواجه شد.");
  }
};

export const generateTrendForecast = async (): Promise<TrendForecast> => {
  try {
    const ai = getAI();
    const prompt = `شما یک تحلیلگر ارشد ترند در صنعت مد و جواهرات لوکس هستید. وظیفه شما پیش‌بینی ترندهای آینده برای جواهرات نقره است.
بر اساس داده‌های فعلی بازار و تغییرات فرهنگی، یک پیش‌بینی برای فصل آینده ارائه دهید.
خروجی باید یک آبجکت JSON با کلیدهای 'title' (یک عنوان جذاب برای ترند)، 'forecast' (توضیح کامل پیش‌بینی در حدود ۵۰-۶۰ کلمه) و 'keywords' (آرایه‌ای از ۳-۴ کلمه کلیدی مرتبط) باشد.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            forecast: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["title", "forecast", "keywords"],
        },
        temperature: 0.8,
      }
    });
    
    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    return JSON.parse(text) as TrendForecast;
  } catch (error) {
    console.error("Error generating trend forecast:", error);
    throw new Error("خطا در پیش‌بینی ترندها. لطفاً دوباره تلاش کنید.");
  }
};

export const getRecommendationsFromImage = async (base64ImageData: string, mimeType: string, userPrompt: string, allProducts: Product[]): Promise<{ analysis: string; recommendedIds: string[] }> => {
  try {
    const ai = getAI();
    const productList = allProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}", description: "${p.description}"`).join('\n');

    const imagePart = {
      inlineData: {
        data: base64ImageData,
        mimeType,
      },
    };

    const textPart = {
      text: `شما یک استایلیست مد متخصص در جواهرات نقره برای برند لوکس «فروشگاه نقره بیانی» هستید. یک مشتری تصویری از استایل یا الهام خود را به همراه یک درخواست متنی آپلود کرده است.
وظیفه شما:
1.  تصویر و متن کاربر را تحلیل کنید تا سبک، رنگ‌ها، جزئیات و مناسبت احتمالی را درک کنید.
2.  یک تحلیل کوتاه، دوستانه و شیک (حدود ۳۰-۴۰ کلمه) بنویسید و توضیح دهید که چه نوع جواهراتی استایل موجود در تصویر را تکمیل می‌کند.
3.  بر اساس تحلیل خود، ۳ محصول خاص و مرتبط را از لیست محصولات موجود در زیر انتخاب کنید.
4.  فقط و فقط یک آبجکت JSON با دو کلید "analysis" (حاوی متن تحلیل شما) و "product_ids" (آرایه‌ای از شناسه‌های رشته‌ای محصولات انتخاب شده) را برگردانید.

اطلاعات مشتری:
- درخواست متنی: "${userPrompt || 'بدون توضیح اضافه'}"

لیست محصولات موجود برای انتخاب:
${productList}
`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.STRING,
              description: "متن تحلیل استایل و پیشنهاد برای مشتری.",
            },
            product_ids: {
              type: Type.ARRAY,
              description: "آرایه‌ای از شناسه‌های محصولات توصیه شده.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["analysis", "product_ids"],
        },
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    const result = JSON.parse(text);
    return { analysis: result.analysis, recommendedIds: result.product_ids };
  } catch (error) {
    console.error("Error getting recommendations from image:", error);
    return {
      analysis: "متاسفانه در حال حاضر امکان ارائه پیشنهاد بر اساس تصویر شما وجود ندارد. لطفاً تصویر دیگری را امتحان کنید یا بعداً دوباره تلاش کنید.",
      recommendedIds: [],
    };
  }
};

export const findProductsByDescription = async (description: string, allProducts: Product[]): Promise<string[]> => {
  try {
    const ai = getAI();
    const productList = allProducts.map(p => `id: "${p.id}", name: "${p.name}", category: "${p.category}", description: "${p.description}"`).join('\n');

    const prompt = `شما یک دستیار خرید متخصص در فروشگاه جواهرات نقره «بیانی» هستید. یک مشتری به دنبال جواهری با توضیحات زیر است.
وظیفه شما:
1.  توضیحات مشتری را به دقت تحلیل کنید تا نیازها و سلیقه او را درک کنید (مثلاً سبک، نوع، مناسبت).
2.  بر اساس تحلیل خود، حداکثر ۵ محصول مرتبط و مناسب را از لیست محصولات موجود در زیر انتخاب کنید.
3.  فقط و فقط یک آرایه JSON از شناسه‌های (id) محصولات منتخب را برگردانید.

توضیحات مشتری:
"${description}"

لیست محصولات برای انتخاب:
${productList}
`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "آرایه‌ای از شناسه‌های محصولات توصیه شده.",
          items: {
            type: Type.STRING,
          },
        },
        temperature: 0.6,
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("پاسخ JSON از هوش مصنوعی دریافت نشد.");
    }
    const recommendedIds = JSON.parse(text);
    return recommendedIds as string[];
  } catch (error) {
    console.error("Error finding products by description:", error);
    throw new Error("خطا در جستجوی هوشمند. لطفاً دوباره تلاش کنید.");
  }
};

/**
 * Simulates uploading an image file to a server.
 * In a real application, this would use fetch() to POST the file to an API endpoint.
 * @param file The file to upload.
 * @returns A promise that resolves with a placeholder URL for the uploaded image.
 */
export const uploadImage = (file: File): Promise<string> => {
  console.log(`Simulating upload for ${file.name}...`);
  
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      // In a real app, the server would return a persistent URL.
      // Here, we'll return a new Picsum URL with a random seed to simulate a new, unique uploaded image.
      const randomSeed = Math.random().toString(36).substring(7);
      const fakeUrl = `https://picsum.photos/seed/${randomSeed}/600/600`;
      
      console.log(`Upload successful. Placeholder URL: ${fakeUrl}`);
      resolve(fakeUrl);
    }, 1500); // 1.5 second delay
  });
};