import { supabase } from "@/lib/supabase";

function requireClient() {
  if (!supabase)
    throw new Error(
      "لم تُضبط خدمة المزامنة بعد. يمكنك متابعة الاستخدام المحلي أو إضافة بيانات مشروع Supabase من إعدادات المشروع.",
    );
  return supabase;
}

export async function createSupabaseAccount(
  email: string,
  password: string,
  displayName: string,
) {
  const client = requireClient();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) throw error;
  return data;
}

export async function signInSupabaseAccount(email: string, password: string) {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}
