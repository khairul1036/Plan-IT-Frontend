const ACCESS = "planit.access_token";
const REFRESH = "planit.refresh_token";

const hasWindow = () => typeof window !== "undefined";

export const tokenStore = {
  getAccess: () => (hasWindow() ? localStorage.getItem(ACCESS) : null),
  getRefresh: () => (hasWindow() ? localStorage.getItem(REFRESH) : null),
  set(access: string, refresh: string) {
    localStorage.setItem(ACCESS, access);
    if (refresh) localStorage.setItem(REFRESH, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
};
