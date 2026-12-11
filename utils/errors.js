const CODE_MESSAGES = {
  // Auth
  'auth/invalid-credential': 'Wrong email or password. Please try again.',
  'auth/wrong-password': 'Wrong email or password. Please try again.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/email-already-in-use': 'This email is already registered. Try signing in.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/missing-password': 'Please enter your password.',
  'auth/missing-email': 'Please enter your email.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Check your network and try again.',
  'auth/requires-recent-login': 'For security, please sign in again and retry.',
  'auth/user-disabled': 'This account has been disabled. Contact support.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled yet.',
  'auth/invalid-login-credentials': 'Wrong email or password. Please try again.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',

  // Firestore
  'permission-denied': "You don't have permission to do that.",
  'not-found': 'We could not find what you were looking for.',
  unavailable: 'Service is temporarily unavailable. Try again shortly.',
  'failed-precondition': 'Something is not set up correctly. Please try again.',
  'resource-exhausted': 'Too many requests. Please slow down and try again.',
  cancelled: 'Request was cancelled.',
  'already-exists': 'This already exists.',
  'deadline-exceeded': 'Request timed out. Please try again.',

  // Storage
  'storage/unauthorized': "Photo upload isn't allowed. Check Firebase Storage rules.",
  'storage/canceled': 'Upload was cancelled.',
  'storage/unknown': 'Upload failed. Make sure Firebase Storage is enabled.',
  'storage/object-not-found': 'File not found.',
  'storage/retry-limit-exceeded': 'Upload failed after several tries. Check your connection.',
  'storage/quota-exceeded': 'Storage limit reached. Try a smaller photo.',
};

function extractCode(error) {
  if (!error) return '';
  if (error.code) return String(error.code).toLowerCase();

  const raw = String(error.message || error || '');
  const match = raw.match(/\(([^)]+)\)/);
  if (match?.[1]) return match[1].toLowerCase();

  if (/permission.?denied/i.test(raw)) return 'permission-denied';
  if (/network/i.test(raw)) return 'auth/network-request-failed';
  return '';
}

function looksTechnical(message) {
  if (!message) return true;
  return /firebase|firestore|auth\/|storage\/|\[code\]|exception|stack|undefined|null is not/i.test(
    message
  );
}

/**
 * Convert Firebase / thrown errors into short user-facing copy.
 * Keeps already-friendly custom Error messages from our utils.
 */
export function friendlyMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (typeof error === 'string') {
    const code = extractCode({ message: error });
    if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code];
    if (looksTechnical(error)) return fallback;
    return error;
  }

  const code = extractCode(error);
  if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code];

  const message = String(error.message || '').trim();
  if (message && !looksTechnical(message)) return message;

  return fallback;
}
