import type {
  AuthorizeResponse,
  CaptureResponse,
  DeviceCreateResponse,
  EnrollStartResponse,
  IdentifyFramesResponse,
  LinkProviderResponse,
  MerchantCreateResponse,
  PosDeviceConfig,
  ProviderAccountResponse,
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
  }) {
    return request<EnrollStartResponse>("/enroll/start", { method: "POST", json: input });
  },

  verifyOtp(sessionId: string, otp: string) {
    return request<VerifyOtpResponse>("/enroll/verify-otp", {
      method: "POST",
      json: { session_id: sessionId, otp },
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

  /** Dev/mock only: stands in for the provider's card-save webhook. */
  simulateCardLink(sessionId: string) {
    return request<{ status: string }>("/webhooks/dev/simulate", {
      method: "POST",
      json: { session_id: sessionId },
    });
  },

  /* ----- Merchant onboarding ----- */

  registerMerchant(input: { business_name: string; webhook_url?: string }) {
    return request<MerchantCreateResponse>("/merchants", { method: "POST", json: input });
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

  /* ----- POS / checkout ----- */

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
    input: { user_id: string; amount_kobo: number; confirmation_token: string },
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
};
