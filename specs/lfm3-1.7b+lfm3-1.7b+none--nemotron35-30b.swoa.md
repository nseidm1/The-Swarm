---
library_name: "the-swarm"
tags:
  - swoa
  - swarm-module
base_module: "lfm3-1.7b+lfm3-1.7b+none"
base_module_sha256: "49f8a6c5b80f5dc1d6972fd8e06d70116881d219c4a42cfe6a84d540dce263e9"
swoa_sha256: "3d94fcd93750a0ec2fe372a7eef106784332ffa488bc1cff67ae545a3ad6635c"
arrangement_sha256: "c74901c7c74677575ea75905d7123d22999c31d983ed150159384da3189b8b4f"
target_model: "Nemotron 3.5 Lightning 30B"
base_models:
  - "LiquidAI/LFM3-1.7B-GGUF"
  - "LiquidAI/LFM3-1.7B-GGUF"
decision_model: "A small model of the swarm"
model-index:
  - name: "lfm3-1.7b+lfm3-1.7b+none--nemotron35-30b"
    results:
      - task:
          type: text-generation
          name: "HumanEval"
        dataset:
          name: "HumanEval"
          type: "humaneval_instruct"
        metrics:
          - type: "pass@1"
            name: "SwOA"
            value: 0.7987804878048781
          - type: "pass@1"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.8475609756097561
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 164
          proof: true
      - task:
          type: text-generation
          name: "MBPP"
        dataset:
          name: "MBPP"
          type: "mbpp_instruct"
        metrics:
          - type: "pass_at_1"
            name: "SwOA"
            value: 0.5982142857142857
          - type: "pass_at_1"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.7172619047619048
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 336
          proof: true
      - task:
          type: text-generation
          name: "IFEval"
        dataset:
          name: "IFEval"
          type: "ifeval"
        metrics:
          - type: "prompt_level_strict_acc"
            name: "SwOA"
            value: 0.6451016635859519
          - type: "prompt_level_strict_acc"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.7486136783733827
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 541
          proof: true
      - task:
          type: text-generation
          name: "BBH date understanding"
        dataset:
          name: "BBH date understanding"
          type: "bbh_cot_fewshot_date_understanding"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.72
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.89
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH formal fallacies"
        dataset:
          name: "BBH formal fallacies"
          type: "bbh_cot_fewshot_formal_fallacies"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.68
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.78
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH logical deduction"
        dataset:
          name: "BBH logical deduction"
          type: "bbh_cot_fewshot_logical_deduction_three_objects"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.8
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.95
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH temporal sequences"
        dataset:
          name: "BBH temporal sequences"
          type: "bbh_cot_fewshot_temporal_sequences"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.97
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.9
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH web of lies"
        dataset:
          name: "BBH web of lies"
          type: "bbh_cot_fewshot_web_of_lies"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 1
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 1
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH multistep arithmetic"
        dataset:
          name: "BBH multistep arithmetic"
          type: "bbh_cot_fewshot_multistep_arithmetic_two"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 1
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.985
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 200
          proof: true
      - task:
          type: text-generation
          name: "GSM8K"
        dataset:
          name: "GSM8K"
          type: "gsm8k"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.7866666666666666
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.8233333333333334
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 300
          proof: true
      - task:
          type: text-generation
          name: "BBH boolean expressions"
        dataset:
          name: "BBH boolean expressions"
          type: "bbh_cot_fewshot_boolean_expressions"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 1
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.95
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH Dyck languages"
        dataset:
          name: "BBH Dyck languages"
          type: "bbh_cot_fewshot_dyck_languages"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 1
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.31
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH object counting"
        dataset:
          name: "BBH object counting"
          type: "bbh_cot_fewshot_object_counting"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.78
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.94
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH penguins in a table"
        dataset:
          name: "BBH penguins in a table"
          type: "bbh_cot_fewshot_penguins_in_a_table"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.82
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.85
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH shuffled objects"
        dataset:
          name: "BBH shuffled objects"
          type: "bbh_cot_fewshot_tracking_shuffled_objects_three_objects"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 0.95
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.99
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "BBH word sorting"
        dataset:
          name: "BBH word sorting"
          type: "bbh_cot_fewshot_word_sorting"
        metrics:
          - type: "exact_match"
            name: "SwOA"
            value: 1
          - type: "exact_match"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.48
        source:
          name: "lm-evaluation-harness 0.4.13"
          n: 100
          proof: true
      - task:
          type: text-generation
          name: "HotpotQA with a search tool"
        dataset:
          name: "HotpotQA with a search tool"
          type: "hotpotqa_fullwiki_search"
        metrics:
          - type: "answer_in_reply"
            name: "SwOA"
            value: 0.43333333333333335
          - type: "answer_in_reply"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.31666666666666665
        source:
          name: "hotpotqa-fullwiki BEIR corpus a7e8bab"
          n: 300
          proof: true
          tools: "search, over a fixed copy of Wikipedia's opening paragraphs"
      - task:
          type: text-generation
          name: "BFCL no function fits"
        dataset:
          name: "BFCL no function fits"
          type: "bfcl_irrelevance"
        metrics:
          - type: "accuracy"
            name: "SwOA"
            value: 0.9
          - type: "accuracy"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.48
        source:
          name: "bfcl-eval 2026.3.23"
          n: 100
          proof: true
          tools: "the functions each question offers"
      - task:
          type: text-generation
          name: "BFCL one of several functions"
        dataset:
          name: "BFCL one of several functions"
          type: "bfcl_multiple"
        metrics:
          - type: "accuracy"
            name: "SwOA"
            value: 0.9
          - type: "accuracy"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.96
        source:
          name: "bfcl-eval 2026.3.23"
          n: 100
          proof: true
          tools: "the functions each question offers"
      - task:
          type: text-generation
          name: "BFCL several calls at once"
        dataset:
          name: "BFCL several calls at once"
          type: "bfcl_parallel"
        metrics:
          - type: "accuracy"
            name: "SwOA"
            value: 0.74
          - type: "accuracy"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.77
        source:
          name: "bfcl-eval 2026.3.23"
          n: 100
          proof: true
          tools: "the functions each question offers"
      - task:
          type: text-generation
          name: "BFCL several calls of several functions"
        dataset:
          name: "BFCL several calls of several functions"
          type: "bfcl_parallel_multiple"
        metrics:
          - type: "accuracy"
            name: "SwOA"
            value: 0.72
          - type: "accuracy"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.7
        source:
          name: "bfcl-eval 2026.3.23"
          n: 100
          proof: true
          tools: "the functions each question offers"
      - task:
          type: text-generation
          name: "BFCL one function"
        dataset:
          name: "BFCL one function"
          type: "bfcl_simple_python"
        metrics:
          - type: "accuracy"
            name: "SwOA"
            value: 0.85
          - type: "accuracy"
            name: "target: Nemotron 3.5 Lightning 30B"
            value: 0.96
        source:
          name: "bfcl-eval 2026.3.23"
          n: 100
          proof: true
          tools: "the functions each question offers"
---

# SwOA: lfm3-1.7b+lfm3-1.7b+none--nemotron35-30b

A SwOA (Swarm Orchestration Adaptation) is to a swarm module what a LoRA is to a model: the spec applied to it to tune it. This one tunes a module of 2 small models (LFM3 1.7B, LFM3 1.7B), decided by A small model of the swarm, toward parity with **Nemotron 3.5 Lightning 30B**.

The module takes messages and gives one reply, as a model does. `lfm3-1.7b+lfm3-1.7b+none--nemotron35-30b.swoa.json` is everything needed to make it, read by any runtime that implements the [SwOA specification](https://github.com/nseidm1/The-Swarm/blob/main/docs/swoa.md); it was written for the-swarm 0.1.0.

## Proof

The goal is parity with the target model, as an established LLM evaluation harness measures it. Parity is not guaranteed: as with a LoRA, the harness may measure a loss, and the gap says so.

A result counts as proof of this SwOA only when it was measured on it (this configuration, this arrangementSha256, the adapters the recipe pins) and asks at least 100 questions of its task; one on this SwOA that asks fewer is listed as a check (proof: false).

| Capability | Questions | Gap | Verdict (margin 0.05) |
|---|---|---|---|
| Code | 500 | -0.096 ± 0.021 | short |
| Instructions | 541 | -0.103 ± 0.023 | short |
| Logic | 500 | -0.070 ± 0.019 | open |
| Math | 500 | -0.020 ± 0.016 | parity |
| Reasoning | 600 | +0.172 ± 0.022 | parity |
| Search | 300 | +0.117 ± 0.031 | parity |
| Tools | 500 | +0.048 ± 0.022 | parity |

Parity: within the margin of the target, or better, at 95%. Short: lower by more than the margin. Open: too few questions to say.

Not claimed: long conversations (the module keeps the last turns of one); speed (an answer is several model calls); anything but text; knowledge with no tool offered.

| Task | Metric | Questions | SwOA | Target | Gap | |
|---|---|---|---|---|---|---|
| HumanEval | pass@1 | 164 of 164 | 0.799 ± 0.031 | 0.848 ± 0.028 | -0.049 ± 0.033 | proof |
| MBPP | pass_at_1 | 336 of 500 | 0.598 ± 0.027 | 0.717 ± 0.025 | -0.119 ± 0.026 | proof |
| IFEval | prompt_level_strict_acc | 541 of 541 | 0.645 ± 0.021 | 0.749 ± 0.019 | -0.103 ± 0.023 | proof |
| BBH date understanding | exact_match | 100 of 250 | 0.720 ± 0.045 | 0.890 ± 0.031 | -0.170 ± 0.047 | proof |
| BBH formal fallacies | exact_match | 100 of 250 | 0.680 ± 0.047 | 0.780 ± 0.042 | -0.100 ± 0.057 | proof |
| BBH logical deduction | exact_match | 100 of 250 | 0.800 ± 0.040 | 0.950 ± 0.022 | -0.150 ± 0.046 | proof |
| BBH temporal sequences | exact_match | 100 of 250 | 0.970 ± 0.017 | 0.900 ± 0.030 | +0.070 ± 0.035 | proof |
| BBH web of lies | exact_match | 100 of 250 | 1.000 ± 0.000 | 1.000 ± 0.000 | +0.000 ± 0.000 | proof |
| BBH multistep arithmetic | exact_match | 200 of 250 | 1.000 ± 0.000 | 0.985 ± 0.009 | +0.015 ± 0.009 | proof |
| GSM8K | exact_match | 300 of 1319 | 0.787 ± 0.024 | 0.823 ± 0.022 | -0.037 ± 0.026 | proof |
| BBH boolean expressions | exact_match | 100 of 250 | 1.000 ± 0.000 | 0.950 ± 0.022 | +0.050 ± 0.022 | proof |
| BBH Dyck languages | exact_match | 100 of 250 | 1.000 ± 0.000 | 0.310 ± 0.046 | +0.690 ± 0.046 | proof |
| BBH object counting | exact_match | 100 of 250 | 0.780 ± 0.042 | 0.940 ± 0.024 | -0.160 ± 0.046 | proof |
| BBH penguins in a table | exact_match | 100 of 146 | 0.820 ± 0.039 | 0.850 ± 0.036 | -0.030 ± 0.054 | proof |
| BBH shuffled objects | exact_match | 100 of 250 | 0.950 ± 0.022 | 0.990 ± 0.010 | -0.040 ± 0.024 | proof |
| BBH word sorting | exact_match | 100 of 250 | 1.000 ± 0.000 | 0.480 ± 0.050 | +0.520 ± 0.050 | proof |
| HotpotQA with a search tool | answer_in_reply | 300 of 300 | 0.433 ± 0.029 | 0.317 ± 0.027 | +0.117 ± 0.031 | proof |
| BFCL no function fits | accuracy | 100 of 240 | 0.900 ± 0.030 | 0.480 ± 0.050 | +0.420 ± 0.049 | proof |
| BFCL one of several functions | accuracy | 100 of 200 | 0.900 ± 0.030 | 0.960 ± 0.020 | -0.060 ± 0.031 | proof |
| BFCL several calls at once | accuracy | 100 of 200 | 0.740 ± 0.044 | 0.770 ± 0.042 | -0.030 ± 0.057 | proof |
| BFCL several calls of several functions | accuracy | 100 of 200 | 0.720 ± 0.045 | 0.700 ± 0.046 | +0.020 ± 0.053 | proof |
| BFCL one function | accuracy | 100 of 400 | 0.850 ± 0.036 | 0.960 ± 0.020 | -0.110 ± 0.034 | proof |

- HotpotQA with a search tool: each model was offered search, over a fixed copy of Wikipedia's opening paragraphs; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.257, the tools written into the conversation: 0.317)
- BFCL no function fits: each model was offered the functions each question offers; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.920, the tools written into the conversation: 0.480)
- BFCL one of several functions: each model was offered the functions each question offers; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.810, the tools written into the conversation: 0.960)
- BFCL several calls at once: each model was offered the functions each question offers; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.200, the tools written into the conversation: 0.770)
- BFCL several calls of several functions: each model was offered the functions each question offers; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.350, the tools written into the conversation: 0.700)
- BFCL one function: each model was offered the functions each question offers; the target was asked two ways and is counted by the one it scores higher by over the capability, here the tools written into the conversation (on this task, the tools in the request: 0.830, the tools written into the conversation: 0.960)

## Hashes

- base module: `49f8a6c5b80f5dc1d6972fd8e06d70116881d219c4a42cfe6a84d540dce263e9`
- arrangement: `c74901c7c74677575ea75905d7123d22999c31d983ed150159384da3189b8b4f`
- SwOA (recipe): `3d94fcd93750a0ec2fe372a7eef106784332ffa488bc1cff67ae545a3ad6635c`

Format: [SwOA specification](https://github.com/nseidm1/The-Swarm/blob/main/docs/swoa.md), version 1.
