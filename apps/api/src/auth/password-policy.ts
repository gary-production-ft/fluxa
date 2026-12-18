const BREACHED_PASSWORDS = new Set([
  "123456",
  "12345678",
  "123456789",
  "password",
  "password123",
  "qwerty",
  "abc123",
  "111111",
  "letmein",
  "admin",
  "admin123",
  "welcome",
  "monkey",
  "dragon",
  "iloveyou",
  "flutter",
  "flutter123",
  "changeme",
  "test1234",
]);

export function checkPasswordPolicy(password: string): {
  score: number; // 0..4
  breached: boolean;
  error?: string;
} {
  const lower = password.trim().toLowerCase();
  if (BREACHED_PASSWORDS.has(lower)) {
    return {
      score: 0,
      breached: true,
      error: "This password appears in common breach lists. Choose a unique password.",
    };
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (password.length < 8) {
    return {
      score,
      breached: false,
      error: "Password must be at least 8 characters.",
    };
  }
  return { score, breached: false };
}
