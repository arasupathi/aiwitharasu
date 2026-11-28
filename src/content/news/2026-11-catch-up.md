---
title: "AI this week #1: catching up on November 2026"
description: "Three new frontier models in ten days, the first public listing of an AI lab, an airline that says no to AI agents, and India's telecom regulator drafting AI rules. Each story explained in plain words, with the lesson that helps you understand it."
date: 2026-11-28
week: "Edition 1 · 28 Nov 2026"
---

This is the first edition of **AI this week**. Because it is the first one, it covers the whole of November, not only the last seven days. From the next edition on, each post will cover one week.

How to read these posts: every story has three parts. **What happened** is the news, kept short. **What it means** explains it in plain words. **Learn the idea** points to the lesson on this site that teaches the concept behind it. All facts come from the reports listed under *Sources* at the end. Where reports disagree or a number is only a company's own claim, I say so.

## 1. Three new frontier models in ten days

**What happened.** Anthropic released Claude Fable 5.2 on 9 November. Google opened Gemini 4 Carbon to paying developers on 10 November and released a faster version, Gemini 4 Hydrogen, two days later. OpenAI released two models, GPT-6.2 Astra (for long, hard work) and GPT-6.2 Sol (for everyday work), on 17 November, with Astra's API price cut by 20% compared with the previous Astra.

**What it means.** A "frontier model" is one of the most capable models available at a given moment. Companies now ship a family of models: a big, slow, expensive one and a smaller, faster, cheaper one. That is why you see pairs like Astra and Sol, or Carbon and Hydrogen. For most everyday tasks the cheaper model is good enough, and picking it is one of the simplest ways to cut the cost of an AI app.

Be careful with the benchmark claims you will read. Most scores in launch posts are the company's own measurements. Independent groups such as Artificial Analysis publish their own rankings, and on 17 November they placed GPT-6.2 Astra second, behind Claude Fable 5.2. A benchmark measures a fixed set of test questions. It does not tell you how well a model will do on *your* data, and some developers publicly said they were unimpressed with the new release. That is exactly why you test a model on your own examples before you trust it.

**Learn the idea.** [Generative AI and large language models](/learn/ai-07-generative-ai-and-llms/) explains what these models are. [Testing, safety and cost](/learn/llm-10-evaluating-and-shipping/) shows how to build your own small test set and compare models on cost per task.

## 2. A "self-improvement" safety level was reached

**What happened.** OpenAI said GPT-6.2 Astra is the first model it has released that reached its "High" threshold for AI self-improvement, meaning the model can noticeably speed up AI research itself. In a 10 November securities filing, Anthropic made a similar assessment under its own Responsible Scaling Policy.

**What it means.** AI companies publish safety frameworks: lists of dangerous abilities they measure, and the extra precautions they promise once a model crosses a level. "Self-improvement" here means AI helping to build the next AI faster. Reaching a level does not mean a model is out of control. It means the company says it must now apply stronger safeguards. These are the companies' own ratings, not an outside inspection.

**Learn the idea.** [Limits, risks and using AI responsibly](/learn/ai-08-limits-and-responsible-ai/).

## 3. Anthropic became the first frontier AI lab to list its shares

**What happened.** Anthropic priced its IPO at $83 a share on 18 November and began trading on the Nasdaq under the ticker ANT on 19 November. The shares opened at $111.50 and, according to CNBC's reported figure, closed the first day at $97.17. Reports describe it as the largest IPO on record, ahead of SpaceX's listing in June. OpenAI has said it is postponing its own IPO.

**What it means.** An IPO (initial public offering) is when a private company first sells shares to the public. Three different prices are often confused: the *offer price* set the day before, the *opening price* of the first trade, and the *closing price* at the end of the day. For learners the important part is not the share price. It is what the filings revealed: building and running frontier models costs very large amounts of money for computing power, which is why these companies keep raising money.

This is news, not investment advice. I am not a financial adviser, and nothing on this site is a recommendation to buy or sell any share.

**Learn the idea.** [How LLMs are trained](/learn/how-llms-are-trained/) shows why training needs so much computing power.

## 4. United Airlines says no to personal AI agents booking flights

**What happened.** On 11 November United Airlines said it is blocking unauthorised third-party AI agents from booking or changing flights for customers, on its own website and app and through travel agencies and booking sites. The agents can still search and show United flights; they just cannot complete the purchase. United cited privacy, security and aviation rules, and said it had not yet seen many customers try it.

**What it means.** An *AI agent* is a model that does not only answer: it takes actions, such as clicking through a website and paying. This story shows the other side of agents. A business has to decide whether to trust an action it cannot see a human approving. Expect more companies to publish rules like this, and expect "agent-friendly" official connections (approved tools and APIs) instead of bots clicking through web pages.

**Learn the idea.** [AI agents: models that plan and act](/learn/llm-09-ai-agents/) and [Tool use](/learn/llm-08-tool-use/). The [study planner agent project](/practice/projects/study-planner-agent/) lets you build a tiny agent and see why a human-approval step matters.

## 5. India's telecom regulator drafts rules for AI in networks

**What happened.** On 30 October TRAI (the Telecom Regulatory Authority of India) published draft guidelines on the responsible use of AI in telecom networks and services. Reports say the draft proposes classifying AI systems by risk, keeping an inventory of AI systems, board-approved AI policies, and reporting serious AI incidents to TRAI, including for tools bought from vendors. Public comments were open until 27 November 2026. The draft builds on the India AI Governance Guidelines the government released in February 2026.

**What it means.** These are *draft* rules, not final law. They show a pattern you will see in many countries: rather than one big "AI law", each sector regulator (telecom, banking, health) writes rules for how AI is used in its own area. Notice that the company using the AI stays responsible even if a vendor built it. If you build AI tools for any business, that idea of responsibility will apply to you too.

**Learn the idea.** [Limits, risks and using AI responsibly](/learn/ai-08-limits-and-responsible-ai/).

## Try this week

- Pick one question you care about and ask it to two different AI assistants. Write down which answer was more accurate and why. You have just run a tiny evaluation.
- Do the [weekly Python challenge](/practice/challenge/).

See you next week. If a story here was hard to follow, tell me which one, and I will explain it better next time.

## Sources

- TAI #229, Towards AI (Fable 5.2, Gemini 4 Carbon and Hydrogen, Anthropic's filing): https://pub.towardsai.net/tai-229-fable-5-2-and-the-case-for-a-2027-ai-takeoff-cdd4613ca007
- GPT-6.2 release and self-improvement threshold, SiliconANGLE: https://siliconangle.com/?p=854681
- GPT-6.2 pricing, Silicon Report: https://www.siliconreport.com/openai-releases-gpt-6-2-astra-and-sol-cutting-astra-api-rates-20
- Artificial Analysis ranking, AF.NET: https://af.net/realtime/openai-releases-gpt-6-2-astra-and-sol-securing-second-place-on-intelligence-index/
- Anthropic offer, open and close prices, NeoTeo: https://www.neoteo.com/en/anthropics-nasdaq-debut-leaves-the-ai-bubble-question-open
- Anthropic debut, Al Jazeera: https://www.aljazeera.com/economy/2026/11/19/anthropic-starts-trading-in-the-us-after-blockbuster-ipo
- OpenAI postpones IPO, NBC Chicago: https://www.nbcchicago.com/news/business/anthropic-ipo-begin-trading-nasdaq/4018840/
- United Airlines and AI agents, TechRepublic: https://www.techrepublic.com/article/news-united-airlines-ai-agents-flight-booking-ban/
- United Airlines statement, Skift: https://skift.com/2026/11/11/united-airlines-moves-to-block-personal-ai-agents-from-booking-flights/
- TRAI draft guidelines (official PDF): https://www.trai.gov.in/sites/default/files/2026-10/Draft_CP_30102026.pdf
- TRAI draft summary, Elets eGov: https://egov.eletsonline.com/?p=107325
