
import type {
  EmployerProfile,
  RegisterInput,
  SheEarnAccount,
  SheEarnProfile,
  SheEarnSession,
  WomanProfile,
} from "./types";

export const ACCOUNT_STORAGE_KEY = "sheearn_accounts";
export const PROFILE_STORAGE_KEY = "sheearn_profiles";
export const SESSION_STORAGE_KEY = "sheearn_session";

const PBKDF2_ITERATIONS = 120_000;

function getBrowser() {
  if (typeof window === "undefined") {
    throw new Error("Accounts can only be used in a browser.");
  }

  return window;
}

function readArray<T>(key: string): T[] {
  const browser = getBrowser();

  try {
    const raw = browser.localStorage.getItem(key);

    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    throw new Error(
      `Unable to read ${key}. The saved demo data may be damaged or browser storage may be disabled.`,
    );
  }
}

function writeArray<T>(key: string, value: T[]): void {
  const browser = getBrowser();

  try {
    browser.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error(
      "The browser could not save this account. Check storage permissions and available space.",
    );
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const pairs = hex.match(/.{1,2}/g) ?? [];

  return new Uint8Array(
    pairs.map((pair) => Number.parseInt(pair, 16)),
  );
}

function newId(prefix: string): string {
  const cryptoApi = getBrowser().crypto;

  if (typeof cryptoApi.randomUUID === "function") {
    return `${prefix}-${cryptoApi.randomUUID()}`;
  }

  const bytes = new Uint8Array(16);

  cryptoApi.getRandomValues(bytes);

  return `${prefix}-${bytesToHex(bytes)}`;
}

async function createPasswordHash(
  password: string,
  saltHex: string,
): Promise<string> {
  const cryptoApi = getBrowser().crypto;

  if (!cryptoApi?.subtle) {
    throw new Error(
      "Secure browser cryptography is unavailable. Run the demo on localhost or an HTTPS website.",
    );
  }

  const material = await cryptoApi.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  // Fix: copy salt bytes into a real ArrayBuffer.
  // This avoids the TypeScript 6 BufferSource incompatibility.
  const saltBytes = hexToBytes(saltHex);

  const saltBuffer = new ArrayBuffer(saltBytes.byteLength);

  new Uint8Array(saltBuffer).set(saltBytes);

  const derived = await cryptoApi.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    material,
    256,
  );

  return bytesToHex(new Uint8Array(derived));
}

function createSalt(): string {
  const bytes = new Uint8Array(16);

  getBrowser().crypto.getRandomValues(bytes);

  return bytesToHex(bytes);
}

export function getAccounts(): SheEarnAccount[] {
  return readArray<SheEarnAccount>(ACCOUNT_STORAGE_KEY);
}

export function getProfiles(): SheEarnProfile[] {
  return readArray<SheEarnProfile>(PROFILE_STORAGE_KEY);
}

export function getCurrentSession(): SheEarnSession | null {
  const browser = getBrowser();

  try {
    const raw = browser.sessionStorage.getItem(
      SESSION_STORAGE_KEY,
    );

    if (!raw) return null;

    const parsed = JSON.parse(raw) as SheEarnSession;

    if (!parsed?.accountId || !parsed?.role) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function getCurrentAccount(): SheEarnAccount | null {
  const session = getCurrentSession();

  if (!session) return null;

  return (
    getAccounts().find(
      (account) => account.id === session.accountId,
    ) ?? null
  );
}

export const DEMO_ADMIN_EMAIL = "admin@sheearn.local";
export const DEMO_ADMIN_PASSWORD = "SheEarnDemo#2026";

/**
 * Creates a fixed administrator account for the
 * single-browser prototype only.
 *
 * Remove this helper and rotate credentials before
 * any real deployment.
 */
export async function ensureDemoAdminAccount(): Promise<void> {
  const existing = getAccounts().find(
    (account) => account.role === "admin",
  );

  if (existing) return;

  const salt = createSalt();

  const passwordHash = await createPasswordHash(
    DEMO_ADMIN_PASSWORD,
    salt,
  );

  const account: SheEarnAccount = {
    id: "SHE-DEMO-ADMIN",
    role: "admin",
    displayName: "SheEarn Demo Administrator",
    email: DEMO_ADMIN_EMAIL,
    phone: "",
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
    status: "active",
  };

  writeArray(ACCOUNT_STORAGE_KEY, [
    ...getAccounts(),
    account,
  ]);
}

async function saveRegistration(
  input: RegisterInput,
): Promise<SheEarnAccount> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const accounts = getAccounts();

  if (
    accounts.some(
      (account) =>
        account.email.toLowerCase() === normalizedEmail,
    )
  ) {
    throw new Error(
      "An account with this email already exists in this browser. Please log in instead.",
    );
  }

  const salt = createSalt();

  const passwordHash = await createPasswordHash(
    input.password,
    salt,
  );

  const accountId = newId("SHE");

  const createdAt = new Date().toISOString();

  const common = {
    id: accountId,
    email: normalizedEmail,
    phone: input.phone.trim(),
    passwordSalt: salt,
    passwordHash,
    createdAt,
  };

  let account: SheEarnAccount;
  let profile: SheEarnProfile;

  if (input.role === "woman") {
    account = {
      ...common,
      role: "woman",
      displayName: input.fullName.trim(),
      status: "active",
    };

    const womanProfile: WomanProfile = {
      id: newId("PROF"),
      accountId,
      role: "woman",
      fullName: input.fullName.trim(),
      city: input.city,
      education: input.education,
      skills: input.skills,
      skillsToLearn: input.skillsToLearn,
      workPreferences: input.workPreferences,
      portfolioUrl: input.portfolioUrl.trim(),
      createdAt,
    };

    profile = womanProfile;
  } else {
    account = {
      ...common,
      role: "employer",
      displayName: input.organizationName.trim(),
      status: "pending_verification",
    };

    const employerProfile: EmployerProfile = {
      id: newId("PROF"),
      accountId,
      role: "employer",
      organizationName: input.organizationName.trim(),
      contactPerson: input.contactPerson.trim(),
      organizationType: input.organizationType,
      city: input.city,
      website: input.website.trim(),
      hiringNeeds: input.hiringNeeds,
      verificationStatus: "pending",
      createdAt,
    };

    profile = employerProfile;
  }

  // Account credentials and role are stored separately
  // from module 2 profile data.
  writeArray(ACCOUNT_STORAGE_KEY, [
    ...accounts,
    account,
  ]);

  try {
    writeArray(PROFILE_STORAGE_KEY, [
      ...getProfiles(),
      profile,
    ]);
  } catch (error) {
    // Avoid leaving an account without its profile.
    writeArray(ACCOUNT_STORAGE_KEY, accounts);

    throw error;
  }

  return account;
}

export async function registerWoman(
  input: Omit<
    Extract<RegisterInput, { role: "woman" }>,
    "role"
  >,
) {
  return saveRegistration({
    ...input,
    role: "woman",
  });
}

export async function registerEmployer(
  input: Omit<
    Extract<RegisterInput, { role: "employer" }>,
    "role"
  >,
) {
  return saveRegistration({
    ...input,
    role: "employer",
  });
}

export async function login(
  email: string,
  password: string,
): Promise<SheEarnAccount> {
  const normalizedEmail = email.trim().toLowerCase();

  const account = getAccounts().find(
    (item) => item.email.toLowerCase() === normalizedEmail,
  );

  if (!account) {
    throw new Error(
      "No account was found for this email in this browser.",
    );
  }

  if (account.status === "suspended") {
    throw new Error(
      "This account is currently suspended. Contact the SheEarn administrator.",
    );
  }

  const candidateHash = await createPasswordHash(
    password,
    account.passwordSalt,
  );

  if (candidateHash !== account.passwordHash) {
    throw new Error(
      "The password is incorrect. Please try again.",
    );
  }

  const session: SheEarnSession = {
    accountId: account.id,
    role: account.role,
    signedInAt: new Date().toISOString(),
  };

  getBrowser().sessionStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );

  return account;
}

export function logout(): void {
  getBrowser().sessionStorage.removeItem(
    SESSION_STORAGE_KEY,
  );
}

export function clearSheEarnDemoData(): void {
  const browser = getBrowser();

  browser.localStorage.removeItem(ACCOUNT_STORAGE_KEY);
  browser.localStorage.removeItem(PROFILE_STORAGE_KEY);

  browser.sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export type WomanProfileUpdates = Partial<
  Omit<
    WomanProfile,
    "id" | "accountId" | "role" | "createdAt"
  >
>;

export type EmployerProfileUpdates = Partial<
  Omit<
    EmployerProfile,
    "id" | "accountId" | "role" | "createdAt"
  >
>;

/**
 * Update the signed-in user's existing profile
 * without creating a second profile record.
 */
export function updateProfile(
  accountId: string,
  updates: WomanProfileUpdates | EmployerProfileUpdates,
): SheEarnProfile {
  const profiles = getProfiles();

  const profileIndex = profiles.findIndex(
    (profile) => profile.accountId === accountId,
  );

  if (profileIndex < 0) {
    throw new Error(
      "No profile is linked to this account. Please contact the SheEarn team.",
    );
  }

  const existing = profiles[profileIndex];

  const accountRecords = getAccounts();

  const accountIndex = accountRecords.findIndex(
    (account) => account.id === accountId,
  );

  if (accountIndex < 0) {
    throw new Error(
      "The account linked to this profile could not be found.",
    );
  }

  // Only profile fields may be changed.
  // Ownership, role, ID, and creation date stay immutable.
  const safeUpdates = {
    ...updates,
  } as Record<string, unknown>;

  delete safeUpdates.id;
  delete safeUpdates.accountId;
  delete safeUpdates.role;
  delete safeUpdates.createdAt;

  const updated = {
    ...existing,
    ...safeUpdates,
    updatedAt: new Date().toISOString(),
  } as SheEarnProfile;

  const updatedAccounts = [...accountRecords];

  updatedAccounts[accountIndex] = {
    ...updatedAccounts[accountIndex],
    displayName:
      updated.role === "woman"
        ? updated.fullName
        : updated.organizationName,
  };

  const updatedProfiles = [...profiles];

  updatedProfiles[profileIndex] = updated;

  // Roll back the account write if profile write fails.
  writeArray(ACCOUNT_STORAGE_KEY, updatedAccounts);

  try {
    writeArray(PROFILE_STORAGE_KEY, updatedProfiles);
  } catch (error) {
    writeArray(ACCOUNT_STORAGE_KEY, accountRecords);

    throw error;
  }

  return updated;
}
