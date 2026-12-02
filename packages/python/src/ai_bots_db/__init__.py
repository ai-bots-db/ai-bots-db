"""AI Bots DB: detect and verify AI crawlers, fetchers and agents.

Website: https://aibotsdb.com
The data ships with the package (generated from https://github.com/ai-bots-db/ai-bots-db).
No dependencies; standard library only.
"""

from __future__ import annotations

import ipaddress
import json
from dataclasses import dataclass
from functools import lru_cache
from importlib import resources
from typing import Any, Iterable, Optional

__all__ = [
    "PURPOSES",
    "CheckResult",
    "bots",
    "ip_ranges",
    "get_bot",
    "match_user_agent",
    "is_ai_bot",
    "verify_ip",
    "find_bots_by_ip",
    "check",
    "filter_bots",
]

__version__ = "1.1.0"

PURPOSES = ("training", "search", "user-fetch", "agent", "data-provider", "unknown")

Bot = dict  # a bot entry, see schema/bot.schema.json


def _load(name: str) -> Any:
    return json.loads(resources.files(__package__).joinpath("data", name).read_text(encoding="utf-8"))


bots: list[Bot] = _load("bots.json")
ip_ranges: dict[str, dict] = _load("ip-ranges.json")

_by_id = {b["id"]: b for b in bots}
_ua_index = sorted(
    ((b, b["userAgent"]["pattern"].lower()) for b in bots if b.get("userAgent")),
    key=lambda item: len(item[1]),
    reverse=True,
)


@lru_cache(maxsize=None)
def _networks(bot_id: str) -> tuple:
    entry = ip_ranges.get(bot_id)
    if not entry:
        return ()
    return tuple(ipaddress.ip_network(p, strict=False) for p in entry["prefixes"])


def _parse_ip(ip: str):
    try:
        addr = ipaddress.ip_address(str(ip).strip().strip("[]").split("%")[0])
    except ValueError:
        return None
    if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped:
        return addr.ipv4_mapped
    return addr


def get_bot(id_or_name: str) -> Optional[Bot]:
    """Look up a bot by id ("gptbot") or name ("GPTBot")."""
    if not id_or_name:
        return None
    key = id_or_name.lower()
    return _by_id.get(key) or next((b for b in bots if b["name"].lower() == key), None)


def match_user_agent(user_agent: Optional[str]) -> Optional[Bot]:
    """Identify the AI bot behind a User-Agent header, or None."""
    if not user_agent:
        return None
    ua = user_agent.lower()
    for bot, needle in _ua_index:
        if needle in ua:
            return bot
    return None


def is_ai_bot(user_agent: Optional[str]) -> bool:
    """True when the User-Agent belongs to a known AI bot."""
    return match_user_agent(user_agent) is not None


def verify_ip(ip: str, bot: "str | Bot") -> Optional[bool]:
    """True/False if the IP is/isn't in the bot's official ranges; None if none are published."""
    entry = get_bot(bot) if isinstance(bot, str) else bot
    if not entry:
        return None
    networks = _networks(entry["id"])
    if not networks:
        return None
    addr = _parse_ip(ip)
    if addr is None:
        return False
    return any(addr.version == n.version and addr in n for n in networks)


def find_bots_by_ip(ip: str) -> list[Bot]:
    """Bots whose published IP ranges contain the address."""
    addr = _parse_ip(ip)
    if addr is None:
        return []
    return [
        _by_id[bot_id]
        for bot_id in ip_ranges
        if bot_id in _by_id and any(addr.version == n.version and addr in n for n in _networks(bot_id))
    ]


@dataclass(frozen=True)
class CheckResult:
    bot: Optional[Bot]
    is_ai_bot: bool
    verified: Optional[bool]
    """True: IP in official ranges. False: ranges published but IP not in them. None: cannot verify."""
    spoofed: bool


def check(user_agent: Optional[str] = None, ip: Optional[str] = None) -> CheckResult:
    """Identify and verify a request in one call."""
    bot = match_user_agent(user_agent)
    verified = verify_ip(ip, bot) if bot and ip else None
    return CheckResult(bot=bot, is_ai_bot=bot is not None, verified=verified, spoofed=verified is False)


def filter_bots(
    purpose: "str | Iterable[str] | None" = None,
    operator: Optional[str] = None,
    status: Optional[str] = None,
) -> list[Bot]:
    """Filter bots by purpose, operator name or status."""
    purposes = None if purpose is None else ({purpose} if isinstance(purpose, str) else set(purpose))
    op = operator.lower() if operator else None
    return [
        b
        for b in bots
        if (purposes is None or b["purpose"] in purposes)
        and (op is None or b["operator"]["name"].lower() == op)
        and (status is None or b["status"] == status)
    ]
