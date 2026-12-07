export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  locked: { username: 'locked_user', password: 'secret_sauce' },
  invalid: { username: 'standard_user', password: 'wrong_password' },
} as const;

export type User = (typeof users)[keyof typeof users];
