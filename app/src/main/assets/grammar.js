"use strict";
// What Grammar Deep Dive goes by. Without it, the model sometimes makes up a rule or an origin;
// with it, it is right without thinking for long.
const GRAMMAR = `VERBS
Ichidan (食べる, 見る): drop る, then add ない, ます, た, て, たい, よう, られる (passive; also potential), させる (causative), させられる (causative-passive); る → れば (conditional); る → ろ (command).
Godan: the last kana moves to the row the ending needs. a-row (う → わ): 書か + ない, れる (passive), せる (causative), される (causative-passive; せられる in full; verbs in す take せられる only). i-row: 書き + ます, たい, そう, ながら. e-row: 書け + ば (conditional), る (potential), or nothing (command). o-row: 書こ + う (volitional).
Godan て and た forms: う, つ, る → って, った. む, ぶ, ぬ → んで, んだ. く → いて, いた (but 行く → 行って, 行った). ぐ → いで, いだ. す → して, した.
する: しない, して, される, させる, できる, すれば, しよう, しろ. 来る: こない, きて, こられる, こさせる, くれば, こよう, こい.
れる, られる, せる, させる and potential verbs conjugate as ichidan verbs. ない and たい conjugate as i-adjectives.
Passive: に marks who does it; the subject undergoes it, often to their annoyance; an object can keep を. Causative: "make" or "let", by context; に or を marks the person.

ADJECTIVES AND NOUNS
I-adjectives: drop い, then add くない, かった, くて, ければ, く (adverb), そう (looks). いい takes its forms from よい: よくない, よかった, よければ.
Na-adjectives: 静かな + noun, 静かに (adverb), 静かだ, 静かで, 静かじゃない, 静かなら. Nouns: noun + の + noun.

CASUAL FORMS
てる ← ている. とく ← ておく. てく ← ていく. ちゃう, じゃう ← てしまう, でしまう. ちゃ, じゃ ← ては, では. なきゃ ← なければ. なくちゃ ← なくては. りゃ, きゃ ← れば, けば. ん ← の (んだ ← のだ, んじゃない ← のではない). って ← と, という, or the topic marker は. もん ← もの. じゃん ← じゃない. だろ ← だろう. らんない ← られない. なんか ← なにか. ってば ← と言えば. Rough speech: ai and oi → ee (ない → ねえ, すごい → すげえ, おまえ → おめえ).

PATTERNS (what they attach to: what they mean)
dictionary or ない form + ように + 言う, 頼む, 伝える: tells what was asked or ordered, without quoting it. Same + ように + another verb: so that. + ようにする: make sure to. + ようになる: come to.
と or って + 言う, 思う, 聞く: quotes words or a thought.
ば or たら + よかった: regret, "should have"; negative なければ or なきゃ + よかった: "should not have". + のに: adds blame or frustration, as things went the other way.
のに at the end of a sentence: things are not as they should be; the rest is left unsaid.
なければ or なきゃ or なくちゃ (+ ならない, いけない, だめ, often left unsaid): must.
て form + も: even if. なくても: even without, even if not. + いい: it is fine to, need not.
て form + は or ちゃ + いけない, だめ: must not.
dictionary form + くらいなら: rather than do such an unwelcome thing; what follows is the lesser evil.
plain form + わけがない: no way, it cannot be. + わけではない: it does not mean that. dictionary form + わけにはいかない: cannot, for social or moral reasons.
plain form + んだ, のだ, んです, の: gives or asks for an explanation or a background.
plain form + んじゃないか (+ と思う): "might it not be that…?", a guess the speaker leans toward, often a worry. Nouns and na-adjectives take な before ん.
plain form + かもしれない: might. + はずだ: should be so, by reasoning. + らしい: seems, by hearsay or signs. + そうだ: it is said that. + みたいだ: looks like, is like. + だろう: probably; or "right?", seeking agreement.
dictionary form + べきだ: ought to. + つもりだ: intend to. + しかない: have no choice but to. + ところだ: about to; た + ところだ: just did; dictionary form + ところだった: nearly did. た + ばかり: only just did. て + ばかり: does nothing but.
た or ない form + ほうがいい: had better (not). た + まま: leaving it so. た + り … たり: things like.
て + いる: an action going on, or the state left by a change (知っている, 分かっている, 死んでいる). + ある: left done by someone on purpose. + しまう: completely, or regrettably, by accident. + おく: in advance, or leaving it so. + みる: try and see. + くれる: does it for me or us. + もらう: have someone do it for one. + あげる: do it for someone. + ほしい: want someone to do it. + たまるか: no way I will let that happen.
ない form without い + ずに, or ないで: without doing. (する → せずに)
verb stem + すぎる: too much. + やがる: does it, with contempt. + なさい: a firm command. + そう: looks about to. dictionary form + な: do not. verb stem + な: do it (short for なさい).
と: whenever, natural result. ば: if and only if the condition holds. たら: if or when, once done. なら: if that is the case, taking up what was said.
noun + なんか, なんて, など: belittles, "the likes of". noun + しか + negative: only. noun + さえ: even. noun + こそ: this very one. くせに: although, with blame.
Endings: ってば: insists, impatient that the listener does not take it in. もん: a reason, sulky or childish. っけ: trying to recall. ぞ, ぜ: assertive. かな, かしら: wondering. よ: tells the listener something. ね: seeks agreement. じゃないか: "isn't it!", or reproach.
が: the subject as new or singled out ("I am the one who…"). は: the topic, or a contrast.
Inversion: in speech, the main point comes first and what completes it follows, as an afterthought.`;
