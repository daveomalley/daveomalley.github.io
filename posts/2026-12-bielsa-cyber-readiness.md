---
title: "Train Like El Loco: Bielsa's Lessons for Cyber Readiness"
date: 2026-12-19
tag: Incident response
summary: "A plan is not a performance, and an Argentine football coach with a bucket worked that out long before most security teams did."
---

# Train Like El Loco: Bielsa's Lessons for Cyber Readiness

*A plan is not a performance, and an Argentine football coach with a bucket worked that out long before most security teams did.*

**TL;DR:** Marcelo Bielsa won hearts, a title and a FIFA Fair Play award by preparing obsessively and rehearsing under pressure. Incident response works the same way. If your playbook has never been tested by real people under real stress, it's a hope, not a capability.

## The madman who wore a tracksuit to the Premier League

Let's start with the man. Marcelo Bielsa, born in Rosario, Argentina in 1955, is known across the football world as *El Loco*, "the madman". He has managed Argentina, Chile, Athletic Bilbao and Marseille, and he is currently in charge of Uruguay. He once took the Lazio job and walked out two days later, which takes a special kind of conviction. In 2017 Pep Guardiola, a man with a few trophies of his own, called him the best coach in the world.

Then, in June 2018, he arrived at Leeds United, a proud club that had spent the best part of two decades wondering where it all went wrong. What followed was part football, part religious revival. Bielsa watched matches crouched on an upturned bucket and ran his players into a condition the rest of the Championship could only envy. In 2020 Leeds won the league and returned to the Premier League after 16 years away. The city renamed a street *Marcelo Bielsa Way* the following day.

Along the way he gave us two moments that tell you everything. In January 2019 he admitted sending someone to watch Derby County train (the episode the press inevitably called "Spygate"), then called a press conference and delivered an hour-long PowerPoint showing just how much analysis his staff did on every opponent. Leeds were fined £200,000, and Bielsa paid it himself. A few months later, when Leeds scored against Aston Villa while a Villa player lay injured, he ordered his team to let Villa walk the ball in for an equaliser. That earned Leeds and Bielsa the 2019 FIFA Fair Play Award. Obsessive, principled and slightly unhinged: the cult status writes itself.

So what has this got to do with security? Quite a lot.

## Four habits from the training ground

Strip away the bucket and the PowerPoint, and Bielsa's method is a loop we would happily steal for any security programme:

- **Scout.** Study the opposition until you understand their patterns better than they do.
- **Rehearse.** Repeat the decisions that matter until they become instinct.
- **Pressure.** Practise when the game is messy, tired and loud, not just when it's calm.
- **Review.** Learn, adapt, train again.

The point isn't predicting every incident. It's preparing a team that can respond to whichever one turns up.

Most organisations already have the paperwork(and lots of it). They have an incident response plan, a crisis comms template and a business continuity document that someone updated before the last audit. What far fewer have is evidence that any of it works when it's 2am, the an admin account is doing odd things and the CEO is on a beach with patchy Wi-Fi. A document can't contain an attacker. People(more frequently automation) do that, and people get better through practice.

The UK's National Cyber Security Centre has been saying something similar for a while. Its Director of Operations, Paul Chichester, put it bluntly: "if you do only one thing on a regular basis, incident exercising should be it." The NCSC's free *Exercise in a Box* and its assured Cyber Incident Exercising scheme exist precisely because so many teams have plans they've never played.

## Why it matters, whoever you are

For seasoned practitioners, the lesson is about intelligence that changes behaviour. Threat intel reports (write-ups of what attackers are actually doing) are only useful when they alter how you train. I have a paticular bugbear for intel reports for the sake of them, if they are not tuned to your environment and there isnt a call to action then there's no point. Bielsa's analysts didn't produce dossiers to sit on a shelf, every insight became a drill. The same should be true of adversary tactics, techniques and procedures (TTPs, the attacker's playbook). Each one should become a scenario, a detection improvement, a control question and a rehearsal.

For those newer to security, perhaps drawn in by the AI wave, the takeaway is simpler. Security isn't mostly about clever tools. It's about whether a group of people can make good decisions quickly with incomplete information. That's as true for the CEO deciding whether to take payments offline as it is for the analyst deciding whether an alert is real. AI won't rehearse your escalation path for you.

And for everyone: start with the service, not the attacker. A cyber incident matters because of what it breaks, whether that's payments, customer access or a supplier you didn't realise you depended on.

## What we'd do about it

If we were picking the squad for a new season, it would look something like this:

- **Run regular SOC tabletops.** Walk a credible scenario through inject, detection, triage, escalation, containment and recovery. Every session ends with named owners, deadlines and a retest.
- **Play murderball.** Bielsa's infamous full-intensity training game had no rest and no hiding. Our equivalent is purple teaming: red (attack) and blue (defence) working in the same feedback loop, turning every gap into a measurable fix. Training, not theatre.
- **Bring in the whole team.** Executive exercises should test authority, judgement and trade-offs, **not technical trivia**. Legal, comms, service owners and the board all have positions to play.
- **Test the defence for real.** Use scoped red teaming to ask whether an adversary could get in, move around and disrupt a service, and whether we'd spot it and recover. The goal is a stronger organisation, not a dramatic report. These can be great ways of safely raising the cortisol level with the safety of a release valve if needed.
- **Measure readiness, not activity.** Track time to detect, time to contain, time to make critical calls, time to recover within tolerance, and how many actions were closed and retested. A green dashboard proves nothing; demonstrated performance does.
- **Start small.** Spend 10 days mapping important services and running a first tabletop, rehearsing with executives and purple teams, then separately stress-testing with a scoped red team exercise.

## The final whistle

Bielsa's Leeds didn't win because they had the best plan on paper. They won because they had rehearsed it until it was second nature, and they could still play it when tired legs and a hostile crowd made everything harder. Incident response is no different. When match day comes, it's too late to start training.

So here's the question we'd leave on the whiteboard: if your organisation had to play its biggest game tomorrow, would you trust the team you've trained?

Marching on together.

---
### Sources
- [Marcelo Bielsa, Wikipedia](https://en.wikipedia.org/wiki/Marcelo_Bielsa)
- [From Spygate to Premier League promotion: Marcelo Bielsa's time at Leeds, Irish Examiner](https://www.irishexaminer.com/sport/soccer/arid-40817784.html)
- [Bielsa: We spied on all our rivals, Sky Sports](https://www.skysports.com/football/news/11715/11609032/bielsa-we-spied-on-all-our-rivals)
- [Leeds United fined £200,000 after investigation into spying, Sports Illustrated](https://www.si.com/soccer/2019/02/18/leeds-united-fined-ps200000-after-investigation-spying-derby-county-training-ground)
- [Bielsa personally pays Leeds fine, Sporting Life](https://www.sportinglife.com/football/news/bielsa-personally-pays-leeds-fines/166008)
- [NCSC launches Cyber Incident Exercising scheme, NCSC](https://www.ncsc.gov.uk/news/ncsc-launches-cyber-incident-exercising-scheme)
- [Exercise in a Box, NCSC](https://www.ncsc.gov.uk/section/exercise-in-a-box/overview)
