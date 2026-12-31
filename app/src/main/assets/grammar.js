"use strict";
// What Grammar Deep Dive goes by. Without it, the model sometimes makes up a rule or an origin;
// with it, it is right without thinking for long. The patterns are sent only for a line they may be in.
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
てる ← ている. とく ← ておく. てく ← ていく. ちゃう, じゃう ← てしまう, でしまう. ちゃ, じゃ ← ては, では. なきゃ ← なければ. なくちゃ ← なくては. りゃ, きゃ ← れば, けば (すりゃ, 行きゃ). ん ← の (んだ ← のだ, んじゃない ← のではない). って ← と, という, or the topic marker は. もん ← もの. じゃん ← じゃない. だろ ← だろう. らんない ← られない. なんか ← なにか. ってば ← と言えば. るな (do not) → んな. るの → んの. ていない → てない. といったら, といえば → ったら, ってば. Rough speech: ai and oi → ee (ない → ねえ, すごい → すげえ, おまえ → おめえ).`;

/** The patterns, each with where it may be: what they attach to, and what they mean. */
const PATTERNS = [
  [/よう(に|言|頼)/, "dictionary or ない form + ように + 言う, 頼む, 伝える: tells what was asked or ordered, without quoting it. + ように + another verb: so that. + ようにする: make sure to. + ようになる: come to, reach the point where."],
  [/よう[なにだで]|みたい/, "plain form or noun + の + ようだ, みたいだ (no の before みたい): looks like, seems, from what one sees; or a comparison, \"as if\". ような + noun, ように + verb."],
  [/[おこそとのほもよろごぞどぼ]う(と|か|ぜ|よ|$|[、。！？])/, "volitional: \"let's\", or the speaker's own decision. + と思う: intend to. + とする: try to, or be about to. + かと思う: be half inclined to. + が, と: no matter whether."],
  [/(って|と)(言|い[うっわ]|思|聞|さ)/, "と or って + 言う, 思う, 聞く: quotes words or a thought."],
  [/って/, "って: quotes, like と; or presents a topic, like は or というのは; at the end of a sentence, reports what someone said, or insists."],
  [/という|っていう/, "A という B: a B called A, or the B that says A, giving its content."],
  [/(ば|たら|ゃ|と)(よかった|良かった|いい|良い)/, "ば or たら + よかった: regret or reproach, \"should have\"; negative なければ or なきゃ + よかった: \"should not have\". + いい: a suggestion, or a hope with のに or な."],
  [/のに/, "plain form + のに (な after a noun or na-adjective): although, against what one expects. At the end of a sentence: things are not as they should be; the rest is left unsaid. dictionary form + のに + 使う, かかる, いい: for doing."],
  [/なければ|なきゃ|なくちゃ|ないと|ねば|なくては/, "negative conditional + ならない, いけない, だめ (often left unsaid): must, have to."],
  [/ても|でも|たって|だって/, "て form + も, or た + って: even if. なくても: even without, even if not. + いい: it is fine to, need not. Question word + ても: no matter what, who, how. noun + でも: even; or \"something like\". noun + だって: even, also. だって at the start of a sentence: \"because\", in one's own defense."],
  [/(ちゃ|じゃ|ては|では)(いけ|だめ|ダメ|駄目|なら|い[かけ])/, "て form + は or ちゃ + いけない, だめ: must not."],
  [/くらい|ぐらい/, "くらい, ぐらい: about; to the extent that; at least, a mere. dictionary form + くらいなら: rather than do such an unwelcome thing; what follows is the lesser evil."],
  [/わけ|訳/, "plain form + わけだ: no wonder, that means. + わけがない: no way, it cannot be. + わけではない, わけじゃない: it does not mean that. dictionary form + わけにはいかない: cannot, for social or moral reasons; ない form + わけにはいかない: cannot avoid doing."],
  [/ん(だ|です|じゃ|で|か)|の(だ|です|か|？|\?|$)/, "plain form + んだ, のだ, んです, の (な after a noun or na-adjective): gives or asks for an explanation or a background; んだ can also be a firm order or a realization."],
  [/(ん|の)(じゃ|では)な(い|かろ)|じゃない|じゃね|じゃん/, "plain form + んじゃないか (+ と思う): \"might it not be that…?\", a guess the speaker leans toward, often a worry. じゃないか, じゃん without ん: \"isn't it!\", pointing out the obvious, or reproach. じゃない alone may simply negate a noun."],
  [/んじゃ[なね]/, "plain form + んじゃない, んじゃねえ (+ よ), with a falling tone: an angry or firm order not to, or to stop. It is の + では + ない, in casual speech: ふざけている → ふざけてる → ふざけてんじゃねえよ (る + ん → ん)."],
  [/かも/, "plain form or noun + かもしれない, かも: might."],
  [/はず|筈/, "plain form + はずだ: should be so, by reasoning. はずがない: cannot be. た + はずだ: surely did."],
  [/らし/, "plain form or noun + らしい: seems, by hearsay or signs. noun + らしい can also mean typical of, worthy of."],
  [/そう/, "plain form + そうだ: it is said that. verb stem, or adjective without い + そうだ: looks, looks about to (いい → よさそう, ない → なさそう). verb stem + そうもない: is not likely to."],
  [/だろ|でしょ|かろう/, "plain form + だろう, でしょう: probably; or \"right?\", seeking or forcing agreement. だろうが: insists, irritated that the listener ignores it; or \"whether or not\"."],
  [/べき|べく|べから/, "dictionary form + べきだ: ought to (する → すべき). + べきではない: ought not. + べく: in order to (formal)."],
  [/つもり/, "dictionary or ない form + つもりだ: intend (not) to. て, た or noun の + つもり: believing it is so, when it may not be."],
  [/しか/, "noun or dictionary form + しか + negative: only, nothing but. dictionary form + しかない: have no choice but to."],
  [/ところ|とこ/, "dictionary form + ところだ: about to. ている + ところだ: in the middle of. た + ところだ: just did. dictionary form + ところだった: nearly did. た + ところで: even if one did, it is no use."],
  [/ばか[りし]|ばっか/, "noun + ばかり: nothing but. た + ばかり: only just did. て + ばかり: does nothing but. plain form + ばかりに: just because, with a bad result. ばっかり, ばっか: casual."],
  [/(ほう|方)が/, "A より B の + ほうが: B rather than A. た or ない form + ほうがいい: had better (not)."],
  [/まま/, "た form, ない form or noun の + まま: leaving it so, without the state changing."],
  [/たり|だり/, "た + り … たり + する: do things like; or alternately."],
  [/て(い|る|た|ん|な|ろ|ま|$)|で(い[るたなろま]|る|た)/, "て + いる: an action going on, a habit, or the state left by a change (知っている, 分かっている, 死んでいる, 結婚している)."],
  [/てあ[るっり]|であ[るっり]/, "て + ある, after a verb with an object: the state left by someone who did it on purpose. noun + である: formal だ."],
  [/しま|ちゃ|じゃ[うっいえお]|ちま|じま/, "て + しまう (ちゃう, じゃう; rough ちまう, じまう): completely; or by accident, to one's regret."],
  [/てお|とい|とけ|とく|とこ|どい|どく/, "て + おく (とく): do in advance, or leave it so."],
  [/[てで](み[るたてよれろな]|見[るたてよれろな])/, "て + みる: try doing, to see how it is. て + みせる: do it to show someone, or a vow, \"I will, you'll see\"."],
  [/[てで](くれ|くださ|下さ)/, "て + くれる: does it for me or for my side. + くれ: a blunt request; てください: a polite one. + くれない？: will you?"],
  [/[てで](もら|貰|いただ|頂)/, "て + もらう (humble いただく): have someone do it for one; に marks who does it."],
  [/[てで](あげ|や[るりっれろ])/, "て + あげる: do it for someone. + やる: do it for someone lower or closer; or do it in spite or defiance."],
  [/[てで](ほし|欲し)/, "て + ほしい: want someone else to do it; に marks who."],
  [/[てで](い[くっけこ]|[くこき][るなたい]|き[たて]|来|行)|[てで](く|っ)/, "て + いく: go on doing, move or change away from now. て + くる: come to, begin to, change toward now; or do it and come back."],
  [/たま[るっり]|堪/, "て + たまるか, たまるもんか: no way I will let that happen. て form of an adjective or たくて + たまらない: unbearably, \"dying to\"."],
  [/しょうがな|しょうがね|しかたな|仕方|しようがな/, "て + しょうがない, 仕方がない: unbearably, cannot help it. Alone: there is no help for it."],
  [/ずに|ないで|ずに|せず|ぬ|ず[、。はにとも]/, "ない form without い + ずに (する → せずに), or ないで: without doing. ぬ: old ない. ずにはいられない, ないではいられない: cannot help doing. ないで at the end: do not, a request."],
  [/すぎ|過ぎ/, "verb stem or adjective without い + すぎる: too much."],
  [/やが[るっれり]/, "verb stem + やがる: does it, with contempt or anger at who does it."],
  [/なさい|なさ/, "verb stem + なさい: a firm order, from a parent or a teacher. verb stem + な: the same, shortened and friendlier."],
  [/な([よ！!。]|$|って|と|っつ)/, "dictionary form + な: do not (strong). verb stem + な: do it (short for なさい). な after だ, い or た at the end of a sentence: musing, or seeking agreement."],
  [/にく[いかく]|やす[いかく]|づら|がた[いく]/, "verb stem + にくい, づらい: hard to. + やすい: easy to, prone to. + がたい: hardly possible to (formal)."],
  [/なら/, "noun or plain form + なら: if that is the case, taking up what was said or seen; what follows is advice, a judgment, or a will."],
  [/たら|だら/, "た + ら: if or when, once done; in the past, \"when I did, I found\". With a past that did not happen: \"if it had\". たらどう: why not. noun + ったら, たら: speaking of, with annoyance or fondness."],
  [/[えけげせてねべめれ]ば/, "ば: provided that; what follows holds only in that case. ば … ほど: the more … the more. も … ば … も: both … and."],
  [/[うくぐすつぬぶむるい]と/, "dictionary form + と: when, whenever, with a natural or unavoidable result; or a warning. Not followed by an order or a wish."],
  [/なんか|なんて|など|なぞ/, "noun + なんか, なんて, など: belittles, \"the likes of\", or plays down. plain form + なんて: \"to think that…\", surprise or disapproval. なんか alone: something, or somehow."],
  [/さえ|すら/, "noun + さえ, すら: even, the extreme case. さえ … ば: if only, as long as."],
  [/こそ/, "noun + こそ: this very one, precisely. からこそ: precisely because."],
  [/くせ/, "plain form (noun の, na-adjective な) + くせに: although, with blame or scorn; both parts are about the same person."],
  [/から/, "plain form + から: because, the speaker's own reason, or a reassurance or warning at the end of a sentence. て + から: after, since. noun + から: from. だからって, からといって: that is no reason to."],
  [/ので|んで/, "plain form (な after a noun or na-adjective) + ので, んで: because, softer than から."],
  [/けど|けれど|が[、。]|だが|ものの/, "けど, けれど, が: but; or only sets the scene. At the end: softens, leaving the rest unsaid. ものの: although (written)."],
  [/もん|もの/, "もん, もの at the end: a reason, sulky or childish. plain form + ものだ: that is how things should be; た + ものだ: used to; ものか, もんか: as if I would! ものなら: if one could; volitional + ものなら: if one dares. ものだから, もんだから: because, as an excuse."],
  [/こと/, "plain form + こと: makes a noun of it. dictionary form + ことがある: there are times when; た + ことがある: have done before. ことにする: decide to; ことになる: it is decided, it comes about that. ことができる: can. ことはない: there is no need to. ことか: how very…! ことだ: advice, one should."],
  [/ながら/, "verb stem + ながら: while doing, by the same person; or although, often ながらも."],
  [/うち/, "ている or ない form + うちに: while, before it changes. noun の + うち: among."],
  [/前に|まえに|後で|あとで|た後/, "dictionary form + 前に: before doing. た + 後で: after doing."],
  [/ため|為/, "dictionary form or noun の + ために: in order to, for the sake of. plain form + ため: because of (formal)."],
  [/せい|おかげ/, "plain form or noun の + せいで: because of, with a bad result, blaming. + おかげで: thanks to. せいか: perhaps because."],
  [/ついで|途端|とたん|次第|しだい|際|たび|度に/, "ついでに: while at it. た + とたん(に): the very moment. verb stem + 次第: as soon as; noun + 次第: depends on. dictionary form or noun の + たびに: every time."],
  [/っぱなし|っ放し|きり|っきり/, "verb stem + っぱなし: left as it is, though it should not be. た + きり: did, and nothing since. noun + きり: only."],
  [/[きぎしちにびみりいけせてえ](き[れるっら]|切[れるっら])|き[れら]な/, "verb stem + きる: do completely, to the end. + きれない: more than one can do."],
  [/っこな|よう(が|も)な|ようがね/, "verb stem + っこない: no chance of. verb stem + ようがない: no way to do it, even if one wanted."],
  [/かね[るなま]/, "verb stem + かねる: cannot bring oneself to, politely. + かねない: might well, of something bad."],
  [/っぽ|がち|気味|ぎみ|だらけ|まみれ/, "noun or verb stem + っぽい: -ish, tends to. + がち: tends to, of something bad. + 気味: a touch of. noun + だらけ: full of, covered in, in a bad way."],
  [/限|かぎ/, "plain form + 限り: as long as, as far as. とは限らない: not necessarily. に限って: of all times or people."],
  [/どころ/, "noun or plain form + どころか: far from it, quite the opposite, or not only that. + どころではない: this is no time for."],
  [/として|にとって|に対して|によって|によると|について/, "noun + として: as. にとって: for, from the point of view of. に対して: toward, in contrast to. によって: by, depending on. によると: according to. について: about."],
  [/にしても|にしては|にしろ|にせよ|としたら|とすれば|とすると|としても/, "plain form or noun + にしては: for, considering. + にしても, にしろ, にせよ: even if, even so. としたら, とすれば, とすると: supposing that. としても: even supposing."],
  [/に(違|ちが)い|に(決|き)ま/, "plain form or noun + に違いない: must be, no doubt. + に決まっている: is bound to, obviously."],
  [/っけ/, "plain past, or だ + っけ: trying to recall, or checking what one once knew."],
  [/ってば|ったら/, "ってば at the end: insists, impatient that the listener does not take it in. name + ったら, ってば: \"honestly, that…\", with annoyance or fondness."],
  [/かな|かしら|かなあ/, "plain form or noun + かな, かしら: wondering to oneself. ない + かな: hoping."],
  [/[ぞぜ]([！!。、っ]|$)/, "ぞ, ぜ at the end: rough and assertive; ぞ warns or spurs, ぜ is addressed to companions."],
  [/よ([！!。、？?ね]|$)|ね([！!。、？?え]|$)/, "よ: tells the listener something, or presses. ね: seeks agreement or shares a feeling. よ after a volitional: urges."],
  [/さ([！!。、？?あぁ]|$)/, "さ at the end: states it as plain or obvious; inside a sentence, keeps the listener's attention."],
  [/[しだいた]し([、。]|$)| し[、。]/, "plain form + し: and what is more; gives one reason among others."],
  [/まで|までもな/, "noun or dictionary form + まで: until, as far as; even. までに: by. までもない: there is no need even to."],
  [/とか|やら/, "A とか B とか: things like. とか at the end: or so I hear. やら … やら: what with … and."],
  [/らしく|みたく|ふう|風に/, "noun + らしく: in a way worthy of. みたく: casual みたいに. こんなふうに: in this way."],
  [/られ|れ[るたてなば]/, "れる, られる: passive, potential, or honorific, by context. Potential: the object often takes が. Casual potential of ichidan verbs drops ら (食べれる)."],
  [/[させ]せ|[かがさたなばまらわ]せ|[かがたなばまらわ]され/, "causative: make or let. させてくれる, させてもらう, させてください: be allowed to, let me. させられる, される: be made to, against one's will."],
  [/お.{1,6}(になる|する|します|ください|です)|ご.{1,6}(する|ください)/, "お + verb stem + になる: respectful, of someone else's action. お + verb stem + する: humble, of one's own. お + verb stem + ください: a respectful request."],
  [/とも|ども|ごと|まじ|なり|たる|如|ごと[くき]/, "old or written forms: ごとき, ごとく: like. なり: is (old だ). たる: who is, as befits. まじき: must not."],
  [/てっきり|まさか|どうせ|せっかく|いっそ|さすが|むしろ|やっぱ|やはり|せめて|なんとか|つい/, "sentence adverbs: まさか: surely not, I never thought. どうせ: anyway, resigned. せっかく: having gone to the trouble, so as not to waste it. いっそ: rather, going all the way. さすが: as one would expect of. やっぱり: as I thought, or after all. せめて: at least. つい: before one knew it."],
  [/が/, "が: the subject, as new or singled out (\"the one who…\"); the object of 好き, 欲しい, できる, 分かる."],
  [/は/, "は: the topic, or a contrast with something else."],
  [/[？?！!。、…].+/, "Inversion: in speech, the main point can come first, and what completes it follows, as an afterthought."],
];

/** The reference for `line`: the conjugations, and the patterns that may be in it. */
const reference = (line) => `${GRAMMAR}

PATTERNS THAT MAY BE IN THE LINE (what they attach to: what they mean)
${PATTERNS.filter(([where]) => where.test(line)).map(([, what]) => what).join("\n")}`;
