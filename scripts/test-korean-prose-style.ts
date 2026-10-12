import {
  hasLeftoverCasualEnding,
  hasLeftoverEnglish,
  isContentPreserving,
  toFormalKorean,
} from "./lib/korean-prose-style.ts";

type TestResult = { name: string; ok: boolean; detail?: string };
const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const bedroom =
  "1888년, 반 고흐는 프랑스 아를에 자신의 집으로 이사했다. 그는 이를 \"남부의 스튜디오\"라고 부르며 동료 화가들을 초대하기를 희망했다. 침실은 그가 완성한 첫 번째 작품 중 하나이다. 그는 동생 테오에게 이 그림이 \"휴식이나 잠을 위한 아이디어를 암시해야 한다\"고 밝혔다.";

const maebyeong =
  "고려시대 만들어진 청자매병으로, 높이 43.9㎝, 아가리지름 7.2㎝, 밑지름 15.8㎝이다. 원래 매병의 양식은 중국 당나라와 송나라에서 그 근원을 찾을 수 있는데, 고려 초기에 전래된 이후 곡선이나 양감에서 중국과는 다른 방향으로 발전하여 고려의 독특한 아름다움을 창조하게 되었다.\n 이 매병은 작고 야트막하나 야무진 아가리와 풍만한 어깨와 몸통, 잘록한 허리, 그리고 아래부분이 밖으로 약간 벌어진 곡선에서 전형적인 고려자기 임을 알수 있다. 아가리는 일반적인 매병 양식으로 각이 져 있으며 약간 밖으로 벌어졌다.\n 몸통에는 연꽃덩굴 무늬가 전면에 힘차고 큼직하게 표현되어 있다. 맑고 투명한 담록의 회청색 청자유가 전면에 고르게 씌워져 있으며, 표면에 그물 모양의 빙렬(氷裂)이 있다.\n 유약의 느낌이나 작품의 모양새를 보면 전라남도 강진군 대구면 사당리 가마에서 구워 냈을 것으로 추정되며, 12세기 고려 순청자 전성기의 작품으로 보인다.";

const cosmetics =
  "중국에서 국화는 이중구절절기와 시인 도원명(서기 365-427)의 은둔 생활과의 연관성으로 역사적으로 높이 평가받았다. 일본에서는 16잎 국화가 고토바 천황(1180-1239)이 이 모티프를 개인의 상징으로 선택하여 자신의 검과 일상 용품에 적용한 이후 일본 제국 가족을 상징하게 되었다. 이 상자는 국화가 가마쿠라 시대부터 라커 제품에도 등장했음을 증명한다.";

const degas =
  "발레 무용수와 경주마를 그린 것으로 가장 잘 알려진 드가(Degas)는 가족 구성원의 초상화도 많이 그렸다. 그는 아마도 나폴리에서의 오랜 방문 중에 그의 이모인 스테파니아 카라파(1819–1901)의 초 portrait를 그렸을 것이다.";

const gainsborough =
  "게인즈버러는 스케치한 방식으로 초원, 바위, 나무 등 이 광활한 풍경을 구성하는 다양한 요소를 설득력 있게 강조하였다. 색상과 붓질을 약간만 변화시킴으로써 이루어진다. 동시에, 큰 통일감이 유지된다.";

const waterFan =
  "물의 팬은 젊은 흑인 남성이 유리 바닥이 있는 양동이를 사용하여 산호를 찾고 있는 모습을 묘사하고 있다. 반대쪽은 상대적으로 매끄럽다. \"J WHAT\"라는 잘린 워터마크는 제조업체인 J Whatman을 나타내며, 질감이 있는 면에서 읽을 수 있다.";

const wineEwer =
  "대나무 싹 디자인이 새겨진 주자\n자연 모티프는 고려 시대 청자 그릇의 형태와 그에 새겨진 디자인에 영감을 주었습니다. 이 주자는 대나무 싹처럼 생겼지만 연꽃 봉오리와도 유사합니다. 주둥이가 수리되었지만, 이 주자는 고려 시대 청자의 걸작입니다. 같은 형태의 주자는 국립중앙박물관과 오사카 동양도자기박물관에 소장되어 있습니다.";

const toilette =
  "에드가 드가는 친밀한 순간을 포착했다: 목욕 후 몸을 말리고 있는 여성. 오른쪽에는 커튼이 여성의 하반신을 가리고 있으며, 그녀는 앞으로 몸을 숙이고 있다.";

const bedroomOut = toFormalKorean(bedroom);
const maebyeongOut = toFormalKorean(maebyeong);
const cosmeticsOut = toFormalKorean(cosmetics);
const degasOut = toFormalKorean(degas);
const gainsboroughOut = toFormalKorean(gainsborough);
const waterFanOut = toFormalKorean(waterFan);
const wineEwerOut = toFormalKorean(wineEwer);
const toiletteOut = toFormalKorean(toilette);

check("Bedroom keeps facts and becomes 합쇼체", isContentPreserving(bedroom, bedroomOut) && bedroomOut.includes("이사했습니다") && !hasLeftoverCasualEnding(bedroomOut));
check("청자 매병 is not shortened", isContentPreserving(maebyeong, maebyeongOut) && maebyeongOut.includes("빙렬") && maebyeongOut.includes("강진군") && maebyeongOut.includes("12세기"));
check("이중구절절기 and 라커 are fixed", cosmeticsOut.includes("중양절과") && cosmeticsOut.includes("칠기") && !cosmeticsOut.includes("이중구절절기") && !cosmeticsOut.includes("라커") && !cosmeticsOut.includes("중양절와"));
check("초 portrait becomes 초상화", degasOut.includes("초상화") && !/portrait/i.test(degasOut));
check("이루어진다 becomes 이루어집니다", gainsboroughOut.includes("이루어집니다") && !gainsboroughOut.includes("이루어진다") && !hasLeftoverCasualEnding(gainsboroughOut));
check("매끄럽다 becomes 매끄럽습니다", waterFanOut.includes("매끄럽습니다") && !waterFanOut.includes("매끄럽다"));
check("Wine ewer keeps sister-museum holdings", wineEwerOut.includes("국립중앙박물관") && wineEwerOut.includes("오사카"));
check("Colon clause 했다 becomes 했습니다", toiletteOut.includes("포착했습니다:") && !toiletteOut.includes("포착했다"));
check("No leftover English in converted samples", ![cosmeticsOut, degasOut].some((text) => hasLeftoverEnglish(text)));

const failed = tests.filter((item) => !item.ok);
if (failed.length > 0) {
  console.error(`\n${failed.length} Korean prose tests failed.`);
  process.exitCode = 1;
} else {
  console.log(`\n${tests.length} Korean prose tests passed.`);
}
