"""Regression coverage for Perplexity SSE response-shape changes."""

import json

import pytest

from perplexity.client import normalize_sse_message
from perplexity.exceptions import ParsingError
from perplexity.server.app import extract_clean_result, extract_usable_result


def test_normalizes_legacy_final_step() -> None:
    answer_data = {
        "answer": "Legacy answer",
        "chunks": [{"url": "https://example.com/legacy", "title": "Legacy"}],
    }
    message = {
        "text": json.dumps(
            [
                {
                    "step_type": "FINAL",
                    "content": {"answer": json.dumps(answer_data)},
                }
            ]
        )
    }

    normalized = normalize_sse_message(message)

    assert normalized["answer"] == "Legacy answer"
    assert normalized["chunks"] == answer_data["chunks"]


def test_normalizes_current_blocks_payload() -> None:
    message = {
        "final": True,
        "blocks": [
            {
                "intended_usage": "ask_text",
                "markdown_block": {"answer": "Current answer", "chunks": ["a", "b"]},
            },
            {
                "intended_usage": "web_results",
                "web_result_block": {
                    "web_results": [
                        {"name": "Official source", "url": "https://www.cve.org/example"}
                    ]
                },
            },
        ],
    }

    normalized = normalize_sse_message(message)
    clean = extract_clean_result(normalized)

    assert normalized["answer"] == "Current answer"
    assert clean["answer"] == "Current answer"
    assert clean["sources"] == [
        {"title": "Official source", "url": "https://www.cve.org/example"}
    ]


def test_app_extracts_current_blocks_without_client_normalization() -> None:
    response = {
        "blocks": [
            {"markdown_block": {"answer": "Defense-in-depth answer"}},
            {
                "web_result_block": {
                    "web_results": [{"name": "CVE", "url": "https://www.cve.org"}]
                }
            },
        ]
    }

    result = extract_usable_result(response, "test search")

    assert result["answer"] == "Defense-in-depth answer"
    assert result["sources"] == [{"title": "CVE", "url": "https://www.cve.org"}]


def test_rejects_structurally_successful_payload_without_answer() -> None:
    with pytest.raises(ParsingError, match="payload without a usable answer"):
        extract_usable_result({"final": True, "status": "completed"}, "test search")
