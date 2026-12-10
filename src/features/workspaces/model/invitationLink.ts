import { paths } from '@/shared/config/paths';

/** The link a new member opens to join; the token is only in this link and in the API's response. */
export const invitationLink = (origin: string, token: string) =>
  `${origin}${paths.acceptInvitation}?token=${encodeURIComponent(token)}`;
