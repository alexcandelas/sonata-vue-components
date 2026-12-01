/**
 * Read and return the value of the specified cookie.
 */
export function readCookieValue(cookieName: string): string | null {
    const cookies = document.cookie.split(';');

    for (const cookie of cookies) {
        const [name, ...value] = cookie.trim().split('=');

        if (name === cookieName) {
            try {
                // decodeURIComponent throws an error if the input string is not a valid URI component
                return decodeURIComponent(value.join('='));
            } catch {
                return null;
            }
        }
    }

    return null;
}
