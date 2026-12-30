# Modal

## Status

Not yet implemented — this folder only contains this README.

## Intended purpose

A shared modal/dialog wrapper (backdrop + centered panel + close handling) for confirmations and small forms, so features don't each reimplement `Modal` + `TouchableWithoutFeedback` boilerplate.

[DatePicker/DropDown.tsx](../DatePicker/README.md) now uses `@expo/ui` `Picker`, so there is no inline React Native `Modal` example left to extract.

## Suggested shape

```tsx
interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}
```

```tsx
import AppModal from "@/shared/components/Modal/Modal";

<AppModal visible={isConfirmOpen} onClose={() => setIsConfirmOpen(false)}>
  <Text>Delete this sale?</Text>
</AppModal>
```
