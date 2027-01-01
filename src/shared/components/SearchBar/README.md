# SearchBar

## Status

Implemented (`SearchBar.tsx`).

## What it does

A shared search input (magnifier icon + text field + clear button), typically paired with the implemented `useDebounce` hook (see [hooks/README.md](../../hooks/README.md)) so a feature's list-filter hook isn't re-querying SQLite on every keystroke.

## Props

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `value` | `string` | yes | — |
| `onChangeText` | `(text: string) => void` | yes | — |
| `placeholder` | `string` | no | `"Search"` |
| `backgroundColor`, `borderColor`, `textColor`, `placeholderColor`, `iconColor` | `string` | no | Light surface tokens |

## How to use it

```tsx
import SearchBar from "@/shared/components/SearchBar/SearchBar";
import { useDebounce } from "@/shared/hooks/useDebounce";

const [query, setQuery] = useState("");
const debouncedQuery = useDebounce(query, 300);

<SearchBar value={query} onChangeText={setQuery} placeholder="Search udharo..." />
```
