export interface ProductVariation {
  id: number;
  attributes: Array<{ name: string; value: string }>;
  pricePenceExVat: number;
  inStock: boolean;
}

export interface ProductAttribute {
  name: string;
  terms: string[];
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  pricePenceExVat: number;
  minPricePenceExVat: number;
  maxPricePenceExVat: number;
  inStock: boolean;
  stockText: string;
  categories: string[];
  shortDescription: string;
  description: string;
  attributes: ProductAttribute[];
  variations: ProductVariation[];
  image: string;
}

export interface BasketItem {
  key: string;
  product: Product;
  variation?: ProductVariation;
  variationLabel?: string;
  unitPenceExVat: number;
  quantity: number;
}

export type CustomerCategorySlug =
  | 'all'
  | 'timber-decking'
  | 'structural-timber'
  | 'fixings'
  | 'cladding-screening'
  | 'woodcare'
  | 'other-materials';

export type EnquiryMode = 'installation' | 'product';

export type DeliveryZone =
  | 'uk_mainland'
  | 'highlands_non_mainland'
  | 'south_manchester_timber'
  | 'collection_stockport';
