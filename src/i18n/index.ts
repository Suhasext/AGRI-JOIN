import { useCallback, useEffect } from 'react';
import { en, type MessageKey } from './en';
import { kn } from './kn';
import { useAppState } from '../data/store';
import type { Lang } from '../data/types';

const dictionaries: Record<Lang, Record<MessageKey, string>> = { en, kn };

export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: MessageKey, vars?: Vars): string {
  const template = dictionaries[lang][key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

export type TFunction = (key: MessageKey, vars?: Vars) => string;

export function useT(): { t: TFunction; lang: Lang } {
  const { lang } = useAppState();
  const t = useCallback<TFunction>((key, vars) => translate(lang, key, vars), [lang]);
  return { t, lang };
}

/** Keeps <html lang> in sync so screen readers and fonts use the right language. */
export function useDocumentLang() {
  const { lang } = useAppState();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
}

export type { MessageKey };
