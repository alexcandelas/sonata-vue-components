export type SelectOptionValue = string | number;

export interface RawSelectOption {
    value: SelectOptionValue;
    label: string;
    disabled?: boolean;
}

export type RawSelectOptions =
    | SelectOptionValue[]
    | Record<string, SelectOptionValue>
    | RawSelectOption[];

export interface RawSelectOptionGroup {
    group: string;
    options: RawSelectOptions;
    disabled?: boolean;
}

export interface ComputedSelectOption {
    value: SelectOptionValue;
    label: string;
    disabled: boolean;
}

export interface ComputedSelectOptionGroup {
    group: string | null;
    options: ComputedSelectOption[];
    disabled: boolean;
}
