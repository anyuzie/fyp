// src/lib/api/onboarding.ts
import { apiFetch } from '@/src/lib/api/client';

export type OnboardingChildPayload = {
  id: string;
  school: number;
  year?: string | number;
};

export type OnboardingPayload = {
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone_number?: string;
  school_id?: number | null;
  number_child?: number;
  child_details?: OnboardingChildPayload[];
};

export type CompleteOnboardingResponse = {
  message: string;
  user: unknown;
};

export async function completeOnboarding(
  payload: OnboardingPayload,
): Promise<CompleteOnboardingResponse> {
  return apiFetch<CompleteOnboardingResponse>('/onboarding', {
    method: 'POST',
    body: payload,
  });
}
