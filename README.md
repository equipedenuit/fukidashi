<p align="center"><img src="docs/icon.png" width="96" alt="" style="border-radius:22px"></p>

<h1 align="center">Fukidashi</h1>

<p align="center"><b>Understand any line of Japanese without leaving the page.</b></p>

Fukidashi is a small Android app for reading manga, novels, and websites in Japanese. Select a line in the app you are reading in, and a card opens over the page with a natural translation, followed by the words and grammar that matter. Touch the page to close the card and keep reading.

It is named after 吹き出し (*fukidashi*), the speech bubble. It works in any app where text can be selected, such as a manga reader with text recognition, a browser, or an e-book reader. The answers come from Gemini 3.8 Flash through [OpenRouter](https://openrouter.ai), with your own key.

## Features

### Read

<p align="center">
  <img src="docs/screenshots/menu.jpg" alt="Fukidashi in the text selection menu" width="300">
  <img src="docs/screenshots/card.jpg" alt="Card with the translation, the words, and the grammar of the line" width="300">
</p>

- **In the selection menu.** Select text, and then choose **Fukidashi**. There is no app to switch to and nothing to paste.
- **Translation first.** The line and its translation are always at the top. Copy them or listen to them with one tap.
- **Words and grammar.** Each word, form, or expression a learner might trip on is explained, with its reading in hiragana.

### Go further

<p align="center">
  <img src="docs/screenshots/deepdive.jpg" alt="Grammar Deep Dive, with the steps that build a form" width="300">
</p>

- **Grammar Deep Dive.** One button takes each grammar point of the line apart: how the form is built, step by step, what it does in this line, and two more examples.
- **Your own questions.** Ask anything about the line, such as its tone or the form of a verb, and follow up on the answer.
- **Lines are remembered.** The last 200 lines are kept on the device, so opening one again is instant and free.

### Read on an e-reader

<p align="center">
  <img src="docs/screenshots/eink.jpg" alt="Card in E-ink mode, black on white" width="300">
</p>

- **E-ink mode.** Black text on white with clear outlines, no animation, and no gray over the page. Each answer appears at once instead of word by word, to avoid screen refreshes.

## Requirements

- A phone, a tablet, or an e-reader with **Android 8** or later
- An internet connection
- An **OpenRouter** key, which is paid by use

## Installation

### 1. Get an OpenRouter key

1. Create an account on [openrouter.ai](https://openrouter.ai), and add a few dollars of credit.
2. Open [Keys](https://openrouter.ai/keys), create a key, and copy it. Set a credit limit on the key to keep spending under control.

### 2. Install the app

1. On the device, open the [latest release](https://github.com/equipedenuit/fukidashi/releases/latest), and download the `.apk` file.
2. Open the file. If Android asks, allow the browser to install apps.

### 3. Add the key

1. Open **Fukidashi** from the app list.
2. Paste the key, and then press **Save**.
3. On an e-reader, turn on **E-ink mode**.

### 4. Read

1. In any app, select Japanese text.
2. In the menu that appears, choose **Fukidashi**. It may be behind the **⋮** button.

## What it costs

These figures were measured in December 2026 on short lines of manga. OpenRouter adds a small fee when you buy credits.

| | Per line | 1,000 lines |
|---|---|---|
| **Translation** | About $0.00015 | About $0.15 |
| **Words and grammar** | About $0.0007 | About $0.70 |
| **Both, for each new line** | Less than $0.001 | About $0.85 |
| **Grammar Deep Dive**, only when you press the button | About $0.004 | About $4 |

Each question about a line is sent, and billed, separately.

## Privacy and risks

Your key and the last 200 lines stay on the device, unencrypted, in the private storage of the app. Fukidashi has no analytics, and it does not contact any service until you choose it in the menu.

| Feature | Service | What it receives |
|---|---|---|
| Translations, explanations, deep dives, and questions | OpenRouter, then Google | The selected text and your questions |
| Listening | The text-to-speech engine of the device | The line or its translation |

Keep in mind:

- **Only the selected text is sent.** Fukidashi does not see the page, so it can miss who is speaking or who the line is about.
- **Answers can be wrong.** They are written by an AI model. Check a dictionary when in doubt.
- **Do not select private text.** Read the [OpenRouter privacy policy](https://openrouter.ai/privacy), and check its data settings.

## Troubleshooting

| Problem | Solution |
|---|---|
| **Fukidashi** is not in the menu | Look behind the **⋮** button. Some apps use their own menu, which does not list other apps. |
| The API key is not valid | Open **Fukidashi** from the app list, and paste the key again. |
| The account is out of credit | Add credit on [openrouter.ai](https://openrouter.ai). |
| OpenRouter is not reachable | Check the internet connection of the device. |
| Nothing is read aloud | Install a Japanese voice in the text-to-speech settings of Android. |

To build the app or change it, see [Notes for developers](docs/DEVELOPMENT.md).

## Credits and license

Fukidashi is licensed under **GPL-3.0**. Its questions to the model are adapted from [Telly](https://github.com/bee-san/telly) (GPL-3.0). The app icon is the [漫画 illustration](https://www.irasutoya.com/2018/01/blog-post_550.html) by いらすとや (Irasutoya), used under [its terms of use](https://www.irasutoya.com/p/terms.html); its copyright stays with the author. The design follows [Obi](https://github.com/equipedenuit/obi), shared with Mimizuku, Terebi, and Hitaru. The fonts are [Instrument Sans](https://github.com/Instrument/instrument-sans) and [Shippori Mincho](https://github.com/fontdasu/ShipporiMincho), both under the SIL Open Font License.
