// How the course is organised: eleven stages, each split into sections.
// A lesson belongs to the section that lists its file name (without .md).
// The order of `lessons` inside a section is the reading order.
// Interactive courses (Labs) are listed by their key from labs.js.

export const curriculum = [
  {
    number: 1,
    short: 'AI basics',
    outcomes: [
      'Explain what AI is and how it differs from ordinary software',
      'Tell AI, machine learning, deep learning and generative AI apart',
      'Describe how a model learns from data and how we check it',
      'Spot the main risks and use AI tools sensibly',
      'Explain in plain words how embeddings, retrieval and agents work',
    ],
    sections: [
      { title: 'The big picture', lessons: ['01-basics-of-ai', 'ai-02-ai-ml-deep-learning-genai', 'ai-14-a-short-history-of-ai'] },
      { title: 'How machines learn', lessons: ['ai-10-how-a-computer-sees-data', 'ai-03-data-and-learning', 'ai-11-a-model-by-hand', 'ai-04-three-ways-to-learn', 'ai-05-neural-networks', 'ai-06-training-testing-overfitting'] },
      { title: "Today's AI", lessons: ['ai-07-generative-ai-and-llms', 'ai-15-the-ai-landscape-today', 'ai-08-limits-and-responsible-ai'] },
      { title: 'Using AI well', lessons: ['ai-12-using-ai-tools-well', 'ai-13-how-to-judge-an-ai-claim', 'ai-16-ai-at-work'] },
      { title: "Inside today's AI products", lessons: ['ai-17-ai-in-everyday-life', 'ai-18-embeddings-in-plain-words', 'ai-19-answering-from-your-documents', 'ai-20-from-chatbots-to-agents', 'ai-21-three-ways-to-adapt-a-model', 'ai-22-pictures-voice-and-video'] },
      { title: 'Choosing and thinking clearly', lessons: ['ai-23-choosing-an-ai-tool', 'ai-24-agi-hype-and-myths'] },
      { title: 'Review', lessons: ['ai-09-key-terms-cheat-sheet'] },
    ],
    courses: [],
    practice: [{ label: 'See how text becomes tokens', href: '/practice/tokenizer/' }],
  },
  {
    number: 2,
    short: 'Python',
    outcomes: [
      'Write and run Python programs with confidence',
      'Use lists, dictionaries, functions and classes to organise code',
      'Read and write files, CSV and JSON, and talk to databases and web APIs',
      'Analyse data with NumPy and pandas, and test your code',
    ],
    sections: [
      { title: 'Getting started', lessons: ['python-00-start-here', 'python-01-what-programming-is-and-why-python', 'python-02-setting-up', 'python-03-your-first-programs'] },
      { title: 'The basics', lessons: ['python-04-variables-and-data-types', 'python-05-numbers-and-operators', 'python-06-strings-in-depth', 'python-07-making-decisions', 'python-08-loops'] },
      { title: 'Data structures and functions', lessons: ['python-09-lists-and-tuples', 'python-10-dictionaries-and-sets', 'python-11-functions', 'python-12-more-on-functions'] },
      { title: 'Writing solid programs', lessons: ['python-13-errors-and-exceptions', 'python-14-working-with-files-and-paths', 'python-15-modules-packages-pip-and-virtual-environments', 'python-16-comprehensions-iterators-and-generators'] },
      { title: 'Objects and classes', lessons: ['python-17-object-oriented-programming-i', 'python-18-object-oriented-programming-ii'] },
      { title: 'Working with real data', lessons: ['python-19-working-with-data', 'python-20-regular-expressions-and-text-processing', 'python-21-a-tour-of-the-standard-library'] },
      { title: 'Advanced Python', lessons: ['python-22-decorators-and-context-managers', 'python-23-type-hints-and-code-quality', 'python-24-testing-your-code-with-pytest', 'python-25-concurrency'] },
      { title: 'Python at work', lessons: ['python-26-python-and-databases', 'python-27-talking-to-the-web', 'python-28-data-analysis-with-numpy-pandas-and-matplotlib', 'python-29-automation-and-scripting-for-everyday-operations', 'python-30-packaging-performance-and-professional-habits'] },
      { title: 'Finish line', lessons: ['python-31-capstone-project', 'python-32-where-to-go-next-and-a-python-cheat-sheet'] },
      { title: 'Data skills', lessons: ['python-33-cleaning-messy-data', 'python-34-exploring-a-dataset'] },
    ],
    courses: [],
    practice: [{ label: 'This week\'s Python challenge', href: '/practice/challenge/' }],
  },
  {
    number: 3,
    short: 'Maths',
    outcomes: [
      'Work with vectors and matrices, the language of data',
      'Understand gradients, the engine behind every model that learns',
      'Reason about chance with probability and distributions',
      'See how it all combines in linear regression',
    ],
    sections: [
      { title: 'Orientation', lessons: ['maths-roadmap', 'maths-start-here', 'maths-symbols'] },
      { title: 'Linear algebra', lessons: ['maths-chapter-01', 'maths-chapter-02', 'maths-chapter-03', 'maths-chapter-04', 'maths-chapter-05'] },
      { title: 'Calculus', lessons: ['maths-chapter-06', 'maths-chapter-07'] },
      { title: 'Probability', lessons: ['maths-chapter-08', 'maths-chapter-09'] },
      { title: 'Statistics and information', lessons: ['maths-chapter-12', 'maths-chapter-13'] },
      { title: 'Putting it together', lessons: ['maths-chapter-10', 'maths-chapter-11', 'maths-answers'] },
    ],
    courses: ['mth'],
    practice: [{ label: 'Fit a line with gradient descent', href: '/practice/line-fit/' }],
  },
  {
    number: 4,
    short: 'Machine learning',
    outcomes: [
      'Choose the right kind of model for a problem',
      'Train regression, classification and clustering models',
      'Measure a model honestly and avoid overfitting',
      'Forecast time series and detect anomalies',
    ],
    sections: [
      { title: 'Start here', lessons: ['ml-algorithms-map', 'ml-02-what-a-model-is'] },
      { title: 'Predicting numbers and categories', lessons: ['ml-03-linear-regression', 'ml-04-classification'] },
      { title: 'More model families', lessons: ['ml-05-decision-trees-and-forests', 'ml-06-k-nearest-neighbours', 'ml-07-clustering-k-means'] },
      { title: 'Judging and improving models', lessons: ['ml-08-validation-and-cross-validation', 'ml-09-measuring-a-model', 'ml-10-features-and-feature-engineering'] },
      { title: 'Put it together', lessons: ['ml-11-first-end-to-end-project'] },
      { title: 'Stronger models', lessons: ['ml-12-gradient-boosting', 'ml-13-hyperparameter-tuning'] },
      { title: 'Real-world data', lessons: ['ml-14-imbalanced-data', 'ml-15-dimensionality-reduction', 'ml-16-explaining-models'] },
      { title: 'More kinds of problems', lessons: ['ml-17-anomaly-detection', 'ml-18-recommender-systems'] },
    ],
    courses: ['lra', 'lgr', 'tea', 'knb', 'svm', 'uns', 'tsa'],
    practice: [
      { label: 'Build a spam filter', href: '/practice/projects/spam-filter/' },
      { label: 'Build a movie recommender', href: '/practice/projects/movie-recommender/' },
    ],
  },
  {
    number: 5,
    short: 'Deep learning',
    outcomes: [
      'Explain how neurons, layers and backpropagation work',
      'Train a neural network and tune it',
      'Understand sequence models, attention and transformers',
    ],
    sections: [
      { title: 'Start here', lessons: ['deep-learning-map'] },
      { title: 'How a network works', lessons: ['dl-02-the-artificial-neuron', 'dl-03-layers-and-the-forward-pass', 'dl-04-activation-functions'] },
      { title: 'How a network learns', lessons: ['dl-05-loss-and-gradient-descent', 'dl-06-backpropagation', 'dl-07-training-in-practice'] },
      { title: 'Architectures', lessons: ['dl-08-convolutional-networks', 'dl-09-sequences-rnns-to-transformers'] },
      { title: 'Training deep networks well', lessons: ['dl-10-optimisers', 'dl-11-initialisation-and-normalisation'] },
      { title: 'Reusing and compressing', lessons: ['dl-12-transfer-learning', 'dl-13-autoencoders'] },
      { title: 'Tools and project', lessons: ['dl-14-pytorch-basics', 'dl-15-project-digit-classifier'] },
      { title: 'Seeing and hearing', lessons: ['dl-16-object-detection-and-segmentation', 'dl-17-speech-and-audio'] },
    ],
    courses: ['nn', 'seq'],
    practice: [{ label: 'Draw a digit for a neural network', href: '/practice/draw-a-digit/' }],
  },
  {
    number: 6,
    short: 'LLMs and agents',
    outcomes: [
      'Explain tokens, embeddings, attention and how text is generated',
      'Write prompts that get reliable results',
      'Give a model tools and build a small agent around it',
      'Design, test and ship a small AI agent safely',
      'Get structured data from a model, manage its context and memory, and judge an evaluation score',
    ],
    sections: [
      { title: 'How language models work', lessons: ['how-llms-are-trained', 'llm-02-tokens-and-tokenizers', 'llm-03-embeddings', 'llm-04-attention-and-transformers', 'llm-24-parameters', 'llm-05-generating-text'] },
      { title: 'Building with LLMs', lessons: ['llm-06-prompting', 'llm-08-tool-use'] },
      { title: 'Agents and shipping', lessons: ['llm-09-ai-agents', 'llm-10-evaluating-and-shipping'] },
      { title: 'Customising and running models', lessons: ['llm-11-fine-tuning-and-lora', 'llm-12-running-models-locally'] },
      { title: 'Bigger systems', lessons: ['llm-14-multi-agent-systems'] },
      { title: 'Safety and beyond text', lessons: ['llm-16-guardrails-and-safety', 'llm-17-multimodal-models'] },
      { title: 'Building reliable applications', lessons: ['llm-19-structured-outputs', 'llm-20-context-engineering', 'llm-21-memory-for-agents', 'llm-22-evaluation-in-depth'] },
      { title: 'In daily work', lessons: ['llm-23-working-with-ai-coding-assistants'] },
    ],
    courses: [],
    practice: [
      { label: 'Build a notes chatbot', href: '/practice/projects/notes-chatbot/' },
      { label: 'Build a study planner agent', href: '/practice/projects/study-planner-agent/' },
    ],
  },
  {
    number: 7,
    short: 'Generative AI',
    outcomes: [
      'Explain how a generative model differs from a classifier',
      'Describe how VAEs, GANs and diffusion models generate data, and their trade-offs',
      'Follow a text prompt through a text-to-image system',
      'Use generated media responsibly',
    ],
    sections: [
      { title: 'The idea', lessons: ['gen-01-what-generative-models-do'] },
      { title: 'Three ways to generate', lessons: ['gen-02-variational-autoencoders', 'gen-03-gans', 'gen-04-diffusion-models'] },
      { title: 'Real systems', lessons: ['gen-05-text-to-image-and-beyond'] },
      { title: 'Judging the results', lessons: ['gen-06-evaluating-generative-models'] },
    ],
    courses: [],
    practice: [],
  },
  {
    number: 8,
    short: 'Reinforcement learning',
    outcomes: [
      'Describe a task as states, actions and rewards',
      'Balance exploring against exploiting',
      'Train an agent with Q-learning and with a policy gradient',
      'Spot a badly designed reward and judge whether RL fits a problem',
    ],
    sections: [
      { title: 'The idea', lessons: ['rl-01-what-reinforcement-learning-is'] },
      { title: 'Learning to act', lessons: ['rl-02-values-and-q-learning', 'rl-03-deep-rl-and-policy-gradients'] },
      { title: 'In practice', lessons: ['rl-04-rl-in-the-real-world'] },
      { title: 'The everyday form', lessons: ['rl-05-bandits'] },
    ],
    courses: [],
    practice: [],
  },
  {
    number: 9,
    short: 'AI in production',
    outcomes: [
      'Package a model with its preprocessing and validate its inputs',
      'Reason about latency, throughput and cost',
      'Detect drift and decide when to retrain',
      'Run an LLM application with budgets, retries, evaluations and traces',
      'Track experiments, measure fairness, protect personal data and keep the records the rules expect',
    ],
    sections: [
      { title: 'Shipping a model', lessons: ['ops-01-from-notebook-to-product', 'ops-02-serving-models'] },
      { title: 'Keeping it right', lessons: ['ops-03-monitoring-and-drift'] },
      { title: 'LLM applications', lessons: ['ops-04-llm-apps-in-production'] },
      { title: 'Reproducible work', lessons: ['ops-05-experiment-tracking'] },
      { title: 'Responsible AI', lessons: ['ops-06-fairness', 'ops-07-privacy', 'ops-08-regulation-and-governance'] },
    ],
    courses: [],
    practice: [],
  },
  {
    number: 10,
    short: 'RAG',
    outcomes: [
      'Build a retrieval-augmented generation pipeline from documents to a cited answer',
      'Explain how vector indexes (IVF, HNSW) and vector compression work',
      'Use filters, hybrid search and reranking, and choose a vector database',
      'Measure retrieval and answer quality, and improve a RAG system step by step',
    ],
    sections: [
      { title: 'The idea', lessons: ['llm-07-retrieval-augmented-generation', 'rag-06-preparing-documents-chunking-and-embeddings'] },
      { title: 'Vector search', lessons: ['rag-01-why-rag-needs-a-vector-database', 'llm-13-vector-databases', 'rag-02-inside-the-index-hnsw-and-compression'] },
      { title: 'Better retrieval', lessons: ['rag-03-filters-hybrid-search-and-reranking', 'rag-04-vector-databases-compared', 'rag-05-advanced-rag-and-evaluation'] },
      { title: 'Put it together', lessons: ['llm-18-project-document-assistant'] },
    ],
    courses: [],
    practice: [],
  },
  {
    number: 11,
    short: 'MCP',
    outcomes: [
      'Explain what the Model Context Protocol is for and who plays which role',
      'Read and write the protocol messages for tools, resources and prompts',
      'Choose a transport and explain why the protocol is stateless',
      'Build, secure and test an MCP server',
    ],
    sections: [
      { title: 'The idea', lessons: ['llm-15-model-context-protocol', 'mcp-02-messages-versions-and-discovery'] },
      { title: 'What a server offers', lessons: ['mcp-03-tools-in-depth', 'mcp-04-resources-and-prompts'] },
      { title: 'How messages travel', lessons: ['mcp-05-transports-stdio-and-http', 'mcp-06-asking-the-user-mid-call'] },
      { title: 'Doing it for real', lessons: ['mcp-07-security-and-authorization', 'mcp-08-building-a-server-with-the-sdk', 'mcp-09-project-a-knowledge-server'] },
    ],
    courses: [],
    practice: [],
  },
];

// Look up where a lesson sits: its stage, section and position.
export function placeOf(id) {
  for (const st of curriculum) {
    let pos = 0;
    const total = st.sections.reduce((n, s) => n + s.lessons.length, 0);
    for (const sec of st.sections) {
      for (const l of sec.lessons) {
        pos++;
        if (l === id) return { stage: st, section: sec, position: pos, total };
      }
    }
  }
  return null;
}
