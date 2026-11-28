// Weekly coding challenges. The newest one is listed first.
// tests: [label, python expression that must be True]. They run after the reader's code, in the same namespace.
export const challenges = [
  {
    id: '2026-w48',
    week: 'Week 48 · 28 November 2026',
    title: 'Count the words',
    level: 'Beginner',
    intro: 'Text processing is the first step of every language model, search engine and spam filter. This week, write two small functions that count words.',
    task: [
      'Write word_counts(text) that returns a dictionary mapping each word to how many times it appears. Treat upper and lower case as the same word, and ignore punctuation: a word is a run of letters, digits or apostrophes.',
      'Write top_words(text, n) that returns a list of the n most common (word, count) pairs, most common first. When two words have the same count, put them in alphabetical order.',
    ],
    starter: `import re
from collections import Counter

def word_counts(text):
    # your code here
    return {}

def top_words(text, n):
    # your code here
    return []

print(word_counts("The cat saw the other cat."))
print(top_words("b a b c a b", 2))
`,
    tests: [
      ['word_counts("The cat saw the other cat.") == {"the": 2, "cat": 2, "saw": 1, "other": 1}', 'word_counts("The cat saw the other cat.") == {"the": 2, "cat": 2, "saw": 1, "other": 1}'],
      ['upper and lower case count as the same word', 'word_counts("AI ai Ai") == {"ai": 3}'],
      ['punctuation is ignored', 'word_counts("Hello, world! Hello?") == {"hello": 2, "world": 1}'],
      ['apostrophes stay inside words', 'word_counts("It\'s Arasu\'s site") == {"it\'s": 1, "arasu\'s": 1, "site": 1}'],
      ['empty text gives an empty dictionary', 'word_counts("") == {}'],
      ['top_words("b a b c a b", 2) == [("b", 3), ("a", 2)]', 'top_words("b a b c a b", 2) == [("b", 3), ("a", 2)]'],
      ['ties are broken alphabetically', 'top_words("dog cat bird", 3) == [("bird", 1), ("cat", 1), ("dog", 1)]'],
      ['asking for more words than exist is fine', 'top_words("one two", 5) == [("one", 1), ("two", 1)]'],
    ],
    hint: 're.findall(r"[a-z0-9\']+", text.lower()) gives the words. Counter counts them. To sort by count (biggest first) and then alphabetically, sort with key=lambda pair: (-pair[1], pair[0]).',
    solution: `import re
from collections import Counter

def word_counts(text):
    return dict(Counter(re.findall(r"[a-z0-9']+", text.lower())))

def top_words(text, n):
    counts = word_counts(text)
    return sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))[:n]
`,
  },
];
