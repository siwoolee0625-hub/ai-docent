export type AuthErrorLike = {
  message: string;
  code?: string;
  name?: string;
  status?: number;
};

export type ConfirmErrorReason = "expired" | "invalid" | "network";

function textOf(error: AuthErrorLike) {
  return `${error.code ?? ""} ${error.message}`.toLowerCase();
}

export function mapAuthError(error: AuthErrorLike): string {
  const text = textOf(error);
  const code = error.code ?? "";

  if (
    error.name === "AuthRetryableFetchError" ||
    text.includes("network") ||
    text.includes("fetch") ||
    text.includes("failed to fetch")
  ) {
    return "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
  }

  if (
    code === "invalid_credentials" ||
    text.includes("invalid login") ||
    text.includes("invalid credentials") ||
    text.includes("wrong password") ||
    text.includes("invalid password")
  ) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }

  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    text.includes("already registered") ||
    text.includes("already been registered") ||
    text.includes("already exists") ||
    text.includes("user already")
  ) {
    return "이미 가입된 이메일입니다.";
  }

  if (
    code === "email_address_invalid" ||
    code === "validation_failed" ||
    text.includes("invalid email") ||
    (text.includes("email address") && text.includes("invalid"))
  ) {
    return "올바른 이메일 주소를 입력해 주세요.";
  }

  if (text.includes("email not confirmed") || code === "email_not_confirmed") {
    return "메일에서 인증을 완료한 뒤 로그인해 주세요.";
  }

  if (code === "otp_expired" || text.includes("expired")) {
    return "인증 링크가 만료되었습니다. 다시 요청해 주세요.";
  }

  if (
    text.includes("token") ||
    text.includes("otp") ||
    text.includes("confirmation link") ||
    code === "otp_disabled"
  ) {
    return "유효하지 않은 인증 링크입니다.";
  }

  return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export function mapConfirmError(error: AuthErrorLike): ConfirmErrorReason {
  const text = textOf(error);

  if (
    error.name === "AuthRetryableFetchError" ||
    text.includes("network") ||
    text.includes("fetch")
  ) {
    return "network";
  }

  if (error.code === "otp_expired" || text.includes("expired")) {
    return "expired";
  }

  return "invalid";
}

export function confirmErrorMessage(reason: string | null | undefined) {
  switch (reason) {
    case "expired":
      return "인증 링크가 만료되었습니다. 다시 요청해 주세요.";
    case "network":
      return "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
    default:
      return "유효하지 않은 인증 링크입니다.";
  }
}

export function unknownToAuthError(error: unknown): AuthErrorLike {
  if (error && typeof error === "object") {
    const record = error as {
      message?: unknown;
      code?: unknown;
      name?: unknown;
      status?: unknown;
    };
    return {
      message: typeof record.message === "string" ? record.message : "Unknown error",
      code: typeof record.code === "string" ? record.code : undefined,
      name: typeof record.name === "string" ? record.name : undefined,
      status: typeof record.status === "number" ? record.status : undefined,
    };
  }

  if (error instanceof Error) {
    return { message: error.message, name: error.name };
  }

  return { message: "Unknown error" };
}
