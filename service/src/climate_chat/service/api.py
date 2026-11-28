"""Request parsing and JSON responses for POST /api/chat (Design.md, Front end and API)."""

from __future__ import annotations

import json
import unicodedata
from dataclasses import dataclass
from typing import Any

STYLES = ("match", "neutral")
PLATFORMS = ("x", "youtube", "facebook")

JSON_HEADERS = {"content-type": "application/json"}


class ApiError(Exception):
    """An error reply: HTTP status, a stable code for the UI and a human-readable message."""

    def __init__(self, status: int, code: str, message: str):
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message

    def to_response(self) -> dict[str, Any]:
        return _response(self.status, {"error": self.code, "message": self.message})


@dataclass(frozen=True)
class ChatRequest:
    comment: str
    turnstile_token: str
    platform: str | None
    style: str
    subject: str | None = None  # what the comment is under (untrusted)
    thread: str | None = None  # the message it replies to (untrusted)


def unavailable() -> ApiError:
    """503: a dependency we can't do without (OpenRouter credit, Cloudflare) is unavailable."""
    return ApiError(503, "unavailable", "Sorry, I can't answer right now. Please try later.")


def sold_out() -> ApiError:
    """503: the OpenRouter key's credit cap is spent. Nothing works until it's topped up, so
    the page closes the form rather than offering Retry."""
    return ApiError(
        503,
        "sold_out",
        "The chat bot has used up its credit for now. Please come back later.",
    )


def upstream_error() -> ApiError:
    """502: a model call failed, or its output failed the checks after one retry."""
    return ApiError(
        502, "upstream_error", "Sorry, I couldn't write a sourced reply. Please try again."
    )


def ok_response(payload: dict[str, Any]) -> dict[str, Any]:
    return _response(200, payload)


def _response(status: int, payload: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status,
        "headers": JSON_HEADERS,
        "body": json.dumps(payload, ensure_ascii=False),
    }


def _bad(message: str) -> ApiError:
    return ApiError(400, "bad_request", message)


def _clean(text: str) -> str:
    # NFC, so an accent typed as a separate combining mark counts once.
    return unicodedata.normalize("NFC", text.strip())


def context_field(data: dict[str, Any], field: str, cap: int) -> str | None:
    """An optional free-text field: absent or blank is None, otherwise capped like the
    comment."""
    value = data.get(field)
    if value is None:
        return None
    if not isinstance(value, str):
        raise _bad(f"{field} must be a string.")
    value = _clean(value)
    if not value:
        return None
    if len(value) > cap:
        raise ApiError(400, f"{field}_too_long", f"The {field} must be {cap} characters or fewer.")
    return value


def parse_request(
    body: str | None,
    *,
    max_chars: int,
    max_subject_chars: int = 300,
    max_thread_chars: int = 1000,
) -> ChatRequest:
    """Validate the body. Free checks only: the length caps come before the token check,
    and a missing token is a 403 without any call to Cloudflare."""
    try:
        data = json.loads(body or "")
    except json.JSONDecodeError:
        raise _bad("The request body must be JSON.") from None
    if not isinstance(data, dict):
        raise _bad("The request body must be a JSON object.")

    comment = data.get("comment")
    if not isinstance(comment, str) or not comment.strip():
        raise _bad("comment must be a non-empty string.")
    comment = _clean(comment)

    style = data.get("style") or "match"
    if style not in STYLES:
        raise _bad(f"style must be one of {', '.join(STYLES)}.")
    platform = data.get("platform") or None
    if platform is not None and platform not in PLATFORMS:
        raise _bad(f"platform must be one of {', '.join(PLATFORMS)}.")

    # len() counts code points, so an emoji or an accented letter is one character.
    if len(comment) > max_chars:
        raise ApiError(
            400, "comment_too_long", f"The comment must be {max_chars} characters or fewer."
        )

    subject = context_field(data, "subject", max_subject_chars)
    thread = context_field(data, "thread", max_thread_chars)

    token = data.get("turnstile_token")
    if not isinstance(token, str) or not token:
        raise ApiError(403, "turnstile_failed", "The bot check is missing. Please try again.")

    return ChatRequest(
        comment=comment,
        turnstile_token=token,
        platform=platform,
        style=style,
        subject=subject,
        thread=thread,
    )
