import type { CartLine } from "@/lib/cart";

export type CheckoutSession = { redirectUrl: string };

/** Implement this contract with the chosen provider (Shopify or MODEPARIO backend). */
export interface CommerceProvider {
  createCheckoutSession(lines: CartLine[]): Promise<CheckoutSession>;
}
