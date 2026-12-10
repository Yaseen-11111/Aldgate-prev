import { z } from 'zod';

export const checkoutFormSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(150),
  phone: z.string().trim().min(5, 'Valid phone number is required').max(40),
  email: z.string().trim().email('Valid email is required').max(254),
  postcode: z.string().trim().regex(/^(GIR 0AA|[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2})$/i, 'Enter a full UK postcode').transform(value => value.toUpperCase()),
  preferredDate: z.string().min(1, 'Please select a preferred date'),
  preferredTimeWindow: z.string().min(1, 'Please select a time window'),
  turnstileToken: z.string().min(1, 'Please complete the security check'),
  customerMessage: z.string().max(2000, 'Message must be 2,000 characters or fewer'),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const checkoutFormDefaults: CheckoutFormValues = {
  name: '',
  phone: '',
  email: '',
  postcode: '',
  preferredDate: '',
  preferredTimeWindow: '',
  turnstileToken: '',
  customerMessage: '',
};
