export interface CartItemInput {
  name: string;
  size?: string;
  temp?: string;
  milk?: string;
  ice?: string;
  sweetness?: string;
  shots?: number;
  syrup?: { name: string; pumps: number }[] | Record<string, number>;
  extras?: string[];
}

export interface ChatResponse {
  assistant_message: string;
  cart: CartItemInput[];
  questions_needed: string[];
  finalize: boolean;
}
