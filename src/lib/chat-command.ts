export function chatCommand(text: string, messageCount: number): string | undefined {
  if (text === "/help") return "/status: count session messages; /exit: end session. Other text is sent to WhyTrace.";
  if (text === "/status") return `${messageCount} messages in this session (excluding system prompt).`;
  return undefined;
}
