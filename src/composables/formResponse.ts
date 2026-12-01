export interface ResponseError extends Error {
    status: number;
    statusText: string;
    response: {
        headers: Headers;
        url: string;
        redirected: boolean;
        body?: unknown;
    };
}

export interface SuccessfulResponse {
    body: unknown;
    headers: Headers;
    url: string;
    status: number;
    statusText: string;
    redirected: boolean;
}

export interface FormResponseProps {
    redirect?: string;
    followRedirects: boolean;
    handleResponseRedirect?: (response: Response) => void;
}

/**
 * Handle the response from the Fetch request, building
 * a successful response or throwing an error.
 */
export function useFormResponse(props: FormResponseProps): {
    processResponse: (response: Response) => Promise<SuccessfulResponse>;
} {
    /**
     * Parse the response body based on the Content-Type header.
     */
    const parseResponseBody = async (response: Response): Promise<unknown> => {
        const contentType = response.headers.get('Content-Type') || '';
        const isEmptyStatus = [204, 205, 304].includes(response.status);

        if (isEmptyStatus) return null;

        if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
            const body = await response.text();

            return body.length ? JSON.parse(body) : null;
        }

        if (contentType.includes('text/html') || contentType.includes('text/plain')) {
            return response.text();
        }

        return response.body;
    };

    /**
     * Redirect to the provided URL.
     */
    const handleResponseRedirect = (response: Response): void => {
        const url = response.headers.get('X-Redirect') || response.url;

        if (url) {
            window.location.href = url;
        }
    };

    const buildSuccessfulResponse = async (response: Response): Promise<SuccessfulResponse> => ({
        body: await parseResponseBody(response),
        headers: response.headers,
        url: response.url,
        status: response.status,
        statusText: response.statusText,
        redirected: response.redirected,
    });

    const buildResponseError = async (response: Response): Promise<ResponseError> => {
        return Object.assign(new Error(`Request failed with status code ${response.status}`), {
            response: {
                body: await parseResponseBody(response),
                headers: response.headers,
                url: response.url,
                redirected: response.redirected,
            },
            status: response.status,
            statusText: response.statusText,
        });
    };

    const buildOpaqueRedirectError = (response: Response): ResponseError => {
        return Object.assign(new Error(`Received an opaque redirect.`), {
            response: {
                headers: response.headers,
                url: response.url,
                redirected: response.redirected,
            },
            status: 0,
            statusText: 'opaqueredirect',
        });
    }

    const processResponse = async (response: Response): Promise<SuccessfulResponse> => {
        if (response.type === 'opaqueredirect') {
            throw buildOpaqueRedirectError(response);
        }

        if (!response.ok) {
            throw await buildResponseError(response);
        }

        if (props.redirect) {
            window.location.href = props.redirect;
            return new Promise<never>(() => {});
        }

        const isRedirectResponse =
            response.headers.get('X-Redirect') !== null
            || (response.redirected && response.url !== null);

        if (props.followRedirects && isRedirectResponse) {
            props.handleResponseRedirect ? props.handleResponseRedirect(response) : handleResponseRedirect(response);
            return new Promise<never>(() => {});
        }

        return buildSuccessfulResponse(response);
    };

    return { processResponse };
}
