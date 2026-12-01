import enTranslations from '../lang/en.json';
import esTranslations from '../lang/es.json';

const DEFAULT_LANGUAGE = 'en';

export type Translations = Record<string, Record<string, string>>;

export type TFunction = (key: string, fallback?: string) => string;

export function useLocalization(lang: string, userTranslations: Record<string, string>): { t: TFunction } {
    const translations: Translations = {
        en: enTranslations,
        es: esTranslations,
    };

    const t = (key: string, fallback: string = ''): string => {
        return (userTranslations)?.[key]
            ?? translations[lang]?.[key]
            ?? translations[DEFAULT_LANGUAGE]?.[key]
            ?? fallback;
    }

    return { t };
}
