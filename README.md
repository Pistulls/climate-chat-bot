# climate-chatter

A helpful chatbot for responding to climate change related online comments with factual responses

The original [brief](Project/Brief.md) contains the v0 design.

The live demo site is available [https://climate-chat.peterlester.dev/](here)

# Background

I started this project to simply using embedding for some climate related research pdf files and then use an LLM to pull answers from the source data with citation.

This repo is a more thorough build out of this with move source data, a full AWS infrastructure managed by Terraform, logging, security, rate limiting, guardrails.

# Design Overview

More details can be found in [brief](Project/Design.md).

![ClimateBotDesign2.png](Project/ClimateBotDesign3.png)


# Quick Start

Once you've done the setup below (a `.env` file and `aws sso login`), these run everything locally from the repo root. `make` on its own lists them.

| Command | What it does |
|---|---|
| `make install` | Installs the Python (uv) and UI (pnpm) dependencies |
| `make dev` | Runs the local API and the UI together; open the Local URL Vite prints (http://localhost:5173 unless that port is taken). Ctrl-C stops both |
| `make service` | Runs only the local API, on http://127.0.0.1:8000/api/chat |
| `make ui` | Runs only the UI, on http://localhost:5173 or the next free port (it forwards `/api` to port 8000) |
| `make test` | Runs the Python and UI unit tests and the UI type check (no network needed) |
| `make lint` | Checks Python lint and formatting |
| `make format` | Fixes Python lint and formatting where ruff can |
| `make build-lambda` | Builds the Lambda zip in `build/lambda/` |

# Setup

To use this project you will need to:

1. Manually download the documents in [index.md](sources/index.md), you can add anything you like to these, they form the knowledge based of the chat-bot.
2. Setup the infrastructure on your own AWS account
3. Ingest the documents in to the vector database
4. Setup the API keys in the env variables

You can find all the details in [SETUP.md](SETUP.md)