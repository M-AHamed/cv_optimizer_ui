export interface User {
  id: number;
  email: string;
  full_name?: string;
  is_active: boolean;
  created_at: string;
}

export interface UserSettings {
  id: number;
  user_id: number;
  openai_key?: string;
  anthropic_key?: string;
  azure_api_key?: string;
  azure_endpoint?: string;
  azure_deployment?: string;
  ollama_url: string;
  default_provider: string;
}

export interface Profile {
  id: number;
  user_id: number;
  summary?: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  created_at: string;
  updated_at: string;
}

export interface Experience {
  title?: string;
  company?: string;
  duration?: string;
  description?: string;
}

export interface Education {
  degree?: string;
  institution?: string;
  year?: string;
  details?: string;
}

export interface Project {
  name?: string;
  description?: string;
  technologies?: string[];
}

export interface CV {
  id: number;
  user_id: number;
  s3_key: string;
  original_filename: string;
  parsed_text?: string;
  created_at: string;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface Conversation {
  id: number;
  user_id: number;
  messages: Message[];
  created_at: string;
  updated_at: string;
}

export interface TailoredCV {
  id: number;
  user_id: number;
  job_description: string;
  tailored_content: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
