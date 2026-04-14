export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      polls: {
        Row: {
          id: string;
          owner_id: string;
          question: string;
          deadline: string;
          status: 'active' | 'closed';
          visibility: 'live' | 'hidden';
          share_code: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          question: string;
          deadline: string;
          status?: 'active' | 'closed';
          visibility?: 'live' | 'hidden';
          share_code: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          question?: string;
          deadline?: string;
          status?: 'active' | 'closed';
          visibility?: 'live' | 'hidden';
          share_code?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      options: {
        Row: {
          id: string;
          poll_id: string;
          text: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          text: string;
          display_order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          text?: string;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'options_poll_id_fkey';
            columns: ['poll_id'];
            isOneToOne: false;
            referencedRelation: 'polls';
            referencedColumns: ['id'];
          },
        ];
      };
      votes: {
        Row: {
          id: string;
          poll_id: string;
          option_id: string;
          voter_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          option_id: string;
          voter_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          option_id?: string;
          voter_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'votes_poll_id_fkey';
            columns: ['poll_id'];
            isOneToOne: false;
            referencedRelation: 'polls';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'votes_option_id_fkey';
            columns: ['option_id'];
            isOneToOne: false;
            referencedRelation: 'options';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {};
    Functions: {};
  };
}
