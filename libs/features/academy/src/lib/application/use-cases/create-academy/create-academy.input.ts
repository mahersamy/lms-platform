export interface CreateAcademyInput {
  userId: string;
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
}
