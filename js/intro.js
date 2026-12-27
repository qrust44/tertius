// The first call. The arbiter who had this office before tells the player where they are and what is wanted of them. Data only.
const t = (en, cs) => ({ en, cs });
export default {
  name: 'Silas', role: t('on the phone', 'v telefonu'),
  lines: [
    { say: t('You picked up. Good. It’s Silas. That office was mine until yesterday. The desk is yours now, and so are the people who climb up to it.',
      'Zvedáš to, výborně. Tady Silas. Ta kancelář byla do včerejška moje. Teď je ten stůl tvůj a lidi, co k němu lezou po schodech, taky.'),
      ask: t('Why don’t they go to the police?', 'Proč nejdou na policii?') },
    { say: t('Because there isn’t any. No police, no courts, no state. If you want protection, you pay an agency. On our street that’s Ironhold or Sureguard.',
      'Protože žádná není. Ani policie, ani soudy, ani stát. Kdo chce ochranu, platí si agenturu. U nás v ulici je to Ironhold nebo Sureguard.'),
      ask: t('And when their clients fall out?', 'A když se jejich klienti pohádají?') },
    { say: t('Then the agencies can fight, which is expensive. Or both sides agree on a third person to judge it. An arbiter. That’s you.',
      'Pak se agentury můžou poprat, a to je drahé. Nebo se obě strany shodnou na někom třetím, kdo to rozsoudí. Na rozhodci. A to jsi ty.'),
      ask: t('How do I do that?', 'A jak se to dělá?') },
    { say: t('Read the papers and look for what doesn’t fit. Then ask. They only have patience for a few questions, it goes down with the candle. In the end you write a verdict and one reason for it.',
      'Přečti papíry a hledej, co v nich nesedí. Pak se ptej. Trpělivost mají jen na pár otázek, ubývá jim jako ta svíčka. Nakonec napíšeš verdikt a k němu jeden důvod.'),
      ask: t('What if they ignore it?', 'Co když se na to vykašlou?') },
    { say: t('They can. You have nobody to send after them. People obey you only as long as they trust you. And they will remember your reason and bring it back to you.',
      'To můžou. Nemáš koho za nimi poslat. Poslechnou tě, jen dokud ti věří. A ten důvod si zapamatují a jednou ti ho připomenou.'),
      ask: t('There’s somebody on the stairs.', 'Někdo jde po schodech.') },
    { say: t('That’ll be the two with the cars, they’ve been shouting down there for an hour. Good luck. I’m going to sleep.',
      'To budou ti dva s auty, řvou tam dole už hodinu. Hodně štěstí. Já jdu spát.'),
      ask: t('Hang up', 'Zavěsit') },
  ],
};
