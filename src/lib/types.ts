/** Response shapes of the BiometricLink API (api/v1). */

export interface EnrollStartResponse {
  session_id: string;
  otp_sent_to: string;
  expires_in: number;
  /** Echoed outside production only — lets dev flows complete without SMS. */
  dev_otp?: string;
}

export interface VerifyOtpResponse {
  session_id: string;
  status: string;
  next_step: string;
}

export interface CaptureResponse {
  session_id: string;
  status: string;
  liveness_score: number;
  next_step: string;
}

export interface LinkProviderResponse {
  redirect_url: string;
}

export interface SessionStatusResponse {
  session_id: string;
  status:
    | "capture_pending"
    | "liveness_passed"
    | "liveness_failed"
    | "provider_link_pending"
    | "completed"
    | "expired";
  user_id: string | null;
  enrolled_provider: string | null;
  user_status: string | null;
}

export interface MerchantCreateResponse {
  merchant_id: string;
  business_name: string;
  /** Shown exactly once at registration. */
  api_key: string;
}

export interface ProviderAccountResponse {
  provider_code: string;
  is_default: boolean;
  status: string;
}

export interface DeviceCreateResponse {
  device_id: string;
  device_label: string;
  /** Shown exactly once at registration. */
  device_secret: string;
}

/* ----- POS / checkout ----- */

export interface PosDeviceConfig {
  merchantId: string;
  deviceId: string;
  deviceSecret: string;
  label?: string;
}

export interface IdentifyFramesResponse {
  match: boolean;
  user_id?: string;
  /** "Adaeze O." — safe greeting for a shared screen. */
  display_name?: string | null;
  confidence?: number;
  requires_confirmation?: boolean;
  confirmation_method?: string;
  /** Single-use; must reach /checkout/authorize within its TTL. */
  confirmation_token?: string;
}

export interface AuthorizeResponse {
  reference: string;
  status: string;
  provider_transaction_ref: string | null;
  amount_kobo: number;
}
