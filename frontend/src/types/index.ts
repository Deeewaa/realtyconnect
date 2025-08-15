export interface User {
  id: string;
  username: string;
  email: string;
  role: 'buyer' | 'seller';
  profileImage?: string;
  createdAt: Date;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  features: string[];
  type: 'sale' | 'rent';
  propertyType: 'house' | 'apartment' | 'condo' | 'land';
  bedrooms?: number;
  bathrooms?: number;
  area: number;
  images: string[];
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: Date;
  read: boolean;
}
