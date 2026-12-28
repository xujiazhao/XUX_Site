export const NAVIGATION_EVENT = "site:navigate-with-loader";
export const HOME_TRANSITION_CLASS = "home-view-transitioning";

export type NavigationRequest = {
  navigate: () => void;
  targetPathname?: string | null;
  scope?: "page" | "home-content";
};

export function navigateWithPageLoader(request: NavigationRequest) {
  window.dispatchEvent(
    new CustomEvent<NavigationRequest>(NAVIGATION_EVENT, {
      detail: request,
    }),
  );
}
