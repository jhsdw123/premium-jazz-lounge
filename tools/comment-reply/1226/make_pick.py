# 댓글 답글 후보 → 고르기 페이지(답글고르기.html) + 후보.json
import json,os
D=os.path.dirname(os.path.abspath(__file__))
R="Christmas Jazz · Rudolph's Upbeat Swing Carols";H="Happy Christmas Jazz 2026 · Reindeer Jazz Band"
# 번호, 댓글ID, 언어, lang, 작성자, 영상ID, 영상, 원문, 한글뜻, 메모, 추천(0~2), [(느낌, 답글, 한글뜻)]
C=[
(1,"UgyTG4lM0ioQfPi65pB4AaABAg","한국어","ko","@sweeetlounge","r2_9alf11S8","Goodbye 2026, Hello 2027","한 해를 보내는 음악은 왠지 아련한 곡들만 생각했는데, 이렇게 경쾌한 스윙 재즈로 새해를 맞이하는 것도 참 좋겠네요. 다가오는 2027년에도 좋은 음악과 행복한 순간들이 가득하시길 바랍니다.^^","","",0,[
 ("따뜻하게","따뜻한 말씀 정말 감사합니다! 아련한 곡도 좋지만, 새해만큼은 신나게 맞이하고 싶어서 스윙으로 준비했어요. 2027년에도 좋은 음악과 웃을 일이 가득하시길 바랍니다 🥂🎶",""),
 ("짧게","감사합니다! 2027년 첫날도 경쾌한 스윙처럼 기분 좋게 시작하세요. 새해 복 많이 받으세요 🎷✨",""),
 ("다정하게","이렇게 예쁜 새해 인사를 받으니 저희가 더 행복해지네요 😊 내년에도 좋은 음악으로 자주 찾아뵐게요. 새해 복 많이 받으세요! 🎉🎺","")]),
(2,"UgxQvhi7f1B6xb8YG3R4AaABAg","영어","en","@bodysoulutionsorg","YjxiYFsHU1I",H,"dang prohibited to use as background xmas music for my pilates vid oh well 🎄","에이, 제 필라테스 영상에 크리스마스 배경음악으로 쓰는 건 금지네요. 어쩔 수 없죠 🎄","말씀하신 내용을 말투만 다르게 3개로 썼어요. 광고 수익이 실제로 자동으로 나뉘는지는 제가 확인하지 못했어요. 유튜브 저작권 설정에 따라 한쪽이 전부 받을 수도 있어서, 확실하지 않으면 '나뉠 수 있다'고 쓴 C가 안전해요.",2,[
 ("말씀하신 그대로","Aww, sorry about that! 😢 If you use our music in your pilates video, the ad revenue will automatically be shared with our channel. We'd love to just let you use it freely, but the ad revenue makes that tricky 😭 Would you be okay with that?","아이고, 죄송해요! 😢 필라테스 영상에 저희 음악을 쓰시면 광고 수익이 자동으로 저희 채널과 나눠지게 돼요. 마음 같아서는 그냥 편하게 쓰시게 해 드리고 싶은데, 광고 수익 때문에 쉽지가 않네요 😭 그래도 괜찮으시겠어요?"),
 ("짧게","We'd love for you to use it! 🎄 The only catch is that the ad revenue from your video would automatically be split with our channel 😢 Would that be okay with you?","쓰시면 저희도 정말 좋죠! 🎄 다만 그 영상의 광고 수익이 자동으로 저희 채널과 나눠져요 😢 괜찮으시겠어요?"),
 ("조심스럽게","A pilates video with Christmas swing sounds so fun! 🎄 We wish we could just say yes, but if you use our music, the ad revenue from that video may be shared with our channel 😢 If you're okay with that, just let us know!","크리스마스 스윙과 함께하는 필라테스라니 정말 재밌겠어요! 🎄 그냥 쓰시라고 하고 싶지만, 저희 음악을 쓰시면 그 영상의 광고 수익이 저희 채널과 나눠질 수 있어요 😢 괜찮으시면 말씀해 주세요!")]),
(3,"UgwbbxErhCFiAFEQ0Td4AaABAg","영어","en","@elobservador1484","Gaf5SDKDFww",R,"Cute and very cheerful!!! 🤗🤗","귀엽고 정말 신나요!!! 🤗🤗","",0,[
 ("루돌프 이야기","Rudolph is blushing, and now his whole face matches his nose! 🦌❤️ Thank you so much! 🤗","루돌프가 부끄러워서 이제 얼굴 전체가 코처럼 빨개졌어요! 🦌❤️ 정말 고마워요! 🤗"),
 ("짧게","Thank you! Cute and cheerful is exactly what we were going for 🤗🎷","고마워요! 귀엽고 신나는 게 딱 저희가 바라던 거예요 🤗🎷"),
 ("인사","So happy it made you smile! Wishing you a cheerful holiday season 🎄🎶","웃게 해 드렸다니 정말 기뻐요! 즐거운 연말 보내세요 🎄🎶")]),
(4,"UgyWivR_8ulPLukrv7l4AaABAg","영어","en","@JustAnotherMan","YjxiYFsHU1I",H,"Hype?😂","하이프? 😂","우리 영상 설명란의 \"Hype 단추를 눌러 주세요\"라는 부탁을 보고 웃은 댓글로 보여요.",0,[
 ("농담으로","Yes, Hype! 😂 The reindeer made us ask. They work for carrots and Hype 🥕🦌","네, 하이프요! 😂 순록들이 꼭 부탁하래요. 당근과 하이프를 받고 일하거든요 🥕🦌"),
 ("설명","Haha, yes! It's a free YouTube button that helps small channels reach more people. No pressure, just enjoy the swing! 😄🎷","하하, 맞아요! 작은 채널이 더 많은 사람에게 닿게 도와주는 유튜브 무료 단추예요. 부담 갖지 말고 스윙을 즐겨 주세요! 😄🎷"),
 ("짧게","Four reindeer in a jazz band? We think that deserves a little hype 😂🦌🎷","순록 네 마리 재즈 밴드인데, 하이프 조금은 받을 만하죠? 😂🦌🎷")]),
(5,"UgwnuyE49pWsnEj3Lmp4AaABAg","영어","en","@followmy5","jw_U-6ugHnc","Santa's Carol Jazz · Vintage Christmas Swing","LOVE IT 🎄🎼","정말 좋아요 🎄🎼","1년 전에도 우리 영상에 댓글을 남긴 분이에요.",0,[
 ("다시 와 줘서","So good to see you here again! Thank you for swinging with us 🎄🎼💜","또 만나서 정말 반가워요! 저희와 함께 스윙해 줘서 고마워요 🎄🎼💜"),
 ("산타 이야기","Santa says thank you, and you're definitely on the nice list! 🎅🎷","산타가 고맙대요. 당신은 확실히 착한 어린이 명단에 있어요! 🎅🎷"),
 ("짧게","And we love having you here! 🥂🎶","저희도 함께해 주셔서 정말 좋아요! 🥂🎶")]),
(6,"UgyTUB6Z96sojJhijKl4AaABAg","영어","en","@rtstewart9463","Gaf5SDKDFww",R,"ooooooh,la,la !","오오, 울랄라!","",0,[
 ("맞장구","Ooh la la indeed! Rudolph just took a bow 🦌🎷✨","정말 울랄라죠! 루돌프가 방금 허리 숙여 인사했어요 🦌🎷✨"),
 ("노래처럼","Ooh la la, fa la la la la! 🎄🎶 Thanks for listening!","울랄라, 파라라라라! 🎄🎶 들어 주셔서 고마워요!"),
 ("짧게","That's the best review a saxophone could ask for 😄🎷 Thank you!","색소폰이 받을 수 있는 최고의 칭찬이네요 😄🎷 고마워요!")]),
(7,"UgyGYgV1sxPKDzdAHT54AaABAg","프랑스어","fr","@sergeblanchette3219","cSS28mxP020","New Orleans Swing Jazz · Vol.2","Merci pour ce moment de détente!","편안한 휴식 시간을 선물해 줘서 고마워요!","",0,[
 ("따뜻하게","Merci à vous ! Nous sommes ravis de vous avoir offert un petit moment de détente à La Nouvelle-Orléans 🎺✨","저희가 고맙죠! 뉴올리언스에서의 작은 휴식을 선물해 드린 것 같아 기뻐요 🎺✨"),
 ("짧게","Avec grand plaisir ! Merci de votre écoute 🎷🎶","천만에요, 저희도 기뻐요! 들어 주셔서 고마워요 🎷🎶"),
 ("연말 인사","Merci beaucoup ! Revenez vous détendre avec nous quand vous voulez. Bonne fin d'année ! 🥂🎶","정말 고마워요! 언제든 다시 쉬러 오세요. 연말 잘 보내세요! 🥂🎶")]),
(8,"UgzxfjHqLS0GN_x2KqN4AaABAg","이탈리아어","it","@lucianodellavalle9796","Gaf5SDKDFww",R,"e bravo <<<<<<<<<<<<<<<rudolph sei fortissimo","브라보! 루돌프, 너 정말 최고야","",0,[
 ("루돌프가 답하듯","Grazie mille! Rudolph è diventato tutto rosso, non solo il naso! 🦌❤️🎷","정말 고마워요! 루돌프가 코만이 아니라 온통 빨개졌어요! 🦌❤️🎷"),
 ("짧게","Grazie di cuore! Rudolph ringrazia con un assolo di sax 🎷✨","진심으로 고마워요! 루돌프가 색소폰 독주로 감사 인사를 드려요 🎷✨"),
 ("연말 인사","Grazie! Rudolph e tutta la band ti augurano buone feste! 🎄🥂","고마워요! 루돌프와 밴드 모두가 즐거운 연휴를 기원해요! 🎄🥂")]),
(9,"UgzW2tn0ThBieO35BCB4AaABAg","스페인어","es","@RicardoPerez-jv5ie","Gaf5SDKDFww",R,"Waooooo...!!! Excelente. Saludos desde el inmenso Caribbean Sea. Tremendo trackJazz, Buen sonido Altos-Medios&Agudos. ESpectacular la selección de Navidad, La oigo a todo volumen.. Atte. RP/SiervdDios-Journalist-MusicPercuss-ProdcRadioTV","와우...!!! 훌륭해요. 드넓은 카리브해에서 인사드려요. 대단한 재즈 트랙이에요. 소리가 고루 좋고 크리스마스 선곡이 환상적이라 볼륨을 끝까지 올리고 듣고 있어요. (언론인·타악기 연주자·라디오/TV 제작자)","",0,[
 ("음악인에게","¡Muchísimas gracias, Ricardo! Que un percusionista y productor de radio elogie el sonido es todo un honor para nosotros. ¡Un gran saludo hasta el Caribe y suba ese volumen! 🥁🎷🌴","정말 고마워요, 리카르도 님! 타악기 연주자이자 라디오 제작자께 소리를 칭찬받다니 큰 영광이에요. 카리브해까지 인사를 보내요. 볼륨 더 올려 주세요! 🥁🎷🌴"),
 ("짧게","¡Mil gracias! Nos encanta saber que el swing de Rudolph suena a todo volumen en el Caribe 🌴🎷 ¡Felices fiestas!","정말 고마워요! 루돌프의 스윙이 카리브해에서 크게 울린다니 정말 좋네요 🌴🎷 즐거운 연휴 보내세요!"),
 ("싱가포르에서","¡Gracias de corazón, Ricardo! Saludos desde Singapur hasta el inmenso mar Caribe 🌊🎶 ¡Feliz Año Nuevo!","진심으로 고마워요, 리카르도 님! 싱가포르에서 드넓은 카리브해로 인사를 보내요 🌊🎶 새해 복 많이 받으세요!")]),
(10,"UgzboD5jkzzcXpAv6_h4AaABAg","일본어","ja","@atsushikanno6903","f-edSxjO9JU","Feel the Swing · 1940s Jazz Vol.4","AI生成ですね。きちんと明記すべきです。これは1940年代の音楽ではありませんし、人間が演奏したものですらありません。","AI로 만든 거네요. 제대로 밝혀야 합니다. 이건 1940년대 음악도 아니고, 사람이 연주한 것조차 아닙니다.","세 개 모두 AI 사용을 인정해요. 이 영상 설명란 아래쪽에는 \"연주자와 AI가 연주\"라고 적혀 있고, 유튜브 AI 표시는 이번에 보이지 않았어요. C는 앞으로 표시하겠다는 약속이라, 고르시면 설명란도 고쳐야 해요.",0,[
 ("정중하게 인정","ご指摘ありがとうございます。おっしゃる通り、AIを使って制作した音楽で、1940年代の録音ではありません。「1940s」は当時のスウィングのスタイルを表したつもりでしたが、分かりにくい書き方で申し訳ありませんでした。","지적해 주셔서 감사합니다. 말씀대로 AI를 써서 만든 음악이고 1940년대 녹음이 아닙니다. '1940s'는 당시 스윙 스타일을 뜻한 것이었는데, 알아보기 어렵게 써서 죄송합니다."),
 ("짧게","ご意見ありがとうございます。はい、AIを使って制作した1940年代風のスウィングです。分かりにくく、失礼いたしました。","의견 감사합니다. 네, AI를 써서 만든 1940년대풍 스윙입니다. 알아보기 어렵게 해 드려 실례했습니다."),
 ("표시하겠다고 약속","貴重なご指摘をありがとうございます。AIを使って制作した1940年代風の音楽です。今後は、AIの使用がはっきり分かるように表記いたします。","소중한 지적 감사합니다. AI를 써서 만든 1940년대풍 음악입니다. 앞으로는 AI 사용을 분명히 알 수 있게 표기하겠습니다.")]),
(11,"UgxcxPbnNpD12COkMVp4AaABAg","시간만","en","@Tayverse","Gaf5SDKDFww",R,"2:40","영상의 2분 40초를 가리킨 댓글","첫 곡 〈Rooftop Bebop〉의 뒷부분이에요. 12번과 같은 분이라 한쪽만 답해도 자연스러워요.",0,[
 ("곡 이름으로","Great ear! That's \"Rooftop Bebop\" heading into its big finish 🎷🔥","귀가 좋으시네요! 〈Rooftop Bebop〉이 멋진 마무리로 달려가는 부분이에요 🎷🔥"),
 ("짧게","Good pick! 🎷✨","잘 고르셨어요! 🎷✨"),
 ("질문으로","Ooh, is this your favorite moment? 😄🎶","오, 여기가 제일 좋아하는 부분인가요? 😄🎶")]),
(12,"UgxUTbJa7DhLVUNpJnp4AaABAg","시간만","en","@Tayverse","Gaf5SDKDFww",R,"2:55","영상의 2분 55초를 가리킨 댓글","같은 곡이 끝나기 10초 전이에요(다음 곡은 3:05 시작).",0,[
 ("이어서","And right to the very end! Thanks for listening so closely 🎷✨","끝까지 들어 주셨네요! 귀 기울여 들어 줘서 고마워요 🎷✨"),
 ("짧게","Rudolph saved some swing for the ending 🦌🎶","루돌프가 마지막까지 스윙을 아껴 뒀어요 🦌🎶"),
 ("인사","You found another good one! Happy holidays 🎄🥂","좋은 부분을 또 찾으셨네요! 즐거운 연휴 보내세요 🎄🥂")]),
(13,"UgzW-A4RIbR54iSc96l4AaABAg","영어 · 우리 답글 아래","en","@birds_r_kool5723","Gaf5SDKDFww",R,"are the instruments ai or is ti technologically proudced or are there real musicians that reorded all of these songs?","악기 소리는 AI인가요, 아니면 기술로 만든 건가요? 아니면 이 곡들을 전부 녹음한 진짜 연주자들이 있나요?","우리가 \"직접 만든 스윙 편곡\"이라고만 답해서 다시 물은 거예요. 세 개 모두 AI라고 솔직하게 답해요.",0,[
 ("솔직하게","@birds_r_kool5723 Fair question! The instruments are AI-generated, not live musicians in a studio. We plan the style of each arrangement, choose the best takes and put the videos together ourselves 🎷","좋은 질문이에요! 악기 소리는 스튜디오의 실제 연주자가 아니라 AI로 만든 거예요. 편곡 스타일을 정하고, 가장 좋은 결과를 고르고, 영상으로 엮는 일은 저희가 직접 해요 🎷"),
 ("짧게","@birds_r_kool5723 They're AI-generated, not recorded by live musicians. Thanks for asking! 🎶","AI로 만든 소리이고, 실제 연주자가 녹음한 건 아니에요. 물어봐 줘서 고마워요! 🎶"),
 ("앞 답글 보완","@birds_r_kool5723 The instruments are AI-generated, and we should have said that more clearly in our first reply. Thanks for asking, and we hope you still enjoy the swing 🎷","악기 소리는 AI로 만들었어요. 첫 답글에서 더 분명하게 말씀드렸어야 했네요. 물어봐 줘서 고맙고, 그래도 스윙을 즐겨 주시면 좋겠어요 🎷")]),
(14,"UgxZllJDusrrCQxIODd4AaABAg","영어 · 우리 답글 아래","en","@denniscarter7896","QlwT0Tnf8NI","편안한 재즈 영상","I just love this cruisey relaxing Jazz music which puts me in a very happy mood. 🎉❤","이 편안하게 흐르는 재즈가 정말 좋아요. 듣고 있으면 기분이 아주 행복해져요. 🎉❤","",0,[
 ("표현 받아서","@denniscarter7896 \"Cruisey\" is the perfect word for it! So happy it puts you in a good mood 🎹❤","'Cruisey(느긋하게 흐르는)'라니 딱 맞는 말이에요! 기분이 좋아지신다니 정말 기뻐요 🎹❤"),
 ("짧게","@denniscarter7896 That just made our day. Thank you! 🎉🎶","덕분에 저희도 행복한 하루가 됐어요. 고마워요! 🎉🎶"),
 ("인사","@denniscarter7896 Thank you! Sit back, relax and cruise along with us anytime 🥂🎶","고마워요! 언제든 편히 기대앉아 저희와 함께 흘러가요 🥂🎶")]),
]
K="n id lang code who vid video text ko note rec opts".split()
L=[dict(zip(K,c)) for c in C]
for c in L:c["opts"]=[dict(zip(["tone","text","ko"],o)) for o in c["opts"]]
assert len({c["id"] for c in L})==14 and all(len(c["opts"])==3 for c in L)
json.dump(L,open(D+"/후보.json","w"),ensure_ascii=False,indent=1)
T=open(D+"/pick_template.html").read()
open(D+"/답글고르기.html","w").write(T.replace("__DATA__",json.dumps(L,ensure_ascii=False).replace("</","<\\/")))
