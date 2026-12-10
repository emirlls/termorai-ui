/** Subset of ABP's ApplicationConfigurationDto used by the UI. */
export interface CurrentUser {
  isAuthenticated: boolean;
  id: string | null;
  tenantId: string | null;
  userName: string | null;
  name: string | null;
  surName: string | null;
  email: string | null;
  emailVerified: boolean;
  roles: string[];
}

export interface ApplicationConfiguration {
  currentUser: CurrentUser;
  auth: { grantedPolicies: Record<string, boolean> };
  currentTenant?: { id: string | null; name: string | null; isAvailable: boolean };
}

export interface RegisterInput {
  userName: string;
  emailAddress: string;
  password: string;
}

/** ABP Account ProfileDto. */
export interface Profile {
  userName: string;
  email: string;
  name: string | null;
  surname: string | null;
  phoneNumber: string | null;
  isExternal: boolean;
  hasPassword: boolean;
  concurrencyStamp: string;
}

export interface UpdateProfileInput {
  userName: string;
  email: string;
  name: string | null;
  surname: string | null;
  phoneNumber: string | null;
  concurrencyStamp: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

/** ABP Account SendPasswordResetCodeDto (appName is added by the API client). */
export interface SendPasswordResetCodeInput {
  email: string;
  /** Appended to the emailed link, so the user can continue where they were after signing in again. */
  returnUrl?: string;
}

/** The userId / resetToken pair from the emailed reset link. */
export interface PasswordResetToken {
  userId: string;
  resetToken: string;
}

export interface ResetPasswordInput extends PasswordResetToken {
  password: string;
}

export interface SendEmailConfirmationInput {
  userNameOrEmail: string;
  /** Path of this app to open after confirming (e.g. a workspace invitation); the API drops anything else. */
  returnUrl?: string;
}

/** The userId / token pair from the emailed confirmation link. */
export interface ConfirmEmailInput {
  userId: string;
  token: string;
}
