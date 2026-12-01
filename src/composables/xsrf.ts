import { isSameOriginUrl } from '../utils/isSameOriginUrl';
import { readCookieValue } from '../utils/readCookieValue';

export interface XsrfProps {
    action: string;
    forceXsrfHeader: boolean;
    xsrfCookieName: string;
    xsrfHeaderName: string;
    xsrfToken?: string;
}

/**
 * Attach the XSRF token to the request headers.
 * Use the user-provided token if given, otherwise read the cookie.
 * Only attach the header if the submitted URL is the same origin or forceXsrfHeader is true.
 */
export function useXsrfHeader(headers: Record<string, string>, props: XsrfProps): void {
    const shouldAttachHeader = isSameOriginUrl(props.action) || props.forceXsrfHeader;

    if (!shouldAttachHeader) return;

    const xsrfToken = props.xsrfToken ?? readCookieValue(props.xsrfCookieName) ?? null;

    if (xsrfToken) {
        headers[props.xsrfHeaderName] = xsrfToken;
    }
}
