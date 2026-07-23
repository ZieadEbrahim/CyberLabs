/** Lowercase letters/digits/underscores, starts with a letter, 3-20 chars —
 *  shared by Signup's client-side check and AuthContext's pre-signUp guard
 *  (the DB constraint is the real backstop; this is just for a fast, clear
 *  error before ever hitting the network). */
export const USERNAME_PATTERN = /^[a-z][a-z0-9_]{2,19}$/

export function usernameFormatError(username: string): string | null {
  if (!USERNAME_PATTERN.test(username)) {
    return 'Usernames must start with a letter and be 3-20 characters - lowercase letters, numbers, and underscores only.'
  }
  return null
}
