import { BadRequestException } from '@nestjs/common';
import { Locale } from '@prisma/client';
import { TranslationDto } from './translation.dto';

export function requireBilingualTranslations(translations: TranslationDto[]) {
  const locales = new Set(translations.map((item) => item.locale));
  if (translations.length !== 2 || locales.size !== 2 || !locales.has(Locale.EN) || !locales.has(Locale.AR)) {
    throw new BadRequestException('Exactly one English and one Arabic translation are required.');
  }
}
