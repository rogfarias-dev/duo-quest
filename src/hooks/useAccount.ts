import { useCallback, useEffect, useState } from "react";
import { ensureSession, supabase } from "../lib/supabase";
import type { Profile } from "../types";

interface Account {
  profile: Profile | null;
  partnerName: string | null;
  isPaired: boolean;
}

async function fetchAccount(): Promise<Account> {
  const me = await ensureSession();

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("name, color").eq("id", me.id).maybeSingle();
  if (profileError) throw profileError;

  const { data: members, error: membersError } = await supabase
    .from("couple_members")
    .select("couple_id, user_id, left_at, profiles(name)");
  if (membersError) throw membersError;

  const mine = members.find((row) => row.user_id === me.id && !row.left_at);
  const partner = members.find(
    (row) => row.couple_id === mine?.couple_id && row.user_id !== me.id,
  );

  return {
    profile,
    partnerName: partner?.profiles?.name ?? null,
    isPaired: Boolean(mine),
  };
}

export function useAccount() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setAccount(await fetchAccount());
      setLoadFailed(false);
    } catch (error) {
      console.error(error);
      setLoadFailed(true);
      throw error;
    }
  }, []);

  useEffect(() => {
    const reload = () => {
      if (document.visibilityState === "visible") void refresh().catch(() => {});
    };
    reload();
    document.addEventListener("visibilitychange", reload);
    return () => document.removeEventListener("visibilitychange", reload);
  }, [refresh]);

  const saveProfile = useCallback(async ({ name, color }: Profile) => {
    const me = await ensureSession();
    const values = { name: name.trim().slice(0, 20).trim(), color };
    const { data, error } = await supabase
      .from("profiles").update(values).eq("id", me.id).select("id");
    if (error) throw error;
    if (data.length === 0) {
      const { error: insertError } = await supabase
        .from("profiles").insert({ id: me.id, ...values });
      if (insertError) throw insertError;
    }
    await refresh();
  }, [refresh]);

  /** Não recarrega a conta: a tela ainda precisa mostrar o código gerado. */
  const createCouple = useCallback(async () => {
    const { data, error } = await supabase.rpc("create_couple");
    if (error) throw error;
    return data;
  }, []);

  const joinCouple = useCallback(async (code: string) => {
    const { error } = await supabase.rpc("join_couple", { p_code: code });
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const leaveCouple = useCallback(async () => {
    const { error } = await supabase.rpc("leave_couple");
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.rpc("delete_my_data");
    if (error) throw error;
    await supabase.auth.signOut();
    await refresh();
  }, [refresh]);

  return {
    loading: account === null,
    loadFailed,
    profile: account?.profile ?? null,
    partnerName: account?.partnerName ?? null,
    isPaired: account?.isPaired ?? false,
    refresh,
    saveProfile,
    createCouple,
    joinCouple,
    leaveCouple,
    deleteAccount,
  };
}
