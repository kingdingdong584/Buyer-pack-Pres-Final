export type ContentStatus = "draft" | "published" | "archived";
export type WorksheetFieldType = "short_text" | "long_text" | "number" | "date" | "select" | "checkbox";
export type ModuleProgressStatus = "locked" | "available" | "in_progress" | "completed";
export type SubscriptionPlan = "free" | "pro" | "team";
export type SubscriptionStatus = "inactive" | "trialing" | "active" | "past_due" | "canceled" | "unpaid";

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SystemRecord {
  id: string;
  title: string;
  slug: string;
  outcome: string;
  design_brief: string;
  order_index: number;
  status: ContentStatus;
  preview_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface ModuleRecord {
  id: string;
  system_id: string;
  title: string;
  slug: string;
  mission: string;
  lesson: string;
  steps: string[];
  do_this: string;
  avoid_this: string;
  transition: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface WorksheetFieldRecord {
  id: string;
  module_id: string;
  label: string;
  placeholder: string | null;
  field_type: WorksheetFieldType;
  options: string[] | Record<string, string> | null;
  order_index: number;
  required: boolean;
  row_key: string;
  created_at: string;
  updated_at: string;
}

export interface UserSystemProgressRecord {
  id: string;
  user_id: string;
  system_id: string;
  active_module_id: string | null;
  completion_percent: number;
  started_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface UserModuleProgressRecord {
  id: string;
  user_id: string;
  system_id: string;
  module_id: string;
  status: ModuleProgressStatus;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

export interface WorksheetResponseRowRecord {
  id: string;
  user_id: string;
  system_id: string;
  module_id: string;
  row_index: number;
  values: Record<string, string | boolean | number | null>;
  is_complete: boolean;
  saved_at: string;
  created_at: string;
  updated_at: string;
}

export interface ExportRecord {
  id: string;
  user_id: string;
  system_id: string;
  pdf_url: string;
  share_slug: string;
  created_at: string;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}
