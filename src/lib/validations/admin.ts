import { z } from 'zod';

// Category validation schema
export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .nullable(),
});

// Product validation schema
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(200, 'Name must be less than 200 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be less than 2000 characters')
    .optional()
    .nullable(),
  price: z
    .number()
    .min(0, 'Price must be a positive number')
    .max(10000000, 'Price is too high'),
  image: z
    .string()
    .trim()
    .url('Must be a valid URL')
    .max(500, 'URL is too long')
    .optional()
    .nullable()
    .or(z.literal('')),
  category_id: z.string().uuid().optional().nullable().or(z.literal('')),
  status: z.enum(['active', 'inactive']),
  whatsapp_message: z
    .string()
    .trim()
    .max(500, 'WhatsApp message must be less than 500 characters')
    .optional()
    .nullable(),
});

// Product plan validation schema
export const productPlanSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Plan name is required')
    .max(100, 'Plan name must be less than 100 characters'),
  period: z.enum(['month', 'year', 'lifetime']),
  original_price: z
    .number()
    .min(0, 'Price must be positive')
    .max(10000000, 'Price is too high'),
  discounted_price: z
    .number()
    .min(0, 'Price must be positive')
    .max(10000000, 'Price is too high'),
  discount: z.number().min(0).max(100),
  popular: z.boolean(),
});

// Product feature validation schema
export const productFeatureSchema = z.object({
  feature: z
    .string()
    .trim()
    .min(1, 'Feature text is required')
    .max(200, 'Feature must be less than 200 characters'),
  sort_order: z.number().int().min(0),
});

// Product FAQ validation schema
export const productFaqSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, 'Question is required')
    .max(300, 'Question must be less than 300 characters'),
  answer: z
    .string()
    .trim()
    .min(1, 'Answer is required')
    .max(1000, 'Answer must be less than 1000 characters'),
  sort_order: z.number().int().min(0),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type ProductPlanFormData = z.infer<typeof productPlanSchema>;
export type ProductFeatureFormData = z.infer<typeof productFeatureSchema>;
export type ProductFaqFormData = z.infer<typeof productFaqSchema>;
