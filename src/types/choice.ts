import type { Component } from 'vue';

export type ChoiceValue = string | number | boolean;

export type ChoiceOptionValue = string | number;

export type ChoiceOptionsProp =
    | ChoiceOptionValue[]
    | Record<string | number | symbol, ChoiceOptionValue>
    | RawChoiceOption[];

export interface RawChoiceOption {
    value: ChoiceOptionValue;
    label: string | number;
    disabled?: boolean;
}

export interface ComputedChoiceOption {
    value: ChoiceOptionValue;
    label: string;
    disabled: boolean;
}

export type ChoiceDefaultSlot = (props: {
    options: ComputedChoiceOption[];
    input: Component;
}) => any;
