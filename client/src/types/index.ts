export type Language = 'en' | 'si' | 'ta';

export interface CourseCategory {
  id: number;
  name: string;
  name_en: string;
  name_si: string;
  name_ta: string;
  description: string;
  description_en: string;
  description_si: string;
  course_count?: number;
}

export interface Course {
  id: number;
  category_id: number;
  category_name: string;
  category_name_si?: string;
  category_name_ta?: string;
  title: string;
  title_en: string;
  title_si?: string;
  title_ta?: string;
  code: string;
  description: string;
  description_en: string;
  description_si?: string;
  description_ta?: string;
  nvq_level: string;
  training_type: string;
  study_mode: string;
  is_free: boolean;
  fee_verified: boolean;
  fee_amount: number | null;
  fee_display: string;
  registration_fee_amount: number | null;
  registration_fee_display: string;
  exam_fee_display?: string;
  materials_fee_display?: string;
  installment_info?: string;
  duration_display: string;
  nvq3_duration?: number | null;
  nvq3_duration_unit?: string | null;
  nvq4_duration?: number | null;
  nvq4_duration_unit?: string | null;
  available_districts: string[];
  institution_ids: number[];
  thumbnail: string;
  background_image: string;
  certification: string;
  certification_en?: string;
  certification_si?: string;
  certification_ta?: string;
  features: string[];
  requirements: string[];
  syllabus_modules: { title: string; hours?: string }[];
  syllabus_url: string;
  local_careers: string[];
  international_careers: string[];
  career_development: string[];
  faqs: { q: string; a: string }[];
  application_open: boolean;
  current_intake: string;
  verification_status: string;
  verification_notes: string[];
  is_active: boolean;
}

export interface TrainingInstitution {
  id: number;
  name: string;
  name_en: string;
  name_si?: string;
  name_ta?: string;
  institution_type: string;
  district: string;
  city: string;
  address: string;
  address_en?: string;
  address_si?: string;
  email: string;
  website: string;
  phone1: string;
  phone2: string;
  google_map_link: string;
  latitude: number;
  longitude: number;
  head_name: string;
  head_position: string;
  opening_hours: string;
  facilities: string[];
  image_url: string;
  verification_status: string;
}

export interface GovernanceProfile {
  id: number;
  group_type: 'oversight' | 'board' | 'executive' | 'director' | 'assistant_director' | 'officer';
  role_title: string;
  name: string;
  designation: string;
  department: string;
  responsibilities: string;
  email: string;
  phone1: string;
  phone2: string;
  profile_pic_url: string;
  bio: string;
  appointment_info: string;
  is_vacant: number;
  verification_status: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  parent_id: number | null;
  head_role: string;
  description: string;
  email: string;
  phone: string;
}

export interface NewsPost {
  id: number;
  title: string;
  slug: string;
  post_type: 'NW' | 'AN' | 'VC' | 'EV' | 'PR';
  category_name: string;
  summary: string;
  content: string;
  author_department: string;
  featured_image: string;
  attachment_url: string;
  has_vacancy: number;
  views: number;
  published_date: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  category: string;
  image_url: string;
}

export interface DownloadItem {
  id: number;
  title: string;
  category: string;
  language: string;
  file_url: string;
  file_format: string;
  file_size: string;
  published_date: string;
}

export interface CareerOpportunity {
  id: number;
  employer: string;
  job_title: string;
  industry: string;
  required_qualifications: string;
  relevant_skills: string;
  location: string;
  deadline: string;
  application_link: string;
  source_of_opportunity: string;
  is_verified: number;
}

export interface IndustryPartner {
  id: number;
  name: string;
  description: string;
  logo_url: string;
  website: string;
  partnership_type: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar_url: string;
  quote: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface Advertisement {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  category: string;
}

export interface AdminUser {
  id: number;
  username?: string;
  email: string;
  fullName: string;
  role: string;
  department?: string;
  assignedDistrict?: string;
  assignedInstitutionId?: number | null;
  permissions: string[];
}
