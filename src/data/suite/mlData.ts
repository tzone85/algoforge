import type { TrackCatalog } from '../../shared/suiteTypes';

export const ML_TRACK: TrackCatalog = {
  id: 'ml',
  name: 'Machine Learning',
  shortName: 'ML',
  tagline: 'From feature pipelines and transformer internals to petabyte-scale training and low-latency inference.',
  description:
    'Master applied machine learning engineering end to end: prevent data leakage, regularize models, scale distributed training with mixed precision, serve real-time features under strict SLAs, and monitor production drift.',
  lessons: [
    {
      id: 'ml-feature-engineering-leakage',
      trackId: 'ml',
      moduleGroup: 'ML Fundamentals',
      order: 1,
      title: 'Feature Engineering & Leakage Prevention',
      durationLabel: '22 min',
      summary:
        'Design high-signal numeric, categorical, and temporal features while eliminating target leakage and training-serving skew.',
      chapters: [
        {
          id: 'ml-ch-1-1',
          title: 'Encoding Signals and Temporal Aggregations',
          durationSec: 660,
          summary:
            'Transform raw event logs into informative model inputs using target encoding, log scaling, and rolling time-window statistics.',
          keyPoints: [
            'Apply log1p or quantile transforms to heavy-tailed distributions like transaction amounts before linear or neural layers.',
            'Use out-of-fold regularized target encoding for high-cardinality categorical features such as merchant_id or zip_code.',
            'Compute rolling aggregations (1h, 24h, 7d) strictly over events preceding the prediction timestamp.',
            'Preserve missingness indicators when absence of a value carries predictive signal.'
          ],
          codeSnippet: {
            language: 'python',
            code: `import pandas as pd
import numpy as np

def build_point_in_time_features(events: pd.DataFrame) -> pd.DataFrame:
    df = events.sort_values(['user_id', 'event_ts']).copy()
    df['log_amount'] = np.log1p(df['amount'].clip(lower=0))
    # Shift by 1 so the current event never leaks into its own rolling history
    grouped = df.groupby('user_id')['amount']
    df['prev_5_mean'] = grouped.transform(
        lambda s: s.shift(1).rolling(window=5, min_periods=1).mean()
    )
    df['has_prior_history'] = df['prev_5_mean'].notna().astype(int)
    return df.fillna({'prev_5_mean': 0.0})`
          },
          transcript:
            'Raw logs rarely enter a model directly. Strong ML systems turn skewed counters into stabilized ratios, capture user velocity across multiple time horizons, and encode high-cardinality IDs without exploding dimensionality. Every aggregation must be strictly causal: when scoring an event at time T, only information available before T may enter the feature vector.'
        },
        {
          id: 'ml-ch-1-2',
          title: 'Detecting and Preventing Data Leakage',
          durationSec: 660,
          summary:
            'Audit data splits, scalers, and join semantics to stop future information from inflating offline validation scores.',
          keyPoints: [
            'Fit imputers, scalers, and target encoders exclusively inside each training fold using scikit-learn Pipelines.',
            'Use chronological or entity-grouped splits instead of random splits when data has temporal trends or repeated users.',
            'Audit post-outcome columns (such as chargeback_status or account_closed_at) that do not exist at inference time.',
            'Use point-in-time ASOF joins when combining slowly changing user tables with historical label events.'
          ],
          transcript:
            'When offline AUC jumps to 0.99 overnight, suspect leakage before celebrating. Leakage happens when normalization statistics see the validation set, when a random split places the same session in both train and test, or when a database join pulls the latest mutable user state instead of the historical snapshot from prediction time.'
        }
      ],
      keyTakeaways: [
        'Always fit preprocessing transformers exclusively on training folds.',
        'Enforce point-in-time joins so historical labels never read future mutations.',
        'Prefer time-based and group-based cross-validation for production event streams.'
      ]
    },
    {
      id: 'ml-supervised-regularization',
      trackId: 'ml',
      moduleGroup: 'ML Fundamentals',
      order: 2,
      title: 'Supervised Learning & Regularization',
      durationLabel: '24 min',
      summary:
        'Navigate bias-variance trade-offs, choose between gradient boosted trees and neural models, and calibrate predicted probabilities.',
      chapters: [
        {
          id: 'ml-ch-2-1',
          title: 'Bias-Variance Trade-offs and Penalty Norms',
          durationSec: 720,
          summary:
            'Understand how L1, L2, dropout, early stopping, and tree depth constraints control model generalization.',
          keyPoints: [
            'L1 (Lasso) regularization encourages sparse weights and performs implicit feature selection.',
            'L2 (Ridge) weight decay shrinks correlated weights smoothly and stabilizes ill-conditioned matrices.',
            'In gradient boosted trees (XGBoost, LightGBM), tune max_depth, min_child_weight, subsample, and colsample_bytree together.',
            'Use learning curves comparing train vs validation loss to diagnose underfitting versus overfitting.'
          ],
          codeSnippet: {
            language: 'python',
            code: `import lightgbm as lgb

params = {
    'objective': 'binary',
    'metric': 'auc',
    'learning_rate': 0.03,
    'num_leaves': 31,
    'min_child_samples': 50,
    'feature_fraction': 0.8,
    'bagging_fraction': 0.8,
    'bagging_freq': 1,
    'lambda_l2': 5.0,
}
model = lgb.train(
    params,
    train_set,
    num_boost_round=2000,
    valid_sets=[val_set],
    callbacks=[lgb.early_stopping(stopping_rounds=50)]
)`
          },
          transcript:
            'Generalization error decomposes into bias, variance, and irreducible noise. Regularization adds structured inductive bias that trades a slight increase in training error for a larger drop in variance. On tabular datasets with mixed numeric and categorical columns, well-regularized gradient boosted trees remain a tough baseline to beat.'
        },
        {
          id: 'ml-ch-2-2',
          title: 'Class Imbalance, Loss Functions, and Calibration',
          durationSec: 720,
          summary:
            'Handle skewed positive rates without distorting downstream probability estimates.',
          keyPoints: [
            'Prefer PR-AUC and recall at fixed precision over raw accuracy when positive rates are below 1%.',
            'Understand that oversampling or class weighting shifts predicted log-odds and requires post-hoc recalibration.',
            'Apply Platt scaling or isotonic regression on a held-out calibration split when probabilities drive expected-value decisions.',
            'Check Expected Calibration Error (ECE) and reliability diagrams across key user segments.'
          ],
          transcript:
            'In ads click-through rate prediction or fraud scoring, ranking order alone is not enough. If you bid or block based on expected dollar value, a predicted 0.05 probability must mean 5% empirical frequency. Whenever you downsample negatives to speed up training, analytically correct the log-odds offset before serving.'
        }
      ],
      keyTakeaways: [
        'Diagnose bias versus variance with train and validation learning curves before tuning hyperparameters.',
        'Evaluate imbalanced classifiers with PR-AUC and business-cost thresholds, not accuracy.',
        'Recalibrate probabilities whenever training class priors differ from production traffic.'
      ]
    },
    {
      id: 'ml-neural-networks-attention',
      trackId: 'ml',
      moduleGroup: 'ML Fundamentals',
      order: 3,
      title: 'Neural Networks & Attention',
      durationLabel: '28 min',
      summary:
        'Master backpropagation stability, residual connections, scaled dot-product attention, and KV-cache inference mechanics.',
      chapters: [
        {
          id: 'ml-ch-3-1',
          title: 'Optimization Stability and Residual Blocks',
          durationSec: 840,
          summary:
            'Prevent vanishing or exploding gradients using Pre-LN normalization, AdamW, cosine schedules, and gradient clipping.',
          keyPoints: [
            'Residual skip connections create an unimpeded gradient highway across dozens of stacked layers.',
            'Pre-LayerNorm (applying LayerNorm or RMSNorm before attention and FFN) improves training stability over Post-LN.',
            'AdamW decouples weight decay from adaptive gradient scaling, yielding better generalization than L2 inside Adam.',
            'Warm up learning rates over the first few percent of steps, then decay with a cosine schedule while clipping gradient norms.'
          ],
          transcript:
            'Deep networks fail when activations or gradients collapse or explode across depth. Modern architectures pair Kaiming or Xavier initialization with Pre-Norm residual blocks, RMSNorm, and AdamW with linear warmup. Always log gradient norms and activation variances during early training runs to catch instability immediately.'
        },
        {
          id: 'ml-ch-3-2',
          title: 'Scaled Dot-Product Attention and KV Caching',
          durationSec: 840,
          summary:
            'Trace multi-head self-attention complexity, rotary position embeddings (RoPE), and autoregressive KV-cache memory sizing.',
          keyPoints: [
            'Scaling dot products by 1 / sqrt(d_k) keeps softmax inputs in a non-saturating regime with unit variance.',
            'Standard self-attention scales O(N^2) in sequence length N; FlashAttention tiles Q, K, V in SRAM to avoid materializing the N x N matrix in HBM.',
            'During autoregressive decoding, caching past Key and Value tensors avoids recomputing earlier tokens, shifting decoding from compute-bound to memory-bandwidth-bound.',
            'Grouped-Query Attention (GQA) shares K/V heads across multiple query heads to cut KV-cache memory dramatically.'
          ],
          codeSnippet: {
            language: 'python',
            code: `import torch
import torch.nn.functional as F

def scaled_dot_product_attention(q, k, v, is_causal=True):
    # q, k, v: (batch, heads, seq_len, head_dim)
    scale = q.size(-1) ** -0.5
    scores = torch.matmul(q, k.transpose(-2, -1)) * scale
    if is_causal:
        seq_len = q.size(-2)
        mask = torch.triu(torch.ones(seq_len, seq_len, device=q.device), diagonal=1).bool()
        scores = scores.masked_fill(mask, float('-inf'))
    weights = F.softmax(scores, dim=-1)
    return torch.matmul(weights, v)`
          },
          transcript:
            'Attention lets every token dynamically attend to relevant context across the sequence. While prefill processes all prompt tokens in parallel and saturates GPU tensor cores, token-by-token decoding reads the entire KV cache from HBM on every step. That is why GQA, KV quantization, and paged attention are essential for high-throughput serving.'
        }
      ],
      keyTakeaways: [
        'Combine Pre-Norm residual connections, AdamW, warmup schedules, and gradient clipping for stable deep training.',
        'FlashAttention eliminates O(N^2) HBM memory traffic by fusing attention inside fast GPU SRAM.',
        'KV-cache size dictates maximum batch size and concurrency during autoregressive LLM inference.'
      ]
    },
    {
      id: 'ml-distributed-training-mixed-precision',
      trackId: 'ml',
      moduleGroup: 'Large-Scale ML',
      order: 4,
      title: 'Distributed Training & Mixed Precision',
      durationLabel: '26 min',
      summary:
        'Scale training across multi-GPU clusters with DDP, FSDP/ZeRO sharding, tensor parallelism, and BF16 mixed precision.',
      chapters: [
        {
          id: 'ml-ch-4-1',
          title: 'Mixed Precision (BF16/FP16) and Memory Budgets',
          durationSec: 780,
          summary:
            'Account for parameter, gradient, optimizer state, and activation memory while training cleanly in reduced precision.',
          keyPoints: [
            'With AdamW in FP32, each parameter consumes 16 bytes (4B weight, 4B grad, 8B first and second moments) before activations.',
            'BF16 matches FP32 dynamic range (8 exponent bits), removing the need for dynamic loss scaling required by FP16.',
            'Maintain FP32 master weights for optimizer updates so tiny gradient steps do not underflow in 16-bit storage.',
            'Activation checkpointing trades ~30% extra compute to drastically cut activation memory for deep models.'
          ],
          transcript:
            'Before provisioning a GPU cluster, do the memory math. A 7B parameter model needs over 112 GB just for FP32 weights, gradients, and Adam states, before a single activation tensor is allocated. Switching forward and backward passes to BF16 doubles tensor core throughput and halves activation footprint without FP16 overflow headaches.'
        },
        {
          id: 'ml-ch-4-2',
          title: 'Data, Sharded (FSDP/ZeRO), Tensor, and Pipeline Parallelism',
          durationSec: 780,
          summary:
            'Choose the right parallelism strategy based on model size, batch size, and interconnect bandwidth (NVLink vs InfiniBand).',
          keyPoints: [
            'DDP replicates the full model per GPU and overlaps backward pass computation with Ring AllReduce of gradients.',
            'FSDP / ZeRO-3 shards parameters, gradients, and optimizer states across ranks, gathering weights just-in-time per layer.',
            'Tensor Parallelism splits individual matrix multiplications across GPUs and requires high-bandwidth intra-node NVLink due to frequent AllReduce calls.',
            'Pipeline Parallelism partitions layers across nodes and uses micro-batching (1F1B schedule) to shrink pipeline bubbles.'
          ],
          codeSnippet: {
            language: 'python',
            code: `import torch
from torch.distributed.fsdp import FullyShardedDataParallel as FSDP, MixedPrecision

bf16_policy = MixedPrecision(
    param_dtype=torch.bfloat16,
    reduce_dtype=torch.bfloat16,
    buffer_dtype=torch.bfloat16,
)
sharded_model = FSDP(
    model,
    mixed_precision=bf16_policy,
    use_orig_params=True,
    device_id=torch.cuda.current_device(),
)`
          },
          transcript:
            'Match your parallelism axis to your hardware topology. Keep Tensor Parallelism inside a single 8-GPU NVLink node, use FSDP or ZeRO across nodes to distribute optimizer memory, and reserve Pipeline Parallelism for frontier-scale models where even sharded layers exceed node budgets.'
        }
      ],
      keyTakeaways: [
        'Prefer BF16 over FP16 on modern GPUs to preserve exponent range without loss-scaling instability.',
        'Use DDP when the model fits on one GPU, FSDP/ZeRO when optimizer states exceed single-GPU VRAM, and Tensor Parallelism inside NVLink domains.',
        'Overlap communication with backward computation and monitor Model FLOPs Utilization (MFU) to spot bottlenecks.'
      ]
    },
    {
      id: 'ml-feature-stores-serving',
      trackId: 'ml',
      moduleGroup: 'Large-Scale ML',
      order: 5,
      title: 'Feature Stores & Low-Latency Model Serving',
      durationLabel: '25 min',
      summary:
        'Unify offline training and online inference features while meeting p99 latency SLAs via dynamic batching, ONNX/TensorRT, and quantization.',
      chapters: [
        {
          id: 'ml-ch-5-1',
          title: 'Dual-Store Feature Architecture and Skew Prevention',
          durationSec: 750,
          summary:
            'Coordinate offline data lakes and low-latency online KV stores from a single feature definition registry.',
          keyPoints: [
            'Offline store (Parquet/Iceberg) serves historical point-in-time training datasets; online store (Redis/DynamoDB) serves latest entity vectors in under 10 ms.',
            'Materialize batch features on a schedule and update near-real-time counters via streaming pipelines (Kafka + Flink).',
            'Log the exact online feature vector at inference time so training datasets can be rebuilt without offline/online code divergence.',
            'Version feature schemas explicitly so model rollbacks always match expected feature semantics.'
          ],
          transcript:
            'Training-serving skew is one of the most expensive silent bugs in production ML. When offline SQL computes a 7-day rolling mean differently from an online microservice, model accuracy degrades silently. A feature store solves this by defining transformations once, materializing to both offline and online stores, and logging live feature payloads.'
        },
        {
          id: 'ml-ch-5-2',
          title: 'Low-Latency Inference Optimization',
          durationSec: 750,
          summary:
            'Squeeze maximum throughput and minimum tail latency out of CPUs and GPUs using compiled runtimes, dynamic batching, and quantization.',
          keyPoints: [
            'Export models to ONNX Runtime or TensorRT for graph fusion, constant folding, and kernel auto-tuning.',
            'Use dynamic batching with a bounded wait window (e.g., 2 to 5 ms) to improve GPU utilization without breaching p99 latency.',
            'Apply INT8 or FP8 quantization (PTQ or QAT) to halve memory bandwidth and accelerate matrix multiplies.',
            'Separate CPU feature hydration from GPU inference pods so each tier autoscales on its own bottleneck metric.'
          ],
          transcript:
            'Serving a model at 10,000 QPS with a 30 ms p99 budget requires treating inference like a systems engineering problem. Decouple I/O-heavy feature lookups from compute-bound forward passes, compile graphs with TensorRT or ONNX, and use continuous or dynamic batching to keep accelerators saturated.'
        }
      ],
      keyTakeaways: [
        'Log live inference features to eliminate training-serving skew during retraining.',
        'Separate feature retrieval services from GPU inference workers for independent autoscaling.',
        'Combine graph compilation, quantization, and bounded dynamic batching to meet strict p99 SLAs.'
      ]
    },
    {
      id: 'ml-online-evaluation-drift',
      trackId: 'ml',
      moduleGroup: 'Large-Scale ML',
      order: 6,
      title: 'Online Evaluation & Drift Monitoring',
      durationLabel: '22 min',
      summary:
        'Validate candidate models safely with shadow traffic, interleaving, and A/B experiments, then detect data and concept drift before KPIs regress.',
      chapters: [
        {
          id: 'ml-ch-6-1',
          title: 'Shadow Deployments, Guardrails, and Online A/B Testing',
          durationSec: 660,
          summary:
            'Bridge the gap between offline metrics and real user impact using staged rollouts and statistically sound experiments.',
          keyPoints: [
            'Run shadow mode first to verify latency, error rates, and prediction distributions against live traffic with zero user impact.',
            'Randomize at the right unit (user_id, not request_id) to prevent carryover contamination and inconsistent UX.',
            'Track primary OEC (Overall Evaluation Criterion) alongside hard guardrail metrics like latency, crash rate, and unsubscribe rate.',
            'Check Sample Ratio Mismatch (SRM) via chi-square test before trusting any experiment readout.'
          ],
          transcript:
            'Offline AUC improvements frequently fail to move online revenue or retention because offline datasets cannot simulate user feedback loops or position bias. Always graduate models through shadow testing, canary ramps, and randomized A/B tests with automated SRM checks and guardrail kill switches.'
        },
        {
          id: 'ml-ch-6-2',
          title: 'Detecting Covariate Shift, Concept Drift, and Retraining Loops',
          durationSec: 660,
          summary:
            'Monitor input distributions, prediction calibration, and delayed ground-truth labels to trigger timely retraining.',
          keyPoints: [
            'Covariate shift occurs when P(X) changes (e.g., new device mix or broken upstream pipeline); detect it with PSI or KS tests.',
            'Concept drift occurs when P(Y|X) changes (e.g., new fraud patterns or seasonal preferences); detect it via rolling label slices.',
            'Monitor null rates, schema violations, and out-of-range feature spikes immediately since data bugs cause more incidents than gradual drift.',
            'Automate continuous retraining pipelines with offline regression gates before promoting fresh checkpoints.'
          ],
          transcript:
            'Models decay the moment they ship. Track three layers of health: upstream feature integrity (null rates, PSI), output distribution stability (mean score, calibration), and delayed ground-truth performance sliced by geography, platform, and user cohort.'
        }
      ],
      keyTakeaways: [
        'Validate every model launch with shadow mode, SRM checks, and guardrail metrics.',
        'Distinguish covariate shift P(X) from concept drift P(Y|X) when diagnosing production regressions.',
        'Gate automated retraining pipelines on offline quality and calibration checks before live promotion.'
      ]
    }
  ],
  designQuestions: [
    {
      id: 'ml-design-recommendation-engine',
      trackId: 'ml',
      title: 'Personalized Recommendation Engine',
      difficulty: 'Hard',
      category: 'Ranking & Retrieval',
      prompt:
        'Design a real-time personalized content recommendation system for a consumer media platform with 100M daily active users and a catalog of 50M items, serving ranked feeds within 120 ms p99.',
      clarifyingQuestions: [
        {
          question: 'What is the primary optimization objective: clicks, watch time, or long-term retention?',
          answer:
            'Multi-objective: maximize weighted engagement (completed views, likes, shares) while penalizing negative signals (hides, quick bounces) and preserving creator diversity.'
        },
        {
          question: 'How fresh must new items and user interactions be reflected in the feed?',
          answer:
            'Newly published items should become recommendable within 5 minutes, and a user session action (like or skip) should influence the next page load within seconds.'
        },
        {
          question: 'How do we handle cold-start users and brand-new items?',
          answer:
            'Use onboarding topic preferences and geo/trending popularity for new users, and content embeddings (text, audio, visual) plus exploration traffic for new items.'
        }
      ],
      capacityEstimates: [
        '100M DAU x 20 feed requests/day = 2B requests/day (~23,000 QPS average, ~70,000 QPS peak).',
        'Candidate funnel: 50M catalog -> 1,000 retrieved candidates -> 200 scored by heavy ranker -> top 20 returned.',
        'User & item embedding storage: 150M entities x 128 dims x 2 bytes (FP16) = ~38.4 GB, easily fitting in distributed RAM/ANN shards.',
        'Engagement event stream: ~200,000 events/sec at peak into Kafka for real-time feature updates and training log generation.'
      ],
      apiEndpoints: [
        'POST /v1/feed/recommend { userId, sessionId, context: { device, locale, surface }, pageSize, cursor } -> { items: [{ itemId, score, reason }], nextCursor }',
        'POST /v1/events/interaction { userId, itemId, eventType, dwellMs, position, requestId, timestamp } -> 202 Accepted',
        'POST /v1/catalog/index { itemId, metadata, contentEmbedding } -> 200 OK'
      ],
      dataModel: [
        'UserProfileStore (Online KV): user_id -> { recent_item_ids[50], topic_affinities, short_term_embedding, locale }',
        'ItemFeatureStore (Online KV): item_id -> { creator_id, category, age_hours, ctr_1h, completion_rate_24h, content_embedding }',
        'ANNVectorIndex (Sharded HNSW / IVF-PQ): item_id -> 128-d normalized two-tower item embedding',
        'TrainingLog (Iceberg / Parquet): { request_id, user_id, item_id, logged_features_blob, position, label_click, label_complete, timestamp }'
      ],
      architectureDiagram: {
        title: 'Multi-Stage Recommendation Architecture',
        nodes: [
          { id: 'client', label: 'Mobile / Web', sublabel: '70k peak QPS', x: 40, y: 140, kind: 'client' },
          { id: 'gateway', label: 'Feed Orchestrator', sublabel: '120ms p99 SLA', x: 185, y: 140, kind: 'gateway' },
          { id: 'retrieval', label: 'Candidate Retrieval', sublabel: 'Two-Tower ANN', x: 350, y: 55, kind: 'service' },
          { id: 'fstore', label: 'Online Feature Store', sublabel: 'Redis / Scylla', x: 350, y: 235, kind: 'cache' },
          { id: 'ranker', label: 'Heavy Ranker', sublabel: 'DeepFM / DLRM GPU', x: 515, y: 140, kind: 'service' },
          { id: 'kafka', label: 'Event Bus', sublabel: 'Kafka + Flink', x: 640, y: 235, kind: 'queue' },
          { id: 'lake', label: 'Feature & Training Lake', sublabel: 'Iceberg + PyTorch', x: 640, y: 55, kind: 'database' }
        ],
        edges: [
          { from: 'client', to: 'gateway', label: 'Get feed' },
          { from: 'gateway', to: 'retrieval', label: 'Top 1k' },
          { from: 'gateway', to: 'fstore', label: 'Hydrate' },
          { from: 'retrieval', to: 'ranker', label: 'Candidates' },
          { from: 'fstore', to: 'ranker', label: 'Features' },
          { from: 'ranker', to: 'gateway', label: 'Re-ranked 20' },
          { from: 'gateway', to: 'kafka', label: 'Impressions' },
          { from: 'kafka', to: 'fstore', label: 'Real-time agg' },
          { from: 'kafka', to: 'lake', label: 'Training logs' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'ml-des-1-ch1',
          title: 'Multi-Stage Funnel: Retrieval, Pre-Ranking, Ranking, Re-Ranking',
          durationSec: 540,
          summary:
            'Explain why scoring 50M items directly is infeasible and how a four-stage funnel balances recall, accuracy, and latency.',
          keyPoints: [
            'Combine multiple candidate generators in parallel: Two-Tower ANN, collaborative filtering, creator subscriptions, and fresh/trending pools.',
            'Apply lightweight filtering (already seen, blocked creators, policy violations) before heavy feature hydration.',
            'Use a multi-task deep ranker (MMoE or PLE) to jointly predict P(click), P(complete), P(share), and P(hide).',
            'Apply deterministic or DPP re-ranking at the end to enforce creator diversity, freshness slots, and ad pacing.'
          ],
          transcript:
            'A single model cannot score 50 million candidates in 120 milliseconds. Instead, we narrow the funnel progressively: fast two-tower ANN retrieval fetches 1,000 candidates in 15 ms, feature hydration fetches dense user and item features in 15 ms, a GPU multi-task ranker scores 200 items in 35 ms, and a re-ranker balances diversity and freshness in 10 ms.'
        },
        {
          id: 'ml-des-1-ch2',
          title: 'Training Pipeline, Position Bias, and Real-Time Loops',
          durationSec: 540,
          summary:
            'Design the offline training pipeline, mitigate feedback bias, and keep representations fresh.',
          keyPoints: [
            'Log exact serving features alongside request_id and impression position to prevent training-serving skew.',
            'Model position bias explicitly with a shallow position tower during training that is zeroed out at inference time.',
            'Use in-batch negatives with popularity sampling correction (logQ correction) when training the two-tower retrieval model.',
            'Update lightweight session embeddings via Flink streaming while retraining the full ranker daily on sliding windows.'
          ],
          transcript:
            'Users click slot 1 far more often than slot 10 regardless of quality. Adding a position feature during training and fixing it to a neutral baseline during inference decouples true relevance from presentation bias. Meanwhile, streaming user-interaction counters into Redis ensures that skipping three sports videos immediately shifts the next page.'
        }
      ],
      tradeoffs: [
        'Two-Tower ANN retrieval scales to tens of millions of items in milliseconds, but lacks fine-grained cross-feature interactions until the heavy ranking stage.',
        'Aggressive exploitation of short-term clicks maximizes immediate CTR but harms long-term retention via filter bubbles; reserve 5% to 10% capacity for exploration.',
        'Online learning updates weights continuously for freshness, but raises rollback and stability risks compared to frequent mini-batch retraining with offline gates.'
      ]
    },
    {
      id: 'ml-design-fraud-detection',
      trackId: 'ml',
      title: 'Real-Time Payment Fraud Detection',
      difficulty: 'Hard',
      category: 'Real-Time Risk & Anomaly',
      prompt:
        'Design a real-time card and wallet payment fraud detection system that scores 15,000 transactions per second at peak and returns allow, step-up challenge, or block decisions within 50 ms p99.',
      clarifyingQuestions: [
        {
          question: 'What is the relative cost of a false positive (blocking a legitimate buyer) versus a false negative (missed fraud)?',
          answer:
            'False positives cause severe merchant churn and lost sales; we target false positive rates below 0.2% while catching at least 85% of fraudulent dollar volume, using 3DS step-up challenges for medium-risk cases.'
        },
        {
          question: 'How delayed are ground-truth fraud labels?',
          answer:
            'Chargebacks arrive 15 to 90 days after the transaction, while customer-reported disputes and manual analyst reviews arrive within hours to days.'
        },
        {
          question: 'What happens if the ML scoring service times out or degrades?',
          answer:
            'Fail gracefully to a deterministic rules engine and velocity circuit breakers so legitimate commerce never halts.'
        }
      ],
      capacityEstimates: [
        'Peak throughput: 15,000 TPS (~1.3B transactions/day if sustained, ~300M/day average).',
        'End-to-end latency budget: 50 ms p99 (5 ms network, 12 ms streaming feature lookup, 15 ms model inference, 8 ms rules/policy, 10 ms buffer).',
        'Streaming state for sliding windows (1m, 10m, 1h, 24h) across 200M active cards/devices: ~80 GB in Redis/Aerospike cluster with replication.',
        'Model size: ensemble of LightGBM + compact neural graph embedding model (< 50 MB in RAM per worker).'
      ],
      apiEndpoints: [
        'POST /v1/risk/score { txId, cardHash, userId, merchantId, amountCents, currency, deviceFp, ip, geo } -> { decision: ALLOW|CHALLENGE|BLOCK, riskScore, reasonCodes, modelVersion }',
        'POST /v1/risk/feedback { txId, label: FRAUD|LEGIT, source: CHARGEBACK|ANALYST|USER, reportedAt } -> 202 Accepted'
      ],
      dataModel: [
        'VelocityState (Redis/Aerospike): key=(card_hash|device_fp|ip) -> { tx_count_5m, amount_sum_1h, distinct_merchants_24h, last_geo_ts }',
        'EntityGraphFeatures (Online KV): entity_id -> { connected_fraud_nodes_2hop, shared_device_accounts, merchant_chargeback_rate_30d }',
        'DecisionLedger (Append-Only DB + Lake): { tx_id, feature_snapshot, model_score, rule_hits, final_decision, timestamp }',
        'LabelStore (Warehouse): { tx_id, final_label, label_maturity_days, dollar_loss }'
      ],
      architectureDiagram: {
        title: 'Low-Latency Fraud Scoring Pipeline',
        nodes: [
          { id: 'checkout', label: 'Payment Gateway', sublabel: '15k peak TPS', x: 40, y: 140, kind: 'client' },
          { id: 'riskgw', label: 'Risk Decision API', sublabel: '50ms p99 SLA', x: 195, y: 140, kind: 'gateway' },
          { id: 'vel', label: 'Velocity & Graph KV', sublabel: 'Aerospike / Redis', x: 365, y: 55, kind: 'cache' },
          { id: 'scorer', label: 'ML Ensemble + Rules', sublabel: 'ONNX GBDT + Policy', x: 365, y: 225, kind: 'service' },
          { id: 'stream', label: 'Flink Feature Stream', sublabel: 'Sliding Windows', x: 525, y: 55, kind: 'queue' },
          { id: 'audit', label: 'Decision & Label Lake', sublabel: 'Delayed Chargebacks', x: 640, y: 140, kind: 'database' },
          { id: 'review', label: 'Analyst Review Queue', sublabel: 'High-Value Cases', x: 525, y: 245, kind: 'service' }
        ],
        edges: [
          { from: 'checkout', to: 'riskgw', label: 'Authorize' },
          { from: 'riskgw', to: 'vel', label: 'Lookup <12ms' },
          { from: 'riskgw', to: 'scorer', label: 'Score <15ms' },
          { from: 'vel', to: 'scorer', label: 'Features' },
          { from: 'riskgw', to: 'stream', label: 'Async tx event' },
          { from: 'stream', to: 'vel', label: 'Update counters' },
          { from: 'scorer', to: 'audit', label: 'Log snapshot' },
          { from: 'scorer', to: 'review', label: 'Flagged cases' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'ml-des-2-ch1',
          title: 'Real-Time Velocity Features and Hybrid ML + Rules Engine',
          durationSec: 540,
          summary:
            'Combine sub-second Flink aggregations, GBDT models, and an agile rules layer to catch fast-moving fraud rings.',
          keyPoints: [
            'Velocity features (cards per device in 10 minutes, impossible travel speed, rapid micro-authorizations) provide the strongest immediate fraud signals.',
            'Use GBDT (LightGBM/XGBoost) compiled to native C++ or ONNX for deterministic single-digit millisecond CPU inference.',
            'Layer a hot-reloadable rules engine on top of ML scores to block novel zero-day attack patterns in minutes without waiting for model retraining.',
            'Compute explainable reason codes (SHAP top contributors) for analyst tooling and regulatory compliance.'
          ],
          transcript:
            'Fraudsters adapt in hours, not quarters. While our LightGBM ensemble captures complex nonlinear patterns across 150 features in under 10 milliseconds, pairing it with a hot-reloadable policy engine lets risk analysts respond to a sudden BIN attack immediately while the next model iteration trains.'
        },
        {
          id: 'ml-des-2-ch2',
          title: 'Handling Delayed Labels, Selection Bias, and Adversarial Drift',
          durationSec: 540,
          summary:
            'Avoid censoring bias from blocked transactions and handle 30-to-90 day chargeback maturity windows.',
          keyPoints: [
            'Because blocked transactions never generate chargebacks, train with inverse propensity weighting or route a small, bounded exploration slice to step-up verification.',
            'Separate mature training windows (older than 45 days for reliable negatives) from fresh confirmed-fraud positives.',
            'Weight training samples by transaction dollar value or expected net loss rather than uniform transaction counts.',
            'Monitor precision/recall across card issuers, geographies, and BIN ranges to catch targeted adversarial shifts.'
          ],
          transcript:
            'Delayed labels create two traps: treating yesterday unconfirmed transactions as clean negatives poisons the model, and ignoring blocked transactions causes selection bias. Mature negative windows, fast analyst labels, and dollar-weighted loss functions keep the classifier aligned with actual financial loss.'
        }
      ],
      tradeoffs: [
        'CPU-based GBDT inference guarantees low tail latency and simple scaling compared to GPU deep models, though graph neural networks add lift for organized rings when computed asynchronously.',
        'Lowering block thresholds catches more fraud but increases customer friction; adding a 3DS challenge middle tier absorbs uncertainty.',
        'Waiting 60 days for full chargeback maturity yields cleaner labels but slows adaptation to new attack vectors; combine mature negatives with fresh confirmed positives.'
      ]
    },
    {
      id: 'ml-design-semantic-search',
      trackId: 'ml',
      title: 'Enterprise Semantic Search & Ranking',
      difficulty: 'Very Hard',
      category: 'NLP & Information Retrieval',
      prompt:
        'Design a multi-tenant enterprise search platform indexing 500M documents (docs, tickets, wikis, PDFs) supporting hybrid lexical + semantic search with strict document-level access control (ACLs) under 200 ms p99.',
      clarifyingQuestions: [
        {
          question: 'How strict are permission checks and how quickly must ACL revocations take effect?',
          answer:
            'Zero leakage is mandatory: revoked permissions must take effect within seconds, never showing snippets or titles of unauthorized documents.'
        },
        {
          question: 'Why not rely solely on dense vector search?',
          answer:
            'Enterprise users frequently search exact error codes, SKUs, acronyms, and internal project names where BM25 lexical matching outperforms dense embeddings.'
        },
        {
          question: 'Are documents chunked or indexed whole?',
          answer:
            'Long PDFs and wikis are split into overlapping semantic chunks (256 to 512 tokens) with parent-document metadata so retrieval matches specific passages.'
        }
      ],
      capacityEstimates: [
        '500M documents x average 4 chunks/doc = 2B searchable chunks across multi-tenant shards.',
        'Vector storage: 2B chunks x 768 dims x 1 byte (int8 scalar quantization) = ~1.5 TB RAM/NVMe across ~60 search nodes.',
        'Query load: 5,000 QPS peak across tenants; p99 budget 200 ms (20 ms query embedding, 60 ms hybrid retrieval + ACL filter, 80 ms cross-encoder rerank, 40 ms overhead).',
        'Ingestion rate: 2,000 doc updates/sec with incremental chunk diffing to avoid re-embedding unchanged passages.'
      ],
      apiEndpoints: [
        'POST /v1/search { tenantId, principalGroups[], query, filters, topK } -> { results: [{ docId, chunkId, snippet, score, url }], facets }',
        'PUT /v1/index/document { tenantId, docId, content, aclPrincipals[], updatedAt } -> 202 Accepted',
        'PATCH /v1/index/acl { tenantId, docId, aclPrincipals[] } -> 200 OK'
      ],
      dataModel: [
        'InvertedIndex (BM25 / Lucene): term -> postings list of (chunk_id, tf, positions) partitioned by tenant_id',
        'VectorIndex (HNSW + SQ8/PQ): chunk_id -> 768-d quantized embedding + tenant_id + acl_bitmap',
        'ACLPolicyStore (Low-Latency KV): (tenant_id, user_id) -> expanded transitive group IDs cached with short TTL',
        'DocumentMetadataStore: doc_id -> { title, author, source_system, updated_at, authority_score }'
      ],
      architectureDiagram: {
        title: 'Hybrid Enterprise Semantic Search',
        nodes: [
          { id: 'app', label: 'Search UI / API', sublabel: '5k peak QPS', x: 40, y: 140, kind: 'client' },
          { id: 'qorch', label: 'Query Orchestrator', sublabel: 'ACL + Query Rewrite', x: 185, y: 140, kind: 'gateway' },
          { id: 'embed', label: 'Query Encoder', sublabel: 'Bi-Encoder ONNX', x: 345, y: 50, kind: 'service' },
          { id: 'bm25', label: 'Lexical Index', sublabel: 'BM25 + Pre-Filter', x: 345, y: 145, kind: 'database' },
          { id: 'vec', label: 'Vector Index', sublabel: 'HNSW SQ8 + ACL', x: 345, y: 245, kind: 'database' },
          { id: 'rerank', label: 'Cross-Encoder Reranker', sublabel: 'RRF + Top-50 GPU', x: 520, y: 145, kind: 'service' },
          { id: 'ingest', label: 'Ingestion & Chunking', sublabel: 'Kafka + Embedder', x: 640, y: 245, kind: 'queue' }
        ],
        edges: [
          { from: 'app', to: 'qorch', label: 'Query + Token' },
          { from: 'qorch', to: 'embed', label: 'Encode query' },
          { from: 'qorch', to: 'bm25', label: 'Lexical top 100' },
          { from: 'embed', to: 'vec', label: 'ANN top 100' },
          { from: 'bm25', to: 'rerank', label: 'BM25 hits' },
          { from: 'vec', to: 'rerank', label: 'Dense hits' },
          { from: 'rerank', to: 'qorch', label: 'Final top 10' },
          { from: 'ingest', to: 'bm25', label: 'Index text' },
          { from: 'ingest', to: 'vec', label: 'Upsert vectors' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'ml-des-3-ch1',
          title: 'Hybrid Retrieval, Reciprocal Rank Fusion, and Cross-Encoder Reranking',
          durationSec: 540,
          summary:
            'Combine BM25 exact matching with dense bi-encoder recall, fuse results cleanly, and apply a high-precision reranker.',
          keyPoints: [
            'Run BM25 lexical search and dense HNSW vector search in parallel to capture both exact identifiers and conceptual paraphrases.',
            'Merge candidate lists using Reciprocal Rank Fusion (RRF) so raw BM25 scores and cosine similarities do not need fragile scale calibration.',
            'Pass the top 50 fused passages through a cross-encoder reranker that jointly attends over query and chunk tokens.',
            'Incorporate freshness decay and document authority signals into the final business ranking layer.'
          ],
          transcript:
            'Dense embeddings excel at semantic intent like "how to reset VPN token" matching "two-factor remote access guide", while BM25 catches exact strings like "ERR_TLS_CERT_ALTNAME". Running both in parallel, fusing with RRF, and reranking the top 50 passages with a distilled cross-encoder delivers major NDCG@10 gains within 200 milliseconds.'
        },
        {
          id: 'ml-des-3-ch2',
          title: 'Strict Pre-Filtered ACL Enforcement and Tenant Isolation',
          durationSec: 540,
          summary:
            'Prevent unauthorized data exposure without destroying ANN recall when users only have access to a small subset of documents.',
          keyPoints: [
            'Partition large enterprise tenants into dedicated shards or collections for blast-radius isolation and cache locality.',
            'Apply ACL filters inside HNSW graph traversal (filtered ANN) rather than post-filtering top-K, which can return zero results for restrictive users.',
            'Perform a final live permission verification against the authoritative ACL cache before returning snippets.',
            'Decouple ACL metadata updates from vector re-indexing so permission revocations propagate in seconds without recomputing embeddings.'
          ],
          transcript:
            'Post-filtering ANN results fails catastrophically when a user can only read 1% of a tenant corpus: all top 100 vector hits get discarded. Using bitset pre-filtering during HNSW traversal plus an authoritative ACL check before response serialization guarantees both high recall and zero unauthorized leakage.'
        }
      ],
      tradeoffs: [
        'Scalar quantization (INT8) or binary quantization cuts RAM costs by 4x to 32x with minimal recall loss when paired with oversampling and cross-encoder reranking.',
        'Larger chunks preserve context for RAG/search answers, whereas smaller chunks yield sharper embedding similarity; hierarchical parent-child chunking balances both.',
        'Cross-encoder reranking significantly boosts NDCG@10 but adds 50 to 80 ms of GPU latency; make it adaptive or skip on high-confidence navigational queries.'
      ]
    }
  ],
  glossary: [
    {
      id: 'ml-gloss-1',
      term: 'Data Leakage',
      category: 'Fundamentals',
      definition: 'Inclusion of information during model training that would not be available at prediction time, causing artificially inflated offline metrics and poor production generalization.',
      example: 'Fitting a StandardScaler across the full dataset before splitting into train and validation sets.'
    },
    {
      id: 'ml-gloss-2',
      term: 'Training-Serving Skew',
      category: 'MLOps',
      definition: 'Discrepancy between feature values or distributions generated in the offline training pipeline versus the online production serving path.',
      example: 'Computing 7-day user spend via batch SQL offline while approximating it with a different window in online Go code.'
    },
    {
      id: 'ml-gloss-3',
      term: 'Calibration',
      category: 'Evaluation',
      definition: 'The degree to which a classifier predicted probabilities match observed empirical frequencies.',
      example: 'Among all predictions scored at 0.20 probability of fraud, roughly 20% actually turn out to be fraudulent.'
    },
    {
      id: 'ml-gloss-4',
      term: 'Covariate Shift',
      category: 'Monitoring',
      definition: 'A change in the input feature distribution P(X) between training and serving while the underlying relationship P(Y|X) remains unchanged.',
      example: 'A sudden surge of mobile web traffic shifting device and latency feature distributions.'
    },
    {
      id: 'ml-gloss-5',
      term: 'Concept Drift',
      category: 'Monitoring',
      definition: 'A change in the conditional relationship P(Y|X) over time as user behavior or adversarial tactics evolve.',
      example: 'Fraudsters adopting new transaction patterns that previously indicated legitimate purchases.'
    },
    {
      id: 'ml-gloss-6',
      term: 'KV Cache',
      category: 'Transformers',
      definition: 'In-memory storage of previously computed Key and Value attention tensors during autoregressive decoding to avoid redundant matrix multiplications.',
      example: 'Caching past token K/V tensors reduces per-token generation complexity from O(N^2) to O(N).'
    },
    {
      id: 'ml-gloss-7',
      term: 'FSDP / ZeRO',
      category: 'Distributed Training',
      definition: 'Fully Sharded Data Parallelism strategies that partition model parameters, gradients, and optimizer states across GPUs instead of replicating them.',
      example: 'Training a 70B model across 64 GPUs by sharding AdamW optimizer states across every rank.'
    },
    {
      id: 'ml-gloss-8',
      term: 'BF16 (BFloat16)',
      category: 'Distributed Training',
      definition: 'A 16-bit floating-point format with the same 8-bit exponent range as FP32 and a 7-bit mantissa, preventing overflow during deep learning training.',
      example: 'Running transformer forward and backward passes in BF16 without needing dynamic loss scaling.'
    },
    {
      id: 'ml-gloss-9',
      term: 'Two-Tower Architecture',
      category: 'Retrieval',
      definition: 'A neural retrieval pattern that encodes queries/users and items independently into a shared vector space for fast Approximate Nearest Neighbor search.',
      example: 'Precomputing 50M item vectors offline and retrieving top 1,000 matches via HNSW at query time.'
    },
    {
      id: 'ml-gloss-10',
      term: 'Reciprocal Rank Fusion (RRF)',
      category: 'Search',
      definition: 'A rank-aggregation method that combines multiple ranked lists using 1 / (k + rank) without requiring score normalization across systems.',
      example: 'Merging BM25 lexical search hits with dense vector search hits before reranking.'
    },
    {
      id: 'ml-gloss-11',
      term: 'Sample Ratio Mismatch (SRM)',
      category: 'Experimentation',
      definition: 'A statistically significant deviation between expected and observed traffic split proportions in an A/B test, signaling instrumentation or assignment bugs.',
      example: 'A 50/50 split observing 50.8% control and 49.2% treatment across 1M users.'
    },
    {
      id: 'ml-gloss-12',
      term: 'Population Stability Index (PSI)',
      category: 'Monitoring',
      definition: 'A binned divergence metric measuring how much a feature or score distribution has shifted relative to a reference baseline.',
      example: 'Triggering a drift alert when a key model input exceeds PSI > 0.25 compared to the training distribution.'
    }
  ],
  quiz: [
    {
      id: 'ml-quiz-1',
      prompt: 'Which practice directly prevents preprocessing data leakage during cross-validation?',
      options: [
        'Computing mean and standard deviation on the entire dataset before splitting',
        'Fitting scalers and target encoders exclusively inside each training fold',
        'Using random 80/20 splits on time-series event logs',
        'Oversampling the minority class before creating train and test splits'
      ],
      correctIndex: 1,
      explanation: 'Any statistic learned from data (scaling, imputation, target encoding, or resampling) must be fit only on the training fold so validation samples remain unseen.',
      topic: 'Feature Engineering & Leakage'
    },
    {
      id: 'ml-quiz-2',
      prompt: 'Why is BF16 generally preferred over FP16 for large-scale transformer training on modern GPUs?',
      options: [
        'BF16 has higher mantissa precision than FP32',
        'BF16 uses 8 bits per parameter instead of 16',
        'BF16 retains FP32 dynamic exponent range, avoiding overflow and loss-scaling instability',
        'BF16 eliminates the need for optimizer states'
      ],
      correctIndex: 2,
      explanation: 'BF16 keeps 8 exponent bits like FP32, preventing gradient overflow and underflow without the fragile dynamic loss scaling required by FP16.',
      topic: 'Distributed Training'
    },
    {
      id: 'ml-quiz-3',
      prompt: 'In an imbalanced fraud dataset with a 0.1% positive rate, which offline metric best reflects classifier ranking quality?',
      options: [
        'Classification accuracy',
        'Precision-Recall AUC (PR-AUC)',
        'Mean Absolute Error',
        'R-squared'
      ],
      correctIndex: 1,
      explanation: 'Accuracy is trivially 99.9% by predicting all negatives; PR-AUC focuses directly on precision and recall of the rare positive class.',
      topic: 'Supervised Learning'
    },
    {
      id: 'ml-quiz-4',
      prompt: 'What is the primary bottleneck during autoregressive token-by-token decoding of a large transformer?',
      options: [
        'Reading model weights and the KV cache from GPU HBM memory bandwidth',
        'Tokenizer regex parsing on CPU',
        'Computing the initial prompt embedding matrix',
        'Disk I/O during weight checkpointing'
      ],
      correctIndex: 0,
      explanation: 'Generating one token at a time has low arithmetic intensity, making decoding memory-bandwidth-bound as the GPU streams weights and KV-cache tensors from HBM.',
      topic: 'Neural Networks & Attention'
    },
    {
      id: 'ml-quiz-5',
      prompt: 'Why does Tensor Parallelism typically stay within a single multi-GPU node rather than spanning across datacenter racks?',
      options: [
        'PyTorch does not support cross-node TCP sockets',
        'It requires synchronous AllReduce communication inside every transformer layer, demanding ultra-high NVLink bandwidth',
        'Tensor Parallelism only works on CPUs',
        'It duplicates optimizer states across nodes'
      ],
      correctIndex: 1,
      explanation: 'Tensor Parallelism communicates activations on every layer forward and backward pass, so it relies on intra-node NVLink rather than slower inter-node networking.',
      topic: 'Distributed Training'
    },
    {
      id: 'ml-quiz-6',
      prompt: 'How do production ML teams most reliably eliminate training-serving skew for online features?',
      options: [
        'Retrain models only once per year',
        'Log the exact online feature vector computed at inference time and use those logged payloads for training',
        'Remove all rolling window features from the model',
        'Run offline Spark jobs synchronously on the inference path'
      ],
      correctIndex: 1,
      explanation: 'Logging live inference feature snapshots guarantees that training sees the exact same values and semantics produced by the online serving stack.',
      topic: 'Feature Stores & Serving'
    },
    {
      id: 'ml-quiz-7',
      prompt: 'Why is Reciprocal Rank Fusion (RRF) widely used in hybrid BM25 + dense vector search?',
      options: [
        'It encrypts document ACLs inside vector embeddings',
        'It fuses ranked lists using rank positions, avoiding brittle calibration between incompatible score scales',
        'It replaces the need for an inverted index',
        'It guarantees 100% recall without HNSW traversal'
      ],
      correctIndex: 1,
      explanation: 'BM25 scores are unbounded while cosine similarities lie in [-1, 1]; RRF merges both lists smoothly using reciprocal rank positions.',
      topic: 'Semantic Search'
    },
    {
      id: 'ml-quiz-8',
      prompt: 'You run a 50/50 A/B test for a new ranker, and the SRM check fails with p < 0.0001. What should you do first?',
      options: [
        'Ship the winning variant immediately because p < 0.0001 proves significance',
        'Stop trusting the experiment metrics and debug traffic assignment, bot filtering, or logging bias',
        'Extend the test by two more weeks to average out the mismatch',
        'Switch the randomization unit from user_id to request_id'
      ],
      correctIndex: 1,
      explanation: 'A Sample Ratio Mismatch indicates broken randomization, differential crashes, or logging loss, which invalidates any causal conclusion from the experiment.',
      topic: 'Online Evaluation'
    }
  ]
};
