import type {
  AuthorizeResponse,
  CaptureResponse,
  DeviceCreateResponse,
  DeviceListItem,
  DeviceMeResponse,
  DevicePairResponse,
  EnrollStartResponse,
  IdentifyFramesResponse,
  LinkCardResponse,
  LinkProviderResponse,
  MerchantCreateResponse,
  MerchantMeResponse,
  MerchantTransactionItem,
  PairingCodeResponse,
  PosDeviceConfig,
  ProviderAccountResponse,
  RecoverCompleteResponse,
  RecoverStartResponse,
  SessionStatusResponse,
  VerifyOtpResponse,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:7001/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: string;
  json?: unknown;
  formData?: FormData;
  headers?: Record<string, string>;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", json, formData, headers = {} } = options;
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : formData,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the BiometricLink API. Is it running?");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      typeof body?.detail === "string"
        ? body.detail
        : Array.isArray(body?.detail)
          ? body.detail[0]?.msg ?? response.statusText
          : typeof body?.failure_reason === "string" // declined charges (402)
            ? body.failure_reason
            : response.statusText;
    throw new ApiError(response.status, detail);
  }
  return body as T;
}

function deviceHeaders(config: PosDeviceConfig): Record<string, string> {
  return { "X-Device-Id": config.deviceId, "X-Device-Secret": config.deviceSecret };
}

export const api = {
  /* ----- Enrollment ----- */

  startEnrollment(input: {
    email: string;
    phone_number: string;
    full_name: string;
    merchant_id: string;
    /** Enroll & Pay: the pending sale becomes the card-link charge. */
    amount_kobo?: number;
  }) {
    return request<EnrollStartResponse>("/enroll/start", { method: "POST", json: input });
  },

  verifyOtp(sessionId: string, otp: string) {
    return request<VerifyOtpResponse>("/enroll/verify-otp", {
      method: "POST",
      json: { session_id: sessionId, otp },
    });
  },

  setPin(sessionId: string, pin: string) {
    return request<{ session_id: string; status: string }>("/enroll/set-pin", {
      method: "POST",
      json: { session_id: sessionId, pin },
    });
  },

  captureFace(sessionId: string, frames: Blob[]) {
    const formData = new FormData();
    formData.append("session_id", sessionId);
    frames.forEach((frame, i) => formData.append("frames", frame, `frame-${i}.jpg`));
    return request<CaptureResponse>("/enroll/capture", { method: "POST", formData });
  },

  linkProvider(sessionId: string) {
    return request<LinkProviderResponse>("/enroll/link-provider", {
      method: "POST",
      json: { session_id: sessionId },
    });
  },

  getSession(sessionId: string) {
    return request<SessionStatusResponse>(`/enroll/${sessionId}`);
  },

  /* ----- Merchant onboarding ----- */

  registerMerchant(input: { business_name: string; email: string; webhook_url?: string }) {
    return request<MerchantCreateResponse>("/merchants", { method: "POST", json: input });
  },

  recoverStart(email: string) {
    return request<RecoverStartResponse>("/merchants/recover/start", {
      method: "POST",
      json: { email },
    });
  },

  recoverComplete(email: string, code: string) {
    return request<RecoverCompleteResponse>("/merchants/recover/complete", {
      method: "POST",
      json: { email, code },
    });
  },

  setProviderAccount(
    merchantId: string,
    apiKey: string,
    input: { provider_code: string; secret_key: string; is_default?: boolean },
  ) {
    return request<ProviderAccountResponse>(`/merchants/${merchantId}/provider-accounts`, {
      method: "PUT",
      json: input,
      headers: { "X-API-Key": apiKey },
    });
  },

  registerDevice(merchantId: string, apiKey: string, input: { device_label: string }) {
    return request<DeviceCreateResponse>(`/merchants/${merchantId}/devices`, {
      method: "POST",
      json: input,
      headers: { "X-API-Key": apiKey },
    });
  },

  /* ----- Merchant dashboard ----- */

  merchantMe(apiKey: string) {
    return request<MerchantMeResponse>("/merchants/me", { headers: { "X-API-Key": apiKey } });
  },

  listDevices(merchantId: string, apiKey: string) {
    return request<DeviceListItem[]>(`/merchants/${merchantId}/devices`, {
      headers: { "X-API-Key": apiKey },
    });
  },

  listMerchantTransactions(merchantId: string, apiKey: string, limit = 25) {
    return request<MerchantTransactionItem[]>(
      `/merchants/${merchantId}/transactions?limit=${limit}`,
      { headers: { "X-API-Key": apiKey } },
    );
  },

  listProviderAccounts(merchantId: string, apiKey: string) {
    return request<ProviderAccountResponse[]>(`/merchants/${merchantId}/provider-accounts`, {
      headers: { "X-API-Key": apiKey },
    });
  },

  regeneratePairingCode(merchantId: string, deviceId: string, apiKey: string) {
    return request<PairingCodeResponse>(
      `/merchants/${merchantId}/devices/${deviceId}/pairing-code`,
      { method: "POST", headers: { "X-API-Key": apiKey } },
    );
  },

  /* ----- POS / checkout ----- */

  /** Exchanges a short pairing code for the terminal's real credentials. */
  pairDevice(code: string) {
    return request<DevicePairResponse>("/devices/pair", { method: "POST", json: { code } });
  },

  /** Validates stored device credentials and returns the terminal's identity. */
  deviceMe(config: PosDeviceConfig) {
    return request<DeviceMeResponse>("/devices/me", { headers: deviceHeaders(config) });
  },

  identifyFrames(config: PosDeviceConfig, frames: Blob[]) {
    const formData = new FormData();
    formData.append("merchant_id", config.merchantId);
    frames.forEach((frame, i) => formData.append("frames", frame, `frame-${i}.jpg`));
    return request<IdentifyFramesResponse>("/checkout/identify-frames", {
      method: "POST",
      formData,
      headers: deviceHeaders(config),
    });
  },

  authorize(
    config: PosDeviceConfig,
    input: { user_id: string; amount_kobo: number; confirmation_token: string; pin?: string },
  ) {
    return request<AuthorizeResponse>("/checkout/authorize", {
      method: "POST",
      json: {
        ...input,
        merchant_id: config.merchantId,
        device_id: config.deviceId,
        idempotency_key: crypto.randomUUID(),
      },
      headers: deviceHeaders(config),
    });
  },

  /** Recognized customer, first payment at this business: link a card once,
   *  charging the pending sale. Poll getSession(session_id) for completion. */
  linkCard(
    config: PosDeviceConfig,
    input: { user_id: string; amount_kobo: number; confirmation_token: string },
  ) {
    return request<LinkCardResponse>("/checkout/link-card", {
      method: "POST",
      json: { ...input, merchant_id: config.merchantId, device_id: config.deviceId },
      headers: deviceHeaders(config),
    });
  },

  pinResetStart(config: PosDeviceConfig, userId: string) {
    return request<{ otp_sent_to: string; dev_otp?: string | null }>("/checkout/pin-reset/start", {
      method: "POST",
      json: { user_id: userId },
      headers: deviceHeaders(config),
    });
  },

  pinResetComplete(config: PosDeviceConfig, userId: string, otp: string, newPin: string) {
    return request<{ status: string }>("/checkout/pin-reset/complete", {
      method: "POST",
      json: { user_id: userId, otp, new_pin: newPin },
      headers: deviceHeaders(config),
    });
  },
};

/** Mirrors the backend AUTO_CONFIRM_FLOOR_KOBO — amounts below skip the PIN. */
export const AUTO_CONFIRM_FLOOR_KOBO = 100_000;
