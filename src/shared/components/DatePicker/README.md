# DatePicker

`DropDown.tsx` exports `Dropdown`, a shared single-select dropdown backed by the universal `@expo/ui` `Picker` (`Host` + `Picker` + `Picker.Item`).

## Status

Implemented.

> [!NOTE]
> Despite living in the `DatePicker` folder, this component is a generic option-select dropdown, not a date picker. It's reused today as the selection control for things like business type or category pickers. Use it as the base for building an actual date picker, or rename the folder if a dedicated `DatePicker` component is added later.

## What it does

- Renders the native picker UI: a SwiftUI menu picker on iOS, a Material 3 exposed dropdown on Android, and a native `<select>` on web.
- Shows the selected option label; tapping opens the native menu/dropdown and calls `onSelect` with the chosen `{ label, value }`.
- Keeps its own selected state initialized from `defaultValue` (falling back to the first option).
- Defaults to `Colors_SalesPage` tokens for the iOS wrapper chrome, overridable via color props.

## Props

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `options` | `DropdownOption[]` (`{ label, value }`) | yes | — |
| `defaultValue` | `DropdownOption` | no | — |
| `placeholder` | `string` | no | `"Select an option"` |
| `onSelect` | `(selected: DropdownOption) => void` | no | — |
| `enabled` | `boolean` | no | `true` |
| `accessibilityLabel` | `string` | no | `placeholder` |
| `accentColor` | `string` | no | — |
| `bgColor` / `borderColor` | `string` | no | `Colors_SalesPage.surface` / `.border` |
| `containerStyle` | `StyleProp<ViewStyle>` | no | — |
| `buttonStyle` | `StyleProp<ViewStyle>` | no | — |

## How to use it

```tsx
import Dropdown from "@/shared/components/DatePicker/DropDown";

const options = [
  { label: "Retail", value: "retail" },
  { label: "Wholesale", value: "wholesale" },
  { label: "Restaurant", value: "restaurant" },
];

<Dropdown
  options={options}
  placeholder="Select Business Type"
  defaultValue={options[0]}
  onSelect={(selected) => console.log(selected)}
/>
```

## Notes

- Single-selection only; the previous modal + `FlatList` multi-select behavior was removed with the move to `@expo/ui` `Picker`.
- If `options` changes and no longer contains the selected value, the current selection is kept (and included in the picker items) until the parent selects a replacement.
- On Android the native Material text field owns its own background and chrome; `bgColor`, `borderColor`, and `buttonStyle` chrome is applied only on iOS (with `containerStyle` applying on all platforms).
- The default export is also `Dropdown`.
- The folder name is historical; rename it only as part of a deliberate component move.
