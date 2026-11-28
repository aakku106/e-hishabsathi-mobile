---
title: Semantic analysis
---

# Semantic Analysis

Edge confidence distribution across the indexed graph. Higher tiers come from compiler-verified providers (go-types, LSP, SCIP); lower tiers fall back to AST heuristics.

## Edge Confidence Distribution

| Origin | Edges | Percentage |
|--------|-------|------------|
| ast_inferred | 2992 | 20.5% |
| ast_resolved | 3630 | 24.9% |
| speculative | 140 | 1.0% |
| text_matched | 581 | 4.0% |
| unlabeled | 7217 | 49.6% |
| **total** | **14560** | 100% |

