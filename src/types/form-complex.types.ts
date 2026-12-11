export type TabKey = "personal" | "address" | "preferences" | "attachments";

export type FormComplexValues = {
  personal: {
    fullName: string;
    email: string;
    phone: string;
    birthDate: string;
    gender: string;
  };
  address: {
    address: string;
    province: string;
    city: string;
    postalCode: string;
  };
  preferences: {
    interests: string[];
    newsletter: boolean;
    theme: string;
    notes: string;
    rating: number;
  };
  attachments: {
    avatar: File[];
    documents: File[];
  };
};

export type FormComplexOption = {
  label: string;
  value: string;
  description?: string;
};

export type FormComplexOptions = {
  provinces: FormComplexOption[];
  interests: FormComplexOption[];
};
