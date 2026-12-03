export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          title: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          title?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_players: {
        Row: {
          auction_id: string
          base_price: number
          id: string
          is_bought: boolean
          player_id: string
          predicted_value: number | null
          sold_price: number | null
          valuation_factors: Json | null
        }
        Insert: {
          auction_id: string
          base_price?: number
          id?: string
          is_bought?: boolean
          player_id: string
          predicted_value?: number | null
          sold_price?: number | null
          valuation_factors?: Json | null
        }
        Update: {
          auction_id?: string
          base_price?: number
          id?: string
          is_bought?: boolean
          player_id?: string
          predicted_value?: number | null
          sold_price?: number | null
          valuation_factors?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "auction_players_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      auctions: {
        Row: {
          budget: number
          created_at: string
          created_by: string
          currency: string
          id: string
          name: string
          status: string
        }
        Insert: {
          budget?: number
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          name: string
          status?: string
        }
        Update: {
          budget?: number
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      balls: {
        Row: {
          ball_number: number
          batter_id: string | null
          bowler_id: string | null
          commentary: string | null
          created_at: string
          dismissed_player_id: string | null
          extra_runs: number
          extra_type: string | null
          id: string
          innings_id: string
          is_wicket: boolean
          non_striker_id: string | null
          over_number: number
          runs_off_bat: number
          wicket_type: string | null
        }
        Insert: {
          ball_number: number
          batter_id?: string | null
          bowler_id?: string | null
          commentary?: string | null
          created_at?: string
          dismissed_player_id?: string | null
          extra_runs?: number
          extra_type?: string | null
          id?: string
          innings_id: string
          is_wicket?: boolean
          non_striker_id?: string | null
          over_number: number
          runs_off_bat?: number
          wicket_type?: string | null
        }
        Update: {
          ball_number?: number
          batter_id?: string | null
          bowler_id?: string | null
          commentary?: string | null
          created_at?: string
          dismissed_player_id?: string | null
          extra_runs?: number
          extra_type?: string | null
          id?: string
          innings_id?: string
          is_wicket?: boolean
          non_striker_id?: string | null
          over_number?: number
          runs_off_bat?: number
          wicket_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "balls_batter_id_fkey"
            columns: ["batter_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balls_bowler_id_fkey"
            columns: ["bowler_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balls_dismissed_player_id_fkey"
            columns: ["dismissed_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balls_innings_id_fkey"
            columns: ["innings_id"]
            isOneToOne: false
            referencedRelation: "innings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balls_non_striker_id_fkey"
            columns: ["non_striker_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      innings: {
        Row: {
          balls: number
          batting_team_id: string
          bowling_team_id: string
          extras: number
          id: string
          is_complete: boolean
          match_id: string
          number: number
          runs: number
          wickets: number
        }
        Insert: {
          balls?: number
          batting_team_id: string
          bowling_team_id: string
          extras?: number
          id?: string
          is_complete?: boolean
          match_id: string
          number: number
          runs?: number
          wickets?: number
        }
        Update: {
          balls?: number
          batting_team_id?: string
          bowling_team_id?: string
          extras?: number
          id?: string
          is_complete?: boolean
          match_id?: string
          number?: number
          runs?: number
          wickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "innings_batting_team_id_fkey"
            columns: ["batting_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "innings_bowling_team_id_fkey"
            columns: ["bowling_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "innings_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_squads: {
        Row: {
          batting_order: number
          id: string
          in_playing_xi: boolean
          is_captain: boolean
          is_wicketkeeper: boolean
          match_id: string
          player_id: string
          team_id: string
        }
        Insert: {
          batting_order?: number
          id?: string
          in_playing_xi?: boolean
          is_captain?: boolean
          is_wicketkeeper?: boolean
          match_id: string
          player_id: string
          team_id: string
        }
        Update: {
          batting_order?: number
          id?: string
          in_playing_xi?: boolean
          is_captain?: boolean
          is_wicketkeeper?: boolean
          match_id?: string
          player_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_squads_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_squads_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_squads_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_team_id: string
          created_at: string
          created_by: string
          home_team_id: string
          id: string
          overs: number
          result_text: string | null
          scheduled_at: string
          status: Database["public"]["Enums"]["match_status"]
          toss_decision: string | null
          toss_winner_id: string | null
          tournament_id: string | null
          venue_id: string | null
          winner_team_id: string | null
        }
        Insert: {
          away_team_id: string
          created_at?: string
          created_by?: string
          home_team_id: string
          id?: string
          overs?: number
          result_text?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["match_status"]
          toss_decision?: string | null
          toss_winner_id?: string | null
          tournament_id?: string | null
          venue_id?: string | null
          winner_team_id?: string | null
        }
        Update: {
          away_team_id?: string
          created_at?: string
          created_by?: string
          home_team_id?: string
          id?: string
          overs?: number
          result_text?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["match_status"]
          toss_decision?: string | null
          toss_winner_id?: string | null
          tournament_id?: string | null
          venue_id?: string | null
          winner_team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_toss_winner_id_fkey"
            columns: ["toss_winner_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_winner_team_id_fkey"
            columns: ["winner_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      pitch_reports: {
        Row: {
          ai_verdict: Json | null
          bounce: number
          cracks: number
          created_at: string
          created_by: string
          dew_expected: boolean
          grass_cover: number
          hardness: number
          id: string
          match_id: string | null
          moisture: number
          venue_name: string
          weather: string
        }
        Insert: {
          ai_verdict?: Json | null
          bounce?: number
          cracks?: number
          created_at?: string
          created_by?: string
          dew_expected?: boolean
          grass_cover?: number
          hardness?: number
          id?: string
          match_id?: string | null
          moisture?: number
          venue_name?: string
          weather?: string
        }
        Update: {
          ai_verdict?: Json | null
          bounce?: number
          cracks?: number
          created_at?: string
          created_by?: string
          dew_expected?: boolean
          grass_cover?: number
          hardness?: number
          id?: string
          match_id?: string | null
          moisture?: number
          venue_name?: string
          weather?: string
        }
        Relationships: [
          {
            foreignKeyName: "pitch_reports_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      player_phase_stats: {
        Row: {
          balls: number
          dismissals: number
          id: string
          phase: string
          player_id: string
          runs: number
          strike_rate: number
          vs_type: string
        }
        Insert: {
          balls?: number
          dismissals?: number
          id?: string
          phase: string
          player_id: string
          runs?: number
          strike_rate?: number
          vs_type: string
        }
        Update: {
          balls?: number
          dismissals?: number
          id?: string
          phase?: string
          player_id?: string
          runs?: number
          strike_rate?: number
          vs_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_phase_stats_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_stats: {
        Row: {
          balls_bowled: number
          balls_faced: number
          batting_avg: number
          best_bowling: string
          bowling_avg: number
          catches: number
          economy: number
          fifties: number
          high_score: number
          hundreds: number
          id: string
          innings: number
          matches: number
          player_id: string
          runs: number
          runs_conceded: number
          span: Database["public"]["Enums"]["stat_span"]
          strike_rate: number
          wickets: number
        }
        Insert: {
          balls_bowled?: number
          balls_faced?: number
          batting_avg?: number
          best_bowling?: string
          bowling_avg?: number
          catches?: number
          economy?: number
          fifties?: number
          high_score?: number
          hundreds?: number
          id?: string
          innings?: number
          matches?: number
          player_id: string
          runs?: number
          runs_conceded?: number
          span?: Database["public"]["Enums"]["stat_span"]
          strike_rate?: number
          wickets?: number
        }
        Update: {
          balls_bowled?: number
          balls_faced?: number
          batting_avg?: number
          best_bowling?: string
          bowling_avg?: number
          catches?: number
          economy?: number
          fifties?: number
          high_score?: number
          hundreds?: number
          id?: string
          innings?: number
          matches?: number
          player_id?: string
          runs?: number
          runs_conceded?: number
          span?: Database["public"]["Enums"]["stat_span"]
          strike_rate?: number
          wickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "player_stats_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          batting_style: string
          bowling_style: string | null
          country: string
          created_at: string
          dob: string | null
          full_name: string
          id: string
          is_captain: boolean
          role: Database["public"]["Enums"]["player_role"]
          team_id: string
        }
        Insert: {
          batting_style?: string
          bowling_style?: string | null
          country: string
          created_at?: string
          dob?: string | null
          full_name: string
          id?: string
          is_captain?: boolean
          role: Database["public"]["Enums"]["player_role"]
          team_id: string
        }
        Update: {
          batting_style?: string
          bowling_style?: string | null
          country?: string
          created_at?: string
          dob?: string | null
          full_name?: string
          id?: string
          is_captain?: boolean
          role?: Database["public"]["Enums"]["player_role"]
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          created_at: string
          created_by: string
          factors: Json
          id: string
          kind: string
          match_id: string | null
          model_version: string
          output: Json
        }
        Insert: {
          created_at?: string
          created_by?: string
          factors?: Json
          id?: string
          kind: string
          match_id?: string | null
          model_version?: string
          output?: Json
        }
        Update: {
          created_at?: string
          created_by?: string
          factors?: Json
          id?: string
          kind?: string
          match_id?: string | null
          model_version?: string
          output?: Json
        }
        Relationships: [
          {
            foreignKeyName: "predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          organization: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          organization?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          organization?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          accent: string
          country: string
          created_at: string
          flag: string
          id: string
          name: string
          short_name: string
          t20i_rating: number
        }
        Insert: {
          accent?: string
          country: string
          created_at?: string
          flag?: string
          id?: string
          name: string
          short_name: string
          t20i_rating?: number
        }
        Update: {
          accent?: string
          country?: string
          created_at?: string
          flag?: string
          id?: string
          name?: string
          short_name?: string
          t20i_rating?: number
        }
        Relationships: []
      }
      tournament_teams: {
        Row: {
          id: string
          lost: number
          nrr: number
          played: number
          points: number
          team_id: string
          tournament_id: string
          won: number
        }
        Insert: {
          id?: string
          lost?: number
          nrr?: number
          played?: number
          points?: number
          team_id: string
          tournament_id: string
          won?: number
        }
        Update: {
          id?: string
          lost?: number
          nrr?: number
          played?: number
          points?: number
          team_id?: string
          tournament_id?: string
          won?: number
        }
        Relationships: [
          {
            foreignKeyName: "tournament_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          created_by: string
          end_date: string | null
          format: string
          id: string
          name: string
          start_date: string | null
          status: Database["public"]["Enums"]["tournament_status"]
        }
        Insert: {
          created_at?: string
          created_by?: string
          end_date?: string | null
          format?: string
          id?: string
          name: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["tournament_status"]
        }
        Update: {
          created_at?: string
          created_by?: string
          end_date?: string | null
          format?: string
          id?: string
          name?: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["tournament_status"]
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      venues: {
        Row: {
          avg_first_innings: number
          city: string
          country: string
          id: string
          name: string
          notes: string
          pace_factor: number
          spin_factor: number
        }
        Insert: {
          avg_first_innings?: number
          city: string
          country: string
          id?: string
          name: string
          notes?: string
          pace_factor?: number
          spin_factor?: number
        }
        Update: {
          avg_first_innings?: number
          city?: string
          country?: string
          id?: string
          name?: string
          notes?: string
          pace_factor?: number
          spin_factor?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "management" | "coach" | "analyst" | "player"
      match_status: "scheduled" | "live" | "completed" | "abandoned"
      player_role: "batter" | "bowler" | "all-rounder" | "wicketkeeper"
      stat_span: "last_3y" | "career"
      tournament_status: "upcoming" | "ongoing" | "completed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["management", "coach", "analyst", "player"],
      match_status: ["scheduled", "live", "completed", "abandoned"],
      player_role: ["batter", "bowler", "all-rounder", "wicketkeeper"],
      stat_span: ["last_3y", "career"],
      tournament_status: ["upcoming", "ongoing", "completed"],
    },
  },
} as const
