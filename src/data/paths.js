// Learning paths: short routes through the course for readers with one goal in mind.
// Each step is a lesson id (the file name without .md), in reading order.
export const paths = [
  {
    key: 'understand',
    title: 'I want to understand what AI is',
    who: 'For anyone curious. No maths and no code needed.',
    steps: ['01-basics-of-ai', 'ai-02-ai-ml-deep-learning-genai', 'ai-03-data-and-learning', 'ai-05-neural-networks', 'ai-07-generative-ai-and-llms', 'ai-08-limits-and-responsible-ai', 'gen-01-what-generative-models-do'],
  },
  {
    key: 'use-llms',
    title: 'I want to build with language models',
    who: 'For people who can write a little Python and want a working assistant quickly.',
    steps: ['ai-07-generative-ai-and-llms', 'llm-02-tokens-and-tokenizers', 'llm-06-prompting', 'llm-07-retrieval-augmented-generation', 'llm-08-tool-use', 'llm-09-ai-agents', 'llm-16-guardrails-and-safety', 'llm-10-evaluating-and-shipping', 'llm-18-project-document-assistant', 'ops-04-llm-apps-in-production'],
  },
  {
    key: 'ml-engineer',
    title: 'I want to become a machine learning practitioner',
    who: 'The core route through data, models and evaluation. Assumes Python basics.',
    steps: ['python-33-cleaning-messy-data', 'python-34-exploring-a-dataset', 'ml-02-what-a-model-is', 'ml-03-linear-regression', 'ml-04-classification', 'ml-05-decision-trees-and-forests', 'ml-08-validation-and-cross-validation', 'ml-09-measuring-a-model', 'ml-10-features-and-feature-engineering', 'ml-11-first-end-to-end-project', 'ml-12-gradient-boosting', 'ml-13-hyperparameter-tuning', 'ml-14-imbalanced-data', 'ml-16-explaining-models', 'ops-01-from-notebook-to-product', 'ops-03-monitoring-and-drift'],
  },
  {
    key: 'deep-learning',
    title: 'I want to understand neural networks properly',
    who: 'From one neuron to transformers, building everything by hand first.',
    steps: ['maths-chapter-02', 'maths-chapter-03', 'maths-chapter-07', 'dl-02-the-artificial-neuron', 'dl-03-layers-and-the-forward-pass', 'dl-04-activation-functions', 'dl-05-loss-and-gradient-descent', 'dl-06-backpropagation', 'dl-07-training-in-practice', 'dl-10-optimisers', 'dl-11-initialisation-and-normalisation', 'dl-08-convolutional-networks', 'dl-09-sequences-rnns-to-transformers', 'dl-14-pytorch-basics', 'dl-15-project-digit-classifier'],
  },
  {
    key: 'generative',
    title: 'I want to know how image generators work',
    who: 'The ideas behind text-to-image tools, in the order they build on each other.',
    steps: ['ai-05-neural-networks', 'llm-03-embeddings', 'dl-13-autoencoders', 'gen-01-what-generative-models-do', 'gen-02-variational-autoencoders', 'gen-03-gans', 'gen-04-diffusion-models', 'llm-17-multimodal-models', 'gen-05-text-to-image-and-beyond'],
  },
  {
    key: 'agents-and-rl',
    title: 'I want to understand agents and learning by reward',
    who: 'How systems learn to act: from a simple bandit to agents with tools.',
    steps: ['ai-04-three-ways-to-learn', 'rl-01-what-reinforcement-learning-is', 'rl-02-values-and-q-learning', 'rl-03-deep-rl-and-policy-gradients', 'rl-04-rl-in-the-real-world', 'llm-08-tool-use', 'llm-09-ai-agents', 'llm-14-multi-agent-systems', 'llm-15-model-context-protocol'],
  },
  {
    key: 'rag',
    title: 'I want to build an assistant that answers from my documents',
    who: 'The whole RAG stage in order: from the idea to vector databases, better retrieval and a working project.',
    steps: ['llm-07-retrieval-augmented-generation', 'rag-06-preparing-documents-chunking-and-embeddings', 'rag-01-why-rag-needs-a-vector-database', 'llm-13-vector-databases', 'rag-02-inside-the-index-hnsw-and-compression', 'rag-03-filters-hybrid-search-and-reranking', 'rag-04-vector-databases-compared', 'rag-05-advanced-rag-and-evaluation', 'llm-18-project-document-assistant'],
  },
  {
    key: 'mcp',
    title: 'I want to connect AI to tools and data with MCP',
    who: 'Start with how a model uses a tool, then the whole MCP stage: messages, tools, transports, security and a server of your own.',
    steps: ['llm-08-tool-use', 'llm-15-model-context-protocol', 'mcp-02-messages-versions-and-discovery', 'mcp-03-tools-in-depth', 'mcp-04-resources-and-prompts', 'mcp-05-transports-stdio-and-http', 'mcp-06-asking-the-user-mid-call', 'mcp-07-security-and-authorization', 'mcp-08-building-a-server-with-the-sdk', 'mcp-09-project-a-knowledge-server'],
  },
];
