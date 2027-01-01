# Roses on Scroll

Some people buy flowers for Christmas. I spent hours getting one to spin smoothly in JavaScript. 🌹

[**Open the card**](https://riosamson.github.io/roses-on-scroll/) · [Watch the 45-second tour](https://github.com/RioSamson/roses-on-scroll/raw/refs/heads/main/docs/tour.mp4)

[![A red rose suspended over the opening love note](docs/rose.jpg)](docs/tour.mp4)

Try clicking **No**. Once you’ve caught on, choose **Yes**, give the rose a spin and scroll. Tap a photo for a closer look. At the lake, the lights follow the piano.

<img src="docs/lake.jpg" width="49%" alt="A snow-covered tree beside the lake at dusk"> <img src="docs/card.jpg" width="49%" alt="The open card with an illustrated winter cabin">

## Run it locally

From the project folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000). No build step. Opening `index.html` directly uses the flat rose in Safari.

The rose follows a scroll path in [scroll.js](src/scroll.js). [Three.js](src/rose.js) handles the petals, and [Canvas](src/lake.js) draws the lake. The browser loads everything locally.

This public edition uses stock photos, a fictional letter and an original instrumental. [Credits](CREDITS.md)
