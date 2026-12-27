# Advent checklist — WhyTrace

Campaign: https://advent.0g.ai/
Rules: https://advent.0g.ai/rules

The rules disallow automated or fake usage. Each real challenge interaction and form submission must be performed by the participant. No scripts generate fake activity, answers or proofs. Each API call must use model 0gm-2.0 and X-0G-Source-Id: advent-of-0g.

## I and II — available now
- Name: WhyTrace.
- Set ZG_API_KEY in .env locally (not in chat). Run npm.cmd run chat.
- Write your own genuine Christmas wish and three facts; then have at least five real messages in a conversation about a past project and why you made a choice.
- /status shows message count; /exit stops. Check that data/log.jsonl exists. Keep it private.
- Submit the real public proof link and name on Door I, and the public proof link on Door II. The event accepts a public repo/gist or qualifying X post. Do not publish personal logs.

## III — available now (Golden Stamp deadline 27 Dec 11:30 IST)
After genuine chat, review the chat log and any chosen documents for secrets. The official sample texts are supplied as an allowed alternative when you lack long notes.

    npm.cmd run save -- --with samples/a-christmas-carol.txt samples/the-cricket-on-the-hearth.txt

Review the token count (more than 65,536) and estimated cost before confirming. Prices in prices.json are estimates; verify current billing/credit. The service stores the submitted conversation in account memory. Do not send sensitive files. After a successful response, use the real saved-file description and public proof in Door III. Optional Golden Stamp: describe WhyTrace in your own words based on actual work.

## IV — available now, only after III save
    npm.cmd run ask -- "What was my Christmas wish? Quote my exact words and the date."
Ask two more specific questions in separate commands about real details from your conversation. Use the actual output for your Memory Card, never a fabricated answer/date. Submit genuine proof and citation after checking recall.

## V — unlocks 28 Dec 05:30 IST
Check https://advent.0g.ai/#door-5 for exact task. Official 0gm-memory supports OpenCode and manual invocation. The commands below are a starting point, not a claim of completion:
    uvx 0gm-memory --help
Install or configure the project-only MCP connection after reviewing the official documentation:
https://github.com/0gfoundation/0gm-memory
Use the same account key via environment variable, not a committed literal. Never enable automatic session uploads or import unrelated/private transcripts. Review exactly what will be transmitted and only use genuine, relevant session history. The tool may require around 70,000 tokens; a short buffer is not a successful save. Use the starter's ask command for a legitimate campaign-header query as required by the door.

## VI — unlocks 29 Dec 05:30 IST
    npm.cmd run tool
Try the custom decision-journal function using a genuine decision and reasoning. Verify the function result and private local output before completing the door. Check exact instructions when it opens.

## VII — unlocks 30 Dec 05:30 IST
Publish source-only repository or deployment after reviewing files and permissions. Never publish .env or data. Review the actual successful recall result again and use a real proof link. Check exact door instructions when it opens.

## Lanterns
Four readings and one attempt per question. Open each postcard and read it carefully, then answer yourself. Do not automate quizzes.

## Deadlines
- Catch-up ends 1 Jan 2027 05:29 IST.
- First rewards scheduled 2 Jan (compute credits, not cash).
- For the second reward half, successful finishers personally use 0GM-2.0 on five different days 3–15 Jan with the campaign header. Use real work, not an automated cron/padding script. Rewards scheduled 16 Jan.
- Credits expire 1 Feb 2027 05:29 IST.
