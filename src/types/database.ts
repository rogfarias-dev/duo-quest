// Escrito à mão a partir do SQL do BACKEND_SUPABASE.md (não foi gerado pela CLI).
// Se o banco mudar, atualize este arquivo.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type PlayerColor = "rosa" | "azul";
type MissionStatus = "aberta" | "em_revisao" | "aprovada";
type RedemptionStatus = "pendente" | "entregue";

type Table<Row, Required extends keyof Row, Rel extends unknown[] = []> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Row>;
  Update: Partial<Row>;
  Relationships: Rel;
};

type ProfileRow = {
  id: string; name: string; color: PlayerColor; created_at: string; updated_at: string;
};
type CoupleRow = { id: string; invite_code: string; created_at: string };
type MemberRow = { couple_id: string; user_id: string; joined_at: string; left_at: string | null };
type MissionRow = {
  id: string; couple_id: string; title: string; hint: string; hearts: number;
  status: MissionStatus; from_user: string; created_at: string;
  completed_at: string | null; approved_at: string | null;
};
type FavoriteRow = { mission_id: string; couple_id: string; user_id: string; created_at: string };
type RewardRow = {
  id: string; couple_id: string; title: string; cost: number; icon: string | null;
  offered_by: string; active: boolean; created_at: string;
};
type RedemptionRow = {
  id: string; couple_id: string; reward_id: string; redeemed_by: string; cost_paid: number;
  status: RedemptionStatus; created_at: string; delivered_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id" | "name">;
      couples: Table<CoupleRow, "invite_code">;
      couple_members: Table<MemberRow, "couple_id" | "user_id", [
        {
          foreignKeyName: "couple_members_user_id_fkey";
          columns: ["user_id"];
          isOneToOne: false;
          referencedRelation: "profiles";
          referencedColumns: ["id"];
        },
      ]>;
      missions: Table<MissionRow, "couple_id" | "title" | "hearts" | "from_user">;
      mission_favorites: Table<FavoriteRow, "mission_id" | "couple_id" | "user_id">;
      rewards: Table<RewardRow, "couple_id" | "title" | "cost" | "offered_by">;
      redemptions: Table<RedemptionRow, "couple_id" | "reward_id" | "redeemed_by" | "cost_paid">;
    };
    Views: { [_ in never]: never };
    Functions: {
      create_couple: { Args: never; Returns: string };
      join_couple: { Args: { p_code: string }; Returns: string };
      leave_couple: { Args: never; Returns: undefined };
      create_mission: { Args: { p_title: string; p_hint: string; p_hearts: number }; Returns: MissionRow };
      mark_mission_done: { Args: { p_id: string }; Returns: undefined };
      approve_mission: { Args: { p_id: string }; Returns: undefined };
      redo_mission: { Args: { p_id: string }; Returns: undefined };
      remove_mission: { Args: { p_id: string }; Returns: undefined };
      toggle_favorite: { Args: { p_mission_id: string }; Returns: boolean };
      add_reward: { Args: { p_title: string; p_cost: number; p_icon?: string | null }; Returns: RewardRow };
      remove_reward: { Args: { p_id: string }; Returns: string };
      redeem_reward: { Args: { p_reward_id: string }; Returns: RedemptionRow };
      deliver_redemption: { Args: { p_id: string }; Returns: undefined };
      delete_my_data: { Args: never; Returns: undefined };
    };
    Enums: {
      player_color: PlayerColor;
      mission_status: MissionStatus;
      redemption_status: RedemptionStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};