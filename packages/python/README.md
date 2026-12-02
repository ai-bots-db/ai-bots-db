<img src="https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/assets/logo.svg" alt="AI Bots DB logo" width="64" height="64">

# AI Bots DB for Python

Every AI bot on the web, in one open list. Detect and verify AI crawlers (GPTBot, ClaudeBot, PerplexityBot…) by user-agent and official IP ranges.

The Python package for [AI Bots DB](https://aibotsdb.com) ([GitHub](https://github.com/ai-bots-db/ai-bots-db)), the open database of AI crawlers, fetchers and agents. Standard library only, Python 3.10+.

```sh
pip install ai-bots-db
```

## Usage

```python
from ai_bots_db import check, is_ai_bot, match_user_agent, verify_ip, find_bots_by_ip, filter_bots

is_ai_bot("Mozilla/5.0 ... GPTBot/1.4 ...")        # True
match_user_agent("... ClaudeBot/1.0 ...")["purpose"]  # "training"
verify_ip("20.171.207.1", "gptbot")                # True / False / None (no published ranges)

result = check(user_agent=ua, ip=ip)
result.bot, result.is_ai_bot, result.verified, result.spoofed
```

### Flask

```python
from flask import Flask, request, abort
from ai_bots_db import check

app = Flask(__name__)

@app.before_request
def block_ai_training():
    r = check(user_agent=request.headers.get("User-Agent"), ip=request.remote_addr)
    if r.spoofed or (r.bot and r.bot["purpose"] in ("training", "data-provider")):
        abort(403)
```

### Django middleware

```python
from django.http import HttpResponseForbidden
from ai_bots_db import check

class BlockAITrainingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        r = check(user_agent=request.META.get("HTTP_USER_AGENT"), ip=request.META.get("REMOTE_ADDR"))
        if r.spoofed or (r.bot and r.bot["purpose"] == "training"):
            return HttpResponseForbidden()
        return self.get_response(request)
```

## License

Code: MIT. Data: CC0 1.0. See the [main repository](https://github.com/ai-bots-db/ai-bots-db).
