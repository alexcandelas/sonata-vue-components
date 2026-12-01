/**
 * Check if the given URL has the same origin as the current page.
 */
export function isSameOriginUrl(_url: string): boolean {
    const url = new URL(_url, window.location.href);

    return url.origin === window.location.origin;
}
