export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = "student" | "teacher";
export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "short_answer";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          role?: UserRole;
        };
      };
      courses: {
        Row: {
          id: string;
          teacher_id: string;
          title: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          title: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
        };
      };
      levels: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          title?: string;
          sort_order?: number;
        };
      };
      questions: {
        Row: {
          id: string;
          level_id: string;
          type: QuestionType;
          prompt: string;
          image_url: string | null;
          options: Json;
          correct_answer: string;
          explanation: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          level_id: string;
          type?: QuestionType;
          prompt: string;
          image_url?: string | null;
          options?: Json;
          correct_answer: string;
          explanation?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          type?: QuestionType;
          prompt?: string;
          image_url?: string | null;
          options?: Json;
          correct_answer?: string;
          explanation?: string;
          sort_order?: number;
        };
      };
      attempts: {
        Row: {
          id: string;
          student_id: string;
          level_id: string;
          score: number;
          total_questions: number;
          correct_count: number;
          answers: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          level_id: string;
          score: number;
          total_questions: number;
          correct_count: number;
          answers: Json;
          created_at?: string;
        };
        Update: never;
      };
      feedback: {
        Row: {
          id: string;
          student_id: string;
          course_id: string | null;
          level_id: string | null;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          course_id?: string | null;
          level_id?: string | null;
          content: string;
          created_at?: string;
        };
        Update: {
          content?: string;
        };
      };
    };
  };
};
