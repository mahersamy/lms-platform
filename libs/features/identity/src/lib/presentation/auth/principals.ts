export interface AuthenticatedPrincipal {
  userId: string;
  sessionId: string;
  email: string;
}

export interface RefreshPrincipal {
  userId: string;
  sessionId: string;
  tokenId: string;
  refreshToken: string;
}
