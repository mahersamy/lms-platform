export type LogoutInput =
  | {
      sessionId: string;
    }
  | {
      refreshToken?: string;
    };
