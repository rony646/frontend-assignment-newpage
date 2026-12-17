import { vi } from 'vitest';

export const navigation = {
  query: '',
  push: vi.fn(),
  replace: vi.fn(),
};

export function setQuery(query: string) {
  navigation.query = query;
  navigation.push.mockClear();
  navigation.replace.mockClear();
}

export const navigationModule = {
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(navigation.query),
  useRouter: () => ({ push: navigation.push, replace: navigation.replace }),
};
