export interface PricingPlan {
  name: string;
  period: 'month' | 'year';
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  features: string[];
  popular?: boolean;
}

export interface Product {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  category: string;
  rating: number;
  features: string[];
  bestValue?: boolean;
  pricingPlans: PricingPlan[];
  faq: { question: string; answer: string }[];
}

export const products: Product[] = [
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    shortDescription: 'Access to GPT-4, faster responses, and priority access during peak times.',
    fullDescription: 'ChatGPT Plus gives you access to OpenAI\'s most powerful language model, GPT-4. Enjoy faster response times, priority access during peak usage, and early access to new features. Perfect for professionals, students, and anyone who wants the best AI assistant experience.',
    image: 'https://i.postimg.cc/zXJ28QZP/images-8.png',
    category: 'AI',
    rating: 4.9,
    features: [
      'Full GPT-4 access with no limits',
      'Faster response times than free tier',
      'Priority access during peak times',
      'Early access to new features',
      'Advanced data analysis capabilities',
      'Image generation with DALL-E 3',
      'Browse the internet for up-to-date info',
      'Custom GPTs access'
    ],
    bestValue: true,
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 5000,
        discountedPrice: 799,
        discount: 84,
        features: ['Full GPT-4 access', 'Faster responses', 'Priority access'],
        popular: true
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 50000,
        discountedPrice: 7999,
        discount: 84,
        features: ['Full GPT-4 access', 'Faster responses', 'Priority access', '2 months free']
      }
    ],
    faq: [
      { question: 'Is this a shared account?', answer: 'No, you get your own private credentials with full access to all ChatGPT Plus features.' },
      { question: 'How quickly will I get access?', answer: 'You will receive your login credentials within 5-10 minutes after payment confirmation.' },
      { question: 'What payment methods do you accept?', answer: 'We accept JazzCash, Easypaisa, bank transfer, and all major payment methods.' }
    ]
  },
  {
    id: 'capcut-pro',
    name: 'CapCut Pro',
    shortDescription: 'Professional video editing with AI features, unlimited exports, and premium templates.',
    fullDescription: 'CapCut Pro unlocks the full potential of video editing with AI-powered features, unlimited exports without watermarks, and access to thousands of premium templates and effects. Whether you\'re a content creator, marketer, or just love making videos, CapCut Pro has everything you need.',
    image: 'https://i.postimg.cc/SxnrKFZV/images-22.jpg',
    category: 'Video',
    rating: 4.8,
    features: [
      'AI-powered video editing tools',
      'Unlimited exports without watermarks',
      'Premium templates and effects library',
      'Advanced color grading tools',
      'Auto-captions with 95% accuracy',
      'Background remover for videos',
      'Cloud storage for projects',
      'Multi-track editing'
    ],
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 3000,
        discountedPrice: 600,
        discount: 80,
        features: ['AI video editing', 'Unlimited exports', 'Premium templates'],
        popular: true
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 30000,
        discountedPrice: 5999,
        discount: 80,
        features: ['AI video editing', 'Unlimited exports', 'Premium templates', '2 months free']
      }
    ],
    faq: [
      { question: 'Can I use this for commercial projects?', answer: 'Yes, you can use CapCut Pro for any personal or commercial projects without restrictions.' },
      { question: 'Does it work on mobile and desktop?', answer: 'Yes, CapCut Pro works on both mobile (iOS/Android) and desktop (Windows/Mac).' },
      { question: 'How do I get support if I have issues?', answer: 'Our 24/7 WhatsApp support is always available to help you with any issues.' }
    ]
  },
  {
    id: 'canva-pro',
    name: 'Canva Pro',
    shortDescription: 'Premium design tools, unlimited storage, and brand kit for professional designs.',
    fullDescription: 'Canva Pro transforms your design workflow with premium templates, unlimited storage, and powerful features like background remover and magic resize. Create stunning graphics, presentations, and social media content in minutes. Perfect for marketers, entrepreneurs, and creative professionals.',
    image: 'https://i.postimg.cc/MZNK7DNg/Canva.jpg',
    category: 'Design',
    rating: 4.7,
    features: [
      '100+ million premium templates',
      'Background remover tool',
      'Magic resize for any platform',
      'Brand kit for consistency',
      'Unlimited cloud storage',
      'Schedule social media posts',
      'Premium fonts and graphics',
      'Team collaboration features'
    ],
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 600,
        discountedPrice: 99,
        discount: 83,
        features: ['Premium templates', 'Background remover', 'Magic resize']
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 6000,
        discountedPrice: 399,
        discount: 93,
        features: ['Premium templates', 'Background remover', 'Magic resize', 'Best value'],
        popular: true
      }
    ],
    faq: [
      { question: 'Can I download designs in high quality?', answer: 'Yes, Canva Pro allows you to download in high resolution including PNG, PDF, and SVG formats.' },
      { question: 'Is the Brand Kit included?', answer: 'Yes, you get full access to Brand Kit to save your brand colors, fonts, and logos.' },
      { question: 'Can I use it for my business?', answer: 'Absolutely! Canva Pro is perfect for businesses of all sizes.' }
    ]
  },
  {
    id: 'google-ai-ultra',
    name: 'Google AI Ultra',
    shortDescription: "Access Gemini Ultra (Google's top AI model)",
    fullDescription: "Google AI Ultra gives you access to Gemini Ultra, Google's most powerful and capable AI model. Experience state-of-the-art reasoning, coding assistance, and multimodal capabilities. Perfect for professionals who need the best AI technology available.",
    image: 'https://i.postimg.cc/MK7bd7pj/Veo3.jpg',
    category: 'AI',
    rating: 4.8,
    features: [
      'Access to Gemini Ultra model',
      'Private account with full speed',
      'Advanced reasoning capabilities',
      'Multimodal understanding (text, images, code)',
      'Code generation and debugging',
      'Long context window support',
      'Priority access to new features',
      'Integration with Google Workspace'
    ],
    bestValue: true,
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 10000,
        discountedPrice: 2499,
        discount: 75,
        features: ['Gemini Ultra access', 'Private account', 'Full speed'],
        popular: true
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 100000,
        discountedPrice: 24999,
        discount: 75,
        features: ['Gemini Ultra access', 'Private account', 'Full speed', '2 months free']
      }
    ],
    faq: [
      { question: 'What makes Gemini Ultra different from other AI?', answer: 'Gemini Ultra is Google\'s most advanced AI with superior reasoning, multimodal capabilities, and integration with Google services.' },
      { question: 'Is this a shared account?', answer: 'No, you get your own private account with full access and maximum speed.' },
      { question: 'Can I use it for work projects?', answer: 'Yes, Gemini Ultra is perfect for professional work including coding, analysis, and content creation.' }
    ]
  },
  {
    id: 'coursera-plus',
    name: 'Coursera Plus',
    shortDescription: 'Get unlimited access to world-class courses from top universities & companies.',
    fullDescription: 'Coursera Plus gives you unlimited access to 7,000+ courses, specializations, and professional certificates from top universities like Stanford, Yale, and companies like Google and IBM. Earn certificates to boost your career and learn at your own pace.',
    image: 'https://i.postimg.cc/FHQrqK9Z/Coursera.jpg',
    category: 'Productivity',
    rating: 4.5,
    features: [
      'Unlimited access to 7,000+ courses',
      'Professional certificates included',
      'Courses from top universities',
      'Learn at your own pace',
      'Mobile app access',
      'Downloadable content for offline',
      'Specializations and guided projects',
      'Career-focused learning paths'
    ],
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 8500,
        discountedPrice: 1500,
        discount: 82,
        features: ['Unlimited courses', 'Certificates included', 'Top universities'],
        popular: true
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 85000,
        discountedPrice: 12999,
        discount: 85,
        features: ['Unlimited courses', 'Certificates included', 'Top universities', 'Best value']
      }
    ],
    faq: [
      { question: 'Are the certificates valid?', answer: 'Yes, Coursera certificates are recognized by employers worldwide and can be shared on LinkedIn.' },
      { question: 'Can I access all courses?', answer: 'Yes, Coursera Plus gives you unlimited access to 7,000+ courses, specializations, and professional certificates.' },
      { question: 'How long do I have access?', answer: 'You have access for the duration of your subscription (monthly or yearly).' }
    ]
  },
  {
    id: 'envato-elements',
    name: 'Envato Elements',
    shortDescription: 'Access to premium assets (templates, videos, graphics, fonts)',
    fullDescription: 'Envato Elements provides unlimited downloads from a massive library of creative assets. Access millions of stock videos, photos, graphics, templates, fonts, and more. Perfect for designers, video editors, and creative professionals who need high-quality assets.',
    image: 'https://i.postimg.cc/3xjpFY9j/Envato.png',
    category: 'Design',
    rating: 4.6,
    features: [
      'Unlimited downloads',
      'Millions of creative assets',
      'Stock videos and photos',
      'Graphic templates',
      'Presentation templates',
      'WordPress themes and plugins',
      'Fonts and add-ons',
      'Commercial license included'
    ],
    pricingPlans: [
      {
        name: 'Monthly',
        period: 'month',
        originalPrice: 5000,
        discountedPrice: 899,
        discount: 82,
        features: ['Unlimited downloads', 'All asset types', 'Commercial license'],
        popular: true
      },
      {
        name: 'Yearly',
        period: 'year',
        originalPrice: 50000,
        discountedPrice: 8999,
        discount: 82,
        features: ['Unlimited downloads', 'All asset types', 'Commercial license', '2 months free']
      }
    ],
    faq: [
      { question: 'Can I use assets for commercial projects?', answer: 'Yes, all assets come with a commercial license for unlimited projects.' },
      { question: 'How many downloads can I make?', answer: 'Unlimited! Download as many assets as you need during your subscription.' },
      { question: 'What types of assets are included?', answer: 'Videos, photos, graphics, templates, fonts, WordPress themes, and much more.' }
    ]
  }
];

export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id);
};

export const getProductBySlug = (slug: string): Product | undefined => {
  return products.find(product => product.id === slug);
};
