#!/usr/bin/env bash
# Optional Thai ASR (Whisper turbo via sherpa-onnx, ~560 MB download from GitHub releases)
pip install -q sherpa-onnx numpy && mkdir -p ~/asr && cd ~/asr && curl -sSL -o t.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 && tar xjf t.tar.bz2 && rm t.tar.bz2 && ls ~/asr/sherpa-onnx-whisper-turbo
