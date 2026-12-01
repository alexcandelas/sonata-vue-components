declare module 'sonatacss/utils' {
    export const isEmptyObject: (object: any) => boolean;
    export const isObject: (object: any) => object is Record<string, unknown>;
    export const kebabCase: (str: string, separateDigitsFromLetters?: boolean) => string;
    export const merge: <T extends object>(target: T, ...sources: unknown[]) => T;
}
