# n8n "Generate Audio" after January 6, 2027

n8n's OpenAI step **Generate Audio** offers two models, `tts-1` and `tts-1-hd`. OpenAI switches both off on **January 6, 2027**. From then on the step fails with

> The resource you are requesting could not be found

(n8n's wording for a 404. We asked `/v1/audio/speech` on December 30, 2026 for `gpt-audio-mini-2025-10-06`, off since July: OpenAI answers 404, `model_not_found`, "The model `gpt-audio-mini-2025-10-06` has been deprecated, learn more here: https://platform.openai.com/docs/deprecations". With that answer, n8n 3.7.6, 2.42.2 and 1.123.112 all show the sentence above.)

This repository has three ordinary n8n steps that take its place. Same OpenAI credential, same voice names, same binary field, and **the last step keeps the old name**, so everything behind it goes on as before.

## Take it

- **In the browser, nothing installed:** [choose your workflow file here](https://jmshinhwa.org/tools/n8n-workflow-repair/#speech) and get it back with the step exchanged. The file is read in your browser and sent nowhere.
- **Only the steps:** copy [`three-steps.json`](three-steps.json), paste it on your n8n canvas, choose your OpenAI credential in the middle step.
- **On the command line:** `node mend.js workflow.json > workflow.new.json` (Node 18 or later, no packages). It exchanges every such step in the file and leaves the rest as it is, retries and error output included. Speech you ask for in another way (an HTTP Request step, code, an agent's tool) is named, not exchanged: it ends the same day.

## What the three steps do

| | Step | What |
|---|---|---|
| 1 | `<name>: the text` | Edit Fields. Holds your text and voice, with the expressions you had. |
| 2 | `<name>: read aloud` | HTTP Request to `POST /v1/chat/completions` with `gpt-audio-1.5`, `modalities: ["text","audio"]`, and the instruction to read the text exactly as written. |
| 3 | `<name>` | Code. Turns the answer into the audio file under the field you had, and compares what was said with your text. |

## Why not just type another model name

| Model | `/v1/audio/speech` | Ends |
|---|---|---|
| `tts-1`, `tts-1-hd` | yes | January 6, 2027 |
| `gpt-4o-mini-tts` and its snapshots | yes | January 6, 2027 |
| `gpt-realtime-2.1-mini` (OpenAI's named replacement) | no, only the Realtime API (WebSocket, WebRTC) | no date |
| `gpt-audio-1.5` | no, but Chat Completions, one plain HTTP request | no date |

Read on December 30, 2026: [deprecations](https://developers.openai.com/api/docs/deprecations#2026-10-01-text-to-speech-models), [text to speech guide](https://developers.openai.com/api/docs/guides/text-to-speech), [gpt-audio-1.5](https://developers.openai.com/api/docs/models/gpt-audio-1.5), and `shutdown_date` in the answer of `GET /v1/models/{id}`. After January 6 no model is left on `/v1/audio/speech`. n8n's list: [source](https://github.com/n8n-io/n8n/blob/master/packages/%40n8n/nodes-langchain/nodes/vendors/OpenAi/v2/actions/audio/generate.operation.ts); the request for another model was [closed on December 25](https://github.com/n8n-io/n8n/issues/48714).

## What you should know before you switch it on

- **It can change your words.** `gpt-audio-1.5` is a chat model. OpenAI writes about its newer voices: "The model can change the wording even when you ask it to read the text exactly." Step 3 stops the run when fewer than 80 % of your words come back in order, or far too many do. Numbers are left out of the comparison ("3" is spoken as "three"). The limit stands in the first lines of the code as `least`.
- **It costs more.** Our sum from OpenAI's prices of December 30, 2026: $64 per million audio tokens at 20 tokens a second is about 8 cents a minute of speech. `tts-1` was $15 per million characters, about 1.5 cents for the same minute.
- **There is no `speed`.** If your step had one, it is asked for in words.
- **What was run:** the example in [`example/`](example), before and after, in n8n 3.7.6, 2.42.2 and 1.123.112, also inside a loop, and with one item refused while the other goes on to the next step. The files that came out were the same to the last byte as the ones the stand-in sent.
- **What wasn't:** the new voice itself. We haven't listened to it. Run one item by hand and listen before you switch your workflow on. If it does something odd, please open an issue with the text and the voice.

## Without OpenAI

If you run n8n on your own server and the text is English, you can keep the old step. [Kokoro-FastAPI](https://github.com/remsky/Kokoro-FastAPI) (Apache-2.0) maps `tts-1`, `tts-1-hd` and all six voices to its own ([list](https://github.com/remsky/Kokoro-FastAPI/blob/master/api/src/core/openai_mappings.json)). Make a second OpenAI credential in n8n with `http://YOUR-SERVER:8880/v1` as Base URL and choose it in the step. We ran n8n's half of this: the request goes to the new address unchanged. The server itself we haven't run.

## Also ending

`whisper-1`, the model behind n8n's "Transcribe a Recording", ends on February 26, 2027: [whisper-1-srt-vtt-replacement](https://github.com/jmshinhwa/whisper-1-srt-vtt-replacement). Every other OpenAI model in your code, with its date: [openai-model-retirement-check](https://github.com/jmshinhwa/openai-model-retirement-check).

Something else in the workflow is red? [We repair a copy and film it running before you pay](https://jmshinhwa.org/tools/n8n-workflow-repair/).

MIT. By [jmshinhwa](https://jmshinhwa.org/).
