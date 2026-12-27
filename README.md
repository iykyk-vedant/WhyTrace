# WhyTrace — Advent of 0G

WhyTrace is a developer's decision companion powered by 0GM-2.0. It helps a developer document technical choices, compare alternatives and later recall why an earlier decision was made, using dated quotes rather than invented explanations.

This project extends the official MIT-licensed 0G Advent starter. The command-line app keeps conversation turns locally and supports local commands (/help, /status, /exit). The memory-save command preserves original timestamps and the campaign header. A function-calling journal records, searches and lists real coding decisions locally (npm run tool). Fresh-session recall queries 0GM-2.0 without including local conversation history.

## Start locally (Windows PowerShell)

    cd D:\Ogevent
    npm.cmd ci
    Copy-Item .env.example .env # only if .env does not already exist
    notepad .env
    npm.cmd run chat

Use your own key from https://pc.0g.ai/dashboard/api-keys and your own claimed account.
Do not publish .env, data/, keys, private conversations, or sensitive notes.
For commands and the date-specific checklist, read ADVENT.md. See STARTER.md for the original reference.

## Checks (offline)

    npm.cmd run typecheck
    npm.cmd test

Tests do not use your account or send usage to 0G. Successful offline tests are not proof of real usage or stamped doors.

## Credits
Adapted from https://github.com/0gfoundation/advent-of-0g-starter (MIT). See LICENSE. ChatGPT assisted with the customization and tests.
