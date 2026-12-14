export interface LearningUser {
  id: string;
  name: string;
  phone: string;
  created_at: string;
}

export interface LearningCategory {
  id: string;
  name: string;
}

export interface LearningSubCategory {
  id: string;
  name: string;
  category_id: string;
}

export interface LearningPrompt {
  id: string;
  user_id: string;
  category_id: string;
  sub_category_id: string;
  prompt: string;
  response: string;
  created_at: string;
}

export interface PromptWithNames extends LearningPrompt {
  category_name: string;
  sub_category_name: string;
  user_name: string;
  user_phone: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}
