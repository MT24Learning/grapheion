# Grapheion

An app for Android and computers that turns a few answers into a finished CV, letter of application or research paper, as a PDF. No internet, no account, no ads. In English and French.

**Page, with the real app to try:** https://mt24learning.github.io/grapheion/

![Three finished CVs beside the words: You write the facts. It sets the page.](site/og-image.png)

*Grapheion* (γραφεῖον) was the writing office of Greek and Roman Egypt, where documents were drawn up and kept.

## What it makes

- **CV**: one question at a time, on as many pages as the work needs, in six designs. An old CV can come in as a PDF.
- **Applications**: eleven kinds of letter, for work, offices and universities, signed with your finger.
- **Articles**: a one-page summary, a full paper, or a LaTeX folder for Overleaf or a journal. Equations in LaTeX, figures drawn from your numbers, references from BibTeX.

The text in the PDF can be selected and copied, in the order in which it is read.

The documents are kept inside the app and go if the app is removed. **Backup** saves them all in one file, and opens it again.

## Install it

1. On your phone, download [`Grapheion-1.3.3.apk`](download/Grapheion-1.3.3.apk) and open it.
2. Android asks whether your browser may install apps. Allow it, then tap Install.
3. Open Grapheion and choose what to make.

Needs Android 8 or later. SHA-256 of the file: `8437581662bc47a8a1f27423d1d1261f8de8906597c41d2fc8c23ec74a231561`

## On a computer

Open https://mt24learning.github.io/grapheion/web/ in Chrome or Edge and press **Install**. Grapheion gets its own window and works without the internet. The documents stay in that browser, and the PDF is made by the print window: choose "Save as PDF". A backup from the phone opens on the computer, and the other way round. In Safari on a Mac, choose File, then Add to Dock.

## How it is made

| Part | Where |
| --- | --- |
| The designs | [`assets/shapes.js`](app/src/main/assets/shapes.js), [`assets/series.js`](app/src/main/assets/series.js) |
| Pages: what goes on which sheet | [`assets/long.js`](app/src/main/assets/long.js), [`assets/flow.js`](app/src/main/assets/flow.js) |
| Reading an old CV | [`assets/read.js`](app/src/main/assets/read.js) |
| The letters | [`assets/letters.js`](app/src/main/assets/letters.js) |
| LaTeX and BibTeX | [`assets/tex.js`](app/src/main/assets/tex.js) |

On Android the app is a WebView around local files, and its [manifest](app/src/main/AndroidManifest.xml) does not ask for the internet permission. [`web/`](web) is the same page with a browser in the place of Android.

## Build it

No Gradle. `build.sh` calls the Android tools one after another: `aapt2`, `javac`, `dx`, `zipalign` and `apksigner`. Give it the paths and your own signing key:

```sh
export ANDROID_JAR=… RES_JAR=… AAPT2=… KEYSTORE=… KEYPASS=…
./build.sh
```

An APK signed with another key cannot update the released one, so remove the released app before you install your own build.

## Test it

The tests use the app in Google Chrome, print real PDFs and read them back. They need Python with Playwright, and Poppler (`pdftotext`, `pdfinfo`, `pdftoppm`).

```sh
cd test && python3 flow.py && python3 pages.py && python3 layouts.py && python3 web.py
```

## Licence

The code is under the [MIT License](LICENSE). [KaTeX](https://katex.org) 0.19.1 is under the [MIT License](app/src/main/assets/katex/LICENSE.txt), [PDF.js](https://mozilla.github.io/pdf.js/) 6.5.438 under the [Apache License 2.0](app/src/main/assets/pdf/LICENSE.txt), and the fonts under the [SIL Open Font License](app/src/main/assets/fonts/OFL.txt). The MT24 and Elenkosmos names and logos are © 2026 Mohammed Tahri, all rights reserved.

Made by Mohammed Tahri as part of [MT24 Elenkosmos](https://mt24elenkosmos.github.io/). Questions: mt24learning.support@gmail.com
