# Local development shortcuts. Run `make` (or `make help`) to list them.
# Setup details (the .env values, AWS SSO, Node and pnpm versions) are in SETUP.md.

.DEFAULT_GOAL := help
.PHONY: help install dev service ui test lint format build-lambda

help: ## List the targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  make %-13s %s\n", $$1, $$2}'

install: ## Install the Python and UI dependencies
	uv sync
	pnpm --dir ui install

dev: ## Run the service and the UI together (Ctrl-C stops both)
	@echo "API: http://127.0.0.1:8000/api/chat   UI: the Local URL Vite prints below (5173 unless taken)"
	@$(MAKE) --no-print-directory -j2 service ui

service: ## Run only the local API on port 8000 (needs .env and aws sso login)
	uv run python -m climate_chat.service.local

ui: ## Run only the UI on port 5173; it forwards /api to port 8000
	pnpm --dir ui dev

test: ## Run the Python and UI unit tests, and the UI type check
	uv run pytest
	pnpm --dir ui test
	pnpm --dir ui typecheck

lint: ## Check Python lint and formatting
	uv run ruff check .
	uv run ruff format --check service

format: ## Fix Python lint and formatting where ruff can
	uv run ruff check --fix .
	uv run ruff format service

build-lambda: ## Build the Lambda zip in build/lambda/
	scripts/build_lambda.sh
