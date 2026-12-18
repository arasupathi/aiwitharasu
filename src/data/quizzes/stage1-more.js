// Three further questions for each Stage 1 lesson, added to the five in stage1.js.
// Stage 1 quizzes therefore have eight questions and sit on their own page.
export default {
  '01-basics-of-ai': [
    { q: 'A tax calculator that follows rules written from the tax law is an example of…', o: ['Machine learning', 'Traditional programming', 'Generative AI', 'A neural network'], a: 1, e: 'A person wrote the rules. Nothing was learned from examples.' },
    { q: 'When is learning from examples a better choice than writing rules?', o: ['When the rules are short and exact', 'When nobody can write the rules down, but many examples exist', 'When there is no data at all', 'When the answer never changes'], a: 1, e: 'Recognising a face or a ripe mango is easy to show and very hard to describe as rules.' },
    { q: 'Unlocking a phone with your face uses a model that…', o: ['Follows rules typed in by the phone maker for your face', 'Learned from many examples of faces', 'Searches the internet for your photo', 'Guesses at random'], a: 1, e: 'It learned what faces look like from examples, then learned yours.' },
  ],
  'ai-02-ai-ml-deep-learning-genai': [
    { q: 'Which statement about the four terms is true?', o: ['Deep learning is a kind of machine learning', 'Machine learning is a kind of deep learning', 'AI is a kind of generative AI', 'They are four unrelated fields'], a: 0, e: 'Each circle sits inside the one before: AI, machine learning, deep learning, generative AI.' },
    { q: 'A chat assistant belongs to which of the four?', o: ['Only generative AI', 'Only deep learning', 'All four at once', 'None of them'], a: 2, e: 'Each label includes the ones inside it, so a generative model is also deep learning, machine learning and AI.' },
    { q: 'A model that estimates the price of a flat is…', o: ['Generative AI, because it produces a number', 'Predictive AI, because its output is a number about something that exists', 'Not AI', 'A chatbot'], a: 1, e: 'Predictive AI outputs a label, a number or a ranking. Generative AI creates new content.' },
  ],
  'ai-14-a-short-history-of-ai': [
    { q: 'What did Frank Rosenblatt build in 1958?', o: ['The first chat assistant', 'The perceptron, a simple model of a neuron that learned from examples', 'The transformer', 'A chess computer'], a: 1, e: 'The perceptron adjusted its own weights from examples, the idea behind today’s neural networks.' },
    { q: 'What happened in 2016 that surprised many experts?', o: ['The first AI winter began', 'AlphaGo beat one of the world’s best Go players', 'The perceptron was invented', 'Expert systems were introduced'], a: 1, e: 'Go had been thought to be many years out of reach for computers.' },
    { q: 'Which order is correct, earliest first?', o: ['Transformer, perceptron, Dartmouth workshop', 'Dartmouth workshop, perceptron, transformer', 'Perceptron, transformer, Dartmouth workshop', 'Transformer, Dartmouth workshop, perceptron'], a: 1, e: 'Dartmouth was in 1956, the perceptron in 1958, and the transformer in 2017.' },
  ],
  'ai-10-how-a-computer-sees-data': [
    { q: 'On the usual scale for a grey picture, what do 0 and 255 mean?', o: ['0 is white and 255 is black', '0 is black and 255 is white', 'Both mean grey', 'They are the width and height'], a: 1, e: 'Each pixel is one number for brightness, from 0 (black) to 255 (white).' },
    { q: 'The letter A is stored as 65 and B as 66. What do those numbers tell a model about meaning?', o: ['That A and B mean nearly the same', 'Nothing: they are only labels', 'That B is better than A', 'That A is a vowel'], a: 1, e: 'Neighbouring codes do not mean neighbouring meanings.' },
    { q: 'How many numbers describe a grey picture that is 8 pixels wide and 8 high?', o: ['8', '16', '64', '192'], a: 2, e: 'One number per pixel: 8 times 8 is 64.' },
  ],
  'ai-03-data-and-learning': [
    { q: 'In a table of flat sales, what are size, bedrooms and age called?', o: ['Labels', 'Features', 'Losses', 'Weights'], a: 1, e: 'Features are the inputs. The label is the answer to predict, here the price.' },
    { q: 'What does "garbage in, garbage out" mean for a model?', o: ['Models delete bad data by themselves', 'A model can only be as good as the data it learns from', 'Old models must be thrown away', 'Data is never important'], a: 1, e: 'Too few examples, wrong labels or one-sided data all limit what the model can learn.' },
    { q: 'A table has many columns and only four rows. What is the danger?', o: ['Training will be too slow', 'The model may learn coincidences', 'The model will have no parameters', 'The loss cannot be measured'], a: 1, e: 'With few rows, chance patterns are everywhere. With thousands, they mostly wash out.' },
  ],
  'ai-11-a-model-by-hand': [
    { q: 'With the first guess w = 1, the errors on the three points are 2, 3 and 5. What is the loss?', o: ['10', 'About 3.33', '12.67', '38'], a: 2, e: 'Square each error (4, 9, 25), add them (38) and divide by 3.' },
    { q: 'Why are the errors squared before they are averaged?', o: ['To make the numbers smaller', 'So every miss counts as positive and large misses count more', 'Because computers cannot subtract', 'To remove the learning rate'], a: 1, e: 'Without squaring, a miss above and a miss below could cancel out.' },
    { q: 'After training, w is about 2.64. What does the model predict for a flat with 4 rooms?', o: ['About 2.6', 'About 6.6', 'About 10.6', 'About 26'], a: 2, e: 'Predicted rent is w times rooms: 2.64 times 4 is about 10.6.' },
  ],
  'ai-04-three-ways-to-learn': [
    { q: 'Deciding whether an email is spam or not is which kind of supervised task?', o: ['Regression', 'Classification', 'Clustering', 'Reinforcement'], a: 1, e: 'The answer is a category. When the answer is a number, the task is regression.' },
    { q: 'What is the catch with unsupervised learning?', o: ['It needs millions of labels', 'With no right answers, it is harder to say whether the result is good', 'It only works on pictures', 'It cannot find groups'], a: 1, e: 'There is nothing to mark the result against, so judging it takes more care.' },
    { q: 'A shop has years of orders marked "returned" or "kept" and wants to predict returns. Which way of learning fits?', o: ['Supervised', 'Unsupervised', 'Reinforcement', 'None'], a: 0, e: 'Past examples with the right answer are exactly what supervised learning uses.' },
  ],
  'ai-05-neural-networks': [
    { q: 'What is the job of a weight inside a neuron?', o: ['It stores the final answer', 'It says how much one input matters', 'It counts the layers', 'It switches the network off'], a: 1, e: 'Each input is multiplied by its weight before everything is added up.' },
    { q: 'What do the weights of a network look like before training starts?', o: ['They are all correct', 'They are random, so the first answers are nonsense', 'They are copied from a textbook', 'There are none'], a: 1, e: 'Training is what moves them from random values towards useful ones.' },
    { q: 'In an image network, what do early layers tend to detect, compared with later ones?', o: ['Whole objects first, then edges', 'Edges first, then parts, then whole objects', 'Only colours', 'Nothing at all'], a: 1, e: 'Simple features come first and are combined into more complex ones. Nobody programs this.' },
  ],
  'ai-06-training-testing-overfitting': [
    { q: 'What is the validation set for?', o: ['Teaching the model its parameters', 'Comparing settings while you build the model', 'The final, one-time measurement', 'Storing spare data'], a: 1, e: 'Train on one part, tune on the validation part, and test once on the third.' },
    { q: 'A model does badly on both the training data and the test data. What is this called?', o: ['Overfitting', 'Underfitting', 'Drift', 'Inference'], a: 1, e: 'It is too simple to capture the pattern, so it is poor everywhere.' },
    { q: 'For data that runs over time, such as sales, which part should be the test set?', o: ['A random part', 'The oldest period', 'The most recent period', 'No part'], a: 2, e: 'The future is what you will really predict, so test on the latest data.' },
  ],
  'ai-07-generative-ai-and-llms': [
    { q: 'What does the temperature setting control?', o: ['How fast the model runs', 'How adventurous the choice of the next token is', 'How large the context window is', 'The price per token'], a: 1, e: 'Low temperature sticks to the likeliest tokens. Higher temperature takes more chances.' },
    { q: 'What is a system prompt?', o: ['Your latest message', 'Instructions from the app maker that come before your messages', 'A list of the model’s parameters', 'A search result'], a: 1, e: 'It sets the assistant’s role and rules, and is sent with every request.' },
    { q: 'How do most image generators produce a picture?', o: ['By predicting pixels left to right, one at a time', 'By diffusion: removing noise step by step, guided by the text', 'By copying a stored picture', 'By drawing lines'], a: 1, e: 'They start from random noise and denoise it towards an image that matches the prompt.' },
  ],
  'ai-15-the-ai-landscape-today': [
    { q: 'Which layer sits at the bottom of the five?', o: ['Applications', 'Models', 'Chips', 'You'], a: 2, e: 'Chips, then data centres, then models, then applications, then the people using them.' },
    { q: 'Why are there thousands of applications but only a handful of leading models?', o: ['Applications are illegal to copy', 'An application needs a small team; a leading model needs billions in chips and electricity', 'Models are easier to build', 'There is no reason'], a: 1, e: 'The lower the layer, the higher the cost and the fewer the players.' },
    { q: 'What does it mean that models come in families?', o: ['They are all made by one company', 'Several sizes of one model trade ability against speed and price', 'They share one password', 'They only work together'], a: 1, e: 'For many everyday tasks the small, cheaper member of a family is enough.' },
  ],
  'ai-08-limits-and-responsible-ai': [
    { q: 'A team removes the "gender" column and the model’s ranking barely changes. Why?', o: ['The model ignored the data', 'Other columns carry the same information: a proxy', 'The column was empty', 'The model was not trained'], a: 1, e: 'A college name, a career gap or hobbies can stand in for the removed column.' },
    { q: 'How does the EU AI Act set its requirements?', o: ['The same rules for every use', 'By risk: a few uses banned, strict duties for high-risk uses, lighter ones for the rest', 'Only by company size', 'It has no requirements'], a: 1, e: 'The higher the risk of the use, the stricter the duties.' },
    { q: 'An AI system made a harmful decision. Who answers for it?', o: ['Nobody, because a machine decided', 'The person or organisation that chose to use it', 'The model itself', 'The electricity supplier'], a: 1, e: 'Using a tool does not move the responsibility away from people.' },
  ],
  'ai-12-using-ai-tools-well': [
    { q: 'What are the four parts of a request that gets a good first answer?', o: ['Greeting, question, thanks, signature', 'Task, context, format and an example', 'Name, date, place, time', 'Title, author, page, line'], a: 1, e: 'Say what you want, for whom, in what shape, and show what good looks like.' },
    { q: 'Which follow-up brings hidden guesses into the open?', o: ['"Thank you"', '"What did you assume?"', '"Write it again"', '"Make it longer"'], a: 1, e: 'It makes the model list what it took for granted, which is often where the error is.' },
    { q: 'A conversation has gone badly wrong after many turns. What usually works best?', o: ['Keep arguing with it', 'Start a new conversation with a better first request', 'Type in capital letters', 'Repeat the same message'], a: 1, e: 'A muddled conversation rarely recovers. A clear fresh start does.' },
  ],
  'ai-13-how-to-judge-an-ai-claim': [
    { q: 'Of the cases a system flags, the share that are real is called…', o: ['Recall', 'Precision', 'Accuracy', 'The base rate'], a: 1, e: 'Recall is the share of real cases found. Precision is the share of flags that were right.' },
    { q: 'On 500 questions, one model scores 431 and another 436. What can you conclude?', o: ['The second is clearly better', 'The gap is too small to show which is better', 'The first is broken', 'Both are perfect'], a: 1, e: 'A different sample of 500 questions could reverse them. Small gaps on small tests are noise.' },
    { q: 'An error rate falls from 2 in 100 to 1 in 100. Which description is true?', o: ['Only "50% fewer errors"', 'Only "1 percentage point"', 'Both are true', 'Neither is true'], a: 2, e: 'The same change can be made to sound large or small. Ask which is being used.' },
  ],
  'ai-16-ai-at-work': [
    { q: 'Drafts, summaries and routine code belong to which zone?', o: ['Hand over, then check', 'AI helps, a person decides', 'Stays with people', 'No zone'], a: 0, e: 'Many examples exist and mistakes are cheap to fix, so let the tool write the first version and read it.' },
    { q: 'Why can a tool not be the one that is accountable for a decision?', o: ['Tools are too slow', 'A tool cannot be held responsible, so a person has to be', 'Tools make no mistakes', 'It is too expensive'], a: 1, e: 'Someone must answer to a customer, a court or a patient.' },
    { q: 'What is a practical first step for looking at your own work?', o: ['Wait for a forecast', 'List last week’s work as tasks and put each in a zone', 'Stop using computers', 'Buy the largest model'], a: 1, e: 'Then try a tool on one task from the first zone and check the result properly.' },
  ],
  'ai-09-key-terms-cheat-sheet': [
    { q: 'Why is the life of an AI project drawn as a cycle and not a straight line?', o: ['Projects never start', 'Monitoring finds wrong cases, and they become new data for the next round', 'Training happens first and last', 'There is no reason'], a: 1, e: 'What you learn in use feeds back into the data.' },
    { q: 'What is often the best first step in the training stage?', o: ['Build the largest model from nothing', 'Adapt an existing pre-trained model', 'Skip training', 'Delete the data'], a: 1, e: 'Starting from a model already trained on a huge amount of data saves time and data.' },
    { q: 'For data to be "representative", it must…', o: ['Be as large as possible', 'Match what the model will meet in real use', 'Contain only numbers', 'Be collected in one day'], a: 1, e: 'A model trained on data unlike real use will fail when it meets the real thing.' },
  ],
  'ai-17-ai-in-everyday-life': [
    { q: 'A support chat first decides which team a question belongs to, then drafts a reply. Which kinds of AI is it using?', o: ['Predictive for both', 'Generative for both', 'Predictive to route it, generative to draft it', 'Neither'], a: 2, e: 'Choosing a category is prediction. Writing the reply is generation.' },
    { q: 'How do you usually notice a mistake by a predictive system?', o: ['The text reads oddly', 'Something is blocked, missed or badly ranked', 'The screen goes dark', 'You never can'], a: 1, e: 'A genuine payment refused or a good result never shown are typical signs.' },
    { q: 'In the online order example, which step used a generative model?', o: ['Ranking the search results', 'Scoring the payment for fraud', 'Writing the summary of 2,000 reviews', 'Estimating the delivery day'], a: 2, e: 'The summary is new text. The other steps predicted an order, a score or a time.' },
  ],
  'ai-18-embeddings-in-plain-words': [
    { q: 'How does a model come to place "mango" near "banana"?', o: ['A person types the numbers in', 'It learns from text that the two words are used in similar sentences', 'They have similar spellings', 'By alphabetical order'], a: 1, e: 'Words that keep the same company end up close together.' },
    { q: 'Two words have the numbers (0.9, 0.1) and (0.8, 0.2). What is the straight-line distance between them?', o: ['About 0.02', 'About 0.14', 'About 1.0', 'About 2.0'], a: 1, e: 'Differences 0.1 and 0.1; squares 0.01 and 0.01; sum 0.02; square root about 0.14.' },
    { q: 'A team wants to share the embeddings of confidential documents, "because they are only numbers". Is that safe?', o: ['Yes, nothing can be learned from the numbers', 'No: short passages can often be reconstructed from their embeddings, so protect them like the documents', 'Yes, as long as the documents are long', 'No, because embeddings cannot be copied'], a: 1, e: 'An embedding cannot be read directly, but researchers have rebuilt short texts from embeddings. Treat them as private.' },
  ],
  'ai-19-answering-from-your-documents': [
    { q: 'What is a chunk?', o: ['A kind of model', 'A passage of a document, a few paragraphs long, stored as one unit', 'A wrong answer', 'A password'], a: 1, e: 'Documents are split into chunks so that the search can return just the relevant passages.' },
    { q: 'Which part of RAG is done once, before any question is asked?', o: ['Writing the answer', 'Splitting the documents, embedding the chunks and storing them', 'Picking the best passages for a question', 'Citing the source'], a: 1, e: 'Preparation happens once and again when documents change. Retrieval happens at each question.' },
    { q: 'An old and a new version of a policy are both in the store. What can go wrong?', o: ['Nothing', 'The search may return both, and the model cannot tell which is current', 'The model will refuse to answer', 'The store will delete itself'], a: 1, e: 'The fault is in the document store, and a person who knows the documents has to fix it.' },
  ],
  'ai-20-from-chatbots-to-agents': [
    { q: 'What are the three steps an agent repeats?', o: ['Read, write, delete', 'Decide, act, observe', 'Train, test, deploy', 'Ask, wait, stop'], a: 1, e: 'The model chooses an action, the application runs the tool, and the result comes back.' },
    { q: 'Why does an agent need a limit on steps, time or money?', o: ['To make it slower', 'Without one, a confused agent can keep going', 'Limits improve its accuracy', 'It does not need one'], a: 1, e: 'The loop ends when the goal is met or when the limit is reached.' },
    { q: 'What does "least access" mean for an agent?', o: ['Give it every tool, in case it is needed', 'Give it only the tools and data the task needs', 'Give it no tools', 'Give it your passwords'], a: 1, e: 'An agent that only has to read a calendar should not be able to delete it.' },
  ],
  'ai-21-three-ways-to-adapt-a-model': [
    { q: 'What does fine-tuning need that prompting does not?', o: ['A faster internet connection', 'Hundreds or thousands of good example answers', 'A new keyboard', 'Nothing extra'], a: 1, e: 'It is further training, so it needs training data.' },
    { q: 'Complete the sentence: retrieval gives a model something to read; fine-tuning changes…', o: ['how it writes', 'what it reads', 'who uses it', 'where it runs'], a: 0, e: 'Fine-tuning teaches habits such as style and format. It is poor at teaching facts.' },
    { q: 'In the furniture shop example, why did the shop not fine-tune in the end?', o: ['It was forbidden', 'Prompting and retrieval had already solved the problem', 'It had no computers', 'Fine-tuning does not exist'], a: 1, e: 'After reading real conversations, there was no problem left for fine-tuning to solve.' },
  ],
  'ai-22-pictures-voice-and-video': [
    { q: 'Which model turns recorded speech into written words?', o: ['Text to speech', 'Speech to text', 'A diffusion model', 'A video model'], a: 1, e: 'Speech to text hears. Text to speech speaks.' },
    { q: 'What is a multimodal model?', o: ['A model with many users', 'A model that works with more than one kind of content, such as text and images', 'A model with several names', 'A very small model'], a: 1, e: 'Pictures are turned into embeddings so the model can work on them together with words.' },
    { q: 'A prompt asks for three bicycles and the picture shows four. Why?', o: ['The model learned what bicycles look like, not how to count', 'The screen is broken', 'The prompt was too long', 'Numbers are forbidden in prompts'], a: 0, e: 'The picture is built to look right. Nothing in the process checks the count.' },
  ],
  'ai-23-choosing-an-ai-tool': [
    { q: 'Which way of getting AI suits highly confidential material best?', o: ['A personal chat account', 'A model you run yourself, or an approved tool', 'Any tool with a good logo', 'A public forum'], a: 1, e: 'A model on your own computer sends nothing anywhere. Otherwise use what has been approved.' },
    { q: 'When looking at test results, what deserves the closest look?', o: ['The average score only', 'The wrong answers, especially one serious kind of failure', 'The fastest answer', 'The longest answer'], a: 1, e: 'One serious kind of failure can matter more than a good average.' },
    { q: 'What is lock-in?', o: ['A security feature', 'Being hard to move away from one supplier', 'A kind of password', 'A test set'], a: 1, e: 'The less you depend on features only one maker offers, the easier it is to switch.' },
  ],
  'ai-24-agi-hype-and-myths': [
    { q: 'A model answers "who won yesterday’s match?" with no search tool attached. Where does the answer come from?', o: ['A live lookup', 'Its training, which ended some time ago', 'Your phone', 'Other users'], a: 1, e: 'A plain model writes from training. It searches only if the product gives it a search tool.' },
    { q: '"It is just autocomplete." What is the fair response?', o: ['True, so it is useless', 'False, it is a database', 'True as a description, and that turns out to be enough for much useful work', 'It cannot be answered'], a: 2, e: 'Both halves are true: it is next-token prediction, and it is useful.' },
    { q: 'A headline says an AI passed a professional exam. What does that show?', o: ['It can do the whole job', 'Ability on that exam’s written questions', 'That it is conscious', 'Nothing at all'], a: 1, e: 'An exam is one task. Much of a job is not written questions.' },
  ],
};
