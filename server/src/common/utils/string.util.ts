import { v4 as uuidv4 } from 'uuid';

export class StringUtil {
  static generateUuid(): string {
    return uuidv4();
  }

  static slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  static sanitize(input: string): string {
    return input
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim();
  }

  static truncate(text: string, maxLength: number, suffix: string = '...'): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - suffix.length) + suffix;
  }

  static generateUsername(email: string): string {
    const localPart = email.split('@')[0] ?? 'user';
    const cleaned = localPart.replace(/[^a-zA-Z0-9]/g, '');
    const suffix = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `${cleaned}${suffix}`;
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!local || !domain) return email;
    const masked = local.length > 2
      ? `${local[0]}${'*'.repeat(local.length - 2)}${local[local.length - 1]}`
      : `${local[0]}*`;
    return `${masked}@${domain}`;
  }
}
