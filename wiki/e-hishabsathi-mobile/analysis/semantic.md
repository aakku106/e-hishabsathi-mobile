---
title: Semantic analysis
---

# Semantic Analysis

Edge confidence distribution across the indexed graph. Higher tiers come from compiler-verified providers (go-types, LSP, SCIP); lower tiers fall back to AST heuristics.

## Edge Confidence Distribution

| Origin | Edges | Percentage |
|--------|-------|------------|
| ast_inferred | 4406 | 26.6% |
| ast_resolved | 3630 | 21.9% |
| speculative | 140 | 0.8% |
| text_matched | 581 | 3.5% |
| unlabeled | 7836 | 47.2% |
| **total** | **16593** | 100% |

