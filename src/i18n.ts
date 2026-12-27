export default async function loadTranslations(locale: string): Promise<Record<string, string>> {
  switch (locale) {
    case 'en':
      return (await import('./i18n/en.json')).default;
    default:
      return {};
  }
}
