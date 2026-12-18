---
title: "Limits, risks and using AI responsibly"
description: "Where AI goes wrong and why: bias from unrepresentative data, confident made-up answers, privacy and security risks, lack of explanation, and the environmental and social costs. Plus practical habits for using AI wisely, and how rules such as the EU AI Act approach it."
number: 12
stage: 1
date: 2026-11-28
---

AI systems are powerful and genuinely useful. They also fail in ways that are easy to miss, precisely because the output often looks confident and polished. Knowing the main failure modes is part of using AI well, whether you are building it or just using it.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/limits-and-responsible-ai.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/limits-and-responsible-ai.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about five minutes on where AI goes wrong: bias, made-up answers, privacy and security, and how to use it responsibly. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Bias: models learn what the data shows

A model learns patterns from its training data, including patterns we would not choose. If one group is rare in the data, or past decisions in the data were unfair, the model repeats that.

<figure class="anim" data-anim="data-bias" aria-label="Forty training recordings appear, thirty-four from accent A and six from accent B. They go into a speech model, and then bars show a much higher error rate for accent B than for accent A."><figcaption>A speech model trained mostly on one accent makes many more mistakes on another. (Illustrative numbers.)</figcaption></figure>

Real cases of this kind have been widely reported: speech recognition that works less well for some accents, face analysis that is less accurate for some skin tones, and a CV-screening tool that learned to prefer the kind of candidates a company had mostly hired before.

What helps:

- check that the training data **represents** the people and situations the model will meet;
- **measure results separately for each group**, not only the overall average;
- keep people **able to review and overrule** decisions that affect others;
- remember that removing a sensitive column (such as gender) is not enough, because other columns (such as postcode or hobbies) can carry the same information.

## Hallucination: confident and wrong

Generative models choose likely-sounding text (lesson 1.10). When the model does not really know an answer, the likely-sounding text can be **made up**: a wrong date, an invented reference, a function that does not exist. This is called **hallucination** (or "confabulation"), and the answer usually sounds just as confident as a correct one.

<figure class="anim" data-anim="hallucination" aria-label="A question about when an office opened. On its own the model confidently writes a wrong year. Given the right document, it writes the correct date and cites the document."><figcaption>Without the facts, a model may invent a plausible answer. Given a reliable source (retrieval), it can answer from that source and show where the answer came from.</figcaption></figure>

What helps:

- give the model the **facts it needs** (paste the document, or use a tool built on retrieval) and ask it to **cite its sources**;
- ask it to say **"I don't know"** when the information is missing;
- **check** anything important: numbers, names, dates, quotes, legal or medical statements;
- use **tools** (a calculator, code, a database) for exact answers rather than the model's memory.

## Other important risks

| Risk | What it means | Sensible habit |
|---|---|---|
| **Privacy** | personal or confidential data typed into an AI service may be stored or seen by others, depending on the service and its settings | follow your organisation's rules; don't paste confidential data into tools that aren't approved for it |
| **Security** | **prompt injection**: hidden instructions in a web page, email or document can trick an AI tool into doing something you didn't ask | give AI tools only the access they need; confirm actions such as sending or deleting yourself |
| **Explainability** | deep models cannot easily say *why* they gave an answer | for high-stakes decisions prefer models and processes that can be explained and audited |
| **Over-reliance** | trusting the output without checking, and slowly losing your own skills | use AI as a capable assistant, and stay responsible for the result |
| **Copyright and ownership** | questions about training data and the ownership of generated content are still being settled in courts and laws | check your organisation's policy and the tool's terms before using generated content commercially |
| **Misuse** | realistic fake images, voices and texts can be used to deceive | be sceptical of surprising content; check the source |
| **Environmental cost** | training and running large models uses a lot of electricity and water for cooling | use a smaller model when it is good enough |
| **Jobs and skills** | AI changes which tasks people do, removing some and creating others | learn to work *with* AI: that is what this site is for |

## Rules and regulation

Governments are starting to set rules for AI. The best-known example is the **EU AI Act**, which takes a **risk-based approach**: a few uses are banned outright, "high-risk" uses (for example in hiring, credit scoring, education or critical infrastructure) must meet strict requirements for data quality, documentation, human oversight and accuracy, and lower-risk uses have lighter duties, such as telling people when they are talking to an AI. The Act also sets duties for the makers of **general-purpose AI models**, the large models that many products are built on. Other countries, including India, are developing their own guidelines and rules. The details change often, so check the current rules for your country and sector before building something high-stakes.

Stage 9 returns to these topics in depth: measuring fairness (lesson 9.6), privacy (lesson 9.7), and the rules and the documents a project should keep (lesson 9.8).

## A practical checklist for using AI tools

1. **Is the task a good fit?** AI is strong at drafting, summarising, explaining, brainstorming and pattern-finding; weaker at exact facts, maths and anything it has no data about.
2. **Have I given it the context?** The model only knows what is in your prompt and its training.
3. **Is any data I'm sharing allowed to leave my control?**
4. **Have I checked the important parts?** Facts, numbers, names, sources, code.
5. **Would I be comfortable explaining how this result was produced?** You remain responsible for what you use and publish.

## A worked example: a hiring tool that learned the wrong thing

A company with ten years of hiring records trains a model to rank new applicants. The idea seems sound: learn from past decisions what a successful applicant looks like. Follow what happens.

1. **The data.** In those ten years, most people hired into engineering were men, because most applicants were, and because of who was doing the hiring.
2. **The training.** The model is rewarded for predicting who was hired. It finds every signal that helps, including ones that track gender: the name of a college, a gap in employment, certain hobbies.
3. **The result.** The model ranks women lower. Nobody told it to. It has faithfully learned the pattern in the examples.
4. **The quick fix that fails.** The team removes the "gender" column. The ranking barely changes, because the other columns carry the same information. This is called a **proxy**.
5. **What helps.** Measure the outcomes for each group separately. Ask whether "who we hired before" is the right thing to predict at all. Keep a person responsible for each decision. And be ready to conclude that this is a task the tool should not do.

The lesson generalises. The model did its job perfectly. The fault lay in the question it was asked, "who would we have hired?", when the company wanted to know "who would do the job well?". Those are not the same question, and no amount of training turns one into the other.

## Common misunderstandings

**"Bias is a bug that engineers can remove."** It usually comes from the data and from the choice of what to predict. It can be measured and reduced, rarely deleted.

**"Removing the sensitive column makes a model fair."** Other columns often carry the same information, as in the example.

**"Hallucinations will soon be fixed."** They have become rarer, but they follow from how language models produce text. Checking remains necessary.

**"If the AI made the decision, nobody is to blame."** A person or an organisation chose to use it, and they answer for the result.

**"Responsible AI is a matter for big companies."** Anyone who pastes data into a tool or acts on its answer is making these decisions on a small scale.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Bias** | systematic errors that treat some groups or cases unfairly |
| **Representative data** | data that matches the people and situations the model will face |
| **Hallucination** | confident output that is made up |
| **Grounding** | giving the model reliable sources to answer from |
| **Prompt injection** | hidden instructions in content that hijack an AI tool |
| **Explainability** | being able to say why a model gave its answer |
| **Human in the loop** | a person reviews or approves the AI's output before it takes effect |
| **Responsible AI** | building and using AI that is fair, safe, private, transparent and accountable |

## Check yourself

1. A model is 95% accurate overall. Why is that not enough to know whether it is fair?
2. Give two ways to reduce the chance of hallucination when you use a chat assistant.
3. Why is giving an AI tool permission to send emails riskier than giving it permission to read them?
4. In the hiring example, why did removing the gender column not solve the problem?
5. The company wanted to predict who would do the job well, but trained on who had been hired. Suggest a label that would be closer to what it wanted, and one difficulty in collecting it.

Next: **Using AI tools well** — how to ask clearly, and what to check before you rely on an answer.
