export interface Machinery {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  category: 'forklifts' | 'cranes' | 'earthmoving' | 'transport';
  capacity: string;
  model: string;
  description_en: string;
  description_ar: string;
  specifications: Record<string, string>;
  main_image: string;
  gallery: string[];
  availability_status: string;
  published: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_reference: string;
  customer_name: string;
  company_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  machinery_id: string;
  machinery_category: string;
  capacity: string;
  rental_start_date: string;
  rental_duration: string;
  rental_type: 'Daily' | 'Weekly' | 'Monthly' | 'Custom Duration';
  emirate: 'Abu Dhabi' | 'Dubai' | 'Sharjah' | 'Ajman' | 'Umm Al Quwain' | 'Ras Al Khaimah' | 'Fujairah';
  project_location: string;
  operator_required: 'Yes' | 'No' | 'To Be Discussed';
  additional_requirements: string;
  booking_status: 'New Request' | 'Under Review' | 'Quotation Sent' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
}
