# 댓글 답글 후보 → 고르기 페이지(답글고르기.html) + 후보.json (1226 과 같은 틀)
import json,os
D=os.path.dirname(os.path.abspath(__file__))
NY="Goodbye 2026, Hello 2027";R="Christmas Jazz · Rudolph's Upbeat Swing Carols";H="Happy Christmas Jazz 2026 · Reindeer Jazz Band"
src={r["id"]:r for r in json.load(open(D+"/수집원본.json"))}
# 번호, 댓글ID, 언어, lang, 작성자, 영상, 원문(None=수집 원본 그대로), 한글뜻, 메모, 추천(0~2), [(느낌, 답글, 한글뜻)]
C=[
(1,"UgynawIXXO0iGW58w-J4AaABAg","이모지만","en","@Doby_YT","You Know Every Song… But Never Like This",None,"(손 흔드는 이모지만 5개) 안녕하세요!","",0,[
 ("반갑게","Hey there! 👋😄 Welcome to the lounge. Pull up a chair and enjoy the swing! 🎷","안녕하세요! 👋😄 라운지에 오신 걸 환영해요. 편히 앉아서 스윙을 즐겨 주세요! 🎷"),
 ("짧게","👋👋👋 Hello from all of us at the lounge! 🎶","👋👋👋 라운지 식구 모두가 인사드려요! 🎶"),
 ("재치 있게","The whole band is waving back! 👋🎺🎷","밴드 전체가 같이 손을 흔들고 있어요! 👋🎺🎷")]),
(2,"Ugy8eD_ZNH7QWiBIl3d4AaABAg","폴란드어","pl","@izabelawala777",NY,None,"어머나 🦊🦊🦊 저한테 정말 큰 선물을 주셨네요!!! 여우를 좋아하는데, 그 여우들이 이렇게 아름다운 재즈까지 연주하다니요 🎷🎷🎷 정말 고맙습니다. 우리 아름다운 지구의 모든 분들, 2027년 새해 복 많이 받으세요 🎉🍾 건강과 행복이 가득하길. 그리고 평화를. 폴란드에서 따뜻한 인사를 보냅니다 🖐️🌲🍀🦊🎷","아주 정성스러운 댓글이라, 여우와 새해 인사를 모두 받아 준 A를 추천해요.",0,[
 ("정성스럽게","Ale się cieszymy, że nasze lisy sprawiły Ci taką radość! 🦊🎷 Dziękujemy za piękne życzenia. Dużo zdrowia, szczęścia i pokoju również dla Ciebie. Szczęśliwego Nowego Roku 2027! 🎉🍀","저희 여우들이 그렇게 큰 기쁨을 드렸다니 정말 기뻐요! 🦊🎷 아름다운 새해 인사 고맙습니다. 건강과 행복, 평화가 함께하시길 바라요. 2027년 새해 복 많이 받으세요! 🎉🍀"),
 ("짧게","Dziękujemy z całego serca! 🦊🎷 Szczęśliwego Nowego Roku i serdeczne pozdrowienia z Singapuru! 🥂","진심으로 고맙습니다! 🦊🎷 새해 복 많이 받으시고, 싱가포르에서 따뜻한 인사를 보내요! 🥂"),
 ("재치 있게","Lisy dziękują i grają dalej specjalnie dla Ciebie! 🦊🎷 Niech rok 2027 będzie zdrowy, szczęśliwy i spokojny! 🍀","여우들이 고맙대요. 특별히 당신을 위해 계속 연주할게요! 🦊🎷 2027년이 건강하고 행복하고 평화로운 해가 되길 바라요! 🍀")]),
(3,"UgzsPJgUTGU3HNOA51B4AaABAg","영어","en","@EthelElona-f7m",NY,None,"잘 가 2026년, 안녕 2027년","",0,[
 ("함께 축하","Cheers to that! 🥂 May your 2027 be full of good music and happy days 🎶","그 말에 건배! 🥂 2027년이 좋은 음악과 행복한 날들로 가득하길 바라요 🎶"),
 ("짧게","Happy New Year! Let's swing into 2027 together 🎷✨","새해 복 많이 받으세요! 2027년도 함께 스윙하며 시작해요 🎷✨"),
 ("다정하게","Thank you for ringing in the New Year with us! See you in 2027 🎉🎺","저희와 함께 새해를 맞아 주셔서 고마워요! 2027년에 또 만나요 🎉🎺")]),
(4,"Ugz_Yy2X-DUrbXXpBHR4AaABAg","일본어","ja","@marcmitscher4651",NY,None,"2027년에도 스윙하자!","",0,[
 ("신나게","はい、2027年も一緒にスウィングしましょう！🎷🎉 良いお年をお迎えください！","네, 2027년에도 함께 스윙해요! 🎷🎉 새해 복 많이 받으세요!"),
 ("짧게","もちろんです！来年もノリノリでいきましょう 🎺✨","물론이죠! 내년에도 신나게 가요 🎺✨"),
 ("다정하게","嬉しいお言葉ありがとうございます！2027年も楽しいスウィングをお届けします 🥂🎶","기쁜 말씀 고맙습니다! 2027년에도 즐거운 스윙을 들려드릴게요 🥂🎶")]),
(5,"Ugw990U1n9LaTMfMt3d4AaABAg","스페인어","es","@miguelangelpaniagua6009",NY,None,"이맘때 손에 술 한 잔 들고 즐기기에 정말 아름다운 음악이에요!!! 멕시코 치아파스에서 인사드려요","",0,[
 ("건배","¡Salud, Miguel Ángel! 🥂 Qué alegría acompañarte en estas fechas. ¡Un abrazo desde Singapur hasta Chiapas y feliz Año Nuevo! 🎷","건배, 미겔 앙헬! 🥂 이 연말에 함께할 수 있어서 정말 기뻐요. 싱가포르에서 치아파스까지 포옹을 보내요. 새해 복 많이 받으세요! 🎷"),
 ("짧게","¡Muchas gracias! Una copa, buena música y feliz 2027 🥂🎶","정말 고마워요! 술 한 잔과 좋은 음악, 그리고 행복한 2027년 🥂🎶"),
 ("다정하게","¡Mil gracias! Nos encanta saber que nos escuchan en Chiapas. ¡Que el 2027 te traiga mucha salud y buena música! 🎺✨","정말 고맙습니다! 치아파스에서도 들어 주신다니 너무 좋아요. 2027년에 건강과 좋은 음악이 가득하길 바라요! 🎺✨")]),
(6,"UgxqfXmGsfpwzFnN0dd4AaABAg","영어","en","@Walperion_Music",R,None,"쟤 뭐 씹고 있어요! :))","루돌프 입이 오물오물 움직이는 걸 보고 웃은 댓글로 읽었어요. 영상의 어느 장면인지는 확인하지 않았어요.",0,[
 ("재치 있게","Haha, good eye! 😂 Even Rudolph needs a snack between solos 🥕🎷","하하, 눈썰미 좋으시네요! 😂 루돌프도 솔로 사이에 간식은 먹어야죠 🥕🎷"),
 ("짧게","Haha, you caught him! 🦌🥕","하하, 딱 걸렸네요! 🦌🥕"),
 ("능청스럽게","Shh... he thought nobody would notice! 🤫🦌😂","쉿… 아무도 모를 줄 알았대요! 🤫🦌😂")]),
(7,"UgzH-QwCiwDr4TuwU4B4AaABAg","헝가리어 · 우리 답글 아래","hu","@noramuzsikas7029",H,"reply","답변 고마워요, 유머를 아시는 분들이네요. 하나 더 궁금해요. 음악도 AI가 만드는 건가요, 아니면 다른 사람들이 연주한 곡을 모으는 것만 돕고 여러분이 편집하는 건가요?","AI 질문이에요. 어제 정하신 공식 답(음악은 AI 생성, 스타일·편집·선곡·영상은 우리 팀)에 맞춰 솔직하게 썼어요. 캐럴은 가락이 원래 있던 곡이라, \"작곡도 전부 AI\"라고는 쓰지 않았어요.",2,[
 ("자세하게","@noramuzsikas7029 A zenét maga az AI hozza létre, nem mások felvételeit gyűjti össze. 🎷 Mi határozzuk meg a stílust, addig szerkesztjük a számokat, amíg el nem érjük a kívánt hangzást, majd mi válogatjuk össze őket, és mi készítjük hozzájuk a videót. Köszönjük az érdeklődést! 😊","음악은 AI가 직접 만들어 내는 것이고, 다른 사람들의 녹음을 모은 게 아니에요. 🎷 저희는 스타일을 정하고, 원하는 소리가 나올 때까지 편집하고, 곡을 골라 엮고 영상을 만들어요. 관심 가져 주셔서 고마워요! 😊"),
 ("짧게","@noramuzsikas7029 A zenét az AI készíti, nem mások felvételeiből áll össze. A stílus, a szerkesztés és a válogatás a mi munkánk. 🎶","음악은 AI가 만들고, 다른 사람들의 녹음을 엮은 게 아니에요. 스타일과 편집, 선곡은 저희가 해요. 🎶"),
 ("유머 있게","@noramuzsikas7029 Örülünk, hogy tetszik a humorunk! 😄 A zenét az AI készíti, nem mások felvételeiből rakjuk össze. A stílusról, a szerkesztésről és a válogatásról viszont mi döntünk. A rénszarvasok csak szaxofonoznak! 🦌🎷","저희 유머가 마음에 드신다니 기뻐요! 😄 음악은 AI가 만들고, 다른 사람들의 녹음을 엮은 게 아니에요. 대신 스타일과 편집, 선곡은 저희가 정해요. 순록들은 색소폰만 불어요! 🦌🎷")]),
(8,"UgxQvhi7f1B6xb8YG3R4AaABAg","영어 · 우리 답글 아래","en","@bodysoulutionsorg",H,"reply","① 저는 괜찮은데, (아직) 광고 수익이 없어요. 그래도 괜찮나요?  ② 고마워요. 그런데 결국 안 쓸 것 같아요. 제 영상에는 좀 다른 느낌이 필요해서요 ❤","어제 필라테스 영상에 음악을 써도 되냐고 했던 분이에요. 두 번 답했는데 마지막에 안 쓰기로 했으니, 허락 여부는 다시 꺼내지 않고 응원만 했어요.",0,[
 ("응원","@bodysoulutionsorg No worries at all! Hope you find the perfect track for your pilates video. Good luck with it! 💪❤","전혀 괜찮아요! 필라테스 영상에 딱 맞는 곡을 찾으시길 바라요. 잘되길 응원할게요! 💪❤"),
 ("짧게","@bodysoulutionsorg Totally understand! Thanks for letting us know, and happy New Year ❤🎶","충분히 이해해요! 알려 주셔서 고맙고, 새해 복 많이 받으세요 ❤🎶"),
 ("다정하게","@bodysoulutionsorg That makes sense, every video has its own mood! Come back and relax with us after class anytime 🧘🎷","그럴 만해요, 영상마다 어울리는 분위기가 있으니까요! 수업 끝나면 언제든 와서 쉬어 가세요 🧘🎷")]),
]
L=[]
for n,i,lang,code,who,video,text,ko,note,rec,opts in C:
    s=src[i]
    if text=="reply":
        k=max(j for j,z in enumerate(s["replies"]) if z["own"]); new=[z for z in s["replies"][k+1:]]
        assert new and all(z["who"]==who for z in new); text=" / ".join(z["text"] for z in new)
    else: assert s["who"]==who and not s["replies"]; text=s["text"]
    L.append(dict(n=n,id=i,lang=lang,code=code,who=who,vid=s["vid"],video=video,when=s["when"],text=text,ko=ko,note=note,rec=rec,opts=[dict(tone=a,text=b,ko=c) for a,b,c in opts]))
assert len({c["id"] for c in L})==len(L)==8 and all(len(c["opts"])==3 for c in L)
json.dump(L,open(D+"/후보.json","w"),ensure_ascii=False,indent=1)
T=open(D+"/../1226/pick_template.html").read()
def sub(a,b):
    global T; assert T.count(a)==1,(a,T.count(a)); T=T.replace(a,b)
sub("댓글 14개예요. 아직","새 댓글 6개와, 어제 우리 답글에 다시 답한 2개예요. 아직")
sub("2번(음악 사용), 10번과 13번(AI 질문)","7번(AI 질문), 8번(어제 음악 사용을 물었던 분)")
sub("pjl-reply-1226","pjl-reply-1227");sub('"14개 중 "','D.length+"개 중 "')
sub("__DATA__",json.dumps(L,ensure_ascii=False).replace("</","<\\/"))
open(D+"/답글고르기.html","w").write(T)
