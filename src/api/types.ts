export type SessionStatus =
  | 'created'
  | 'captured'
  | 'processing'
  | 'decided'
  | 'expired'
  | 'abandoned';

export type SessionDecision = '' | 'approve' | 'retake' | 'review' | 'reject';

export type AssuranceLevel = 'web' | 'native' | 'native_attested';

export interface Session {
  id: string;
  status: SessionStatus;
  attempt: number;
  decision: SessionDecision;
  risk_score: number;
  reasons: string[];
  assurance?: AssuranceLevel;
  created_at: string;
  steps?: Array<'phone' | 'email' | 'identity'>;
  checks?: {
    phone?: 'pending' | 'verified';
    email?: 'pending' | 'verified';
    identity?:
      | 'pending'
      | 'processing'
      | 'approve'
      | 'review'
      | 'retake'
      | 'reject'
      | 'expired'
      | 'abandoned';
  };
}

export interface CreatedSession {
  session: Session;
  capture_token: string;
  capture_expires_at: string;
  challenge: {
    id: string;
    action: 'head_turn_both';
  };
  capture_url?: string;
}

export interface OnboardingUser {
  firstName: string;
  surname: string;
  customerReference: string;
}

export interface AssayApiConfig {
  mode: 'demo' | 'live';
  baseUrl: string;
  apiKey: string;
}

export interface ApiErrorPayload {
  title?: string;
  detail?: string;
  status?: number;
}
