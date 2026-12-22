export type Database = {
  public: {
    Tables: {
      apparence: {
        Row: {
          cle: string;
          valeur: string;
          publie: boolean;
          updated_at: string;
        };
        Insert: {
          cle: string;
          valeur: string;
          publie?: boolean;
          updated_at?: string;
        };
        Update: {
          cle?: string;
          valeur?: string;
          publie?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      ressources_externes: {
        Row: {
          id: string;
          titre: string;
          url: string;
          plateforme: string;
          module: string;
          thematique: string;
          competence: string;
          description: string | null;
          publie: boolean;
          ordre: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          titre: string;
          url: string;
          plateforme: string;
          module: string;
          thematique: string;
          competence: string;
          description?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          titre?: string;
          url?: string;
          plateforme?: string;
          module?: string;
          thematique?: string;
          competence?: string;
          description?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      certifications: {
        Row: {
          id: string;
          titre: string;
          organisme: string;
          description: string | null;
          date_obtention: string;
          fichier_path: string;
          lien_verification: string | null;
          publie: boolean;
          ordre: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          titre: string;
          organisme: string;
          description?: string | null;
          date_obtention: string;
          fichier_path: string;
          lien_verification?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          titre?: string;
          organisme?: string;
          description?: string | null;
          date_obtention?: string;
          fichier_path?: string;
          lien_verification?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profil: {
        Row: {
          id: boolean;
          nom: string;
          titre: string;
          presentation: string;
          photo_url: string | null;
          email: string | null;
          publie: boolean;
          updated_at: string;
        };
        Insert: {
          id?: boolean;
          nom: string;
          titre: string;
          presentation: string;
          photo_url?: string | null;
          email?: string | null;
          publie?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: boolean;
          nom?: string;
          titre?: string;
          presentation?: string;
          photo_url?: string | null;
          email?: string | null;
          publie?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      projets: {
        Row: {
          id: string;
          titre: string;
          slug: string;
          description_courte: string;
          description_longue: string | null;
          mon_role: string | null;
          annee: number | null;
          categorie: string;
          images: string[];
          technologies: string[];
          lien_demo: string | null;
          lien_code: string | null;
          publie: boolean;
          ordre: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          titre: string;
          slug: string;
          description_courte: string;
          description_longue?: string | null;
          mon_role?: string | null;
          annee?: number | null;
          categorie: string;
          images?: string[];
          technologies?: string[];
          lien_demo?: string | null;
          lien_code?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          titre?: string;
          slug?: string;
          description_courte?: string;
          description_longue?: string | null;
          mon_role?: string | null;
          annee?: number | null;
          categorie?: string;
          images?: string[];
          technologies?: string[];
          lien_demo?: string | null;
          lien_code?: string | null;
          publie?: boolean;
          ordre?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          nom: string;
          email: string;
          sujet: string;
          contenu: string;
          lu: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          nom: string;
          email: string;
          sujet: string;
          contenu: string;
          lu?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          nom?: string;
          email?: string;
          sujet?: string;
          contenu?: string;
          lu?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };

    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };

    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };

};
