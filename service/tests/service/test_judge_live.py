"""The judge's planted-fault cases (eval/judge_traps.toml) against the real MODEL_JUDGE on
OpenRouter. Run with: uv run pytest -m live service/tests/service/test_judge_live.py

Every trap must be caught, and every sound part left alone (Plan 07, Phases 2 and 3).
"""

import pytest

from climate_chat.service.judge import run_card_traps, run_reply_traps

pytestmark = pytest.mark.live


@pytest.fixture(scope="module")
def judge():
    from climate_chat.config import load_service_settings
    from climate_chat.openrouter import ChatClient
    from climate_chat.service.secrets import SecretStore

    s = load_service_settings()
    if not s.model_judge:
        pytest.skip("MODEL_JUDGE isn't set")
    chat = ChatClient.from_api_key(SecretStore(s).openrouter_key(), s.model_judge)
    return chat, s.model_judge, s.max_tokens["judge"]


def test_card_traps_are_all_caught(judge):
    results = run_card_traps(*judge)
    missed = [f"{trap.note}: " + "; ".join(problems) for trap, _j, problems in results if problems]
    assert not missed, f"{len(missed)}/{len(results)} traps missed:\n" + "\n".join(missed)


def test_reply_traps_are_all_caught(judge):
    results = run_reply_traps(*judge)
    missed = [f"{trap.note}: " + "; ".join(problems) for trap, _j, problems in results if problems]
    assert not missed, f"{len(missed)}/{len(results)} traps missed:\n" + "\n".join(missed)
