import { Locale } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';
import { requireBilingualTranslations } from '../src/shared/translations.validation';

describe('requireBilingualTranslations', () => {
  it('accepts one English and one Arabic translation', () => {
    expect(() => requireBilingualTranslations([
      { locale: Locale.EN, name: 'Milk' },
      { locale: Locale.AR, name: 'حليب' },
    ])).not.toThrow();
  });

  it('rejects missing or duplicate locales before writing products', () => {
    expect(() => requireBilingualTranslations([
      { locale: Locale.EN, name: 'Milk' },
      { locale: Locale.EN, name: 'Dairy' },
    ])).toThrow(BadRequestException);
  });
});
