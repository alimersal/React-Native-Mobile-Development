const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export interface ValidationErrors {
  email?: string;
  password?: string;
  repeatPassword?: string;
}

export const validateEmail = (email: string): string | undefined => {
  const trimmed = email.trim();
  
  if (!trimmed) {
    return 'Please enter your e-mail address.';
  }
  
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid e-mail address.';
  }
  
  return undefined;
};

export const validatePassword = (password: string): string | undefined => {
  if (!password) {
    return 'Please enter a password.';
  }
  
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  
  return undefined;
};

export const validateRepeatPassword = (
  password: string,
  repeatPassword: string
): string | undefined => {
  if (!repeatPassword) {
    return 'Please repeat your password.';
  }
  
  if (repeatPassword !== password) {
    return 'Passwords do not match.';
  }
  
  return undefined;
};

export const validateForm = (
  email: string,
  password: string,
  repeatPassword: string
): ValidationErrors => {
  const errors: ValidationErrors = {};
  
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  
  const repeatPasswordError = validateRepeatPassword(password, repeatPassword);
  if (repeatPasswordError) errors.repeatPassword = repeatPasswordError;
  
  return errors;
};
