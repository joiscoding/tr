export type Prompt = {
  id: string;
  theme: string;
  text: string;
};

export const PROMPTS: Prompt[] = [
  {
    id: "funny",
    theme: "Funny",
    text: "A Cursor agent walks into a Singapore hawker center and asks for chicken rice with extra context. The uncle says the queue is long, the GPU is hot, and the JSON still has one missing bracket. Everyone nods because this is basically production. Somewhere near Marina Bay, a founder confidently explains that the bug is not a bug, it is just an autonomous feature discovering itself.",
  },
  {
    id: "serious",
    theme: "Serious",
    text: "Singapore is becoming a focused hub for practical AI engineering. Teams are moving beyond demos into reliable systems with clear evaluations, safer deployment practices, and thoughtful product design. The best builders treat models as one part of a larger system: data quality, latency, user trust, monitoring, and maintainable code all matter as much as the model choice itself.",
  },
  {
    id: "more-ai",
    theme: "More AI",
    text: "Modern AI applications combine retrieval, tool calling, memory, streaming interfaces, and evaluation loops. A strong agent does not simply generate text; it plans, calls APIs, checks intermediate results, and adapts when the environment changes. In Cursor, that means the model can read code, propose changes, run feedback cycles, and help engineers move faster without losing control of the system.",
  },
  {
    id: "singapore",
    theme: "Singapore",
    text: "From Changi Airport to Marina Bay, Singapore feels engineered for momentum. The trains arrive, the Wi-Fi works, and a developer can finish a pull request between kopi and lunch. AI meetups spill into hotel lobbies, founders compare agent workflows, and someone always has a recommendation for the best laksa within walking distance of the conference venue.",
  },
  {
    id: "cursor",
    theme: "Cursor",
    text: "Cursor changes the rhythm of programming. You describe the shape of a feature, inspect the diff, and keep the final judgment in your own hands. The best workflow is not letting the model drive blindly; it is pairing with an assistant that can search, edit, test, and explain while you steer the product decisions and keep the codebase coherent.",
  },
  {
    id: "startup-pitch",
    theme: "Startup Pitch",
    text: "Our platform is the operating system for agentic productivity in Southeast Asia. It connects enterprise knowledge, developer tools, and real-time evaluation into one magical command center. The demo is mostly working, the deck has gradients, and the founder says the total addressable market includes every person who has ever opened a spreadsheet and sighed deeply.",
  },
];

export function getPromptById(id: string): Prompt | undefined {
  return PROMPTS.find((p) => p.id === id);
}

export function getRandomPrompt(): Prompt {
  const index = Math.floor(Math.random() * PROMPTS.length);
  return PROMPTS[index]!;
}
