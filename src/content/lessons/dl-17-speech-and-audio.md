---
title: "Speech and audio: how machines hear and speak"
description: "Sound reaches a computer as a long list of numbers. Learn sampling, how a spectrogram turns sound into a picture a network can read, how speech recognition and speech synthesis work, how recognition is scored with word error rate, and what goes wrong with real voices."
number: 17
stage: 5
date: 2026-12-05
---

Voice assistants, meeting transcripts, dictation, audiobooks read by a synthetic voice: all rest on models that turn sound into text or text into sound. Lesson 6.15 mentioned that audio is usually converted into a picture before a model reads it. This lesson shows how, and what happens on either side.

The Python on this page runs in your browser.

## Sound as numbers

Sound is air pressure changing over time. A microphone measures that pressure thousands of times a second, and each measurement is one number, called a **sample**. The list of samples is the **waveform**.

The **sampling rate** is how many samples are taken per second. Telephone speech uses 8,000. Speech models commonly use 16,000. Music uses 44,100 or 48,000.

How fast must you sample? A rule called the **Nyquist limit** answers it: a sampling rate can only capture frequencies up to **half** of itself. Sample too slowly and a high tone does not just disappear, it turns into a false lower one. This is called **aliasing**.

```python
import numpy as np

def strongest_frequency(signal, rate):
    spectrum = np.abs(np.fft.rfft(signal))
    return np.fft.rfftfreq(len(signal), 1 / rate)[np.argmax(spectrum)]

def tone(frequency, rate, seconds=1.0):
    t = np.arange(int(rate * seconds)) / rate
    return np.sin(2 * np.pi * frequency * t)

for rate in (16000, 8000, 4000):
    heard = strongest_frequency(tone(3000, rate), rate)
    print(f"a 3000 Hz tone sampled at {rate:5} per second is recorded as {heard:.0f} Hz (limit {rate // 2})")
# Output:
# a 3000 Hz tone sampled at 16000 per second is recorded as 3000 Hz (limit 8000)
# a 3000 Hz tone sampled at  8000 per second is recorded as 3000 Hz (limit 4000)
# a 3000 Hz tone sampled at  4000 per second is recorded as 1000 Hz (limit 2000)
```

At 4,000 samples a second the limit is 2,000 Hz, and the 3,000 Hz tone is recorded as a 1,000 Hz tone that was never played. Real recorders filter out everything above the limit before sampling for this reason.

The numbers add up quickly. One minute at 16,000 samples a second is 960,000 numbers. That is far too long a sequence to hand to a network directly, and the raw values are not a helpful description anyway: the same word spoken twice gives two quite different waveforms.

## From waveform to spectrogram

What makes a sound recognisable is **which frequencies it contains, and how that changes over time**. A vowel is a particular pattern of strong frequencies. A consonant like "s" is a burst of high ones.

The tool that reveals frequencies is the **Fourier transform**: it takes a stretch of waveform and reports how much of each frequency is in it. The code above already used it to find the strongest frequency.

To see change over time, cut the waveform into short overlapping pieces called **frames** (around 25 milliseconds each), and transform each one. Stack the results side by side and you have a **spectrogram**: a grid with time along one side, frequency along the other, and loudness as the value.

```python
rate = 16000
sound = np.concatenate([tone(440, rate, 0.25), tone(880, rate, 0.25), tone(1760, rate, 0.25)])   # three notes, each an octave up

frame, hop = 400, 160                    # 25 ms frames, a new one every 10 ms
window = np.hanning(frame)
frames = [sound[i:i + frame] * window for i in range(0, len(sound) - frame, hop)]
spectrogram = np.abs(np.fft.rfft(frames, axis=1))
freqs = np.fft.rfftfreq(frame, 1 / rate)

print("spectrogram shape:", spectrogram.shape, "= (time frames, frequency bins)")
for index in (5, 30, 55):
    print(f"frame {index:2} (at {index * hop / rate:.2f} s): strongest frequency {freqs[np.argmax(spectrogram[index])]:.0f} Hz")
# Output:
# spectrogram shape: (73, 201) = (time frames, frequency bins)
# frame  5 (at 0.05 s): strongest frequency 440 Hz
# frame 30 (at 0.30 s): strongest frequency 880 Hz
# frame 55 (at 0.55 s): strongest frequency 1760 Hz
```

Twelve thousand samples became a grid of 73 frames, and the three notes are plainly visible as the strongest frequency steps up. A spectrogram is literally a picture, and it can be read by the same kinds of network that read images.

<figure class="anim3d" data-anim3d="spectro-3d" aria-label="A surface over a grid: time along one edge, frequency along the other, and height showing loudness. As a marker sweeps across in time, a ridge appears at 440 hertz, then a second ridge at 880 hertz, then a third at 1760 hertz."><figcaption>The spectrogram computed above, drawn as a surface. Drag to turn it. Each of the three notes is a ridge at its own frequency, one after another in time. Only frequencies up to 2,400 Hz are drawn. Laid flat and coloured by height, this is the picture a speech model reads.</figcaption></figure>

Two refinements are almost universal in speech:

- The **mel scale**. Human hearing tells low pitches apart much more finely than high ones. A **mel spectrogram** squeezes the frequency axis to match, usually down to about 80 bands, keeping what matters for speech and discarding detail we cannot hear.
- **Logarithm of loudness**, because we hear loudness in ratios as well.

The log-mel spectrogram is the standard input for speech models.

## Speech recognition

**Automatic speech recognition (ASR)**, also called speech-to-text, turns audio into words. The hard part is **alignment**: the audio has hundreds of frames and the text has a handful of words, and nobody tells the model which frames belong to which letter. People also speak at different speeds.

Modern systems solve this with the encoder-decoder transformer from lesson 5.9.

1. The audio becomes a log-mel spectrogram.
2. An **encoder** reads the spectrogram and produces a sequence of vectors describing the sound.
3. A **decoder** writes the text one token at a time (lesson 6.6), using attention to look at the relevant part of the audio for each token.

Attention is what handles the alignment: for every word it writes, the decoder learns where in the audio to look.

Large speech models of this kind are trained on hundreds of thousands of hours of audio paired with transcripts, in many languages. Because the decoder is a language model, it can do related jobs with the same network: translate speech directly into another language, add punctuation, or identify which language is being spoken.

That design has a consequence worth knowing. A decoder that writes fluent text can also **write fluent text that was never said**. On silence, noise or unclear speech, these models sometimes produce plausible sentences that are not in the audio at all. It is the same failure as hallucination in a chat model, and for the same reason.

## Measuring recognition: word error rate

Recognition is scored by **word error rate (WER)**: the smallest number of word **substitutions**, **deletions** and **insertions** needed to turn the model's transcript into the correct one, divided by the number of words in the correct one. It is an **edit distance**, counted in words.

```python
def word_error_rate(reference, hypothesis):
    ref, hyp = reference.lower().split(), hypothesis.lower().split()
    # distance[i][j] = edits to turn the first j hypothesis words into the first i reference words
    distance = [[max(i, j) if 0 in (i, j) else 0 for j in range(len(hyp) + 1)] for i in range(len(ref) + 1)]
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hyp) + 1):
            change = 0 if ref[i - 1] == hyp[j - 1] else 1
            distance[i][j] = min(distance[i - 1][j] + 1, distance[i][j - 1] + 1, distance[i - 1][j - 1] + change)
    return distance[-1][-1] / len(ref)

said = "please book a table for four at eight tonight"
for heard in ("please book a table for four at eight tonight",
              "please book a table for for at eight tonight",
              "please book table for four at eight",
              "please cook a table for forty eight tonight thank you"):
    print(f"WER {word_error_rate(said, heard):4.0%}  {heard}")
# Output:
# WER   0%  please book a table for four at eight tonight
# WER  11%  please book a table for for at eight tonight
# WER  22%  please book table for four at eight
# WER  56%  please cook a table for forty eight tonight thank you
```

Three things about WER to keep in mind:

- **It can exceed 100%**, because inserted words count as errors.
- **All errors count the same.** "for" in place of "four" is one error and harmless to a reader. "forty eight" in place of "four at eight" changes a booking. WER cannot tell these apart, so for an application, also check the words that matter: names, numbers, dates.
- **Clean up before comparing.** "4" against "four", or a missing comma, should not be counted as errors. Texts are normalised first, and how that is done changes the score.

## Speech synthesis

**Text-to-speech (TTS)** runs the other way, and classically in two steps.

1. An **acoustic model** turns text into a mel spectrogram: which sounds, how long, at what pitch.
2. A **vocoder** turns the spectrogram into a waveform.

The second step is needed because a mel spectrogram has thrown information away, and producing a natural-sounding waveform from it is itself a learning problem.

The difficulty in the first step is that text does not say how to say it. The same sentence can be a statement or a question, cheerful or flat. This is **prosody**: rhythm, stress and intonation. Getting it right is what separates a voice that sounds human from one that sounds like a machine reading.

Newer systems take a different route. A neural **audio codec** compresses sound into a sequence of discrete **audio tokens**, much as a tokenizer does for text (lesson 6.2). A language model then predicts audio tokens directly. This is how models that listen and speak in one network work, and why they can respond with timing and tone closer to conversation.

## What goes wrong with real voices

- **Accents, dialects and languages.** Accuracy follows the training data. Speech from groups under-represented in it is recognised worse, sometimes far worse. This is the representation problem from lesson 9.6, and it should be measured per group the same way.
- **Noise, distance and overlap.** A headset in a quiet room is easy. A phone on a table in a busy office with two people talking at once is not. Test on audio recorded the way your users will record it.
- **Who spoke?** Recognition gives words. Assigning them to speakers is a separate task called **diarisation**, and it has its own errors.
- **Invented text.** As above: check for output during silence.
- **Voice cloning.** A few seconds of someone's voice can now be enough to imitate it. That enables fraud and impersonation, and using a person's voice without consent is unlawful in many places. Systems that generate speech should make it identifiable as synthetic (lesson 9.8).
- **Voices are personal data.** A recording can identify a person and reveal health and emotion. Treat audio with the care described in lesson 9.7.

## Key takeaways

- Audio is a **waveform**: a list of samples. A sampling rate captures frequencies up to half of itself.
- A **spectrogram** shows which frequencies are present over time. The **log-mel spectrogram** is the standard input for speech models.
- **Speech recognition** uses an encoder for the audio and a decoder that writes text, with attention solving the alignment between them.
- Recognition is scored by **word error rate**. It treats all errors alike, so also check the words that matter.
- **Speech synthesis** turns text into a spectrogram and then a waveform, or predicts audio tokens directly. Prosody is the hard part.
- Accuracy varies by accent and recording conditions, decoders can invent text, and voices are personal data.

## Try it yourself

1. In the first example, sample a 5,000 Hz tone at 8,000 per second. Before running, predict what frequency is recorded.
2. In the spectrogram example, change the frame length to 100 samples. What happens to the reported frequencies, and why does a shorter frame know less about pitch?
3. Compute the WER for the reference "call me at nine" and the hypothesis "call me at nine please thank you". Is that a bad transcript? What does it say about the metric?
