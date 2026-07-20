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
  /** Memorable public identifier, e.g. "coffee-mill". */
  handle: string;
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
  /** Short single-use terminal activation code. */
  pairing_code: string;
  pairing_expires_in: number;
}

export interface PairingCodeResponse {
  device_id: string;
  pairing_code: string;
  pairing_expires_in: number;
}

export interface RecoverStartResponse {
  status: string;
  /** Echoed outside production only. */
  dev_code?: string | null;
}

export interface RecoverCompleteResponse {
  merchant_id: string;
  business_name: string;
  /** The NEW api key — the old one is dead from this moment. */
  api_key: string;
}

export interface MerchantMeResponse {
  merchant_id: string;
  business_name: string;
  handle: string | null;
  status: string;
  webhook_url: string | null;
}

export interface DeviceListItem {
  device_id: string;
  device_label: string | null;
  status: string;
  last_seen_at: string | null;
}

export interface MerchantTransactionItem {
  reference: string;
  amount_kobo: number;
  status: string;
  confirmation_method: string;
  failure_reason: string | null;
  created_at: string;
}

/* ----- POS / checkout ----- */

export interface PosDeviceConfig {
  merchantId: string;
  deviceId: string;
  deviceSecret: string;
  label?: string;
  businessName?: string;
}

export interface DevicePairResponse {
  merchant_id: string;
  device_id: string;
  device_secret: string;
  device_label: string | null;
  business_name: string;
}

export interface DeviceMeResponse {
  device_id: string;
  device_label: string | null;
  merchant_id: string;
  business_name: string;
}

export interface IdentifyFramesResponse {
  match: boolean;
  user_id?: string;
  /** "Adaeze O." — safe greeting for a shared screen. */
  display_name?: string | null;
  confidence?: number;
  /** False → recognized but no card linked here yet; run "link card & pay". */
  card_linked?: boolean;
  requires_confirmation?: boolean;
  confirmation_method?: string;
  /** Single-use; must reach /checkout/authorize within its TTL. */
  confirmation_token?: string;
}

export interface LinkCardResponse {
  session_id: string | null;
  redirect_url: string | null;
  /** True → nothing to link; the POS should authorize instead. */
  already_linked: boolean;
}

export interface AuthorizeResponse {
  reference: string;
  status: string;
  provider_transaction_ref: string | null;
  amount_kobo: number;
}
