export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl?: string;
  available: boolean;
  tags: string[]; // ej: 'popular', 'new', 'spicy', 'vegan'
  variants?: MenuVariant[];
  modifiers?: MenuModifier[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuVariant {
  name: string; // ej: 'Tamaño'
  options: VariantOption[];
}

export interface VariantOption {
  name: string; // ej: 'Pequeño', 'Mediano', 'Grande'
  priceModifier: number; // ej: 0, 2.50, 5.00
}

export interface MenuModifier {
  name: string; // ej: 'Punto de cocción'
  required: boolean;
  multiple: boolean;
  options: ModifierOption[];
}

export interface ModifierOption {
  name: string; // ej: 'Poco hecho', 'Al punto', 'Bien hecho'
  priceModifier: number;
}