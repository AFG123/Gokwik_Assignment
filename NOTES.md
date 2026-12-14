# Implementation notes

## AI log

- The first setup command failed in PowerShell because scripts were blocked. I switched to `npm.cmd` and verified the build.
- The AI suggested a model our key could not access. I listed the available models, chose one from that list, and tested a live request.
- The first version returned a generic 502 that hid the cause from me too. I added a server log for the provider status and error code. The key and customer message stay out of the log.

## Trade-offs

- I skipped batch requests and caching to spend the time testing single messages, retries, and timeouts.

## Scale

- A busy hour could hit the model provider's request limit first. I would measure peak traffic and set a limit for each merchant.
- A slow provider could leave too many requests waiting. I would cap the number of calls in progress and ask clients to retry later.
- Retries could push costs up during an outage. I would track cost per merchant and skip retries for errors like an invalid key.

## Quality

- Label a set of English, Hindi, and Hinglish messages by hand. Include unclear messages, and check how often the API gets each category and order ID right.
- Review a sample of high-confidence answers with support staff, especially cases the API did not send to a human. Add confirmed mistakes to the test set.
