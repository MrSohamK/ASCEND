import { assistants } from './assistants'
type Provider = { reply: (domain: number, prompt: string) => Promise<string> }
const scripted: Provider = {
  async reply(domain, prompt) {
    if (/suicid|self.harm|hurt myself|kill myself/i.test(prompt))
      return 'ASCEND cannot provide crisis support. In India call 112 if in immediate danger, or Tele-MANAS on 14416 for mental health support.'
    return assistants[domain][3]
  },
}
const gemini: Provider = {
  async reply(domain) {
    const [name, purpose, question, , limit] = assistants[domain]
    const model = encodeURIComponent(process.env.GEMINI_MODEL || 'gemini-2.5-flash')
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY!, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: [
                    name,
                    purpose,
                    limit,
                    'No clinical, financial or medical advice. Answer briefly.',
                    question,
                  ].join(' '),
                },
              ],
            },
          ],
        }),
      },
    )
    if (!response.ok) throw Error('Provider unavailable')
    const data = await response.json()
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (typeof answer !== 'string') throw Error('Empty response')
    return answer
  },
}
export async function answer(domain: number, prompt: string, consent: boolean) {
  const live = !!process.env.GEMINI_API_KEY && consent && domain !== 7 && prompt === assistants[domain][2]
  return { live, answer: await (live ? gemini : scripted).reply(domain, prompt) }
}
