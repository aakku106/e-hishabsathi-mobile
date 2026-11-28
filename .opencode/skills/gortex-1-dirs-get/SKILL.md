---
name: gortex-1-dirs-get
description: "Work in the . +1 dirs · get area — 43 symbols across 3 files (100% cohesion)"
---

# . +1 dirs · get

43 symbols | 3 files | 100% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `.agents/skills/expo-skill-eval/scripts/generate_viewer.py`
- `external-call::stdlib:webbrowser`

## Key Files

| File | Symbols |
|------|---------|
| `` | decode, get, append, pathlib.Path, base64, ... |
| `.agents/skills/expo-skill-eval/scripts/generate_viewer.py` | render_quality, eval_id, grading, static_result, render_iteration, ... |
| `external-call::stdlib:webbrowser` | webbrowser |

## How to Explore

```
analyze(operation:"communities", id:"community-2")
explore(operation:"context", task:"understand . +1 dirs · get", format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
