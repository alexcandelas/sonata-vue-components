import { isObject, merge } from 'sonatacss/utils';
import type { ComputedRef } from 'vue';
import type { FormModelValue } from '../types/form';
import { clone } from '../utils/clone';
import { toFormData } from '../utils/toFormData';
import { useXsrfHeader, type XsrfProps } from './xsrf';

export interface RequestConfig extends Omit<RequestInit, 'headers'> {
    headers?: Record<string, string>;
}

export interface FormRequestProps extends XsrfProps {
    action: string;
    method: string;
    useMethodSpoofing: boolean;
    append?: Record<string, unknown>;
    requestConfig?: RequestConfig;
}

/**
 * Prepare the Fetch request configuration and body for submission.
 */
export function useFormRequest(
    fieldValues: ComputedRef<FormModelValue>,
    props: FormRequestProps,
): {
    buildQueryUrl: () => string;
    buildRequestBody: (useFormData: boolean) => FormData | string;
    buildRequestHeaders: (useFormData: boolean) => Record<string, string>;
    resolveRequestConfig: () => RequestInit;
} {
    const DEFAULT_REQUEST_CONFIG: RequestInit = {
        credentials: 'same-origin',
        referrerPolicy: 'strict-origin-when-cross-origin',
        redirect: 'follow',
    };

    const DEFAULT_REQUEST_HEADERS = {
        Accept: 'application/json, text/plain, */*',
        'X-Requested-With': 'XMLHttpRequest',
    };

    const buildRequestHeaders = (useFormData: boolean): Record<string, string> => {
        const headers: Record<string, string> = { ...DEFAULT_REQUEST_HEADERS };

        if (!useFormData) {
            headers['Content-Type'] = 'application/json';
        }

        useXsrfHeader(headers, props);

        return merge({}, headers, props.requestConfig?.headers ?? {});
    };

    const resolveRequestConfig = (): RequestInit => {
        const { headers, ...userConfig } = props.requestConfig ?? {};

        return merge({}, DEFAULT_REQUEST_CONFIG, userConfig);
    };

    const cloneBody = (): Record<string, unknown> => {
        return Object.assign(
            clone(fieldValues.value),
            props.append ?? {}
        );
    }

    const buildQueryUrl = (): string => {
        const body = cloneBody();
        const params: Record<string, string> = {};

        for (const key in body) {
            const value = body[key];

            if (Array.isArray(value) || isObject(value)) {
                params[key] = JSON.stringify(value);
                continue;
            }

            const validValueTypes = ['string', 'number', 'boolean'];

            if (! validValueTypes.includes(typeof value) || value === '') continue;

            if (typeof value === 'boolean') {
                params[key] = value ? '1' : '0';
                continue;
            }

            params[key] = (value as string | number).toString();
        }

        const [url] = props.action.split('?');
        const queryParams = new URLSearchParams(params).toString();

        return queryParams ? `${url}?${queryParams}` : url ?? '';
    }

    const buildRequestBody = (useFormData: boolean): FormData | string => {
        const methodProp = props.method.toUpperCase();
        const couldUseMethodSpoofing = !['GET', 'POST'].includes(methodProp);

        const body = cloneBody();

        if (couldUseMethodSpoofing && props.useMethodSpoofing) {
            body._method = methodProp;
        }

        return useFormData ? toFormData(body) : JSON.stringify(body);
    };

    return {
        buildQueryUrl,
        buildRequestBody,
        buildRequestHeaders,
        resolveRequestConfig,
    };
}
