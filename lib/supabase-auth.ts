import { getSupabaseClient } from "@/lib/supabase";

export type CloudProfileRow = {
  id: string;
  siraj_id: string;
  display_name: string;
  avatar_url?: string | null;
  verified?: boolean;
};

export type AccountAuthOutcome =
  | {
      status: "signed_in";
      email: string;
      profile: CloudProfileRow | null;
    }
  | {
      status: "needs_verification";
      email: string;
      otpType: "signup" | "email";
    };

export function translateSupabaseAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  }
  if (msg.includes("user already registered") || msg.includes("already been registered")) {
    return "هذا البريد الإلكتروني مسجل مسبقاً. انتقل إلى «تسجيل الدخول» أو اطلب رمز دخول بالبريد.";
  }
  if (msg.includes("email not confirmed")) {
    return "حسابك بحاجة لتأكيد البريد الإلكتروني أولاً. أدخل رمز التأكيد المرسل لبريدك.";
  }
  if (msg.includes("token has expired") || msg.includes("otp") || msg.includes("invalid token")) {
    return "رمز التأكيد غير صحيح أو انتهت صلاحيته. اطلب رمزاً جديداً وحاول مجدداً.";
  }
  if (msg.includes("rate limit") || msg.includes("only request this after")) {
    return "الرجاء الانتظار قليلاً قبل طلب رمز تأكيد جديد.";
  }
  if (msg.includes("password should be at least")) {
    return "كلمة المرور يجب أن تكون 6 أحرف على الأقل.";
  }
  if (msg.includes("duplicate key") || msg.includes("profiles_siraj_id_key")) {
    return "معرّف سراج هذا محجوز لمستخدم آخر. اختر معرّفاً مختلفاً.";
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مجدداً.";
  }
  return rawMessage || "تعذر إتمام العملية. حاول مرة أخرى.";
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      "لم تُضبط خدمة المزامنة السحابية بعد. يمكنك ربط خادم Supabase من الأجهزة والبيانات.",
    );
  }
  return client;
}

async function fetchOwnCloudProfile(): Promise<CloudProfileRow | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;
  const { data } = await client
    .from("profiles")
    .select("id, siraj_id, display_name, avatar_url, verified")
    .eq("id", user.id)
    .maybeSingle();
  return (data as CloudProfileRow | null) ?? null;
}

export async function syncCloudProfile(
  sirajId: string,
  displayName: string,
): Promise<CloudProfileRow | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const cleanHandle = sirajId.trim().replace(/^@+/, "").toLowerCase();
  const cleanName = displayName.trim();
  if (cleanHandle.length < 2 || cleanName.length < 2) {
    return fetchOwnCloudProfile();
  }
  const { data, error } = await client.rpc("upsert_my_profile", {
    p_siraj_id: cleanHandle,
    p_display_name: cleanName,
  });
  if (error) {
    throw new Error(translateSupabaseAuthError(error.message));
  }
  return (data as CloudProfileRow | null) ?? (await fetchOwnCloudProfile());
}

export async function createSupabaseAccount(
  email: string,
  password: string,
  displayName: string,
  sirajId?: string,
): Promise<AccountAuthOutcome> {
  const client = requireClient();
  const cleanHandle = (sirajId ?? "").trim().replace(/^@+/, "").toLowerCase();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        ...(cleanHandle ? { siraj_id: cleanHandle } : {}),
      },
    },
  });

  if (error) {
    throw new Error(translateSupabaseAuthError(error.message));
  }

  // Supabase returns empty identities array if email already exists when confirmation is enabled
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error(
      "هذا البريد الإلكتروني مسجل مسبقاً. جرّب تسجيل الدخول أو استعادة الرمز.",
    );
  }

  if (!data.session) {
    return {
      status: "needs_verification",
      email,
      otpType: "signup",
    };
  }

  const profile = cleanHandle
    ? await syncCloudProfile(cleanHandle, displayName).catch(() =>
        fetchOwnCloudProfile(),
      )
    : await fetchOwnCloudProfile();

  return {
    status: "signed_in",
    email,
    profile,
  };
}

export async function signInSupabaseAccount(
  email: string,
  password: string,
): Promise<AccountAuthOutcome> {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        status: "needs_verification",
        email,
        otpType: "signup",
      };
    }
    throw new Error(translateSupabaseAuthError(error.message));
  }

  const profile = data.session ? await fetchOwnCloudProfile() : null;
  return {
    status: "signed_in",
    email,
    profile,
  };
}

export async function sendSupabaseLoginOtp(email: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  if (error) {
    throw new Error(translateSupabaseAuthError(error.message));
  }
}

export async function resendSupabaseSignupOtp(email: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.resend({
    type: "signup",
    email,
  });
  if (error) {
    throw new Error(translateSupabaseAuthError(error.message));
  }
}

export async function verifySupabaseEmailOtp({
  email,
  token,
  otpType,
  displayName,
  sirajId,
}: {
  email: string;
  token: string;
  otpType: "signup" | "email";
  displayName?: string;
  sirajId?: string;
}): Promise<{ email: string; profile: CloudProfileRow | null }> {
  const client = requireClient();
  const cleanToken = token.replace(/\s+/g, "").trim();
  if (!/^\d{6,8}$/.test(cleanToken)) {
    throw new Error("أدخل رمز التأكيد الرقمي (6 إلى 8 أرقام) من بريدك الإلكتروني.");
  }

  const { data, error } = await client.auth.verifyOtp({
    email,
    token: cleanToken,
    type: otpType,
  });

  if (error || !data.session) {
    throw new Error(
      translateSupabaseAuthError(error?.message ?? "Invalid token"),
    );
  }

  const profile =
    sirajId && displayName
      ? await syncCloudProfile(sirajId, displayName).catch(() =>
          fetchOwnCloudProfile(),
        )
      : await fetchOwnCloudProfile();

  return { email, profile };
}

export async function getCurrentCloudSession(): Promise<{
  signedIn: boolean;
  email?: string;
  userId?: string;
  profile?: CloudProfileRow | null;
}> {
  const client = getSupabaseClient();
  if (!client) return { signedIn: false };
  const {
    data: { session },
  } = await client.auth.getSession();
  if (!session?.user) return { signedIn: false };
  const profile = await fetchOwnCloudProfile();
  return {
    signedIn: true,
    email: session.user.email ?? undefined,
    userId: session.user.id,
    profile,
  };
}

export async function signOutSupabaseAccount(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}
