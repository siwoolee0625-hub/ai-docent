-- Fill remaining Korean display fields for AI Docent.
-- Generated at: 2026-09-17T16:51:51.916Z
-- Mode: execute
-- Paid translations this run: 211
-- Pending paid translations: 0
-- Estimated model: gpt-4o-mini
-- Estimated remaining cost USD: 0.0422
-- Updates rows by UUID only. Existing Korean values are never overwritten.
-- Paste into the Supabase SQL Editor. This file does not write via service-role keys.


-- Cached or newly translated Korean display text.
-- artworks: Woman Bathing
UPDATE public.artworks
SET historical_context_ko = '메리 카사트는 1890년에 일본 색판화에 대한 면밀한 연구를 보여주는 일련의 색판화를 시작했습니다. 《여성 목욕》에서 카사트는 일상 생활의 친밀한 장면과 우타가와 히로시게와 같은 일본 판화가들의 작품에서 영감을 받은 역동적인 형식 요소—색상, 구성, 패턴, 형태—를 결합했습니다. 여기에서 한 여성이 세면대 위에 서 있으며, 거울은 그녀의 일부 반영을 포착하고 있습니다. 그녀의 드레스에 있는 초록색과 분홍색 줄무늬, 파란 카펫 위의 노란색과 갈색 잎 장식, 항아리 위의 유사한 잎들, 그리고 푸른 벽과 여성이 드러낸 등의 곡선이 이 조용한 공간에 약간 비뚤어진 시각을 불어넣고 있습니다.'
WHERE id = '103f4020-2a05-4632-8f8f-92b2e07e085b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Fishing in Spring, the Pont de Clichy (Asnières)
UPDATE public.artworks
SET short_description_ko = '이 그림은 파리 북쪽 교외 아스니에르 근처의 클리시 다리에서 세느 강을 배경으로 하고 있으며, 빈센트 반 고흐는 친구이자 동료 화가인 폴 시냐크와 함께 여러 번 이곳에서 그림을 그렸습니다. 반 고흐는 과학 기반의 색 이론을 사용하여 서로 다른 색의 물감을 나란히 칠해 각 색을 더욱 빛나게 만드는 기법인 분할주의에서 영감을 받았습니다.'
WHERE id = '11b2dfac-7d86-4938-af29-ac6404e9893e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Fishing in Spring, the Pont de Clichy (Asnières)
UPDATE public.artworks
SET historical_context_ko = '이 작품의 배경은 파리 북쪽 교외 아스니에르 근처의 클리시 다리에서 세느 강입니다. 빈센트 반 고흐는 친구이자 동료 화가인 폴 시냐크와 함께 여러 번 이곳에서 그림을 그렸습니다. 반 고흐는 시냐크와 조르주 쇠라에게서 영감을 받았으며, 이들의 작품은 근처에서 전시되고 있습니다. 그들의 기법인 분할주의는 과학 기반의 색 이론을 사용하여 각 색을 극대화하기 위해 개별적인 붓질로 적용되었습니다. 반 고흐는 이 예술가들과 함께 파리에서 약 2년 동안 작업했지만, 그의 구성에서 다양한 표면에 반사되는 빛의 효과를 만들어내기 위해 순수하고 빛나는 색의 작은 붓질을 사용하는 모습에서 그들의 영향을 볼 수 있습니다.'
WHERE id = '11b2dfac-7d86-4938-af29-ac6404e9893e'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Artist in His Studio
UPDATE public.artworks
SET short_description_ko = '1860년대 중반, 미국 화가 제임스 애벗 맥닐 휘슬러는 아시아 미술의 미학에 점점 더 매료되었습니다. 여기에서 휘슬러는 팔레트와 붓을 손에 들고 관객을 바라보며, 그의 컬렉션에서 세 개의 일본 두루마리와 왼쪽 선반에 놓인 중국 자기로 둘러싸여 있습니다. 그는 일본 목판화의 평면적인 모습을 불러일으키기 위해 부드러운 톤의 얇은 물감 층을 적용했습니다.'
WHERE id = '11e6a349-38c6-4ee3-a2a9-376f1611af0d'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Artist in His Studio
UPDATE public.artworks
SET historical_context_ko = '1860년대 중반, 런던에 거주하는 미국 화가 제임스 애벗 맥닐 휘슬러는 아시아 미술의 미학에 점점 더 매료되었습니다. 《작가의 작업실》에서 휘슬러는 팔레트와 붓을 손에 들고 관객을 바라보며, 그의 컬렉션에서 세 개의 일본 두루마리가 벽에 걸려 있고 왼쪽 선반에는 중국 자기가 장식되어 있습니다. 그는 일본 목판화의 평면적인 모습을 불러일으키기 위해 부드러운 톤의 얇은 물감 층을 적용했습니다. 이 구성은 스페인 바로크 화가 디에고 벨라스케스의 작품을 떠올리게 하며, 벨라스케스는 《라스 메니나스》(1656, 마드리드 프라도 미술관)에서 자신의 자화상을 화폭에 포함시켰습니다. 휘슬러는 서양과 동양의 예술 요소를 조화롭게 결합하여 이러한 작업의 중심에 자신을 배치했습니다.'
WHERE id = '11e6a349-38c6-4ee3-a2a9-376f1611af0d'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 성모 승천
UPDATE public.artworks
SET short_description_ko = '이 그림은 엘 그레코의 첫 번째 주요 스페인 의뢰작이자 대형 공공 작품인 제단화의 중심 요소입니다. 성모는 그녀의 순결을 상징하는 초승달 위로 떠오르며, 사도들은 놀라움과 걱정을 표현하고 있습니다. 엘 그레코의 넓은 붓질과 대담한 색채는 이 그림을 파블로 피카소와 메리 카사트와 같은 현대 예술가들의 사랑을 받게 만들었습니다.'
WHERE id = '1369c932-454a-490c-88bd-cec6ffee3029'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 성모 승천
UPDATE public.artworks
SET historical_context_ko = '성모 승천은 엘 그레코의 첫 번째 주요 의뢰작으로, 스페인 톨레도의 산토 도밍고 엘 안티구 교회를 위한 제단화의 중심 이미지입니다. 이 그림의 주제인 성모 마리아의 몸이 하늘로 올라가는 것은 교회의 기능과 관련이 있으며, 이는 부유한 귀족 여성 도냐 마리아 데 실바의 장례 기념물로서의 역할을 합니다. 전체 의뢰의 아이코노그래피는 죽음과 구원에 초점을 맞추고 있습니다. 엘 그레코는 넓고 자유로운 붓질, 반짝이는 색조, 풍부한 색조화음, 대담한 인물 배치를 사용하여 관람객에게 신앙의 열정을 불러일으키고 깊은 신앙감을 전달했습니다. 구성은 두 개의 영역으로 나뉘어 있습니다: 사도의 지상 영역과 천사의 천상 영역. 엘 그레코는 많은 인물을 길고 좁은 형식으로 압축하는 데 능숙했습니다. 지상 영역에서 사도들의 얼굴과 제스처는 역동적이고 불안한 제스처와 자세를 통해 다양한 감정을 표현합니다. 그들은 개별적으로 고려되어 있어 엘 그레코가 실제 스튜디오 모델을 연구한 것처럼 보입니다. 반면, 위의 천상 장면에 있는 천사들은 차분하고 우아하며 성모 마리아의 위로 올라가는 모습에 집중하고 있습니다.'
WHERE id = '1369c932-454a-490c-88bd-cec6ffee3029'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Vénus de Milo
UPDATE public.artworks
SET short_description_ko = '아프로디테 (머리, 머리띠, 업스타일, 하반신, 가닥, 반신, 히마티온, 다리 위에) 작품 상태: 불완전: 왼쪽 팔, 오른쪽 팔의 대부분, 왼쪽 발이 없습니다. 코에 결함이 있습니다. 등에는 여러 개의 파손이 있습니다. 받침대는 고대에 재조정되었습니다. 업스타일은 다시 붙여졌고 코의 끝은 석고로 다시 만들어졌습니다.'
WHERE id = 'a1750321-48eb-42d4-aaf5-90b83b39e01a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 밀짚더미 (여름의 끝)
UPDATE public.artworks
SET historical_context_ko = '클로드 모네가 그의 밀짚더미 시리즈에서 묘사한 거대한 밀짚더미는 15피트에서 20피트 높이로, 예술가의 지베르니 농가 바로 밖에 있었습니다. 1890년과 1891년 동안 그는 여러 개의 이젤에서 동시에 작업하며 현장에서 이 시리즈를 작업하고, 스튜디오에서 회화의 조화를 다듬었습니다. 1891년 5월, 모네는 파리의 뒤랑-뤼엘 갤러리의 작은 방에 이 캔버스 15점을 나란히 걸었습니다. 전례 없는 비평적 및 재정적 성공을 거둔 이 전시는 모네의 경력과 프랑스 미술의 역사에서 중요한 전환점을 나타냅니다. 이 시점에서, 그리고 시리즈의 거의 모든 가을 풍경에서, 밀짚더미의 원뿔형 꼭대기가 수평선을 뚫고 하늘로 솟아 있습니다. 그러나 시리즈의 핵심을 이루는 대부분의 겨울 풍경에서는 밀짚더미가 언덕과 밭의 띠로 감싸인 것처럼 보이며, 마치 계절을 위해 눕혀진 것 같습니다. 모네에게 밀짚더미는 생명 유지와 생존의 상징이었습니다. 그는 이 그룹을 이어 팝라르, 루앙 대성당의 정면, 그리고 나중에는 지베르니의 자신의 정원을 묘사한 추가 시리즈로 발전시켰습니다. 시카고 미술관은 세계에서 가장 큰 모네의 밀짚더미 그룹을 소장하고 있습니다.'
WHERE id = '16be77c4-0e94-4275-a4ee-74aaa337d34f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Water Lily Pond
UPDATE public.artworks
SET short_description_ko = '1893년, 클로드 모네는 그의 지베르니 집 뒤의 습기 있는 땅을 연못으로 변형하기 시작했으며, 그 좁은 끝에는 일본식 나무 다리를 세웠습니다. 그는 유명한 수련을 포함한 이국적이고 국내 식물들을 추가하여, 그의 생애의 나머지 동안 주요 주제가 될 정원을 만들었습니다.'
WHERE id = '1d7474d5-afbf-47ac-99a7-3222ce4a2bac'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Water Lily Pond
UPDATE public.artworks
SET historical_context_ko = '1893년, 클로드 모네는 지베르니에 있는 자신의 집 뒤편의 습기 있는 땅을 연못으로 변형시키기 시작했습니다. 그는 좁은 쪽 끝에 일본식 나무 다리를 세웠습니다. 유명한 수련을 포함한 이국적이고 국내 식물들을 추가하며, 그는 평생 동안 주요 주제가 될 정원을 만들었습니다. 수련 연못은 그가 1899-1900년에 제작한 18개의 유사한 모티프 중 하나로, 이들의 공통 주제는 연못 표면에 다른 식물의 반영과 함께 수련이 어우러지는 것이었습니다.'
WHERE id = '1d7474d5-afbf-47ac-99a7-3222ce4a2bac'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Georgia O'Keeffe—Torso
UPDATE public.artworks
SET historical_context_ko = '시카고 미술관의 알프레드 스티글리츠 컬렉션에 대한 더 많은 정보와 심층적인 객체 정보는 웹사이트를 방문해 주시기 바랍니다: 알프레드 스티글리츠 컬렉션.'
WHERE id = '36557a4e-24ca-4cc1-816e-24fc5759dce7'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Victoire de Samothrace
UPDATE public.artworks
SET short_description_ko = '니케(치톤, 허리띠, 히마티온, 반드레프, 날개, 펼쳐진, 놓인); 기초(형태, : 선미, 놓인); 받침대(직사각형)  
작품 상태: 머리, 목, 두 팔, 왼쪽 부분과 조각의 뒷면, 오른쪽 날개, 오른쪽 발, 왼쪽 종아리와 발, 그리고 조각 뒤쪽의 드레이프 하단이 없습니다. 드레이프에 결함이 있습니다. 기초 앞쪽의 블록 끝이 모두 없습니다. 다른 블록에도 결함이 있습니다. 뒷쪽의 상부 받침대 중앙에 있는 블록이 없으며, 이는 사모트라케 박물관에 보관되어 있습니다.  
왼쪽 가슴, 허리 부분, 조각의 등, 오른쪽 날개는 석고로 복원되었습니다. 날개는 금속 구조물로 지지되고 있습니다. 기초 상부 받침대 앞쪽이 복원되었습니다. 오른쪽 무릎, 많은 드레이프 조각과 왼쪽 날개가 다시 붙여졌습니다. 2014년 마지막 복원 시 2개의 깃털 조각과 9개의 기초 조각이 재통합되었습니다.'
WHERE id = '684ddaed-7f55-4897-b226-2f7856537353'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Le radeau de la Méduse
UPDATE public.artworks
SET short_description_ko = '프리깃 "라 메뒤즈"는 400명의 남성, 해군, 군인, 민간인 승객을 태우고 세네갈의 생루이로 향해야 했습니다. 그러나 1816년 7월 2일 아르귀앙 모래톱에 좌초하여 목적지에 도달하지 못했습니다. 배를 빼내지 못한 선원들은 프리깃의 잔해로 뗏목을 만들었습니다. 150명이 이 임시 뗏목에 탑승했습니다. 뗏목은 선장이 지휘하는 보트에 의해 해안으로 끌려가야 했지만, 연결된 밧줄이 끊어져 보트만 해안에 도착하고 뗏목은 버려졌습니다. 12일 동안 강한 햇볕 아래 떠돌던 뗏목은 구조될 당시 15명의 생존자만 남아 있었습니다.'
WHERE id = 'cf89f2cf-3c8b-4a1b-a9aa-593d282ffc01'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Arnolfini Portrait
UPDATE public.artworks
SET short_description_ko = '이 작품은 세계에서 가장 유명하고 매혹적인 그림 중 하나입니다. 화려하게 차려입은 남성과 여성이 개인적인 방에 서 있습니다. 그들은 아마도 브뤼헤에서 일하는 이탈리아 상인 조반니 디 니콜라오 디 아르놀피니와 그의 아내일 것입니다.  
방은 매우 그럴듯하지만, 자세히 살펴보면 불일치가 드러납니다: 샹들리에를 위한 공간이 부족하고 벽난로의 흔적이 없습니다. 게다가 모든 물체는 부부의 재산과 사회적 지위를 과시하기 위해 신중하게 선택되었습니다.  
남성의 손이 인사하는 듯이 들어올려져 있습니다. 뒷벽에는 큰 볼록 거울이 두 남성이 방으로 들어오는 모습을 반사하고 있으며, 그 중 한 명도 팔을 들어올리고 있습니다. 그 위에는 반 에이크의 서명이 있습니다. 거울 속의 남자가 반 에이크 자신과 그의 하인일 가능성도 있을까요?'
WHERE id = 'e463524a-3c9a-4db5-9bdc-931fbc24b64b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Fighting Temeraire
UPDATE public.artworks
SET short_description_ko = '터너의 그림은 템레레어 호의 마지막 여정을 보여줍니다. 이 배는 켄트의 시어네스에서 템스 강을 따라 남동 런던의 로더하이프까지 끌려가며, 그곳에서 폐기될 예정이었습니다. 이 전투함은 1805년 트라팔가 전투에서 중요한 역할을 했지만, 1838년에는 40년이 넘은 나이로 해군에 의해 매각되었습니다. 1839년 로열 아카데미에서 전시될 때, 이 그림은 터너가 토마스 캠벨의 시 ''영국의 선원들''에서 각색한 구절과 함께 전시되었습니다: ''전투와 바람에 맞섰던 깃발은 더 이상 그녀의 것이 아니다.'' 터너가 배가 끌려가는 장면을 목격했을 가능성은 낮으며, 대신 그는 현대의 보고서를 바탕으로 상상력을 발휘하여 이 장면을 재현했습니다. 타오르는 석양을 배경으로 한 템레레어 호의 마지막 항해는 세일의 시대가 증기의 시대로 넘어가는 상징적인 의미를 지닙니다.'
WHERE id = 'a3596dc8-bee3-42b2-8aa4-9d5cb64e2da2'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Sunflowers
UPDATE public.artworks
SET short_description_ko = '이 작품은 전 세계의 박물관과 갤러리에서 전시되고 있는 해바라기 시리즈 중 다섯 가지 버전 중 하나입니다. 반 고흐는 친구이자 동료 화가인 폴 고갱의 방문을 준비하기 위해 아를에 있는 자신의 집을 장식하기 위해 이 그림들을 제작했습니다. ''해바라기는 내 것''이라고 반 고흐는 한 번 선언했으며, 이 꽃이 그에게 여러 가지 의미를 지닌 것이 분명합니다. 여기에서 보여지는 해바라기의 생애 주기의 다양한 단계는 젊은 꽃봉오리에서 성숙과 궁극적인 쇠퇴에 이르기까지, 인간 행동의 덧없음을 강조하는 17세기 네덜란드 꽃 그림의 바니타스 전통을 따릅니다. 해바라기는 아마도 우정의 상징이자 자연의 아름다움과 생명력을 기념하기 위한 의도로 제작되었을 것입니다. 해바라기 그림들은 반 고흐가 아를에서 제작한 첫 번째 작품 중 하나로, 그의 독창적인 표현 스타일을 보여줍니다. 다른 어떤 예술가도 특정 꽃과 이렇게 밀접하게 연관된 적이 없으며, 이 그림들은 반 고흐의 가장 상징적이고 사랑받는 작품 중 하나입니다.'
WHERE id = 'baee4bb3-11ec-4660-8a66-d402e22ffd43'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Ambassadors
UPDATE public.artworks
SET short_description_ko = '왼쪽에 있는 장 드 딘트빌은 프랑스의 프란시스 1세를 대신하여 영국으로의 두 번째 외교 임무를 수행하고 있습니다. 오른쪽에는 그의 가까운 친구인 조르주 드 셀브, 라보르 주교가 있습니다. 이 초상화는 유럽의 종교적 격변의 시기에 그려졌습니다. 교황은 헨리 8세가 아라곤의 캐서린과의 결혼을 무효화하는 것을 거부했으며, 이는 로마 가톨릭 교회와의 단절로 이어졌습니다. 1533년 그는 앤 불린과 결혼했습니다. 테이블 위에 놓인 다양한 물체들은 불화를 암시하는 것처럼 보입니다. 예를 들어, 산술 책은 수학적 나눗셈에 관한 페이지가 열려 있습니다. 이 초상화는 홀바인의 이미지 구성 능력과 다양한 질감을 재현하기 위한 유채 물감 조작 기술을 극명하게 보여줍니다. 특정 각도에서 보면 두 남자의 발 사이에 있는 길쭉한 형태가 해골로 변합니다. 그림의 왼쪽 상단에는 부활한 그리스도의 구속의 희망을 암시하는 십자가가 숨겨져 있습니다.'
WHERE id = 'e82cb7ae-b0a4-4d58-a6d5-0e903592048e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Venus and Mars
UPDATE public.artworks
SET short_description_ko = '사랑의 여신 비너스는 그녀의 연인인 전쟁의 신 마르스를 바라보고 있습니다. 그녀는 경계심을 가지고 위엄 있는 모습이며, 반면 마르스는 완전히 잠에 빠져 있습니다. 그는 귀에 나팔을 불고 있는 뚱뚱한 사티르(아이와 염소의 혼합체)가 있는 것도 알아차리지 못합니다. 이 그림은 아마도 결혼을 축하하기 위해 의뢰된 것으로 보이며, 비정상적인 형태는 방의 벽에 세팅된 스팔리에라를 암시합니다. 이러한 패널은 카메라(일종의 침실)라고 불리는 반공식적인 접견실을 장식하기 위해 의뢰되었습니다. 보티첼리의 그림은 화려하고 재미있지만, 또한 매우 유행을 반영합니다. 고대 그리스와 로마의 문화는 르네상스 시대의 피렌체 엘리트들에 의해 존경받았습니다. 마르스의 잘 정의된 몸은 고대 조각을 의도적으로 참조합니다. 이 그림은 또 다른 기능을 가졌을 수도 있습니다. 아름다운 남성의 몸을 바라보는 여성들은 아들을 낳을 가능성이 더 높다고 여겨졌습니다. 이는 가계의 지속에 필수적이었습니다.'
WHERE id = '2e7462d6-28a3-4a5f-8665-8fd43105c998'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Bathers at Asnières
UPDATE public.artworks
SET short_description_ko = '이 대형 그림은 쇠라의 첫 번째 주요 작품으로, 그가 25세가 되기 전인 1884년에 그려졌습니다. 그는 이 작품을 통해 공식 살롱에서 자신의 입지를 확립하고자 했으나, 거절당했습니다. 여러 남성과 소년들이 파리 중심부 북서쪽의 산업 교외인 아스니에르와 쿠르부아의 세느 강가에서 휴식을 취하고 있습니다. 그들은 측면에서 보여지며 조각상처럼 움직이지 않고 각자 자신의 생각에 몰두해 있습니다. 서로 소통하지도, 우리와도 소통하지 않습니다. 밝지만 흐릿한 햇빛이 비치는 이 장면은 마치 시간이 정지된 듯한 기이한 정적을 띠고 있으며, 모든 움직임이 일시적으로 얼어붙은 것처럼 보입니다. 배경에는 철도 다리가 부분적으로 평행한 도로 다리를 가리고 있으며, 클리시의 가스 공장과 공장 굴뚝들이 보입니다. 이곳에서 일부 남성들이 일할 수도 있습니다.'
WHERE id = '305d3788-9af3-4e13-9363-89df3d31084c'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 가나가와 앞바다의 큰 파도
UPDATE public.artworks
SET historical_context_ko = '가쓰시카 호쿠사이의 유명한 시리즈인 "후지산 36경 (Fugaku sanjūrokkei)"는 1830년에 시작되었으며, 이때 작가는 70세였다. 이 시리즈는 풍경 판화의 인기를 확립하였으며, 그 인기는 오늘날까지 이어지고 있다. 이 시리즈에서 가장 두드러진 점은 호쿠사이가 새롭게 저렴해진 베를린 블루 색소를 풍부하게 사용한 것으로, 많은 작품에서 하늘과 물의 색으로 등장한다. 후지산은 각 장면의 주인공으로, 멀리서 또는 가까이에서, 다양한 날씨와 계절 속에서, 모든 방향에서 바라보인다. 이 세트에서 가장 유명한 이미지는 "가나가와 앞바다의 큰 파도 (Kanagawa oki nami ura)"로, 거대한 파도의 crest 아래에서 작은 후지산이 멀리 보인다. 시카고 미술관의 호쿠사이의 큰 파도 세 점은 모두 디자인의 첫 번째 상태보다 나중에 인쇄된 것이다.'
WHERE id = '04ceb8d9-f281-47fb-a3c7-eba05d527be5'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 종달새의 노래
UPDATE public.artworks
SET short_description_ko = '쥘 아돌프 브르통의 이 그림은 1893년 미술관이 개관할 때 시카고 미술관의 컬렉션에 들어간 최초의 작품 중 하나이다. 이 작품은 빠르게 미술관에서 가장 인기 있는 그림 중 하나가 되었다. 1920년대에는 미국 전역의 교실 벽에 복제본이 걸려 있었다. 1934년에는 시카고 데일리 뉴스가 주최한 대회에서 "미국인이 가장 사랑하는 그림"으로 선정되었다.'
WHERE id = '9ee12eff-2e9a-42d8-939f-98fb16366b8b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 종달새의 노래
UPDATE public.artworks
SET historical_context_ko = '한 외로운 농부 소녀가 멀리서 종달새의 노래를 듣기 위해 작업을 잠시 멈춘다. 그녀의 자연의 아름다움에 대한 감정적 반응은 그녀 뒤에서 떠오르는 태양의 빛에 의해 강조되며, 풍경을 황금빛으로 물들인다. 쥘 브르통은 시골의 전원 생활 장면을 전문으로 하였다. 그는 프랑스 북부의 쿠리에르 마을에서 자라면서 그곳 사람들의 재치와 자연과의 연결을 존경하였고, 그들을 이상화된 스타일로 그리며 큰 인기를 얻었다.'
WHERE id = '9ee12eff-2e9a-42d8-939f-98fb16366b8b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Bathers
UPDATE public.artworks
SET short_description_ko = '폴 세잔은 목욕하는 사람들의 이 이상적인 장면을 나뭇잎으로 둘러싸인 틀 안에 담았다. 그는 땅, 물, 나무, 하늘을 해칭의 패치로 표현하여 그릴 때 느낀 에너지를 전달하였다. 그러나 그의 주된 관심사는 개별 포즈와 인물 그룹을 통해 몸의 힘과 환경의 평온함 사이의 균형을 이루는 것인 듯하다.'
WHERE id = '1f9d4958-2907-4499-a668-dd162631f87a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Bathers
UPDATE public.artworks
SET historical_context_ko = '폴 세잔은 목욕하는 사람들의 이 이상적인 장면을 나뭇잎으로 둘러싸인 틀 안에 담았다. 그는 땅, 물, 나무, 하늘을 해칭의 패치로 표현하여 그릴 때 느낀 에너지를 전달하였다. 그러나 그의 주된 관심사는 개별 포즈와 인물 그룹을 통해 몸의 힘과 환경의 평온함 사이의 균형을 이루는 것인 듯하다—일부는 창작된 것이고, 일부는 이 주제를 다룬 그의 다른 작품에서 유래된 것으로 보인다. 그의 경력 동안, 세잔은 자연 속에서 목욕하는 사람들의 그룹을 자주 재방문하였다. 그는 이 주제에 대한 여러 연구를 통해 현대적인 스타일로 야외의 누드라는 고전적인 모티프를 재구성하였다.'
WHERE id = '1f9d4958-2907-4499-a668-dd162631f87a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Hand of Man
UPDATE public.artworks
SET historical_context_ko = '알프레드 스티글리츠는 사진을 예술 매체로 격상시키기 위해 tirelessly 노력했습니다. 그는 두 개의 저널인 Camera Notes와 Camera Work를 편집하고, 현대 회화 및 조각과 함께 사진을 홍보하는 갤러리 시리즈를 운영했으며, 자신의 혁신적인 사진을 찍었습니다. 스티글리츠는 뉴욕 롱아일랜드 시티의 기차 야드에서 기차가 출발할 때 움직이는 기차의 뒤에서 이 사진을 찍었으며, 이 이미지는 1903년 1월 Camera Work의 첫 번째 호에 실렸습니다. 구성의 우아함은 거칠고 산업적인 주제를 감추고 있으며, 사진을 만드는 데 필요한 기술적 기술보다 예술적 의도를 강조합니다. 제목 또한 도시 변형의 기계적 과정에서 예술가의 역할을 확인합니다. 시카고 미술관의 알프레드 스티글리츠 컬렉션에 대한 더 많은 정보와 심층적인 객체 정보는 웹사이트를 방문해 주십시오: The Alfred Stieglitz Collection.'
WHERE id = '239d1d8d-51fb-4be6-ad19-8fca2cf3527d'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Georgia O'Keeffe—Hands and Thimble
UPDATE public.artworks
SET historical_context_ko = '알프레드 스티글리츠는 20세기 전반에 걸쳐 사진과 현대 미술의 정당성을 주장했습니다. 그는 전시 조직인 포토 세세션을 설립하고, 그 다음에 정기 간행물인 Camera Work를 창간했으며, 마지막으로 갤러리 시리즈를 운영했습니다. 이 중 가장 영향력 있는 갤리인 291은 1908년부터 1917년까지 운영되었으며, 폴 세잔, 앙리 마티스, 파블로 피카소와 같은 유럽 아방가르드의 선구자들의 작품을 소개했습니다. 1924년 스티글리츠의 아내가 된 조지아 오키프는 그가 291에서 전시한 진보적인 미국 예술가 중 한 명이었습니다. 객관적 진리와 순수한 형태를 추구하는 혁신적인 사진가는 1917년부터 1937년까지 오키프의 사진을 약 500장 찍었습니다. 스티글리츠는 오키프의 본질이 그녀의 머리와 얼굴에만 국한되지 않는다고 느꼈으며, 그녀의 몸통, 발, 특히 손도 동등하게 표현력이 있다고 보았습니다. 그 결과, 각 사진이 특정 순간의 그녀의 본질을 드러내는 "복합 초상화"가 탄생했습니다. 이러한 연속 이미지를 전체로 볼 때, 오키프의 다양한 "자아"의 본질을 묘사합니다. 시카고 미술관의 알프레드 스티글리츠 컬렉션에 대한 더 많은 정보와 심층적인 객체 정보는 웹사이트를 방문해 주십시오: The Alfred Stieglitz Collection.'
WHERE id = '242ccd23-54e9-403e-898f-cc2afdb77e85'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Jean Renoir Sewing
UPDATE public.artworks
SET historical_context_ko = '피에르-오귀스트 르누아르의 아들 장은 어린 시절부터 아버지의 모델로 활동했습니다. 르누아르는 아들의 긴 머리카락의 "비단 같은 금색"을 매우 사랑했으며, 당시 어린 소년들 사이에서 유행하던 스타일이었기에 장이 일곱 살이 될 때까지 머리를 길게 유지할 것을 고집했습니다. 이는 장에게는 많은 수치심을 안겼습니다. 후에 저명한 영화 감독이 된 장은 이 그림의 모델링 세션 동안 아이들의 유모인 가브리엘이 장난감 낙타를 위해 새틴 코트를 바느질하며 시간을 보내라고 제안한 것을 회상했습니다.'
WHERE id = '2584fc32-4782-4242-b358-9b8b979247a2'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Stowing Sail
UPDATE public.artworks
SET historical_context_ko = '호머는 1898-99년 바하마 여행 중에 바하마 수역에서 세일보트를 그린 반짝이는 수채화 스케치를 만들었습니다. 1903-04년 겨울 플로리다 키웨스트를 방문했을 때, 그는 지역 보트 타기에 대한 관심을 더욱 발전시켰습니다. 그곳에서 호머는 1903년 12월 22일에 Stowing Sail을 그렸습니다. 이 수채화의 모든 요소는 빠르고, plein-air에서 실행된 것을 나타냅니다. 작가의 그래파이트 언더드로잉은 주요 윤곽을 설정하는 빠르고 스케치 같은 선들로 구성되어 있습니다. 언더드로잉의 변형은 스케치를 시작했을 때 인물이 보트 뒤쪽에서 세일을 모으며 더 앞으로 기울어져 있었음을 보여줍니다. 이 조정은 호머가 남자의 진행 속도를 따라잡기 위해 빠르게 작업하고 있었음을 시사합니다. 호머는 언더드로잉에 표시된 형태 내에서 모든 세척을 직접 적용했으며, 하나가 마르기를 기다릴 시간이 없었던 것처럼 젖은 상태에서 작업했습니다. 보트 앞쪽에 두꺼운 빨간 선을 칠할 때, 그것은 여전히 젖은 파란 그림자 위로 번졌습니다.'
WHERE id = '28679aad-c989-47db-9005-1ebd7664485a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Still Life with Game Fowl
UPDATE public.artworks
SET historical_context_ko = 'Still Life with Game Fowl은 시카고 미술관의 가장 초기 유럽 정물화입니다. 정물화는 16세기 유럽 미술에서 독립적인 장르로 등장했으며, 예술가들은 풍경, 초상화, 일상 생활 장면과 같은 카테고리에 전문화하기 시작했습니다. 후안 산체스 코탄과 같은 일부 예술가는 무생물의 묘사에서 자신의 기술을 드러내는 데 관심을 가지게 되었으며, 이는 자연 세계의 질서와 다양성을 표현하기 위한 일환이었습니다. 그러나 화가의 초점은 1603년에 바르셀로나의 성공적인 20년 예술 경력을 마치고 그라나다의 카르투지오 수도원에서 평신도 형제로 전환하면서 바뀌었습니다. 따라서 그는 정물화에서 종교 이미지로 초점을 변경했습니다. 이 그림은 산체스 코탄이 톨레도를 떠나기 직전에 제작되었습니다. 그의 정물화의 전통적인 형식을 따르며, 얕은 틈에 정밀하게 표현된 형태들이 전시되어 있습니다. 일부 작품에서는 적은 수의 물체를 묘사했지만, 이 예시와 같이 공간을 물체로 가득 채우기도 했습니다. 예술가는 복잡한 대칭이 구형의 모과, 양배추, 멜론 및 원뿔 모양의 새들과 우아한 기하학을 반향하도록 구성했습니다. 강한 비스듬한 빛이 각 형태 위에 밝기와 그림자의 생동감 있는 놀이를 만들어냅니다. 이러한 배열은 미세한 구성 장치에 의해 더욱 활기를 띠며, 걸려 있는 물체들이 틈의 왼쪽 상단에서 오른쪽 하단 모서리까지 대각선을 형성합니다. 이러한 방식으로 산체스 코탄은 단순한 물체를 최소한의 설정에서 큰 존재감을 부여했습니다.'
WHERE id = '292f6bf7-931e-4111-add5-2511203e0fd4'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Woman in a Garden
UPDATE public.artworks
SET short_description_ko = '베르트 모리조는 이 작품의 중심에 있는 인물들을 그리기 위해 인상파 풍경을 만드는 것처럼 같은 붓질을 사용했습니다. 그녀는 이 정원의 점점이 비치는 햇빛을 포착하기 위해 캔버스에 산성 녹색과 푸른 오렌지를 휘두르며 그렸습니다.'
WHERE id = '2a491f50-cde9-418e-83ea-b5b8e66c462a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Woman in a Garden
UPDATE public.artworks
SET historical_context_ko = '이 작품은 아마도 1882년 여름에 시작되었으며, 베르트 모리조와 그녀의 가족이 프랑스 북부의 세느 강을 따라 위치한 그림 같은 마을 부기발에 집을 임대했을 때입니다. 모리조는 그곳에서 남편인 외젠 마네(화가 에두아르 마네의 형)와 거의 네 살 된 딸 줄리와 함께 여름을 보냈습니다. 이 그림의 배경에 있는 밀짚 모자를 쓴 아이는 줄리를 모델로 한 것으로 보이며, 주인공의 정체는 알려져 있지 않습니다. 모리조는 인상파 스타일로 풍경을 그리듯이 붓질을 구분하지 않고 캔버스에 산성 녹색 안료와 푸른 황토를 휘두르며 점점이 비치는 햇빛의 효과를 기록했습니다.'
WHERE id = '2a491f50-cde9-418e-83ea-b5b8e66c462a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Poppy Field (Giverny)
UPDATE public.artworks
SET short_description_ko = '1890년 7월, 클로드 모네는 자신의 집 근처 지베르니의 양귀비 밭을 보여주는 거의 동일한 크기의 네 개의 캔버스를 시작했습니다. 그는 이 작품들을 같은 여름에 시작한 25점의 밀 더미 그림처럼 시리즈로 간주하지 않았지만, 이 작품들은 여러 캔버스를 동시에 발전시키려는 그의 관심이 커지고 있음을 보여줍니다. 또한 이전의 풍경화보다 더 균일한 붓질을 보여줍니다.'
WHERE id = '2aaea731-c25c-4355-909c-cb7ccb57dac5'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Poppy Field (Giverny)
UPDATE public.artworks
SET historical_context_ko = '1890년 7월, 클로드 모네는 자신의 집 근처 지베르니의 양귀비 밭을 보여주는 거의 동일한 크기의 네 개의 캔버스를 시작했습니다. 그는 이 작품들을 같은 여름에 수확 직후 시작한 25점의 밀 더미 그림처럼 시리즈로 간주하지 않았지만, 이 작품들은 여러 캔버스를 동시에 발전시키려는 그의 관심이 커지고 있음을 보여줍니다. 또한 이전 경력의 자유롭게 붓질한 풍경화보다 훨씬 더 균일한 터치를 보여주며, 표면은 태피스트리 같은 물성을 지니고 있습니다.'
WHERE id = '2aaea731-c25c-4355-909c-cb7ccb57dac5'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wav
UPDATE public.artworks
SET historical_context_ko = '가쓰시카 호쿠사이의 유명한 시리즈인 "후가쿠 산주로쿠케이"는 1830년에 시작되었으며, 이때 호쿠사이는 70세였습니다. 이 걸작 시리즈는 오늘날까지 이어지는 풍경 판화의 인기를 확립했습니다. 이 시리즈에서 가장 주목할 만한 점은 호쿠사이가 새롭게 저렴해진 베를린 블루 안료를 풍부하게 사용했다는 것입니다. 이 색은 하늘과 물의 색으로 많은 구성에서 사용되었습니다. 후지산은 각 장면에서 주인공으로, 멀리서 또는 가까이에서, 다양한 날씨와 계절, 모든 방향에서 관찰됩니다. 이 세트에서 가장 유명한 이미지는 "대파도"(가나가와 오키 나미 우라)로, 거대한 파도의 정점 아래에서 작은 후지산이 보입니다. 시카고 미술관에 있는 호쿠사이의 대파도 세 점은 모두 디자인의 첫 번째 상태보다 나중에 인쇄된 것입니다.'
WHERE id = '2c9b0dd7-ba3a-4182-91eb-7110473af7c0'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 두 자매 (테라스에서)
UPDATE public.artworks
SET short_description_ko = '제목과는 달리, 이 그림의 젊은 여성들은 실제로 자매가 아니다. 중앙의 나이 많은 소녀는 자신의 어린 동료를 넘어 멍하니 바라보고 있으며, 그녀의 붉은 뺨은 방금 그림 속으로 뛰어들어온 듯한 인상을 준다. 이러한 자연스러운 표정은 이 "자매 같은" 순간을 진정성 있게 만든다. 르누아르는 소녀들의 형상을 꿈꾸는 풍경과 대조시켰으며, 실타래가 담긴 바구니는 화가의 팔레트를 연상시킨다.'
WHERE id = '2cf3dd5a-2963-4c94-b799-94abd7a3d2e2'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 두 자매 (테라스에서)
UPDATE public.artworks
SET historical_context_ko = '피에르 오귀스트 르누아르는 파리의 도시적 방해 요소에서 벗어나 자연과 좋은 사람들과 함께할 수 있는 완벽한 장소로 샤투의 레스토랑 푸르네즈를 고려했다. 그가 1882년 인상파 전시회에서 전시한 그림 "두 자매 (테라스에서)"는 그곳에서 그린 마지막 작품 중 하나이다. 때때로, 그의 가장 유명한 작품인 "보트 파티의 점심"(1882; 필립스 컬렉션, 워싱턴 D.C.)처럼 르누아르는 가까운 친구들을 모델로 사용했다. 그러나 "두 자매"의 경우, 제목에도 불구하고 그는 무관한 모델들에게 비용을 지불하여 젊음과 자연의 친밀하고 완벽하게 균형 잡힌 조합을 만들어냈다. 나이 많은 소녀는 여성 보트 타는 복장의 파란색 플란넬을 입고 사치스러운 빨간 모자를 쓰고 있지만, 그녀의 어린 동료가 더 매력적이다. 그녀의 꽃다발로 구성된 과장된 머리 장식은 그녀가 부드럽게 만지는 바구니의 밝은 색 실타래와 일치한다. 르누아르는 모델들의 얼굴을 통제되고 정교한 붓질로 그려내어 자기 같은 표면을 만들어냈으며, 이는 테라스 난간 너머의 강, 보트, 꽃이 만개한 나무들로 이루어진 투명한 인상파 배경과 극명한 대조를 이룬다.'
WHERE id = '2cf3dd5a-2963-4c94-b799-94abd7a3d2e2'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Nocturne: Blue and Gold—Southampton Water
UPDATE public.artworks
SET short_description_ko = '1870년대 제임스 애벗 맥닐 휘슬러는 그의 "녹턴" 시리즈를 통해 추상화로의 급진적인 발걸음을 내디뎠다. 예술을 위한 예술이라는 신념에 따라, 이 작품들은 저녁의 고요함을 포착하면서 음악의 예술성을 불러일으킨다. 이 작품의 주제인 영국 해협의 한 만은 다가오는 밤에 가려져 있어 휘슬러가 어둠의 색조 조화를 완전히 탐구할 수 있게 한다.'
WHERE id = '2e143982-5901-40a0-9eb4-4521ee8dcf8b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Nocturne: Blue and Gold—Southampton Water
UPDATE public.artworks
SET historical_context_ko = '1870년대 초, 제임스 애벗 맥닐 휘슬러는 그의 녹턴 시리즈를 통해 추상화로의 급진적인 발걸음을 내디뎠다. 예술을 위한 예술이라는 신념에 따라, 이 작품들은 저녁의 고요함을 포착하면서 음악과의 연결을 불러일으킨다. 그의 초기 해양 그림들과는 달리, 이 작품의 주제인 사우샘프턴 근처 영국 해협의 한 만은 다가오는 밤에 가려져 있다. 대형 화물선들은 유령 같은 형태로 나타나며, 깊어지는 황혼 속에서 그림자 같은 형태로 줄어든다. 유일한 밝은 점은 미세한 빛의 반사와 조각난 달의 구체에서 나온다. 따라서 이 배경은 주로 어둠 속에서 부드러운 색조의 조화에 대한 휘슬러의 관심을 전달하는 매개체 역할을 한다.'
WHERE id = '2e143982-5901-40a0-9eb4-4521ee8dcf8b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Woman at Her Toilette
UPDATE public.artworks
SET historical_context_ko = '에드가 드가는 친밀한 순간을 포착했다: 목욕 후 몸을 말리고 있는 여성. 오른쪽에는 커튼이 여성의 하반신을 가리고 있으며, 그녀는 앞으로 몸을 숙이고 있다. 드가는 파스텔을 느슨하게 다루고 노란색, 주황색, 빨간색의 따뜻한 색조를 사용하여 여성의 몸과 주변 환경을 시각적으로 연결하고 있지만, 여성의 얼굴과 감정과 같은 특정 세부 사항은 시야에서 가려져 있다.'
WHERE id = '00df0bc1-eb78-462f-a549-0953317274f7'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Arrangement in Flesh Color and Brown: Portrait of Arthur Jerome Eddy
UPDATE public.artworks
SET historical_context_ko = '제임스 애벗 맥닐 휘슬러는 평면적이고 거의 추상적인 요소가 있는 얇게 칠해진 구성을 창조하였으며, 의도적으로 미묘한 성격을 강조했습니다. 그는 이러한 작품을 "배치"라고 부르며, 주제보다는 형식적 요소를 강조했습니다. 이 그림은 여전히 초상화로 기능하며, 시카고 변호사 아서 제롬 에디의 의뢰로 제작되었습니다. 에디는 현대 미술의 수집가이자 옹호자로, 1893년 시카고에서 열린 세계 콜롬비안 박람회에서 휘슬러의 작품을 보고 이 초상을 위해 파리의 화가 작업실로 직접 여행했습니다. 두 사람은 오랜 친구가 되었고, 에디는 1903년 화가의 죽음 이후 휘슬러에 대한 책을 출판했습니다.'
WHERE id = '019b34c2-0cc8-42d9-acdc-e4e1412b0c74'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 청어 그물
UPDATE public.artworks
SET short_description_ko = '19세기 가장 영향력 있는 미국 화가 중 한 명인 윈슬로 호머는 상류층의 여가 활동과 자연의 힘과 아름다움을 역동적으로 묘사한 것으로 알려져 있습니다. 그가 1882년 이후에 제작한 그림들은 거의 전적으로 인류와 자연 간의 대결에 초점을 맞추고 있습니다. 여기서 호머는 어부들이 거친 파도 속에서 배를 안정시키며 풍성한 청어를 잡는 영웅적인 노력을 묘사했습니다.'
WHERE id = '03f49c1b-17c1-40ec-895a-26fa2f4769db'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 청어 그물
UPDATE public.artworks
SET historical_context_ko = '바다에서 오랫동안 영감을 받은 윈슬로 호머는 1881년 영국 타인마우스의 어촌에서 시간을 보냈습니다. 이 경험은 그의 삶과 작업에 근본적인 변화를 가져왔습니다. 이후 그의 그림들은 거의 전적으로 인류와 자연 간의 오랜 대결에 초점을 맞추었습니다. 청어 그물은 메인주 프라우츠 넥에서 제작되었으며, 호머는 어부들이 일상적인 작업을 하는 영웅적인 노력을 묘사했습니다. 작은 도리에서 한 인물은 반짝이는 청어를 잡아당기고, 다른 인물은 아마도 소년으로 보이는 인물이 잡은 물고기를 내리고 있습니다. 수평선의 스쿨너에서 멀리 떨어져 일하며, 두 사람은 밀려오는 파도 속에서 불안정한 배를 안정시키기 위해 노력하고 있습니다.'
WHERE id = '03f49c1b-17c1-40ec-895a-26fa2f4769db'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: At the Window, rue des Trois Frères
UPDATE public.artworks
SET historical_context_ko = '카미유 피사로는 파리 몽마르트르 지역의 아파트 창문 앞에서 이 파스텔을 구성했습니다. 그는 아내 줄리를 모델로 사용했으며, 최근에 세상을 떠난 그의 딸들을 기념하는 두 명의 어린 소녀도 포함되었습니다. 피사로는 파리 외곽의 농촌 거주지에서 많은 작품을 제작했지만, 이 파스텔에서는 임대 주택의 실내—그러나 눈에 띄게 도시적인—환경을 포용했습니다. 실내에서도 피사로는 자연광의 효과를 탐구하는 방법을 찾았으며, 이는 그의 인상파 스타일의 특징입니다.'
WHERE id = '07442667-5aab-40fe-925e-a70cf2b4d72b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Shower Below the Summit (Sanka hakuu), from the series "Thirty-Six Views of Moun
UPDATE public.artworks
SET historical_context_ko = '가쓰시카 호쿠사이(1760-1849)는 일본 역사에서 가장 위대한 예술가 중 한 명으로 여겨지며, 일본 목판화의 중요한 거장 중 한 명입니다. 호쿠사이의 가장 유명한 작품은 1830년에서 1832년 사이에 제작된 후지산 삼십육경(Fugaku sanju-rokkei) 시리즈로, 이 시기에 그는 70세가 넘었습니다. 이 뛰어난 시리즈는 실제로 잘 알려진 산의 46개 경치를 포함하고 있으며, 추가된 10개의 장면은 호쿠사이가 처음의 36개 경치에 추가한 것입니다. 예술적 표현의 독창성과 후지산을 바라보는 다양한 시점은 호쿠사이의 창의성을 증명합니다. 후지산은 "후지산"으로 알려져 있으며, 일본에서 가장 높은 산으로 높이는 12,385피트입니다. 한때 활화산이었던 후지산의 마지막 대폭발은 1707년에 발생했습니다. 호쿠사이의 시대보다 훨씬 이전부터 후지산은 신성한 산으로 숭배받았으며, 그의 시대에는 일본 전역에서 순례자들이 찾는 목적지가 되었습니다. 호쿠사이는 독창적이고 역동적인 구성으로 알려져 있지만, 그의 가장 큰 강점은 의심할 여지 없이 뛰어난 드로잉 능력이었습니다. 색채가 뛰어난 그는 대담하면서도 섬세한 표현이 가능했으며, 그의 성공은 뛰어난 드로잉과 눈부신 색상의 신중한 조합에 달려 있었습니다. 여기서 산은 정상에서 맑은 하늘과 기슭 근처에서 천둥번개가 있는 모습으로 보여집니다. 화산의 우아한 경사면과 하단의 날카롭고 뾰족한 번개 선의 조합은 단순하면서도 시각적으로 강렬한 이미지를 만들어냅니다.'
WHERE id = '0750b754-ee99-4a1c-8e95-0739a37fb4a0'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Oil Sketch for "A Sunday on La Grande Jatte — 1884"
UPDATE public.artworks
SET historical_context_ko = '이 작은 패널에 유채로 그려진 작품은 조르주 쇠라가 "A Sunday on La Grande Jatte—1884"를 위해 제작한 20개 이상의 연구 중 하나입니다. 처음 보기에는 완성된 캔버스와 유사한 구성을 가지고 있지만, 20명 이상의 인물들은 최종 버전과는 거의 관련이 없습니다. 예를 들어, 오른쪽의 노인과 함께 앉아 있는 세 사람은 완성된 작품에서 완전히 재구성되어, 그 자리를 중절모를 쓴 남자와 개를 끌고 있는 여자가 차지합니다. 이러한 웅장한 엄숙함과 비꼬는 유머의 아이러니한 조합은 스케치의 어색하게 배치된 인물들에서는 전혀 찾아볼 수 없습니다.'
WHERE id = '079fa779-f6fb-4cd9-973f-0ffc696130f0'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Friar Pedro Clubs El Maragato with the Butt of the Gun
UPDATE public.artworks
SET short_description_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 후원자를 위해 제작한 작고 생동감 있는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 악명 높은 범죄자 엘 마라가토의 체포에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 도둑질을 하였고, 프라이어 페드로 데 살디비아와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도를 능가하여 그의 허벅지를 쏘고 그를 묶었습니다.'
WHERE id = '07e1c756-ac89-4f4d-bc9d-4ca08eb1873a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Friar Pedro Clubs El Maragato with the Butt of the Gun
UPDATE public.artworks
SET historical_context_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 안목 있는 후원자를 위해 제작한 작고 생동감 있는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 프라이어 페드로 데 살디비아에 의해 악명 높은 범죄자 엘 마라가토가 체포된 현대 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도를 능가하여 그의 총을 빼앗고 도망치려는 그를 허벅지에 쏘고 결국 그를 묶었습니다. 이 이야기는 19세기 초 매우 인기가 있었고 스페인 예술가들은 이를 이미지, 시, 노래로 기념했습니다.'
WHERE id = '07e1c756-ac89-4f4d-bc9d-4ca08eb1873a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 베네쿠르 센강변에서
UPDATE public.artworks
SET short_description_ko = '모네는 이 작품을 20대 후반에 그렸으며, 그 당시에는 널리 알려지지 않았지만 이미 현대 생활의 장면을 묘사하기 위해 급진적인 기법을 사용하고 있었습니다. 이 작품은 그의 미래 아내인 카미유 돈시외를 특징으로 하고 있습니다. 그 당시 관객들은 현실을 반영하는 매끄러운 전통적인 화풍의 그림에 익숙했기 때문에 모네의 접근 방식은 충격적으로 미완성이고 알아보기 힘들게 보였습니다.'
WHERE id = '09657efb-37ff-41fb-ab4a-73d299132bdf'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 베네쿠르 센강변에서
UPDATE public.artworks
SET historical_context_ko = '여기서 클로드 모네의 미래 아내인 카미유 돈시외는 센 강의 한 섬에 앉아 글로통 마을을 바라보고 있습니다. 그녀와 모네는 아마도 이곳으로 노를 저어 왔을 것입니다. 이 그림은 커플이 글로통에서 보낸 짧은 기간 동안 남아 있는 유일한 작품으로, 소설가 에밀 졸라가 모네에게 파리에서 쉽게 접근할 수 있는 저렴한 시골 휴양지로 추천한 곳입니다. 초기 단계의 그림에서 카미유가 모자 쓴 아이를 안고 있었던 흔적이 보이며, 이는 아마도 그들의 아기인 장일 것입니다.'
WHERE id = '09657efb-37ff-41fb-ab4a-73d299132bdf'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Gulf Stream
UPDATE public.artworks
SET historical_context_ko = '호머의 열대에서의 삶과 죽음에 대한 탐구는 바하마에서 돌아온 후 프라우트스 넥에서 그린 유화 <걸프 스트림>에서 궁극적인 표현을 찾았다. 네 점의 수채화는 고립된 흑인 남성이 파손된 배에 실려 폭풍우 치는 바다에서 표류하며 공격적인 레퀴엠 상어 떼에 둘러싸인 상황을 자세히 담고 있는 이 무서운 해양 풍경의 진화를 기록한다. 1885년 초, 호머는 바하마로의 첫 여행에서 두 명의 어부가 갈고리에 걸린 상어를 제어하는 모습을 묘사한 <상어 낚시>를 그렸다. 같은 여행에서 그는 유사한 주제를 다룬 <상어들(버려진 자)>를 제작했다. 이 작품에서는 무인 나무 배가 파손된 마스트와 물이 차오르는 상태에서 최소 세 마리의 큰 동물에게 공격받고 있다. 배가 비어 있다는 사실은 관객에게 최악의 상황이 이미 발생했는지 궁금하게 만든다. 호머의 1898년 바하마 여행은 그에게 이러한 작품들을 떠올리게 했고, 다음 주요 그림에 대한 아이디어를 제안했을 것이다. 나소에서, 또는 더 가능성이 높은 프라우트스 넥으로 돌아온 후, 그는 두 점의 수채화에서 이 주제를 발전시켰다. 하나는 <걸프 스트림>의 스터디로, 버려진 배의 앞부분을 자세히 보여주며 최종 그림과 밀접하게 연관되어 있다. 이 작품에서 호머는 수평 시트를 세로 형식으로 잘라내고 거의 위쪽까지 소용돌이치는 파도로 채웠다. 시카고 미술관의 수채화 연구 <걸프 스트림>에서 호머는 상어를 배의 잠긴 측면 위로 수영하는 것처럼 배치했다. 그는 1885년의 연구를 참조할 수 있었던 프라우트스 넥의 스튜디오에서 이 작품을 그렸을 가능성이 높다. 그는 <걸프 스트림> 시트의 아래쪽을 잘라내어 상어의 배가 그림 평면에 바로 닿도록 했다. 이 수채화와 완성된 그림 모두에서, 표류자의 무표정(또는 멍한) 표정과 놀랍도록 편안한(또는 체념한) 자세는 주제에 모호함을 부여한다.'
WHERE id = 'e89c11e9-fcd0-45c7-bf07-577a7162d63a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: On the Stage
UPDATE public.artworks
SET short_description_ko = '에드가 드가는 발레에서 공연 중인 일곱 명의 무용수를 묘사하고 있다. 여성들의 팔과 발의 제스처는 발레단의 동작, 형태, 자세를 포착하고 있다. 움직임과 장관을 강조하기 위해 드가는 무용수의 드레스가 무대와 만나는 부분의 형태 가장자리를 흐릿하게 처리했다.'
WHERE id = '97b2277b-948e-496f-8ddc-36e10f9b673a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: On the Stage
UPDATE public.artworks
SET historical_context_ko = '에드가 드가는 발레에서 공연 중인 일곱 명의 무용수를 묘사하고 있다. 여성들의 팔과 발의 제스처는 발레단의 동작, 형태, 자세를 포착하고 있다. 움직임과 장관을 강조하기 위해 드가는 무용수의 드레스가 무대와 만나는 부분의 형태 가장자리를 흐릿하게 처리했다.'
WHERE id = '97b2277b-948e-496f-8ddc-36e10f9b673a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Morning Bath
UPDATE public.artworks
SET historical_context_ko = '경력 후반에 에드가 드가는 파스텔을 더 자주 사용하기 시작했으며, 이 예시를 포함해 약 200점의 목욕하는 사람들을 그린 파스텔 드로잉을 제작했다. 이 작품은 여성이 욕조에 들어가는 모습을 보여준다. 이 매체의 부드럽고 부서지기 쉬운 질감은 그가 색을 혼합하고 더 강한 선을 적용할 수 있게 해주었다. 여기서 이러한 효과의 조합은 다양한 직물의 처리에서 분명히 드러난다. 여성이 한 발을 내딛는 모습으로, 왼쪽 다리는 이미 욕조 안에 들어가 있고 오른쪽 팔은 균형을 유지하기 위해 커튼을 붙잡고 있다. 헝클어진 침대 시트와 구겨진 베개가 관객과 여성 사이에 놓여 있어 이 사적인 아침 의식의 장면에 관음적인 느낌을 더한다.'
WHERE id = '4cfd8e88-994e-4e60-8f46-6bd08ae02757'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Abigail Inskeep Bradford
UPDATE public.artworks
SET historical_context_ko = '렘브란트 필의 1803년 런던 귀환 이후, 1808년 파리 여행 이전에 그려진 이 섬세하게 표현된 초상화는 필이 여성 주제를 포함하기 위해 노력한 결과물이다. 아비게일 인스킵 브래드포드는 필라델피아의 저명한 가문에 속하며, 그녀의 아버지는 도시의 시장(1800–01 및 1805–06)으로 재직했고, 그녀의 형인 존 인스킵은 성공적인 출판 사업을 운영했다. 필이 그녀의 남편인 사무엘 피셔 브래드포드의 초상화와는 달리(1986.21), 이 작품에서 아비게일은 관객을 바라보지 않고 시선을 피하고 있다. 이러한 미묘한 위치는 당시 사회의 관습을 따르며, 여성들이 공공장소에서 신중해야 하고 세속적인 문제에서 거리를 두어야 한다는 요구를 반영한다.'
WHERE id = 'c4346281-3f0f-4e26-b646-3fdfd7c3a528'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Adam and Eve
UPDATE public.artworks
SET historical_context_ko = '렘브란트 하르멘스존 반 라인의 아담과 이브 에칭은 첫 번째 남자와 여자의 이야기를 묘사하며, 묘사적인 선들이 감정적인 분위기를 만들어냅니다. 유혹의 순간에 보여지는 이 커플은 어두운 나뭇가지와 위협적으로 늘어진 뱀(악마)에 의해 가려질 듯한 빛에 둘러싸여 있습니다. 그들의 육체적인 몸과 평범한 얼굴(뒤러의 이상화된 쌍과는 거리가 먼) 덕분에 렘브란트의 아담과 이브는 쉽게 공감할 수 있습니다. 그들의 혼란, 유혹, 선택은 우리의 것이 됩니다.'
WHERE id = 'e0a9c308-a7c6-4679-bd58-efcc68c7cab8'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Self-Portrait Etching at a Window
UPDATE public.artworks
SET historical_context_ko = '렘브란트보다 자화상의 가능성을 더 끈질기고 다양하게 탐구한 예술가는 없다. 그의 긴 경력 동안 그는 유화, 분필, 펜과 잉크 및 세척, 그리고 에칭으로 80점 이상의 자화상을 제작했다. 이러한 자아 탐구의 대부분은 그가 젊은 시절에 만들어졌으며, 그의 명성과 이름, 이미지를 퍼뜨리고 초상화와 극적인 표현에서의 능력을 광고하는 역할을 했다. 그러나 아마도 렘브란트의 가장 내면적이고 감동적인 이미지는 그의 경력 말기에 해당하며, 특징적으로 그의 자아 성찰은 먼저 에칭에서 신중하게 고려된 후, 회화에서 추구되었다.

소박한 이 이미지는 Self Portrait at a Window, Drawing on an Etching-Plate로, 15세기 이후 사용된 전통적인 초상화 유형을 반영한다. 포즈를 취하지 않고, 예술가는 여러 권의 책 위에 접힌 천 위에 놓인 판에서 에칭을 하며 가장 친밀하고 자연스러운 활동 중에 포착되었다. 이 완성된 인쇄물의 특히 훌륭한 인상에서, 렘브란트의 시선은 그의 후기 위대한 회화 탐구를 촉진할 수 있을 것 같은 내면 탐구의 에너지로 관객을 사로잡는다.

렘브란트 연구가인 마리엣 웨스터만은 "그의 초상화 제작의 방대함으로 인해, 그의 초상화는 일종의 회화적 자서전을 개시했다... 일기, 회고록, 철학적 탐구를 포함하여" 이는 "개인의 새로운 가치 평가를 반영한다… 개신교 개혁에 의해 뒷받침된다." 철학자 르네 데카르트는 1637년 렘브란트의 고향인 라이덴에서 ''인간 자아의 본질''에 대한 그의 유명한 논문(''나는 생각한다, 고로 존재한다'')을 발표했다. 웨스터만은 "렘브란트가 그의 얼굴과 몸을 끊임없이 표현한 것은 자아의 실제성과 관련성에 대한 데카르트적 신념을 암시한다."고 추측했다.

렘브란트가 Self-Portrait at a Window, Drawing on an Etching-Plate를 제작한 1648년은 그의 마지막 주요 자화상 에칭인 1639년의 오만하고 유명한 Self Portrait Leaning on a Sill 이후 9년이 지난 시점이었다. 이 중요한 공백의 이유는 여러 렘브란트 연구자들에 의해 추측의 대상이 되었다. 이는 예술가에게 큰 혼란의 시기였다: 그의 아들 티투스는 1641년에 태어났지만, 1642년 그의 사랑하는 사스키아가 세상을 떠났다; 유모 게르트게 디르크스의 결혼 요구는 10년 동안 소송으로 이어졌고, 그녀는 투옥되었다. 결국 1648년경 가정에 소개된 헨드리케 스토펠스의 위안이 렘브란트의 삶에 균형을 회복시켰다. 크리스토퍼 화이트는 1640년대 동안 렘브란트가 자신을 바라보는 것에 대한 일반적인 주저함을 언급했다. 페리 채프먼은 렘브란트의 갑작스러운 풍경에 대한 관심이 1640년경에 "자화상 중단과 일치했다… 자연의 고독은 자아 탐구의 대안적 형태로 작용했다."고 제안했다.

1647년의 억제되고 우아한 개인적인 에칭 초상화인 얀 식스와 에프라임 보너스의 초상화가 제작된 지 1년 후에 만들어진 이 자화상은 더 진지하고 훨씬 더 내성적이다. 높은 크라운의 단순한 검은 모자와 간단한 스튜디오 튜닉을 입은 예술가는 덜 우아하고 약간 완고해 보인다. 외관과는 달리, 렘브란트는 아직 심각한 재정적 어려움에 직면하지 않았다. 1639년, 그 이전의 자화상이 제작된 해는 렘브란트가 13,000 길더에 신탄토니스브레스트라트에 있는 비싼 집을 구매하기로 계약한 해였다. 1647년, 그의 사스키아와의 결혼 재산은 40,750 길더로 추정되었으며, 그의 재산의 급격한 감소는 몇 년 후에야 나타날 것이다. 따라서 크리스토퍼 화이트는 "그의 새로운 내성적 기분은 개인적이고 예술적인 이유에 의해 촉발되었으며, 이는 심리적 해석의 마법을 불러일으켰다. 그는 이전에 외부에서 자신을 묘사하여 우리가 그의 관객이 되도록 초대했지만, 이제 그는 내면에서 자신을 연구하고 있으며, 우리는 이 솔직하고 친밀한 자아 분석에서 침입자처럼 느낀다. 거울 속에서, 우리는 가능한 한 인간적으로 마음을 읽는 것에 가까워진다. 그 시선은 강렬하게 강력하며, 우리는 그의 표정이 아닌 그 사람 자체를 본다.

에릭 힌터딩은 이 이미지가 선보다는 다양한 음영으로 구성되어 있다고 언급했으며, 이는 식스와 보너스의 초상화에서 달성된 정교한 그라데이션과 유사하다. 렘브란트의 동시대 걸작인 Christ Preaching, 즉 The Hundred Guilder Print와도 유사하다. 미완성 첫 번째 상태의 8개의 알려진 예 덕분에, 렘브란트가 이러한 복잡한 인타글리오 프로세스의 혼합을 만드는 작업 방식을 연구할 수 있다. 그는 밀집된 선의 네트워크로 주제를 배치하기 위해 에칭을 사용한 것으로 보이며, 형태를 정의하기 위해 드라이포인트에 의존하고, 얼굴을 암시하기 위해 작은 점을 사용했다. 실제로, 얼굴의 선들은 완성된 두 번째 상태에서야 완전히 인쇄되었을 수 있으며, 다른 영역에서는 에칭, 드라이포인트 및 조각이 잘 혼합되어 있어 어떤 단일 방법도 쉽게 드러나지 않는다. 렘브란트는 심지어 조각가의 부린을 사용하여 그의 왼손을 음영 처리하여 커프스가 강조되도록 하고, 오른팔과 창의 윤곽을 드라이포인트로 정리했다.

렘브란트가 마침내 세상에 내놓을 준비가 되었다고 판단한 이 두 번째 상태에서 그는 창의 상단에 천 조각을 추가하고 그 위에 자신의 이름을 새겼다. 이는 그가 예술가로서 얼마나 빛을 중요하게 여겼는지, 그리고 그의 작업실에서 빛을 조절할 수 있는 것이 얼마나 중요한지를 상기시켜준다. 크리스토퍼 화이트는 "그가 서명함으로써, 그는 자신의 인생의 이 시기에 중요한 작품 중 하나를 완성했음을 알고 있었을 것이다... 그는 에칭으로 두 개의 자화상을 더 만들었지만, 이것은 의심할 여지 없이 가장 위대하고 가장 탐구적인 작품이다. 이제부터 이 분석은 감동적인 일련의 회화 자화상에서 볼 수 있게 될 것이다..."라고 말했다.

렘브란트는 세 번째 상태에서 추가적인 부린 작업의 사소한 수정만을 했다. 네 번째 상태에서는 열린 창에서 나타나는 불쾌한 부식이 풍경으로 변형되었다. 학자들은 이 풍경의 진위에 대해 의견이 분분하지만, 이미 매우 건조하고 마모된 다섯 번째 상태는 분명히 사후 제작이다.'
WHERE id = '343dd5a6-4e45-4168-8408-2c123121ddd9'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Young Woman at an Open Half-Door
UPDATE public.artworks
SET short_description_ko = '이 젊은 여성의 초상화는 측면으로 쳐다보는 시선과 입가의 애매한 미소로 렘브란트의 캐릭터 연구인 트로니의 장난기 있는 본질을 보여주며, 문과 창을 프레임 장치로 활용한 그의 영리한 기법을 exemplifies. 그러나 이 작품의 전반적인 평면성은 그의 작업실의 일원이 그린 것일 수 있으며, 이후 화가의 서명과 날짜로 스튜디오 제품으로 인정받았을 가능성을 시사합니다.'
WHERE id = '5d5778b9-b566-45bb-9792-ac73d3f488ec'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Young Woman at an Open Half-Door
UPDATE public.artworks
SET historical_context_ko = '이 젊은 여성은 측면으로 쳐다보는 시선과 입가의 애매한 미소로 렘브란트 반 레인의 캐릭터 연구인 트로니의 장난기 있는 본질을 보여주며, 문과 창을 영리한 프레임 장치로 활용한 그의 기법을 exemplifies. 그러나 이 구성의 전반적인 평면성은 렘브란트의 저작권에 반하는 주장을 합니다. 이는 그의 다작 작업실의 일원이 제작했을 가능성이 있으며, 이후 화가의 서명과 날짜로 스튜디오 제품으로 인정받았을 수 있습니다.'
WHERE id = '5d5778b9-b566-45bb-9792-ac73d3f488ec'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Seated Female Nude
UPDATE public.artworks
SET historical_context_ko = '렘브란트 반 레인에게 비전의 단순한 정직함과 선의 확실성은 누드의 고전적 미화보다 훨씬 더 중요했습니다. 그는 경력의 특정 단계에서만 이 주제에 집중했으며, 성경이나 신화적 표현을 준비하는 데 사용된 결과물은 오늘날 남아 있는 것이 매우 적습니다. 이 강한 형태는 후기 작품으로, 렘브란트에게 확실히 귀속된 여성 누드의 네 점 중 하나입니다. 초기 누드의 거의 과학적인 사실주의와는 달리, 그의 후기 연구는 덜 세부적이고 더 화가적입니다. 그는 최소한의 수단으로 최대의 표현을 달성했습니다. 화가가 후기에 선호한 둔한 갈대 펜과 빠른 붓질로 표현된 이 풍부한 형상은 강력한 존재감을 발산합니다. 그녀의 얼굴은 일반화되어 있으며, 그녀의 감정은 사색적인 자세를 통해 암시됩니다. 그녀의 단순한 형태와 외부의 고정성은 관객에게 그녀의 내적 생명력에 대한 감각을 증가시키는 듯합니다. ''앉아 있는 여성 누드''에서 렘브란트의 펜 터치와 붓질은 최대한의 가벼움과 완벽함으로 통합되어 있습니다; 펜은 구조적 특징을 강조하고, 붓은 인물과 공간을 연결하는 투명하고 대기적인 톤을 제공합니다.'
WHERE id = '1687df70-4f4b-402c-a3c2-f6303f9a729f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Kostverloren Castle in Decay
UPDATE public.artworks
SET historical_context_ko = '렘브란트와 그의 동시대인들은 코스트베로렌 저택에 매료되었습니다. 이는 부분적으로 그 소유자들이 겪은 연속적인 불행 때문입니다. 렘브란트 시대에 이미 이 저택은 ''잃어버린 비용'' 또는 더 구어적으로 ''돈 구덩이''라는 이름을 얻게 되었습니다. 이 장소는 많은 부분이 화재로 파괴되면서 또 다른 좌절을 겪었습니다. 이 피해 이후, 그리고 최종 수리 전에 렘브란트는 성의 부서진 상태를 기록하기 위해 성의 부지에 들어갔습니다. 그의 부패에 대한 강조는 전경의 쓰러진 나무로 분명해지며, 그 수직적인 수평선은 한때 웅장했던 성의 퇴색한 위엄을 강조합니다.'
WHERE id = 'c1d4b09f-a593-4a36-b743-019418ffc404'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Monk in the Cornfield
UPDATE public.artworks
SET historical_context_ko = '렘브란트는 누드나 에로틱한 주제를 사실적으로 보여주는 것을 결코 주저하지 않았습니다. 1640년대에 그는 야외에서 연애하는 커플의 여러 장면을 만들었으며, ''옥수수밭의 수도사''는 이러한 판화 중 가장 성적으로 충전된 작품 중 하나입니다. 판화의 작은 크기에도 불구하고, 부도덕한 수도사와 열정적인 젖소 소녀가 몰래 결합하는 그래픽 묘사는 강력한 조각적 그룹을 형성합니다. 배경에 낫을 든 농부의 에칭은 밀밭에서 그들의 피난처의 일시적인 성격을 강화하며, 관객의 관음증을 강조합니다.'
WHERE id = '05e3b598-0e19-4843-81f2-bd1b21a48fe6'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Mère Grégoire
UPDATE public.artworks
SET short_description_ko = '귀스타브 쿠르베는 현대 프랑스 사실주의 발전에 중요한 역할을 했습니다. 그러나 비평가와 대중은 그의 크고 자연주의적이며 감정이 배제된 일상적이고 종종 농촌을 배경으로 한 주제를 쉽게 받아들이지 않았습니다. 그들은 그를 "추함의 사도"라고 불렀습니다. 이 그림의 주제인 Mère Grégoire는 1820년대에 쓰인 인기 있는 노래의 주인공인 매춘업자의 영감을 받았습니다.'
WHERE id = '0b06b9c2-f803-46d4-ab8d-479a27f9be07'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Mère Grégoire
UPDATE public.artworks
SET historical_context_ko = 'Mère Grégoire의 수줍게 차려입은 주제는 1820년대 프랑스 작사가 피에르-장 드 베랑제르가 쓴 인기 있는 노래의 주인공에서 영감을 받았습니다. 베랑제르는 종종 외설적인 가사를 썼으며, 그의 "마담 그레고아르"는 매춘업소의 주인이었습니다. 귀스타브 쿠르베는 1855년에 이 작품을 수평 캔버스에 단순한 머리로 시작했으나, 1857년부터 1859년 사이에 현재의 크기로 확대하고 복잡한 장르 장면으로 변형했습니다. 작가는 여기에서 여성을 거래 중인 모습으로 묘사했으며, 대리석으로 된 카운터 위에 동전이 흩어져 있고 그녀의 오른손 아래에는 장부가 놓여 있습니다. 그녀의 다른 손 아래에는 여성 직원들을 호출하는 데 사용되는 작은 종이 있습니다. 그녀는 사랑의 상징인 꽃을 들고 있으며, 이는 아마도 카운터 반대편에 있는 보이지 않는 고객에게 제공하는 것일 것입니다. 이 그림은 정치적 하위 텍스트를 가질 수도 있습니다. 베랑제르는 군주제의 강력한 반대자였으며, 쿠르베는 제2제국의 반체제 인사로서 그의 뒤를 따랐습니다. 쿠르베가 이 그림을 시작한 1850년대 중반, 정부는 자유 표현을 제한하기 위해 베랑제르의 노래를 강하게 공격했습니다. 쿠르베가 작곡가의 마담 그레고아르를 묘사하기로 한 결정은 정부의 검열에 대한 항의뿐만 아니라 제2제국 자체에 대한 항의로 해석될 수 있습니다. 따라서 작가는 이 인물을 억압적인 체제 아래에서 금지된 삶과 사랑의 자유를 상징하는 영웅으로 변형했습니다. 쿠르베는 사실주의 운동의 선두주자로서 현대 프랑스 회화 발전에 중요한 역할을 했으며, 사실주의는 일상적인 사람들과 사건을 진실하고 정확하게, 결점까지도 묘사하는 것을 선호했습니다. 비평가와 대중은 그의 크고 자연주의적이며 감정이 배제된 일상적이고 종종 농촌을 배경으로 한 주제를 쉽게 받아들이지 않았고, 그는 "추함의 사도"라는 별명을 얻었습니다.'
WHERE id = '0b06b9c2-f803-46d4-ab8d-479a27f9be07'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Rocks at Port-Goulphar, Belle-Île
UPDATE public.artworks
SET short_description_ko = '벨르일, 브르타뉴 남부 해안에 위치한 작은 섬은 극적인 절벽, 암석 형성 및 동굴로 유명합니다. 모네는 종종 그랬듯이 이 장소의 아름다움을 탐험하고 포착하는 데 필요한 시간을 잘못 판단했으며, 그는 이를 "슬프고", "무섭고", "매우 아름답다"고 표현했습니다. 그는 2주 동안 머무르러 왔으나 2개월 이상 머물렀습니다.'
WHERE id = '0b8cdb46-9405-4a1e-82fa-f13ed6ea7c7a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Rocks at Port-Goulphar, Belle-Île
UPDATE public.artworks
SET historical_context_ko = '벨르일, 브르타뉴 남부 해안에 위치한 작은 섬은 극적인 절벽, 암석 형성 및 동굴로 유명합니다. 클로드 모네는 종종 그랬듯이 이 장소의 아름다움을 탐험하고 포착하는 데 필요한 시간을 잘못 판단했으며, 그는 이를 "슬프고", "무섭고", "매우 아름답다"고 표현했습니다. 그는 2주 동안 머무르러 왔으나 2개월 이상 머물렀습니다. 이 캔버스는 포르트-굴파르로 알려진 암석 형성의 프리즈를 묘사한 그룹 중 하나입니다.'
WHERE id = '0b8cdb46-9405-4a1e-82fa-f13ed6ea7c7a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 병사들에게 모욕당하는 예수
UPDATE public.artworks
SET historical_context_ko = '에두아르 마네는 그의 경력 전반에 걸쳐 대담한 기법과 비정통적인 주제 접근 방식으로 대중을 충격과 혼란에 빠뜨렸습니다. 이 그림의 가장 놀라운 특징은 그가 이 그림을 그렸다는 것입니다. 사실주의 운동의 출현 이후, 프랑스의 아방가르드 예술가들은 종교적 주제를 추구하지 않았습니다. 마네는 주로 세속적 주제의 화가였지만, 그는 또한 미술사에 관심이 있었고, 이는 그로 하여금 적어도 두 번 성경 이야기를 묘사하게 만들었습니다. 이 작품은 프랑스 철학자이자 역사학자인 조셉-에르네스트 르낭의 논란이 많은 1863년 전기인 "예수의 삶"에서 영감을 받았을 수도 있습니다. 여기에서 마네는 예수의 생애 마지막 순간을 묘사했으며, 그는 구타당하고 십자가에 못 박히기를 기다리고 있습니다. 로마 병사들은 그에게 가시 면류관을 씌우고 갈대 "홀"과 보라색 망토를 제시하여 그를 "유대인의 왕"으로 조롱하려 합니다. 마네는 이 신성한 이야기를 사실주의와 극적인 요소가 결합된 거친 드라마로 변형했습니다. 그는 예수를 정면으로 제시하여 그의 취약성과 인간적인 신체성을 강조했습니다. 예수는 지치고 힘이 없는 듯 보입니다. 캔버스의 눈에 보이는 붓질과 색상 팔레트는 물질성을 느끼게 하여, 특히 후광이 없는 현실적인 그리스도를 더욱 생생하게 떠올리게 합니다. 그는 신성한 빛을 발하는 성스러운 존재인가, 아니면 스튜디오 조명 아래에서 포즈를 취하는 실제 인물인가? 이 그림은 바로 이러한 모호성 때문에 당시 큰 논란을 일으켰습니다.'
WHERE id = '0c52fc29-e20e-4288-8a28-4161c67e3244'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 생라자르 역, 노르망디 열차의 도착
UPDATE public.artworks
SET short_description_ko = '생라자르 역, 노르망디 열차의 도착은 클로드 모네가 그린 작품으로, 그는 12점의 생라자르 역 그림을 제작했습니다. 이 작품에서는 유리와 철로 된 기차 대합실에 초점을 맞추었으며, 인공적이고 자연적인 효과의 매력적인 조합을 발견했습니다. 증기기관차에서 발생하는 증기가 구조물 안에 갇히고, 큰 유리 지붕을 통해 들어오는 햇빛이 그 예입니다.'
WHERE id = '30fd10cd-fa37-4ba7-aba5-6ec73c04d985'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 생라자르 역, 노르망디 열차의 도착
UPDATE public.artworks
SET historical_context_ko = '인상파 화가들의 가장 전위적인 측면 중 하나는 현대 산업 파리에서 유래한 장면을 주제로 선택한 것이었습니다. 생라자르 역은 1870년대 클로드 모네에게 친숙하고 의미 있는 장소였으며, 이 터미널은 파리와 노르망디를 연결했습니다. 모네는 1860년대 야외에서 그림을 그리는 기법을 발전시켰고, 인상파 화가들이 자주 방문했던 파리 서쪽과 북쪽의 마을과 촌락으로의 출발점이기도 했습니다. 그는 생라자르 역의 12점 중 8점을 1877년 제3회 인상파 전시회에 맞춰 완성했으며, 아마도 같은 갤러리에서 전시했을 것입니다. 모네는 여기서 유리와 철로 된 기차 대합실에 주목하여, 구조물 안에 갇힌 증기와 큰 유리 지붕을 통해 들어오는 햇빛의 매력적인 조합을 발견했습니다. 모네의 역 그림들은 그가 특정 모티프를 반복적으로 그려 미세하고 일시적인 대기 변화를 포착하는 확립된 패턴을 시작하게 했습니다. 하지만 생라자르 역 그림들은 도시 생활을 포착하려는 그의 마지막 시도를 나타내며, 이후 그의 경력에서 모네는 주로 풍경화에 전념하게 됩니다.'
WHERE id = '30fd10cd-fa37-4ba7-aba5-6ec73c04d985'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 아이의 목욕
UPDATE public.artworks
SET short_description_ko = '메리 카사트는 여성과 아이들의 섬세하면서도 감정적이지 않은 장면으로 유명하며, 원래의 프랑스 인상파 그룹과 함께 전시된 유일한 미국인입니다. 그녀의 대표작 중 하나인 아이의 목욕에서는 잘린 형태, 대담한 패턴과 윤곽선, 평면화된 원근감을 사용하였으며, 이는 일본 목판화 연구에서 파생된 것입니다.'
WHERE id = '31d9c494-28bd-48e4-bd85-30cf9ae137ca'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 아이의 목욕
UPDATE public.artworks
SET historical_context_ko = '아이의 목욕은 가족 간의 친밀함을 부드럽게 묘사한 작품으로, 메리 카사트가 경력 전반에 걸쳐 탐구한 주제입니다. 돌보는 사람의 뺨이 아이의 어깨에 스치고, 그녀의 포옹이 아이를 감싸며, 아이의 통통한 손이 그녀의 무릎에 놓여 있는 모습은 두 사람 간의 정서적 유대를 암시합니다. 1890년 파리에서 열린 대규모 일본 판화 전시에 매료된 카사트는 일본 미학에 영향을 받은 색판 시리즈를 제작하기 시작했습니다. 이후 그녀는 다양한 매체를 통해 탐구를 계속하며, 극적으로 평면화된 화폭, 장식적인 패턴, 밝은 색조가 특징인 이 대담한 구성에 이르게 됩니다.'
WHERE id = '31d9c494-28bd-48e4-bd85-30cf9ae137ca'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Ballet at the Paris Opéra
UPDATE public.artworks
SET historical_context_ko = '발레리나들은 에드가 드가의 가장 혁신적인 작품 중 하나로, 그는 전통적인 기법을 비정통적인 방식으로 결합했습니다. 파리 오페라의 발레에서 드가는 당시 드물게 사용된 모노타입 기법과 섬세한 파스텔 매체를 창의적으로 결합했습니다. "나비 날개의 가루"라고 묘사되는 파스텔은 가냘픈 젊은 무용수들이 나비처럼 완벽하고 덧없는 아름다움으로 변모하는 모습을 표현하는 데 완벽한 매체였습니다. 이 작품은 드가가 사용한 가장 넓은 모노타입 판 중 하나에서 제작되었으며, 드가 특유의 잘린 형태와 기이한 시점이 장면의 즉각성을 효과적으로 전달합니다. 관객의 시점은 오케스트라 피트에서 바라본 것으로, 더블 베이스의 목이 무용수들의 영역에 침범하고 있습니다. 중앙의 무용수는 다섯 번째 포지션에서 발끝으로 서 있지만, 발레단의 무용수들이 자유롭게 흐르는 머리카락을 가진 모습은 공연보다는 리허설을 암시합니다. 파리 오페라는 1661년에 설립된 최초의 국가 지원 발레 학교인 아카데미 로얄 드 단스의 공식 학교였습니다.'
WHERE id = '333f95ee-9263-4189-9bec-78703a1c8fe8'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Artist's House at Argenteuil
UPDATE public.artworks
SET short_description_ko = '클로드 모네와 그의 가족은 1871년부터 1878년까지 파리 외곽의 아르장퇴유에서 살았다. 이 그림에서는 다섯 또는 여섯 살의 아들 장이 후프를 가지고 노는 모습과 아내 카밀이 포도덩굴로 덮인 집의 문간에 서 있는 모습을 담고 있다. 쾌적한 날씨와 잘 가꿔진 정원은 모네의 유명한 지베르니 정원의 전조로, 평온함과 행복감을 전달한다.'
WHERE id = '34b420c2-f9ab-4ff1-8866-94f29b5e2d45'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Artist's House at Argenteuil
UPDATE public.artworks
SET historical_context_ko = '클로드 모네와 그의 가족은 1871년부터 1878년까지 파리 외곽의 아르장퇴유에서 살았다. 여기서 그는 다섯 또는 여섯 살의 아들 장이 후프를 가지고 노는 모습과 아내 카밀이 포도덩굴로 덮인 집의 문간에 서 있는 모습을 그렸다. 쾌적한 날씨와 잘 가꿔진 정원은 모네의 유명한 지베르니 정원의 전조로, 이 그림에 평온함과 행복감을 더한다. 이는 파리의 미술상 폴 뒤랑-뤼엘에게 작품이 판매되면서 모네에게 재정적 안정이 찾아온 시기였다.'
WHERE id = '34b420c2-f9ab-4ff1-8866-94f29b5e2d45'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 사과 바구니
UPDATE public.artworks
SET historical_context_ko = '여러 면에서 폴 세잔은 "인상파"로 분류된 예술가들 중에서 이질적인 존재였다. 그는 초기에는 전형적인 인상파 주제인 풍경을 그렸지만, 그의 매력적이고 복잡한 정물화는 전통적인 자연사물 장르를 변화시켰고 오늘날에도 여전히 사람들을 매료시키고 있다. 사과 바구니는 세잔의 작품 중 처음으로 시카고 미술관 컬렉션에 들어온 작품으로, 과일이 가득한 테이블 세팅과 와인 병이 중심에 놓여 있는 모습으로 보인다. 자세히 살펴보면, 비뚤어진 테이블, 기울어진 병, 쏟아지는 사과, 그리고 사진에서 떨어지기 직전의 언그 드 샤(고양이 혀) 쿠키의 불안정한 탑이 현실의 변화를 전달하고 있다. 세잔의 "통제된 혼돈"이라고 불리는 느낌을 더욱 강화하는 것은 과일을 형상화하기 위해 사용된 두꺼운 붓질과 테이블 및 천의 가장자리에 사용된 스케치 같은 자국의 변화이다. 세잔은 그의 그림에 서명하는 일이 드물었으므로, 왼쪽 하단에 있는 그의 서명은 이 그림이나 원래 소유자에게 부여한 중요성을 나타낸다.'
WHERE id = '371736ef-981d-43c1-854b-691683ff19f0'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Water Fan
UPDATE public.artworks
SET historical_context_ko = '물의 팬은 젊은 흑인 남성이 유리 바닥이 있는 양동이를 사용하여 산호를 찾고 있는 모습을 묘사하고 있다. 이 장치는 물의 움직임을 안정화시켜 가시성을 향상시키기 위해 사용되었다. 호머는 이 주제가 물의 끊임없이 움직이는 표면과 투명성을 강조하기 때문에 매력을 느꼈을 가능성이 있다. 이는 그가 바하마에서 특히 흥미롭게 여긴 바다의 측면이다. 물의 팬은 수채화 종이를 사용하여 바다 위에 빛이 반짝이는 모습을 묘사하고 있다. 종이의 대각선 패턴은 종이 제조 과정에서 종이 펄프를 지탱하기 위해 사용된 직조된 철망에 의해 형성되었다. 반대쪽은 상대적으로 매끄럽다. "J WHAT"라는 잘린 워터마크는 제조업체인 J Whatman을 나타내며, 질감이 있는 면에서 읽을 수 있다.'
WHERE id = '398e26e7-180e-45d4-9315-2e1c39a8c2b4'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 침실
UPDATE public.artworks
SET short_description_ko = '1888년, 반 고흐는 프랑스 아를에 자신의 집으로 이사했다. 그는 이를 "남부의 스튜디오"라고 부르며 동료 예술가들이 함께 작업하길 희망했다. 이는 그가 사랑하는 아를 침실을 그린 세 가지 버전 중 하나이다. 생생한 색조와 극적인 원근감이 긴장감 넘치는 활력을 발산하는 듯 보이지만, 반 고흐는 이 그림이 "완전한 휴식을 표현하기 위해" 그려졌다고 밝혔다.'
WHERE id = '3a8d135c-cf45-4583-a1c6-f37848499bf5'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 침실
UPDATE public.artworks
SET historical_context_ko = '서양 미술사에서 가장 유명한 침실의 묘사 중 하나인 이 생동감 넘치는 그림은 빈센트 반 고흐가 프랑스 아를의 사랑하는 "노란 집"에서의 수면 공간을 기록하고 있습니다. 이 구성은 세 가지 버전으로 존재하며, 그 중 첫 번째는 반 고흐가 1888년 10월, 집으로 이사한 지 한 달 후에 구상했습니다. 그는 형제 테오에게 보낸 편지에서 "벽은 연한 라일락색, 바닥은 깨지고 바랜 빨간색, 의자와 침대는 크롬 노란색, 베개와 시트는 매우 연한 레몬색, 침대 덮개는 피처럼 붉은색, 화장대는 주황색, 세면대는 파란색, 창문은 초록색"으로 칠했다고 설명했습니다. 대담한 색상과 두껍고 부서진 붓질, 날카롭게 후퇴하는 선들이 있는 이 그림은 긴장된 에너지를 암시할 수 있습니다. 그러나 예술가는 이를 차분하고 편안한 이미지로 이해했습니다. 시카고 미술관 소장 작품은 반 고흐가 첫 번째 버전 이후 거의 1년 후인 1889년 9월에 제작한 두 번째 버전입니다. 그는 어머니와 여동생을 위한 선물로 같은 시기에 세 번째, 더 작은 버전을 제작했습니다.'
WHERE id = '3a8d135c-cf45-4583-a1c6-f37848499bf5'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Portrait after a Costume Ball (Portrait of Madame Dietz-Monnin)
UPDATE public.artworks
SET historical_context_ko = '이 작품은 윈터보탐 컬렉션을 구성하는 35점의 작품 중 하나입니다. 컬렉션에 대해 더 알아보려면 여기를 클릭하세요.'
WHERE id = '553b2a0b-cfb6-46a7-a0df-fcf266220435'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Saint George and the Dragon
UPDATE public.artworks
SET short_description_ko = '베르나트 마르토렐은 15세기 전반 스페인 카탈로니아에서 가장 위대한 화가 중 한 명이었습니다. 여기에서 그는 성 조지의 인기 있는 전설에서 자주 묘사되는 에피소드를 그렸습니다. 이 전설에서 모델이 되는 기독교 기사 성 조지는 한 마을을 구하고 아름다운 공주를 구출합니다. 조지의 후광과 갑옷, 비늘이 있는 드래곤은 부풀린 스투코 장식으로 풍부하게 표현되었습니다.'
WHERE id = '3ba1361d-8649-4831-8ac1-21f063b6f985'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Saint George and the Dragon
UPDATE public.artworks
SET historical_context_ko = '기독교 기사도의 모델로서 성 조지는 중세 시대에 인기 있는 인물이었습니다. 예술가들은 그가 드래곤을 처치하고 희생될 공주를 구하는 전설의 에피소드를 가장 자주 표현했습니다. 카탈로니아 화가 베르나트 마르토렐은 그의 이야기 버전에 풍부한 세부 묘사를 포함했습니다. 동물과 인간의 뼈가 전경에 흩어져 있습니다. 도마뱀—혹은 아마도 아기 드래곤—이 드래곤 동굴의 입구 주위를 기어 다닙니다. 공주의 부모와 구경꾼들이 마을의 성벽에 몰려들어 사건을 지켜보고 있습니다. 마르토렐은 그림의 물리적 표면을 생동감 있게 표현했습니다: 그는 조지의 후광과 갑옷, 드래곤의 비늘로 된 몸체를 부풀린 제소 장식으로 풍부하게 모델링하였고, 모래로 된 전경의 묘사에는 입자 질감을 부여했습니다. 성 조지와 드래곤은 성 조지에게 헌정된 제단화의 중앙 패널로, 원래는 그의 순교를 보여주는 네 개의 작은 서사 패널로 둘러싸여 있었습니다(현재 루브르 박물관, 파리 소장). 마르토렐은 아마도 카탈로니아 정부의 바르셀로나 궁전 예배당을 위해 이 제단화를 그렸습니다. 이 지역의 수호성인은 성 조지입니다.'
WHERE id = '3ba1361d-8649-4831-8ac1-21f063b6f985'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Standing Bather, Seen from the Back
UPDATE public.artworks
SET short_description_ko = '세잔은 작품을 만들 때 종종 원래 디자인을 크게 변경했습니다. 이 캔버스는 더 큰 그림에서 잘려 나왔으며, 다른 구성의 잔여물이 남아 있습니다. 왼쪽 하단 모서리에는 앉아 있는 인물의 다리일 수 있는 일련의 파란 선들이 있으며, 몸체는 캔버스의 다른 부분에서 계속되었을 수 있습니다. 배경의 잎사귀 위에 있는 이 선들은 그가 첫 번째 인물을 완성한 후 두 번째 인물을 추가했음을 나타내며, 그 후 마음을 바꾼 것으로 보입니다.'
WHERE id = '3fce30f0-cc9b-498d-b3e2-0be10da9a207'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Standing Bather, Seen from the Back
UPDATE public.artworks
SET historical_context_ko = '작품을 제작하는 과정에서 폴 세잔은 종종 원래 디자인을 크게 수정했습니다. 아마도 예술가가 이 캔버스를 더 큰 그림에서 잘라내어 다른 구성의 잔재를 남겼을 것입니다. 왼쪽 하단 모서리에는 무릎에서 발목까지 앉아 있는 인물의 다리로 읽힐 수 있는 일련의 파란 선들이 보입니다. 몸체는 캔버스의 인접한 부분에 계속 이어졌을 수 있습니다. 이러한 선들은 배경의 잎사귀 위에 위치하고 있어, 세잔이 첫 번째 인물을 완성한 후 두 번째 인물을 추가했음을 나타냅니다. 이는 아마도 그림의 방향에 대해 마음을 바꾸기 전이거나 다른 작품으로 넘어가기 전의 일입니다.'
WHERE id = '3fce30f0-cc9b-498d-b3e2-0be10da9a207'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: On a Balcony
UPDATE public.artworks
SET short_description_ko = '1880년 인상파 전시회에서 선보인 ''발코니에서''는 꽃으로 둘러싸인 개인 정원에서 신문을 읽고 있는 여성을 묘사하고 있습니다. 카사트는 빨강, 파랑, 노랑, 분홍의 에너제틱한 붓질로 꽃을 표현하며 주제의 현대성을 강조했습니다.'
WHERE id = '4111fb61-2e15-4027-971f-e86fea21d264'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: On a Balcony
UPDATE public.artworks
SET historical_context_ko = '1880년 인상파 전시회에서 ''발코니에서''는 꽃으로 둘러싸인 개인 정원에서 여성을 묘사하고 있습니다. 메리 카사트는 극장과 같은 공공 외출부터 이와 같은 가정 환경에 이르기까지 사회의 중상층 및 상류층 여성의 활동에 초점을 맞췄습니다. 여기에서 그림 상단 근처에 보이는 파란 발코니 난간은 정원의 폐쇄된 공간을 정의하며, 앉아 있는 여성의 아침 드레스는 장소의 친밀함을 더욱 나타냅니다. 카사트는 여성이 읽고 있는 자료를 통해 주제의 현대성을 강조했습니다. 그녀는 소설 대신 신문을 읽고 있어, 카사트의 주제들이 집에서도 현대 세계와 연결되어 있음을 보여줍니다.'
WHERE id = '4111fb61-2e15-4027-971f-e86fea21d264'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Old Man with a Gold Chain
UPDATE public.artworks
SET short_description_ko = '렘브란트의 인물 연구에서 그는 풍부하고 미묘한 조명과 의상을 통해 단일 인물의 효과를 탐구했습니다. 여기서 금색 체인과 강철 고가드는 명예로운 군 경력을 암시하며, 깃털이 달린 베레모는 이전 시대를 떠올리게 합니다. 신원 미상의 모델은 한때 예술가의 아버지로 여겨졌으며, 그의 단골 모델이었습니다.'
WHERE id = '414659f6-d2a9-401a-8cfd-36f8946f5f1b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Old Man with a Gold Chain
UPDATE public.artworks
SET historical_context_ko = '이 매력적인 인물은 강철 고가드(목과 상체를 보호하는 갑옷), 금색 체인, 깃털이 달린 베레모로 화려하게 장식되어 있으며, 북유럽 미술 시장의 새로운 상품인 트로니(인물 연구)를 나타냅니다. 1500년대부터 예술가들이 이러한 연구를 제작해왔지만, 렘브란트와 그의 동료 얀 리벤스는 이러한 이미지를 초상화의 더 저렴한 대안으로 만들어, 극적인 조명, 기발한 의상, 역동적인 자세와 같은 대담한 시각적 요소를 도입하여 매력을 높였습니다. 렘브란트와 그의 동료들은 이 모델을 자주 그렸습니다. 그는 ''렘브란트의 아버지''라고 불리기도 했지만, 최근 연구에 따르면 ''노인''은 네덜란드 라이덴의 구호소 관리인이었을 가능성이 있습니다. 트로니는 의뢰된 초상화보다 저렴했지만, 렘브란트는 그들에 대해서도 동일한 기술을 투자했습니다. 눈 아래의 살갗 주름, 뾰족하고 잘 다듬어진 수염, 고가드와 금색 체인에서의 하이라이트에 대한 세심한 주의는 그가 그림의 즐거움에 몰두한 재능 있는 화가임을 드러냅니다. 두드러진 금색 체인은 렘브란트의 라이덴과 암스테르담 시기에 그려진 여러 작품에 등장합니다. 그는 자신의 작업실에 하나를 두고 있었던 것으로 보입니다. 그러나 그의 저명한 동료인 페테르 파울 루벤스와 안토니 반 다이크와는 달리, 렘브란트는 왕실 후원자로부터 선물로 받은 적이 없습니다.'
WHERE id = '414659f6-d2a9-401a-8cfd-36f8946f5f1b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Final Study for "Bathers at Asnières"
UPDATE public.artworks
SET short_description_ko = '조르주 쇠라는 이 그림을 그의 기념비적인 작품인 "아스니에르의 목욕하는 사람들"의 준비 작업으로 제작했습니다. 현재 이 작품은 런던의 내셔널 갤러리에 소장되어 있습니다. 이 그림은 아스니에르의 노동자 계급이 사는 파리 교외의 세느 강가에서 남자와 소년들이 있는 모습을 보여줍니다. 여기에서 제시된 풍경은 쇠라가 그의 가장 유명한 작품인 "라 그랑드 자트 섬의 일요일—1884"에서 불멸의 순간으로 남긴 여가 공원 바로 건너편에 위치해 있습니다.'
WHERE id = '49f527fc-3134-4271-8ad3-90b926762f00'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Final Study for "Bathers at Asnières"
UPDATE public.artworks
SET historical_context_ko = '조르주 쇠라는 이 그림을 그의 기념비적인 작품인 "아스니에르의 목욕하는 사람들"의 준비 작업으로 제작했습니다. 현재 이 작품은 런던의 내셔널 갤러리에 소장되어 있습니다. 이 그림은 아스니에르의 노동자 계급이 사는 파리 교외의 세느 강가에서 남자와 소년들이 있는 모습을 보여줍니다. 여기에서 제시된 풍경은 쇠라가 그의 가장 유명한 작품인 "라 그랑드 자트 섬의 일요일—1884"에서 불멸의 순간으로 남긴 여가 공원 바로 건너편에 위치해 있습니다. 이 목욕하는 사람들의 얼어붙은 제스처와 차분한 자세는 인상파 화가들이 선호한 레스토랑과 강가 활동을 즐기는 파리 사람들의 반짝이는 장면과는 다른 분위기를 자아냅니다. 그럼에도 불구하고 쇠라의 현대 생활을 주제로 한 집중, 빛나는 팔레트, 공기감 있는 붓놀림은 젊은 화가가 인상파 화법의 특징을 자신의 목적에 맞게 어떻게 조정했는지를 보여줍니다.'
WHERE id = '49f527fc-3134-4271-8ad3-90b926762f00'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Feast in the House of Simon
UPDATE public.artworks
SET short_description_ko = '이 그림은 엘 그레코의 후기 경향을 특징짓는 대담한 하이라이트, 늘어난 인물, 생동감 있는 색상을 보여주지만, 작가는 장면의 일부를 실행하기 위해 그의 작업실을 활용했습니다. 인물들의 머리는 서로 다른 예술가의 작업을 반영하며, 아마도 작가의 아들인 호르헤 마누엘의 작업이 포함되어 있을 것입니다. 환상적인 배경은 아마도 보조자가 구상한 것으로, 엘 그레코의 다른 작품들과는 다릅니다.'
WHERE id = '4a707701-e6b9-4018-b2bb-7663c47ec66c'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Feast in the House of Simon
UPDATE public.artworks
SET historical_context_ko = '이 그림은 엘 그레코의 후기 경향을 특징짓는 대담한 하이라이트, 늘어난 인물, 생동감 있는 색상을 보여주지만, 작가는 원래 디자인에 따라 장면의 일부를 실행하기 위해 그의 작업실을 활용했습니다. 인물들의 머리는 서로 다른 예술가의 작업을 반영하며, 아마도 작업실의 후반기 리더인 작가의 아들 호르헤 마누엘이 포함되어 있을 것입니다. 환상적인 건축 배경은 엘 그레코의 다른 작품들과는 다르며, 보조자가 구상했을 가능성이 있습니다.'
WHERE id = '4a707701-e6b9-4018-b2bb-7663c47ec66c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 바느질하는 젊은 여인
UPDATE public.artworks
SET short_description_ko = '이 그림의 모델은 르누아르가 결혼한 여성인 알린 샤리곳일 수 있습니다. 그는 여기서 그녀를 생동감 있는 색상, 빛이 가득한 분위기, 자유롭게 다룬 붓으로 묘사했습니다. 파란색이 구성에서 지배적이지만, 강렬한 빨간색과 노란색의 터치가 있습니다. 가까이 배치된 이 기본 색상들은 시각적으로 혼합되어 구성에 즉흥적인 생동감을 더합니다.'
WHERE id = '4b5593e2-1a59-4ff8-9b42-6b8d79e3780e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 바느질하는 젊은 여인
UPDATE public.artworks
SET historical_context_ko = '이 우아한 프랑스 부르주아 여인이 바느질하는 모습은 피에르 오귀스트 르누아르가 결혼하게 될 아린 샤리곳을 모델로 했을 가능성이 있습니다. 작가는 중산층 여성이 직물을 자수하는 가정적인 주제를 생동감 있는 색채와 빛이 가득한 분위기, 자유롭게 다룬 붓질로 표현했습니다. 코발트 블루가 구성에서 지배적인 색으로, 강렬한 빨강과 여백의 노랑이 대조를 이루며, 기본 색상이 가까이 배치되어 만들어지는 시각적 효과를 통해 구성을 활기차게 하고 직접 관찰과 즉흥성의 감각을 높였습니다.'
WHERE id = '4b5593e2-1a59-4ff8-9b42-6b8d79e3780e'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 생타드레스의 해변
UPDATE public.artworks
SET short_description_ko = '1867년 모네는 노르망디의 르 아브르 항구 도시의 교외인 생타드레스에서 이모와 함께 지냈습니다. 모네는 야외에서 그림을 시작했지만, 아마도 그의 작업실에서 수정했을 것입니다. 작품의 기술적 분석 결과, 처음에는 요트와 관광객들이 있는 해변 장면으로 시작했지만, 결국에는 범선과 지역 어부들의 모습으로 변화했습니다.'
WHERE id = '4b62a0ab-7974-4e2f-ab54-8b8807091245'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 생타드레스의 해변
UPDATE public.artworks
SET historical_context_ko = '1867년 여름, 클로드 모네는 프랑스 북부의 르 아브르 항구 도시의 부유한 교외인 생타드레스에서 이모와 함께 지냈습니다. 작가는 이 지역에서 성장했기 때문에 풍경에 익숙했지만, 그의 생애 동안 이 지역은 크게 변화했습니다. 국가의 철도망 확장이 이 작은 시골 어촌 마을을 관광객을 위한 해변 리조트로 탈바꿈시켰습니다. 여기서 모네는 이러한 변화를 암시했습니다. 관객은 즉시 지역 생활의 가시적인 측면에 끌리게 됩니다. 어두운 세일을 단 어선들이 물 위에 떠 있고, 어부들과 그들의 장비, 그리고 해안의 다른 배들이 보입니다. 해변에 놓인 배들은 해안에 앉아 있는 두 인물을 프레임으로 잡아주며, 빨강과 노랑의 몇 가지 붓질로 강조됩니다. 어두운 모자와 정장을 입은 남자가 망원경으로 바다를 바라보고 있으며, 스칼렛 리본이 달린 밀짚모자를 쓴 여인이 그와 함께 있습니다. 이 커플의 존재는 그들의 유행하는 복장을 고려할 때 분명히 휴가를 즐기는 관광객으로 보이며, 전통적인 해안 장면을 현대 생활의 그림으로 변화시킵니다. 이는 작가가 관광을 탐구한 초기의 사례 중 하나입니다. 모네는 이 그림을 야외에서 시작하고 나중에 작업실에서 수정했습니다. 보존 연구에 따르면, 그는 작업하는 동안 구성에 대한 생각을 바꿨습니다. 처음에는 다른 관광객들과 요트를 포함했지만, 나중에 이러한 세부 사항을 덮어쓰고 그가 가장 잘 알고 있는 생타드레스의 어부들에 초점을 맞추었습니다. 모네의 여름 바다 풍경은 몇 년 전 그가 그린 것들과 현저히 다르며, 생타드레스의 해변은 그의 진화하는 화법을 잘 보여줍니다. 또한 이는 인상파 운동의 특징이 될 몇 가지 특성을 예고하며, 아마도 모네가 1876년 두 번째 인상파 전시회에서 이 작품을 선보인 이유일 것입니다.'
WHERE id = '4b62a0ab-7974-4e2f-ab54-8b8807091245'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 모자 가게
UPDATE public.artworks
SET short_description_ko = '이 작품이 그려졌을 당시, 모자 제작(밀리너리)은 명망 있는 직업으로 여겨져 이 사업에서 성공한 여성들을 높여주었습니다. 드가는 이러한 미세한 계급 구조의 변화를 다루었습니다. 그는 자신의 밀리너리에게 부유한 여성이 입을 수 있을 만큼 멋진 드레스를 입혔고, 비록 그녀가 고급 여성의 예상되는 모자를 쓰고 있지는 않지만, 드가는 장식이 있는 모자를 그녀의 머리 위에 놓아 마치 그녀의 머리에 얹혀 있는 것처럼 보이게 했습니다.'
WHERE id = '4c2ae8a9-d3ee-41f3-ad8a-7adda56b4fdf'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 모자 가게
UPDATE public.artworks
SET historical_context_ko = '모자 가게는 에드가 드가가 밀리너리, 즉 모자 제작자에 초점을 맞춘 작품 중 가장 큰 작품입니다. 그는 구성을 신중하게 배열하며, 외로운 인물에 대한 여러 드로잉과 파스텔을 만들어 여성의 자세를 완벽하게 하고 그녀의 의상을 실험했습니다. 최종 구성은 19세기 후반 프랑스에서 발생한 계급 정체성의 시각적 모호성을 강조합니다. 여성은 모자 가게에서 넓은 챙의 모자를 살펴보며 앉아 있습니다. 그녀는 부유한 고객들이나 가게 직원들이 입을 법한 긴 우아한 장갑을 착용한 멋진 녹색 양모 드레스를 입고 있습니다. 당시 모자 제작은 기술과 취향이 필요한 명망 있는 직업으로 여겨졌으며, 이 사업에서 성공한 젊은 여성들을 점진적으로 높여주었습니다. 드가는 주제의 패션을 통해 이러한 미세한 계급 구조의 변화를 다루었습니다. 그녀의 드레스는 부유한 여성이 입을 수 있을 만큼 멋지지만, 그녀는 고급 젊은 여성이 착용할 것으로 예상되는 자신의 모자를 쓰고 있지 않습니다. 작가는 장식이 있는 모자를 그녀의 머리 위에 놓아 마치 그녀의 머리에 얹혀 있는 것처럼 보이게 하여 이 새로운 불확실성을 유머러스하게 표현했습니다.'
WHERE id = '4c2ae8a9-d3ee-41f3-ad8a-7adda56b4fdf'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Grapes, Lemons, Pears, and Apples
UPDATE public.artworks
SET short_description_ko = '이 작품은 빈센트 반 고흐가 1887년에 그린 과일을 주제로 한 관련 캔버스 그룹 중 하나입니다. 이 작품에서 그는 더 생동감 있는 색상을 사용하고 이전보다 두껍고 넓은 붓질을 적용했습니다. 여기서는 보색을 사용하여 테이블보를 정의하고 과일 주위에 힘의 장을 형성하는 맥동하는 붓질 패턴으로 대비 효과를 강조했습니다.'
WHERE id = '4d8ea058-d880-4670-bffe-1048c701d6bf'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Grapes, Lemons, Pears, and Apples
UPDATE public.artworks
SET historical_context_ko = '이 작품은 빈센트 반 고흐가 1887년 가을에 그린 계절 과일을 주제로 한 관련 캔버스 그룹 중 하나입니다. 이 작품에서 그는 팔레트를 단순화하고 더 생동감 있는 색상을 사용하며 이전보다 두껍고 넓은 붓질을 적용했습니다. 여기서 그는 보색인 노란색과 보라색, 파란색과 주황색, 빨간색과 초록색을 사용하여 색의 강도를 탐구했습니다. 이러한 색 대비의 효과는 테이블보를 정의하고 과일 주위에 힘의 장을 형성하는 맥동하는 붓질 패턴에 의해 더욱 강조됩니다. 이 그림은 아마도 반 고흐의 친구 화가 에밀 베르나르의 말을 인용하자면 "폭력적인 정물화" 중 하나로, 그가 1887년 11월에서 12월 사이에 지역 식당에서 조직한 젊은 아방가르드 예술가들의 그룹 전시회에 포함되었습니다.'
WHERE id = '4d8ea058-d880-4670-bffe-1048c701d6bf'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wav
UPDATE public.artworks
SET historical_context_ko = '가쓰시카 호쿠사이의 유명한 시리즈인 "후지산 삼십육경 (Fugaku sanjûrokkei)"는 1830년에 시작되었으며, 이때 호쿠사이는 70세였습니다. 이 시리즈는 오늘날까지 이어지는 풍경 판화의 인기를 확립했습니다. 이 시리즈에서 가장 눈에 띄는 점은 호쿠사이가 새롭게 저렴해진 베를린 블루 색소를 다량 사용했다는 것으로, 많은 작품에서 하늘과 물의 색으로 사용되었습니다. 후지산은 각 장면의 주인공으로, 멀리서 또는 가까이에서, 다양한 날씨와 계절, 모든 방향에서 바라보입니다. 이 세트에서 가장 유명한 이미지는 "대파도 (Kanagawa oki nami ura)"로, 작은 후지산이 거대한 파도의 crest 아래에서 보입니다. 시카고 미술관에 있는 호쿠사이의 대파도 세 점은 모두 디자인의 첫 번째 상태보다 나중에 인쇄된 것입니다.'
WHERE id = '4e5a4afc-cec5-4d87-894f-8b2caa5554e5'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Rapids, Hudson River, Adirondacks
UPDATE public.artworks
SET historical_context_ko = '호머가 1870년대에 아디론댁스를 처음 방문했을 때, 이 지역의 상업적인 벌목 작업이 대규모 숲을 파괴하고 강을 막기 시작하고 있었습니다. 그는 이러한 사건들을 날카롭게 관찰하고 수채화로 기록했으며, 명시적인 판단을 내리지는 않았습니다. "허드슨 강의 급류, 아디론댁스"에서 예술가는 낚시와 벌목이라는 주제를 결합했습니다. 처음 접했을 때, 이 수채화는 평화롭고 친밀하며, 부분적으로 잠긴 바위 위로 흐르는 강의 표면의 움직임을 뛰어난 기법으로 표현하고 있습니다. 검은 수채화의 긴 붓질이 파란색 층 위에 덧칠되어 물의 깊이와 속도를 설명하며, 밝은 흰색 종이 부분은 긁어서 드러내어 하얀 물살의 거품을 나타냅니다. 이 고요한 풍경에서 인간의 존재를 인식하게 되는 것은 멀리 있는 강가에서 무질서하게 놓인 깨끗하게 잘린 통나무들에 의해 암시됩니다. 더욱 미묘한 것은 강가에서 뛰어오르는 물고기로 나타나는 낚시꾼의 존재를 암시하는 것으로, 예술가는 낚시줄이 던져지는 중간의 구불구불한 움직임을 스케치하기 위해 칼날을 사용했습니다. 낚시꾼은 보이지 않지만, 우리는 인간의 존재가 자연을 깊이 변화시킨다는 것을 이해하게 됩니다.'
WHERE id = '4e91b8c3-9203-4569-849e-cc83e6f8d07a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Green and Blue: The Dancer
UPDATE public.artworks
SET historical_context_ko = '그리스 조각과 일본 판화에 영감을 받은 제임스 애벗 맥닐 휘슬러는 1890년대에 투명한 드레이프를 입은 여성 형태를 묘사하는 데 매료되었습니다. 그는 이 주제를 전이 석판화, 유채, 파스텔, 수채화 등 자신이 작업하는 모든 매체에서 발전시켰습니다. 예술가는 모델들이 입을 의상을 제공하는 경우가 많았으며, 종종 높은 허리와 교차된 몸통을 가진 고전적인 가벼운 드레스를 밝은 색의 손수건과 함께 착용하게 했습니다. 그의 모델들은 그가 적절한 포즈를 찾을 때까지 스튜디오에서 춤추기를 요청받는 경우가 많아 어느 정도의 힘과 민첩성이 필요했습니다. "녹색과 파랑: 무용수"에서 휘슬러는 얇은 수채화 물감을 사용하여 그의 날씬한 젊은 모델의 우아한 움직임을 응축했습니다. 그가 그린 갈색 종이는 물감의 불투명성을 더해주어 인물에 드리워진 얇은 천의 미세한 무게감을 더합니다.'
WHERE id = '50a693d0-5250-42e9-a358-ac42e738d1a1'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Coast Scene, Bathers
UPDATE public.artworks
SET short_description_ko = '제임스 애벗 맥닐 휘슬러는 해양 장면의 분위기와 색조 조화를 포착하는 데 많은 예술적 노력을 기울였습니다. 이 친밀한 규모의 바다 풍경에서 그는 해안의 분위기를 불러일으키기 위해 최소한의 구성 요소를 사용했습니다. 넓은 수평의 파란색과 회색 띠는 하늘, 바다, 모래를 암시하며, 얇은 안료의 점들이 바람에 휘날리는 해변에 있는 약 열두 개의 인물에게 경제적이면서도 표현적인 형태를 부여합니다.'
WHERE id = '544aa72b-29e4-4ff6-8e97-ced88bc49f2e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Coast Scene, Bathers
UPDATE public.artworks
SET historical_context_ko = '이 친밀한 규모의 바다 풍경에서 제임스 애벗 맥닐 휘슬러는 해안의 분위기를 불러일으키기 위해 최소한의 구성 요소를 사용했습니다. 넓은 수평의 파란색과 회색 띠는 하늘, 바다, 모래를 암시하며, 얇은 안료의 점들이 바람에 휘날리는 해변에 있는 약 열두 개의 인물에게 경제적이면서도 표현적인 형태를 부여합니다. 휘슬러는 해양 장면의 분위기와 색조 조화를 포착하는 데 많은 예술적 노력을 기울였습니다. Coast Scene, Bathers는 1880년대에 작가가 다시 돌아온 야외에서 그린 작품입니다. 이는 이전 10년 동안의 스튜디오에서 제작한 Nocturnes와는 뚜렷한 변화를 나타냅니다.'
WHERE id = '544aa72b-29e4-4ff6-8e97-ced88bc49f2e'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Coast of Maine
UPDATE public.artworks
SET short_description_ko = '윈즐로 호머는 1883년 메인주 프라우츠 넥에 거의 고립된 채로 살게 된 후 다양한 날씨와 계절 속에서 해안선을 관찰했습니다. 외딴 극적인 풍경 속에서 그는 인간의 생명이 없는 바다 풍경을 묘사하며, 대신 자연에 대한 감정적 반응에 집중했습니다. 그의 해양 장면은 이전 작품보다 크며, 바다의 광대함과 힘을 강조합니다.'
WHERE id = '59ecda55-f15e-46e2-ae26-1fa81be852c2'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Coast of Maine
UPDATE public.artworks
SET historical_context_ko = '윈즐로 호머는 1883년 메인주 프라우츠 넥에 거의 고립된 채로 살게 된 후 다양한 날씨와 계절 속에서 해안선을 관찰했습니다. 외딴 극적인 풍경 속에서 그는 인간의 생명이 없는 바다 풍경을 묘사하며, 대신 자연에 대한 감정적 반응에 집중했습니다. 그의 해양 장면은 이전 작품보다 크며, 캔버스의 크기는 바다의 광대함과 힘을 강조합니다. 호머는 날카롭게 대각선으로 뻗은 해안선과 힘찬 붓질을 통해 물의 폭력을 암시했습니다. 그가 거친 바위를 표현하기 위해 사용한 평면 색 영역은 동시에 추상성을 암시합니다.'
WHERE id = '59ecda55-f15e-46e2-ae26-1fa81be852c2'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Seated Woman with a Parasol (study for La Grande Jatte)
UPDATE public.artworks
SET historical_context_ko = '1884년과 1885년 동안 조르주 쇠라는 그의 경력에서 가장 야심찬 그림인 A Sunday on La Grande Jatte—1884를 작업하느라 바쁘게 지냈습니다. 이 작품은 현재 시카고 미술관의 19세기 프랑스 회화 컬렉션의 중심 작품입니다. 이 대형 캔버스의 창작 과정에는 주로 두 가지 그룹으로 나눌 수 있는 많은 준비 연구가 포함되었습니다: 작은 구성 스케치와 나무 패널에 대한 색채 연구, 그리고 빈 풍경과 특정 인물 또는 인물 그룹의 형태를 탐구하는 미세한 콩테 크레용 드로잉입니다. 이 사색적인 드로잉에서 쇠라는 최종 그림의 중심을 차지할 우산을 들고 있는 앉아 있는 여성 인물의 표현적인 윤곽을 발전시켰습니다.'
WHERE id = '5ddbabd8-f4a7-4bdf-a9d4-9aabfe0e1f36'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Laundress
UPDATE public.artworks
SET historical_context_ko = '오귀스트 르누아르의 작품 <세탁부>의 모델은 니니 로페즈로, 그는 1874년부터 1880년까지 현대 생활의 장면에서 그녀를 정기적으로 그렸습니다. 그는 이 캔버스를 에밀 졸라의 <술꾼> 일러스트를 완성한 직후에 제작했습니다. 이 소설은 프랑스 파리의 노동계급 세계에서 세탁부의 몰락에 대한 이야기를 다루고 있습니다. 이러한 일러스트와는 달리, 이 그림은 힘든 노동이나 사회적 억압을 묘사하지 않습니다. 르누아르는 대신 19세기 세탁부에 대한 성적 편견을 시각적으로 참조하기로 선택했으며, 이는 어깨에서 미끄러진 소매로 나타납니다. 이 젊은 여성은 부유한 고용주의 집에서 세탁을 돌보며 예술적으로 흐트러진 모습과 장밋빛 뺨을 지니고 있으며, 린넨 바구니와 다리미를 데우는 스토브 옆에 서 있습니다.'
WHERE id = '634da852-f34d-4bca-b446-c9620560d25c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Woman Bathing Her Feet in a Brook
UPDATE public.artworks
SET short_description_ko = '카미유 피사로는 1894년 11월에 아들 루시앙에게 보낸 편지에서 "물에 발을 담그고 있는 작은 농부 소녀"의 그림을 보내고 싶다고 언급했습니다. 그 당시 그는 이 작품이 거의 완성되었다고 생각했지만 여전히 "그 작은 무언가"가 부족하다고 느꼈으며, 낙관적으로 "나는 그것을 얻을 것이라고 생각해, 나는 그것을 느껴!"라고 외쳤습니다. 그의 구성에 대한 지속적인 숙고는 이 작품의 두꺼운 표면을 설명할 수 있습니다.'
WHERE id = '6547b24a-06c1-4f8b-8981-270cfd14e5fe'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Woman Bathing Her Feet in a Brook
UPDATE public.artworks
SET historical_context_ko = '카미유 피사로는 1894년 11월에 아들 루시앙에게 보낸 편지에서 "물에 발을 담그고 있는 작은 농부 소녀"의 그림을 보내고 싶다고 언급했습니다. 그 당시 그는 이 작품이 거의 완성되었다고 생각했지만 여전히 "그 작은 무언가"가 부족하다고 느꼈으며, 낙관적으로 "나는 그것을 얻을 것이라고 생각해, 나는 그것을 느껴!"라고 외쳤습니다. 그의 구성에 대한 지속적인 숙고는 이 작품의 두꺼운 표면을 설명할 수 있습니다. 완성 후, 그는 같은 자세와 배경에서 누드를 특징으로 하는 변형 작품을 그렸습니다(1895; 메트로폴리탄 미술관, 뉴욕).'
WHERE id = '6547b24a-06c1-4f8b-8981-270cfd14e5fe'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Kohada Koheiji, from the series "One Hundred Ghost Tales (Hyaku monogatari)"
UPDATE public.artworks
SET short_description_ko = '이 무서운 판화는 아내의 연인에게 익사당한 카부키 배우 고하다 고헤이지의 이야기를 묘사하고 있으며, 이후 그 커플을 괴롭히기 위해 돌아옵니다. 이 이야기는 18세기에 인기를 끌었으며, 결국 소설과 여러 카부키 극에 영감을 주었습니다. 여기서 고하다 고헤이지의 해골 유령은 모기장을 내리고 침대에서 자고 있는 커플을 섬뜩하게 바라보고 있습니다.'
WHERE id = '683e4383-a49f-43a2-b610-8e8939ad1588'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Kohada Koheiji, from the series "One Hundred Ghost Tales (Hyaku monogatari)"
UPDATE public.artworks
SET historical_context_ko = '이 무서운 판화는 아내의 연인에게 익사당한 카부키 배우 고하다 고헤이지의 이야기를 묘사하고 있으며, 이후 그 커플을 괴롭히기 위해 돌아옵니다. 이 이야기는 18세기에 인기를 끌었으며, 결국 소설과 여러 카부키 극에 영감을 주었습니다. 시카고 미술관의 소장품은 가쓰시카 호쿠사이의 <백귀담> 시리즈(1831-32) 중 가장 잘 보존되고 평가받는 판화 중 하나를 자랑합니다. 이 예술가는 원래 100개의 이미지를 제작할 계획이었으나 시리즈는 완성되지 않았고, 현재 알려진 판화는 5점뿐입니다. 제목은 사람들이 밤에 모여 무서운 이야기를 나누고, 각 이야기가 끝날 때마다 촛불을 끄며 방이 완전히 어두워질 때까지 진행하는 게임을 의미합니다. 이 소형 작품들은 베를린 블루 안료(종종 ''프러시안 블루''라고 불림)로 가능해진 밝은 파란색을 특징으로 하며, 이는 제작 직전에 저렴해졌습니다. 이 색조는 우리에게는 쾌활하게 보일 수 있지만, 호쿠사이의 원래 관객들은 이를 죽음과 오컬트와 연관 지었을 것입니다.'
WHERE id = '683e4383-a49f-43a2-b610-8e8939ad1588'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Landscape
UPDATE public.artworks
SET historical_context_ko = '이 작품은 조르주 쇠라가 1880년대 초에 그린 뛰어난 풍경화들 중 하나로, 신비롭고 어두운 분위기를 자아냅니다. 외로운 인물이 언덕이 있는 공원 속 길을 따라 이동하고 있으며, 잘 가꿔진 잔디와 높은 나무들이 배경을 이루고 있습니다. 이 작품은 그가 그 시기에 발전시킨 독특한 음영과 극적인 조명을 가진 테네브리스트 스타일을 보여줍니다. 쇠라가 컨테 크레용을 사용하여 질감 있는 종이에 다양한 압력을 가해 밝은 중간 톤과 강한 검은색을 대비시킨 점에서 그의 뛰어난 기량이 드러납니다.'
WHERE id = '6964bddb-c405-45c0-9090-26df40a2bc02'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: El Maragato Threatens Friar Pedro de Zaldivia with His Gun
UPDATE public.artworks
SET short_description_ko = '프란시스코 데 고야는 자신의 즐거움을 위해 제작한 그림에서 스페인 생활의 대중적인 측면을 탐구했습니다. 이 시리즈는 악명 높은 범죄자 엘 마라가토가 프라이어 페드로 데 살디비아에게 붙잡힌 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로와 다른 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 도적을 능가하여 그의 총을 빼앗고, 도망치려는 그를 허벅지에 총을 쏘아 결국 묶어버렸습니다.'
WHERE id = '6b56aef6-74cf-4dfd-be9b-1bceca2b9ce5'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: El Maragato Threatens Friar Pedro de Zaldivia with His Gun
UPDATE public.artworks
SET historical_context_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 안목 있는 후원자들을 위해 제작한 작고 생동감 있는 그림에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 프라이어 페드로 데 살디비아에 의해 악명 높은 범죄자 엘 마라가토가 붙잡힌 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 도적을 능가하여 그의 총을 빼앗고, 도망치려는 그를 허벅지에 총을 쏘아 결국 묶어버렸습니다. 이 이야기는 19세기 초에 매우 인기가 있었으며, 스페인 예술가들은 이를 이미지, 시, 노래로 기념했습니다.'
WHERE id = '6b56aef6-74cf-4dfd-be9b-1bceca2b9ce5'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Plate of Apples
UPDATE public.artworks
SET short_description_ko = '이 정물화에서 폴 세잔은 1870년대 후반에 테이블과 접시를 관객 쪽으로 기울여 기대를 깨뜨리고, 모서리가 완전히 일치하지 않는 테이블을 구성하여 회화에 대한 기대를 뒤흔들었습니다. 이러한 혼란스러운 세부 사항은 접시와 몇 개의 사과 주위에 윤곽선을 새기기 위해 뾰족한 도구를 사용하여 만든 무겁고 조각 같은 형태와 함께 보완됩니다.'
WHERE id = '6d8f7b24-1912-4103-988b-d90a2bc4969a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Plate of Apples
UPDATE public.artworks
SET historical_context_ko = '벽지의 마름모꼴 패턴은 이 정물화의 배경이 폴 세잔과 그의 가족이 1875년부터 1879년까지 거주했던 파리 아파트임을 나타냅니다. 여기서 예술가는 테이블과 접시를 관객 쪽으로 기울여 기대를 깨뜨리고, 모서리가 완전히 일치하지 않는 테이블을 구성하여 당시 회화에 대한 기대를 뒤흔들었습니다. 이러한 혼란스러운 세부 사항은 접시와 몇 개의 사과 주위에 반건조된 페인트에 윤곽선을 새기기 위해 뾰족한 도구—아마도 붓 손잡이의 끝—를 사용하여 만든 무겁고 거의 조각 같은 형태와 함께 보완됩니다.'
WHERE id = '6d8f7b24-1912-4103-988b-d90a2bc4969a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 화장하는 여인
UPDATE public.artworks
SET short_description_ko = '베르트 모리조의 이 인상파 그림은 라벤더, 핑크, 블루, 화이트, 그레이의 색조로 부드러운 붓질로 그려져 있으며, 남성 예술가들이 자주 탐구했던 주제를 다루고 있지만 당시 몇 안 되는 여성 예술가들에 의해 드물게 다루어진 주제입니다. 모리조는 친밀하지만 에로틱하지 않은 확실히 여성적인 시각을 제시합니다. 그녀는 거울 하단에 자신의 이름을 서명하여, 그림 속 이미지가 은빛 반사처럼 덧없는 것임을 암시하는 듯합니다.'
WHERE id = '6f4d882a-bf7f-45f6-89b0-237ec848dd7f'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 화장하는 여인
UPDATE public.artworks
SET historical_context_ko = '‘화장하는 여인’에서 베르트 모리조는 19세기 후반 프랑스에서 현대성을 상징하는 패셔너블한 도시 여성인 파리 여성의 사생활을 엿볼 수 있게 합니다. 이 인물은 무도회 후 화장대에 앉아 귀걸이를 착용하고 목에 벨벳 리본을 두른 채로 자신의 업스타일 헤어를 내리기 위해 손을 뻗고 있습니다. 배경에서 모리조의 부드럽고 가벼운 붓질은 꽃무늬 침대보와 벽지를 암시합니다. 화가는 거울에 같은 흐릿한 기법을 적용하여 인물의 반사를 흐리게 하여 여성들이 거울을 바라보는 것을 허영의 상징으로 여기는 전형을 방해합니다. 모리조는 거울 하단에 자신의 이름을 서명했으며, 이는 인물이 화가 자신을 대변하고 있음을 암시하는 수수께끼 같은 세부사항입니다. 모리조가 열렬히 지지한 인상파 미학에 부합하게, ‘화장하는 여인’은 현대 생활의 본질을 요약적이고 절제된 방식으로 포착하려고 시도합니다. 모리조는 여덟 번의 인상파 그룹 전시회 중 일곱 번에 참여했으며, 1880년 이 그림은 다섯 번째 전시회에 포함되어 높은 찬사를 받았습니다. 이와 같은 가정 내부 외에도 모리조의 화폭은 여성과 아이들, 정원, 들판, 바닷가의 휴양지를 주제로 한 작품들을 포함했습니다.'
WHERE id = '6f4d882a-bf7f-45f6-89b0-237ec848dd7f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Terrace and Observation Deck at the Moulin de Blute-Fin, Montmartre
UPDATE public.artworks
SET short_description_ko = '이 그림은 1887년에 제작되었으며, 빈센트 반 고흐가 그의 형인 미술상 테오 반 고흐와 함께하기 위해 파리에 도착한 지 약 1년 후의 작품입니다. 이 작품은 빈센트와 테오가 살았던 르 리픽 거리의 아파트에서 짧은 거리에 있는 뷔트 몽마르트르를 배경으로 한 풍경화 그룹 중 하나입니다. 몽마르트르는 빠르게 사라지는 농촌 과거의 흔적들—버려진 채석장, 주방 정원, 그리고 세 개의 남아 있는 풍차들—로 점철되어 있었으며, 그 중 하나가 뮈랭 드 블뤼트핀입니다.'
WHERE id = '70a6d603-e376-4cb2-a8dc-5dd510a182e9'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Terrace and Observation Deck at the Moulin de Blute-Fin, Montmartre
UPDATE public.artworks
SET historical_context_ko = '이 그림은 1887년 겨울에 제작되었으며, 빈센트 반 고흐가 그의 형인 미술상 테오 반 고흐와 함께하기 위해 파리에 도착한 지 약 1년 후의 작품입니다. 이 작품은 빈센트와 테오가 살았던 르 리픽 거리의 아파트에서 짧은 거리에 있는 뷔트 몽마르트르를 배경으로 한 풍경화 그룹 중 하나입니다. 몽마르트르는 빠르게 사라지는 농촌 과거의 흔적들—버려진 채석장, 주방 정원, 그리고 세 개의 남아 있는 풍차들—로 점철되어 있었으며, 그 중 하나가 뮈랭 드 블뤼트핀입니다. 기능을 잃은 이 풍차는 관광 명소가 되어, 그 옆에 세워진 전망대에서 파리의 장관을 감상할 수 있게 했습니다.'
WHERE id = '70a6d603-e376-4cb2-a8dc-5dd510a182e9'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Avenue of Pollard Birches and Poplars
UPDATE public.artworks
SET historical_context_ko = '빈센트 반 고흐는 프랑스 작가 프랑수아 코페의 시 ‘Tristement’(슬프게)를 읽고 이 우울한 드로잉을 제작한 것으로 보입니다. 코페는 ‘겸손한 자의 시인’으로 알려져 있으며, 이 시는 “거대한 반쯤 벗겨진 플라타너스 나무들이 늘어선 매우 긴 길”을 따라 나아가는 애도하는 과부를 묘사합니다. 시간이 흐르면서 드로잉의 가을 분위기가 더욱 강조되었습니다. 반 고흐가 사용한 철갈색 잉크는 한때 검정색이었으나 어두운 갈색으로 변해 종이에 황금빛 톤을 부여하였고, 펜 선들이 번져서 가까운 해칭들이 합쳐지며 빛과 어둠의 대비가 이제는 부드러워졌습니다.'
WHERE id = '71a5054f-86be-4873-8f0f-36cc1d0ecb25'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Water Lily Pond
UPDATE public.artworks
SET short_description_ko = '제1차 세계 대전 중, 건강 문제와 두 번째 아내의 죽음으로 인한 슬픔으로 몇 년간 활동을 중단한 후, 클로드 모네는 집중적인 작업 기간에 들어갔습니다. 그는 나중에 프랑스 국가에 기증할 거대한 수련 그림 그룹을 시작했습니다. 이 프로젝트와 함께 그는 이 작품을 포함하여 19개의 작은 캔버스를 그렸습니다.'
WHERE id = '742f2360-cdc1-4b86-807e-7ef4fc661050'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Water Lily Pond
UPDATE public.artworks
SET historical_context_ko = '제1차 세계 대전 중, 건강 문제와 두 번째 아내의 죽음으로 인한 슬픔으로 몇 년간 활동을 중단한 후, 클로드 모네는 집중적인 작업 기간에 들어갔습니다. 그는 큰 작업실을 짓고 정원을 개선하면서 나중에 프랑스 국가에 기증할 거대한 수련 그림 그룹을 시작했습니다. 이 프로젝트와 함께 그는 현재의 작품을 포함하여 19개의 작은 캔버스를 그렸습니다. 모네가 정원에서 작업하는 모습이 담긴 몇 장의 사진이 있는 것으로 보아, 그는 이러한 그림을 야외에서 구상한 후 작업실에서 다시 손질했음을 알 수 있습니다. 그러나 그의 경력 마지막 단계에서는 그의 작업에서 관찰과 기억의 구분이 무형이며, 아마도 무의미할 것입니다.'
WHERE id = '742f2360-cdc1-4b86-807e-7ef4fc661050'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Auvers, Panoramic View
UPDATE public.artworks
SET short_description_ko = '폴 세잔은 인상파 화가 카미유 피사로의 멘토링을 받으며 이 작품을 제작했습니다. 그는 아우베르의 지붕을 내려다보고 먼 시골을 바라보는 독특한 시점을 블록처럼 굵고 에너제틱한 색조와 미완성처럼 보이는 거친 붓질로 표현했습니다. 이러한 선택은 세잔이 단순히 풍경의 외관을 전달하는 것이 아니라 그것을 보고 그리고 느끼는 감정을 전달하려는 시도를 나타냅니다.'
WHERE id = '74deb2e0-2651-44dc-8e71-36ac87ec63b0'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Auvers, Panoramic View
UPDATE public.artworks
SET historical_context_ko = '폴 세잔은 아우베르에서의 첫 장기 체류 동안 이 작품을 제작했으며, 그곳에서 인상파 화가 카미유 피사로의 멘토링을 받았습니다. 세잔은 아우베르의 지붕을 내려다보고 먼 시골을 바라보는 독특한 시점을 블록처럼 굵고 에너제틱한 색조와 특히 왼쪽 하단과 중앙에서 미완성처럼 보이는 거친 붓질로 표현했습니다. 이러한 선택은 당시에는 급진적이었으며, 그는 단순히 풍경의 외관을 전달하는 것이 아니라 그것을 보고 그리고 느끼는 감정을 전달하려는 시도를 나타냅니다.'
WHERE id = '74deb2e0-2651-44dc-8e71-36ac87ec63b0'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Young Spartan Girls Challenging Boys
UPDATE public.artworks
SET short_description_ko = '이 그림은 리쿠르구스의 삶에서 주제를 가져왔습니다. 전설적인 기원전 9세기 스파르타의 법률 제정자는 청소년 소녀들이 남자들과 동등한 입장에서 경쟁하는 신체 훈련을 포함한 많은 사회 개혁을 단행했습니다. 드가는 이 주제의 두 번째 버전을 시작하면서 미완성으로 남겼지만, 만약 완성했다면 색조의 여러 겹으로 이 단색 스케치를 작업했을 것입니다.'
WHERE id = '76542b35-025e-4cb2-b783-b78d3e13ac9f'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Young Spartan Girls Challenging Boys
UPDATE public.artworks
SET historical_context_ko = '1859년 에드가 드가는 이탈리아에서의 오랜 체류를 마치고 파리로 돌아왔습니다. 그는 나폴리와 피렌체에 있는 친척들을 방문하고 로마의 아카데미 프랑세즈에서 인체 드로잉 수업을 들었습니다. 이 작품은 1860년경에 제작되었으며, 성경과 고대 및 최근 역사에서 장면을 담은 캔버스를 실현하려는 그의 야망을 보여줍니다. 드가는 전설적인 기원전 9세기 스파르타의 법률가 리쿠르구스의 삶에서 주제를 가져왔습니다. 리쿠르구스의 사회 개혁 중 하나는 청소년 소녀들이 남자들과 동등한 입장에서 경쟁하는 독특한 신체 훈련 방법을 포함하고 있었으며, 그들은 공공장소에서 나체로 운동했습니다. 드가는 이 단색 스케치를 색층을 쌓아가며 작업했을 것이지만, 그는 이 주제의 두 번째 버전을 시작하면서 미완성으로 남겼습니다(내셔널 갤러리 오브 아트, 런던).'
WHERE id = '76542b35-025e-4cb2-b783-b78d3e13ac9f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Landscape with Smokestacks
UPDATE public.artworks
SET historical_context_ko = '드가는 발레와 현대 도시 생활의 다른 장면들로 가장 잘 알려져 있습니다. 그러나 그는 주기적으로 풍경 장르를 탐구했으며, 예를 들어 1869년 노르망디 해안으로의 여행에서 여러 개의 파스텔 풍경을 제작했습니다. 인상주의의 전성기인 1870년대와 1880년대 동안, 풍경이 프랑스의 아방가르드에서 최고의 자리를 차지했음에도 불구하고 드가는 야외 풍경화 작업을 극도로 싫어했습니다. 그러나 1890년대에 그는 여러 그룹의 풍경을 제작하며 관찰과 창작을 다양한 방식으로 결합했습니다. 그의 새로운 관심은 1890년 부르고뉴를 여행하면서 촉발되었으며, 이 여행은 그가 모노타입 기법을 사용하여 풍경을 다루도록 영감을 주었습니다. 모노타입은 기름진 인쇄 잉크로 금속판에 이미지를 그리거나 그린 후, 그 판을 종이에 인쇄하여 만들어집니다. 일반적으로 판에서 강한 인상 하나만을 얻을 수 있으며, 가끔 더 연한 인상인 모노타입 코그네이트를 얻을 수 있습니다. 드가는 때때로 모노타입이나 모노타입 코그네이트 위에 파스텔을 완성했습니다. 그는 1870년대에 이 기법을 개척했습니다. 그는 일부 모노타입을 현장에서 시작했으며, 다른 것들-아마도 연기 나는 굴뚝이 있는 풍경-은 회상에 기반한 것이었습니다. 확실히, 드가의 이러한 구성에서의 목표는 그의 동료 클로드 모네의 변화하는 대기 효과에 대한 집착과는 상당히 달랐습니다. 경험에 뿌리를 두고 있지만, 드가의 기억의 풍경은 음울하고 신비롭습니다.'
WHERE id = '779539cb-d92f-485e-9014-121364032cdd'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Interrupted Reading
UPDATE public.artworks
SET short_description_ko = '코로는 이 매력적인 예시와 같은 후기 인물화를 거의 전시하지 않고, 대신 그의 목가적인 풍경에 집중했습니다. 여기서 그는 전통적인 주제인 책을 읽고 있는 여성의 뮤즈 같은 이미지를 선택했지만, 모델이 잠시 멈추고 위를 바라보는 모습을 보여주었습니다. 그는 또한 세부 사항을 즐기면서도 비정상적으로 대담한 붓질을 사용했습니다. 모델의 머리띠, 섬세한 귀걸이, 치마의 깊은 주름이 그 예입니다.'
WHERE id = '77d7c491-d84e-4924-aa78-8441cb130aec'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Interrupted Reading
UPDATE public.artworks
SET historical_context_ko = 'Interrupted Reading는 장바티스트 카미유 코로의 후기 인물화 중 가장 매력적인 작품 중 하나입니다. 코로는 인체 연구를 거의 전시하지 않고, 그의 전문 분야인 목가적인 풍경을 홍보하는 것을 선호했습니다. Interrupted Reading의 사적인 성격을 강조하기 위해, 코로는 모델을 화가의 작업실이라는 보호된 환경 안에 가두었습니다. 이 그림의 분위기는 내성적이며 다소 우울하며, 낭만적 감성의 본질을 담고 있습니다. 책을 읽고 있는 여성의 뮤즈 같은 이미지는 19세기 예술에서 인기 있는 주제였지만, 코로는 모델이 이 활동에서 잠시 멈추고 위를 바라보는 모습을 보여주기로 선택했습니다. 그는 이탈리아에서 여러 해를 보냈고 이탈리아의 모든 것을 사랑하는 예술가로서, 여기서 입고 있는 이탈리아풍 의상을 모델에게 자주 제공했습니다. 코로의 주제는 전통적이지만, 그의 기법은 그렇지 않습니다. 그는 직접적이고 대담한 붓질로 인체를 서로 지지하고 균형을 이루는 덩어리의 구조로 탐구했습니다. 이러한 넓은 처리 방식은 모델의 머리띠, 섬세한 귀걸이, 치마의 깊은 주름과 같은 세부 사항에 대한 예술가의 명백한 기쁨과 보완됩니다. 여기서 그는 그의 가장 유명한 풍경을 특징짓는 꿈꾸는 듯한 부드러움과 친밀함과 함께 깊은 형식적 구조 감각을 결합했습니다.'
WHERE id = '77d7c491-d84e-4924-aa78-8441cb130aec'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: For to Be a Farmer's Boy
UPDATE public.artworks
SET historical_context_ko = 'For to Be a Farmer’s Boy는 메인주 프라우트의 넥에서 그려졌으며, 호머가 이전의 농촌 미국 어린 시절 주제로 돌아간 여러 수채화 중 하나입니다. 하늘은 희미해지고 비어 있는 것처럼 보이지만, X선 형광 분광법과 FTIR 분석 결과, 예술가는 원래 하늘을 희석된 크롬 옐로우와 핑크 마데르(둘 다 휘발성 안료)로 그렸으며, 빛나는 주황색 석양을 만들기 위해 소량의 진홍색을 사용했습니다. 따라서 이 수채화는 원래 젊은 소년이 호박을 수확하는 일을 잠시 멈추고 지는 해를 바라보는 모습을 보여주었으며, 이는 호머의 초기 경력에 영향을 미친 프랑스 바르비종 학교 예술가들의 작품과 연관됩니다. 그들의 농부들이 일과의 끝에서 잠시 사색하는 모습은 호머에게 깊은 공감을 불러일으켰으며, 그는 평생 동안 노동자를 묘사하는 것을 선호했습니다.

호머는 제목을 익명의 고대 영어 노래에서 따왔습니다: "비록 작지만, 나는 터키인처럼 열심히 일할 것입니다, / 당신이 나에게 고용을 주신다면 / 갈고 심고, 거두고 베는 일을 하며, / 농부의 소년이 되겠습니다." 흥미롭게도, 노래의 더 긴 버전에는 "태양이 저 언덕 뒤로 지고 있다"는 구절이 포함되어 있어, 이 수채화가 원래 주황색 석양을 묘사했다는 발견을 뒷받침합니다.'
WHERE id = '79885bf7-6778-44f3-ade8-47fbb4ed29de'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Charing Cross Bridge, London
UPDATE public.artworks
SET short_description_ko = '1899년 9월부터 클로드 모네는 템스 강을 주제로 거의 100점의 그림을 그렸습니다. 이 작품들은 세 가지 다른 풍경만을 보여줍니다. 샤링 크로스 다리와 워털루 다리는 사보이 호텔에서, 그리고 국회의사는 세인트 토마스 병원에서 그려졌습니다. 스모그가 낀 산업 도시에서 모네는 밀집한 대기 장막을 통해 보이는 빛의 효과를 포착하기 위해 스스로에게 도전했습니다.'
WHERE id = '7b8aad36-04b2-4277-bba1-27d46e4fde3f'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Charing Cross Bridge, London
UPDATE public.artworks
SET historical_context_ko = '1899년 9월부터 클로드 모네는 런던의 템스 강을 주제로 거의 100점의 그림을 그렸습니다. 이 작품들은 세 가지 다른 풍경만을 보여줍니다. 샤링 크로스 다리와 워털루 다리는 사보이 호텔에서 그려졌고, 국회의사는 세인트 토마스 병원에서 그려졌습니다. 스모그가 낀 산업 도시에서 모네는 밀집한 대기 장막을 통해 보이는 빛의 효과를 포착하기 위해 스스로에게 도전했습니다. 샤링 크로스 다리의 직선적인 구조물 너머에는 일본 판화에서 영감을 받은 국회의사의 유령 같은 실루엣이 솟아 있습니다.'
WHERE id = '7b8aad36-04b2-4277-bba1-27d46e4fde3f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Madame Cezanne in a Yellow Chair
UPDATE public.artworks
SET historical_context_ko = '이 초상화는 폴 세잔이 그의 아내 에멜리-오탕스 피케를 모델로 하여 만든 네 점의 초상화 중 하나입니다. 두 사람은 그녀가 예술가의 모델로 일할 때 만났으며, 1872년에 아들을 두고 1886년에 결혼했습니다. 기술적 분석에 따르면, 세잔은 이 이미지, 즉 시리즈의 두 번째 초상화를 첫 번째 초상화에서 따라 그린 것으로 보입니다. 그녀의 가면 같은 표정과 대조적으로, 오탕스의 손은 불안정하게 교차하는 붓놀림과 세잔이 형태를 스케치하기 위해 사용한 어두운 파란색 윤곽선에 의해 뒤틀려 있습니다.'
WHERE id = '7f79186a-d8a2-4666-a0a1-44034e2bb80c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Life-Size Black Bass
UPDATE public.artworks
SET historical_context_ko = '1904년 1월, 호머는 플로리다의 호모사사로 낚시를 하러 갔습니다. 주의 만 쪽에 위치한 호모사사 강은 많은 어종의 서식지였으며, 풍부한 야생 생물 서식지를 지원했습니다. 호모사사에서 호머는 그의 마지막 열대 수채화를 그렸으며, 그 중 하나가 생명 크기의 블랙 배스입니다. 이 작품에서 예술가는 거대하고 화려한 물고기의 아랫면을 중앙에 배치하여 관객과 가까이 두어 낚시꾼의 경험의 드라마와 긴박감, 흥분을 생생하게 전달합니다. 그의 파리, ''스칼렛 이비스''가 공중에 떠 있습니다. 호머는 생명과 죽음 사이에 매달린 배스를 제시하며, 그것이 밝은 목표를 잡아 운명을 결정짓게 될 것인지에 대한 모호함을 남깁니다. 물고기의 갑작스러운 점프는 어두운 정글을 가로막으며 순간적인 생명과 색의 플래시를 만들어냅니다. 호머는 생명 크기의 블랙 배스의 하단 가장자리에서 3센티미터를 잘라내어 관객이 뛰어오르는 물고기의 경로로 들어가도록 강요했습니다. 그는 최대 효과를 위해 물고기를 중앙에 배치하고, 오른쪽과 왼쪽 가장자리에서 총 2센티미터를 잘라내어 프레임을 만들었습니다. 종이의 크기는 350 x 526 밀리미터이며, 원래 종이의 크기는 같은 종이 유형의 잘리지 않은 시트와 비교했을 때 380 x 545 밀리미터였습니다. 잘린 가장자리는 약간 고르지 않으며 수채화 종이 블록의 접착 잔여물이 없습니다. 짧은 초점 거리의 사진처럼, 호머는 물고기를 모호하고 유동적인 배경에 대해 선명하게 제시했습니다. 이러한 구성 선택을 통해 호머는 포획과 죽음 앞에 정지된 강력하고 생명력 있는 배스의 긴장을 고조시켰습니다. 이러한 극적인 심리적 영향은 호머가 자연을 종이에 기록하기 위해 수채화를 사용하여 30년 동안 지속적으로 관찰한 결과입니다.'
WHERE id = '7fb4eeb4-f3f8-4b78-8686-14e1b15627aa'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 수련
UPDATE public.artworks
SET historical_context_ko = '클로드 모네는 1890년 프랑스 지베르니에 있는 부동산을 구입한 후 3년 만에 만든 수련 정원이 향후 25년 동안 그의 주요 영감이 될 것임을 알지 못했습니다. 이 작품들은 약 250점에 달하며, 모네의 예술적 여정을 보여줍니다. 나무로 된 일본 다리로 가로막힌 연못을 보다 직관적으로 묘사한 것에서부터 1914년부터 1926년까지 파리의 오랑주리 미술관 벽화를 준비하기 위해 만든 수련 주제의 기념비적이고 거의 추상적인 시리즈로 발전했습니다. 수련은 1903년에서 1908년 사이에 제작된 작품 그룹 중 하나로, 모네의 발전하는 스타일과 공간 실험의 중간 지점에 해당합니다. 거의 정사각형의 형식은 그가 전통적인 육지, 하늘, 물의 구역을 그리는 것에서 벗어나 오직 물의 표면에만 집중하고 있음을 강조합니다. 왼쪽 하단과 오른쪽 상단의 수련 군집이 물길을 형성하며, 물의 표면은 나무와 구름을 반사합니다. 떠 있는 형태의 꿈같은 품질은 예술가에게 자연스러운 발전처럼 보일 수 있지만, 그는 이 작품들을 ''집착''이라고 여겼으며, 이는 시카고 미술관의 캔버스에 대한 기술적 분석을 통해 많은 중요한 변화가 진행 중인 그림에 가해졌음을 보여줍니다.'
WHERE id = '801fb545-3018-4680-a6d5-3b6c54eb42e7'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Woman and Child at the Well
UPDATE public.artworks
SET historical_context_ko = '1880년대에 카미유 피사로는 대부분의 인상파 동료들과 마찬가지로 지난 10년 동안 사용했던 스타일의 대안을 모색하였고, 풍경보다는 인물에 집중하기로 결정했습니다. 1882년 봄 제7회 인상파 전시회에서 그가 선보인 36점의 작품 중 27점이 인물화였습니다. "우물가의 여자와 아이"는 농촌 소녀들이 일에서 잠시 쉬는 모습을 담은 일련의 작품 중 하나로, 그들의 자세와 제스처는 모호한 내러티브를 암시합니다. 이 구성에서 소년의 모델로 피사로는 당시 4세였던 그의 넷째 아들 루도비크-로돌프를 사용했습니다.'
WHERE id = '815196fc-6b84-4f45-9a21-91d35ea2b1e6'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Rabbit Warren at Pontoise, Snow
UPDATE public.artworks
SET short_description_ko = '카미유 피사로는 인상파 화가 클로드 모네와 알프레드 시슬레와 함께 그의 경력 전반에 걸쳐 눈을 주제로 삼아 거의 100점의 "눈" 그림을 제작했습니다. 1879년 프랑스는 극도로 혹독한 겨울을 경험했으며, 피사로는 파리에서 서쪽으로 30마일 떨어진 폰투아즈의 자택에서 그린 이 작품과 다른 작품들에서 이를 탐구했습니다. 여기서 눈은 땅, 집, 식물에 거품 같은 코트를 덮고 있으며, 이는 화가의 강렬한 붓질에서 비롯된 것입니다.'
WHERE id = '8180c19c-80d9-44ca-81cf-18f6d650744c'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Rabbit Warren at Pontoise, Snow
UPDATE public.artworks
SET historical_context_ko = '카미유 피사로는 인상파 화가 클로드 모네와 알프레드 시슬레와 함께 그의 경력 전반에 걸쳐 눈을 주제로 삼아 거의 100점의 "눈" 그림을 제작했습니다. 1879년 프랑스는 극도로 혹독한 겨울을 경험했으며, 피사로는 세느 강을 따라 파리에서 서쪽으로 30마일 떨어진 폰투아즈의 자택에서 그린 이 작품과 다른 작품들에서 이를 탐구했습니다. "폰투아즈의 토끼 굴"에서는 눈이 땅, 집, 식물에 거품 같은 코트를 덮고 있으며, 이는 화가의 강렬한 붓질에서 비롯된 것입니다. 전체적으로 오른쪽 남자의 옷, 초록색 관목, 굴뚝의 작은 색점들이 주로 노란 흰색과 사람이 없는 자연의 조각을 강조합니다.'
WHERE id = '8180c19c-80d9-44ca-81cf-18f6d650744c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Watering Place at Marly
UPDATE public.artworks
SET short_description_ko = '1875년 알프레드 시슬레는 프랑스 마를리-르-로이 마을로 이사했습니다. 그의 집은 이 캔버스 왼쪽에 있는 연못, 즉 "급수 장소"를 둘러싸고 있었으며, 이곳은 한때 루이 14세의 전원 휴양지의 수경 정원이었습니다. 시슬레는 그의 경력 전반에 걸쳐 풍경을 충실히 묘사했으며, 인상주의의 요람으로 불리는 세느 강을 따라 마을에서 대부분의 삶을 그림으로 보냈습니다.'
WHERE id = '82873cb8-2f02-4d47-a2d3-5bde6230af1e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Watering Place at Marly
UPDATE public.artworks
SET historical_context_ko = '1875년 알프레드 시슬레는 마를리-르-로이 마을로 이사했습니다. 이 마을은 1600년대에 루이 14세가 우아한 전원 휴양지를 건설한 곳입니다. 화가의 집은 이 캔버스 왼쪽에 있는 연못, 즉 "급수 장소"를 둘러싸고 있었습니다. 이 연못은 왕의 공원의 일부였던 수경 정원의 유일한 남은 부분이었습니다. 시슬레는 그의 경력 전반에 걸쳐 풍경 주제에 충실했으며, 인상주의의 요람으로 불리는 세느 강을 따라 마을에서 대부분의 삶을 그림으로 보냈습니다.'
WHERE id = '82873cb8-2f02-4d47-a2d3-5bde6230af1e'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Saint Martin and the Beggar
UPDATE public.artworks
SET short_description_ko = '엘 그레코의 이 그림은 1600년대에 가톨릭 교회가 구원을 위해 필요한 자선 행위로서, 마르틴이 거지에게 자신의 망토를 주는 모습을 홍보하던 시기에 인기가 있었던 성 마르틴을 묘사하고 있습니다. 구성에는 엘 그레코의 지역 관객과 공감할 수 있는 다른 요소들이 포함되어 있습니다: 성 마르틴은 유행하는 갑옷을 입고 있으며, 멀리 배경에는 톨레도의 벽이 보입니다.'
WHERE id = '8a58e338-8a56-4a77-aa14-5b5f4013e3be'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Saint Martin and the Beggar
UPDATE public.artworks
SET historical_context_ko = '이 그림은 스페인 톨레도의 산 호세 개인 가족 예배당을 위한 제단화의 작은 복제품입니다. 의뢰받은 제단화의 작은 버전을 제작함으로써 엘 그레코는 자신의 작품을 더 넓은 시장에 소개할 수 있었습니다. 여기의 구성은 그의 관객과 공감할 수 있는 요소들을 포함하고 있습니다: 성 마르틴은 유행하는 현대의 갑옷을 입고 있으며, 멀리 배경에는 톨레도의 벽이 보입니다. 마르틴은 이 시기에 인기가 있었던 성인으로, 가톨릭 교회가 거지에게 자신의 망토를 주는 것과 같은 자선 행위를 구원을 얻기 위해 필요하다고 홍보하던 시기였습니다.'
WHERE id = '8a58e338-8a56-4a77-aa14-5b5f4013e3be'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Friar Pedro Wrests the Gun from El Maragato
UPDATE public.artworks
SET short_description_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 후원자를 위해 제작한 작고 생동감 있는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 악명 높은 범죄자 엘 마라가토의 체포에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 도둑질을 하였고, 프라이어 페드로 데 살디비아와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도를 능가하여 그의 허벅지를 쏘고 그를 묶었습니다.'
WHERE id = '8f097065-6acf-40b2-8eb5-91e4ab0382de'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Friar Pedro Wrests the Gun from El Maragato
UPDATE public.artworks
SET historical_context_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 안목 있는 후원자를 위해 제작한 작고 생동감 있는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 프라이어 페드로 데 살디비아에 의해 악명 높은 범죄자 엘 마라가토가 체포된 현대 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도를 능가하여 그의 총을 빼앗고, 도망치려 할 때 그의 허벅지를 쏘고 결국 그를 묶었습니다. 이 이야기는 19세기 초에 매우 인기가 있었으며 스페인 예술가들은 이를 이미지, 시, 노래로 기념했습니다.'
WHERE id = '8f097065-6acf-40b2-8eb5-91e4ab0382de'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Acrobats at the Cirque Fernando (Francisca and Angelina Wartenberg)
UPDATE public.artworks
SET short_description_ko = '피에르-오귀스트 르누아르의 이 그림에 등장하는 두 소녀는 파리의 유명한 서커스인 시르크 페르난도에서 공연한 곡예사 프란시스카와 안젤리나 바르텐베르크입니다. 그들은 관중으로부터 선물로 던져진 오렌지를 움켜잡고 있는 모습으로 묘사됩니다. 그들은 서커스 링의 중앙에 서 있는 모습으로 그려졌지만, 르누아르는 실제로 그의 스튜디오에서 그들을 그렸으며, 그곳에서 자연광을 최대한 활용할 수 있었습니다.'
WHERE id = '94023efb-3095-43f6-b0ac-9eed437e606b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Acrobats at the Cirque Fernando (Francisca and Angelina Wartenberg)
UPDATE public.artworks
SET historical_context_ko = '이 그림은 19세기 후반 파리에서 인기 있는 여가 활동인 서커스 관람을 묘사하고 있습니다. 이러한 행사에서 열광적인 관중들 사이에는 젊은 여성 연예인들의 세계에서 탐색하는 남성들이 있었습니다. 그러나 오귀스트 르누아르는 이 환경의 불건전한 측면을 거의 언급하지 않고, 앞줄에 앉아 있는 어두운 정장을 입은 남성들을 구성의 가장 위쪽에 배치했습니다. "내게 그림은... 좋아하고 기쁘고 예쁜 것과 같아야 한다"고 르누아르는 주장했습니다. "우리가 더 추가하지 않도록 삶에는 이미 충분히 추한 것들이 있다." 

《서커스 페르난도에서의 곡예사들》은 이러한 세계관과 아동의 순수함에 대한 예술가의 매력을 반영합니다. 이 그림의 두 서커스 소녀, 프란시스카와 안젤리나 바르텐베르크는 르누아르가 이 그림을 그릴 당시 각각 17세와 14세였지만, 여기에서는 훨씬 더 어린 모습으로 나타납니다. 그들은 서커스의 곡예사였지만, 르누아르는 스튜디오에서 의상을 입은 자매들을 포즈를 취하게 하여 낮에 그들을 포착할 수 있었습니다. 그는 서커스의 강한 가스 조명이 "얼굴을 찡그림으로 바꿀"까 두려워했습니다. 그는 그들이 공연을 마치고 인사를 하는 모습으로 서커스 링 중앙에 서 있는 모습을 그렸습니다. 한 자매는 관중에게 돌아서 그들의 찬사를 인정하고, 다른 자매는 관객들이 경의를 표하기 위해 던진 오렌지를 안고 관객을 바라봅니다. 르누아르는 소녀들을 분홍색, 오렌지색, 노란색, 흰색의 가상 후광으로 둘러싸며, 그가 이러한 장면을 바라보는 것을 선호하는 장밋빛 렌즈를 인정하는 듯합니다. 이 그림의 첫 번째 소유자인 시카고 수집가 베르타 오노레 팔머는 이 작품에 매료되어 해외 여행 중에도 항상 소지하고 다녔습니다.'
WHERE id = '94023efb-3095-43f6-b0ac-9eed437e606b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Souvenir of the Environs of Lake Nemi
UPDATE public.artworks
SET historical_context_ko = '이 장면은 조용함과 고요함이 감도는 가운데, 나뭇가지를 잡고 물에서 나오는 외로운 여성 목욕객에 의해 깨집니다. 이 배경은 그가 북부 이탈리아에서 방문한 실제 언덕 호수이지만, 장바티스트 카미유 코로는 1843년 이 지역을 세 번 방문한 후 파리로 돌아온 기억을 바탕으로 이 풍경을 그렸습니다. 따라서 이 그림은 장소의 정확한 기록을 제시하기보다는, 예술가의 은은한 회색과 깊은 녹색 팔레트와 그에 대한 애정 어린 회상으로 변형된 그림 같은 기념품입니다.'
WHERE id = '95d91783-c3eb-4dec-9f46-739a791d87f7'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Chrysanthemums
UPDATE public.artworks
SET historical_context_ko = '"나는 꽃을 그릴 때 단지 내 머리를 쉬게 합니다," 오귀스트 르누아르는 언급했습니다. "모델과 마주했을 때 느끼는 긴장감과는 다릅니다. 꽃을 그릴 때 나는 색조를 정하고, 그림을 잃을까 걱정하지 않고 가치를 신중하게 연구합니다. 인물 작품에서는 그것을 망칠까 두려워서 감히 그렇게 하지 않습니다."'
WHERE id = '98957d76-ceb8-4f66-bd55-408e637e5e11'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Banks of the Marne in Winter
UPDATE public.artworks
SET short_description_ko = '1866년 살롱에 전시된 이 작품은 피사로가 그의 멘토이자 비공식적인 스승인 장바티스트 카미유 코로의 목가적인 장면에 정면으로 반대하여 제작되었습니다. 그는 다양한 붓을 사용하여 아름답고 정교한 표면을 만드는 대신, 귀스타브 쿠르베를 모방하여 물감을 두껍게 올렸습니다. 비어 있는 풍경은 결연히 그림 같지 않으며, 전통적인 살롱 풍경의 거대한 참나무와 고대 유적이 의도적으로 결여되어 있습니다.'
WHERE id = '989a5284-adab-47a7-a571-b9ac9cffdc7d'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Banks of the Marne in Winter
UPDATE public.artworks
SET historical_context_ko = '이 농촌 겨울 풍경의 그림은 결연히 그림 같지 않습니다. 어두운 색조 팔레트는 우뚝 솟은 나무나 반짝이는 연못과 같은 장엄한 자연 요소로 방해받지 않습니다. 카미유 피사로는 그의 경력 초기부터 전통적인 풍경화를 전복하며, 멘토인 카미유 코로의 목가적인 장면에서 의도적으로 벗어났습니다. 이 크고 직사각형의 캔버스에서 피사로는 귀스타브 쿠르베를 모방하여 물감을 두껍게 바르며 종종 팔레트 나이프를 사용했습니다. 그가 이 작품을 만든 지 몇 년 후, 피사로는 스튜디오에서가 아니라 자연에서 직접 작업하는 야외 풍경화 접근 방식을 채택하게 되었으며, 이는 인상파와 밀접하게 연관된 기법입니다.'
WHERE id = '989a5284-adab-47a7-a571-b9ac9cffdc7d'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Yellow Dancers (In the Wings)
UPDATE public.artworks
SET short_description_ko = '에드가 드가는 1871년에 무용수를 독립적인 주제로 처음 그렸습니다. 그는 파리스 오페라에서 수많은 공연과 리허설을 관찰하며 이 주제에 거의 예술가로서의 작업의 절반을 바쳤습니다. 여기서 그는 관객을 날개에 배치하여, 무대 뒤에서 돌아다니고 사교할 수 있는 특권을 위해 비용을 지불한 엘리트 오페라 구독자들 사이에 있는 것처럼 보이게 했습니다.'
WHERE id = '995dd098-4e12-4ec1-a47f-acdccccd7ce1'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Yellow Dancers (In the Wings)
UPDATE public.artworks
SET historical_context_ko = '에드가 드가는 1871년에 무용수를 독립적인 주제로 처음 그렸습니다. 그는 파리스 오페라에서 수많은 공연과 리허설을 관찰하며 이 주제에 거의 예술가로서의 작업의 절반을 바칠 예정이었습니다. 여기서 그는 관객을 날개에 배치하여, 무대 뒤에서 돌아다니고 사교하는 엘리트 오페라 구독자들 사이에 있는 것처럼 보이게 했습니다. 무용 주제는 드가가 복잡한 움직임의 인간 몸을 보여주는 평생의 관심사를 현대화할 수 있게 해주었으며, 장면을 고대 역사에서 현대 파리로 이동시켰습니다. 그는 1876년 4월 두 번째 인상파 전시회에 맞춰 현재의 캔버스를 완성하고 서명했습니다.'
WHERE id = '995dd098-4e12-4ec1-a47f-acdccccd7ce1'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Virgin and Child with an Angel
UPDATE public.artworks
SET short_description_ko = '산드로 보티첼리의 인간적이면서도 이상화된 성모 마리아가 아기 예수를 포옹하는 모습은 모성애의 신성한 아름다움을 전달합니다. 마리아는 아들의 통통한 뺨에 얼굴을 비비며 그가 자신의 목덜미를 움켜잡고 있습니다. 한 천사가 사랑스럽게 바라보고 있습니다. 자신의 시대에 찬사를 받은 보티첼리는 종교적 및 세속적 주제를 위해 독특하게 감상적이고 촉각적인 화풍을 발전시켰습니다.'
WHERE id = '99d68675-cbe6-43e5-bcba-89cd9841d8fc'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Virgin and Child with an Angel
UPDATE public.artworks
SET historical_context_ko = '이 인간적이면서도 이상화된 성모 마리아가 아기 예수를 포옹하는 모습에서, 산드로 보티첼리는 모성애의 신성한 아름다움을 전달했습니다. 마리아는 부드러운 표정과 빛나는 피부로 아들의 통통한 뺨에 얼굴을 비비며 그가 자신의 목덜미를 움켜잡고 있습니다. 한 천사가 더 작은 규모로 사랑스럽게 바라보고 있습니다. 자신의 생애 동안 크게 찬사를 받은 보티첼리는 종교적 및 세속적 주제를 위해 독특하게 감상적이고 촉각적인 화풍을 발전시켰습니다.'
WHERE id = '99d68675-cbe6-43e5-bcba-89cd9841d8fc'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Georgia O'Keeffe
UPDATE public.artworks
SET historical_context_ko = '시카고 미술관의 알프레드 스티글리츠 컬렉션에 대한 더 많은 정보와 심층적인 객체 정보는 웹사이트를 방문해 주시기 바랍니다: The Alfred Stieglitz Collection.'
WHERE id = '9d32944e-ba32-42cd-8b95-e3193572dd62'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 물랭 루즈에서
UPDATE public.artworks
SET short_description_ko = '앙리 드 툴루즈로트레크는 물랭 루즈와 같은 파리의 카바레와 댄스홀에서 다채로운 인물들을 묘사하며 경력을 쌓았습니다. 그는 이 그림에 그 나이트클럽의 단골 손님들을 담았으며, 그 중에는 중앙 배경에 있는 자신의 모습도 포함되어 있습니다. 무용수 라 굴루는 제인 아브릴이라는 또 다른 공연자가 사교를 나누고 있는 테이블 뒤에서 머리를 정리하고 있습니다. 가수 메이 밀턴은 그림의 오른쪽 가장자리에서 얼굴이 강하게 조명되고 산성 녹색으로 비춰진 모습으로 바라보고 있습니다.'
WHERE id = '9d35da03-dc02-4af4-8942-156a010d0838'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 물랭 루즈에서
UPDATE public.artworks
SET historical_context_ko = '카페-콩세르트는 19세기 후반 파리에서 음주와 오락을 위한 인기 있는 장소였으며, 앙리 드 툴루즈로트레크와 같은 예술가들의 관심을 끌었습니다. 1889년에 개장한 물랭 루즈는 카페-콩세르트 중 가장 유명한 곳으로, 툴루즈로트레크는 이곳의 단골 손님이었으며, 심지어 항상 예약된 테이블도 있었습니다. 그의 그림 <기수>(1887–88)는 현재 시카고 미술관의 소장품으로, 나이트클럽 소유자가 로비 장식을 위해 구입한 작품입니다.

<물랭 루즈에서>는 예술가의 서클의 일원이었던 (경우에 따라 악명 높은) 고객과 연예인들의 그룹 초상화를 기발하게 관찰한 작품입니다. 배경에 서 있는 무용수 라 굴루는 머리를 정리하고 있습니다. 테이블에 앉아 있는 무용수 라 마카로나와 제인 아브릴, 사진작가 폴 세스코, 시인 에두아르 뒤자르댕, 포도주 상인 모리스 기베르가 있습니다. 가수 메이 밀턴은 그림의 오른쪽 가장자리에서 얼굴이 강하게 조명되고 충격적인 산성 녹색으로 비춰진 모습으로 바라보고 있습니다. 물랭 루즈는 전기 조명을 갖추도록 설계되었으며, 툴루즈로트레크는 인공 조명의 예술적 가능성을 만끽했습니다. 예술가 자신은 그림의 중앙 배경에 작고 키가 작은 모습으로 등장하며, 그의 훨씬 더 키가 큰 사촌인 의사 가브리엘 타피에 드 셀레이라와 함께 있습니다.'
WHERE id = '9d35da03-dc02-4af4-8942-156a010d0838'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 자화상
UPDATE public.artworks
SET short_description_ko = '반 고흐의 얼굴은 그의 예술만큼이나 잘 알려져 있으며, 사실 그것은 그의 예술과 분리될 수 없습니다. 그는 생애 동안 35개 이상의 자화상을 그렸습니다. 이 작품은 파리에서 쇠라와 점묘법의 영향을 받아 제작되었습니다. 강렬한 색채와 붓질이 그의 눈에 의해 고정되어, 격렬한 에너지를 만들어내며 관객에게 예술가의 존재감을 깊이 느끼게 합니다.'
WHERE id = 'a15f73c2-d7f1-41f9-b02c-c14fbf035951'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 자화상
UPDATE public.artworks
SET historical_context_ko = '1886년 빈센트 반 고흐는 고향 네덜란드를 떠나 파리로 이주하였고, 그의 사랑하는 형 테오가 화랑에서 일하고 있었습니다. 반 고흐는 도시의 에너지와 인상파에 대한 소개에서 영감을 받은 것으로 보이며, 프랑스 수도에서의 2년 동안 최소 24개의 자화상을 제작했습니다.

이 초기 작품은 크기가 작고 캔버스가 아닌 준비된 화가의 판에 그려졌습니다. 그의 스타일의 특징이 된 밀집된 붓질은 조르주 쇠라의 혁신적인 점묘법 기법에 대한 반 고흐의 반응을 반영합니다. 쇠라에게는 과학의 차가운 객관성에 기반한 방법이었지만, 반 고흐의 손에서는 강렬한 감정 언어로 변모했습니다. 그림의 표면은 강렬한 녹색, 파란색, 빨간색, 주황색의 색 입자로 춤을 춥니다. 이 반짝이는 점과 대시의 배열에서 예술가의 깊은 녹색 눈과 그 시선의 강렬함이 두드러집니다. "나는 대성당보다 사람의 눈을 그리는 것을 선호한다"고 반 고흐는 테오에게 썼습니다. "후자의 위엄과 장엄함이 어떻든, 가난한 거리의 여인일지라도 인간의 영혼이 더 흥미롭다." 파리에서 반 고흐는 남부의 아를로 여행하여 15개월을 보냈습니다. 1890년 그의 죽음 당시, 그는 단지 5년 동안만 예술 활동을 했습니다.

반 고흐의 화가로서의 경력은 사실 매우 짧았습니다. 파리에서 그는 남부의 아를로 15개월을 여행했습니다. 1890년 그의 죽음 당시, 그는 단지 5년 동안만 예술 활동을 했습니다.

이 작품은 윈터보탐 컬렉션의 35개 작품 중 하나입니다. 컬렉션에 대해 더 알아보려면 여기를 클릭하세요.'
WHERE id = 'a15f73c2-d7f1-41f9-b02c-c14fbf035951'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Friar Pedro Binds El Maragato with a Rope
UPDATE public.artworks
SET short_description_ko = '고야는 자신의 기쁨을 위해 제작한 그림에서 스페인 생활의 대중적인 측면을 탐구했습니다. 이 시리즈는 악명 높은 범죄자 엘 마라가토가 프리어 페드로 데 살디비아에게 붙잡힌 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프리어 페드로와 다른 사람들을 인질로 잡으려 했습니다. 그러나 프리어는 강도를 능가하여 그의 총을 빼앗고, 허벅지를 쏘고, 결국 그를 묶어버렸습니다.'
WHERE id = 'a2cad79e-df04-4c93-90f8-de8d22fd169c'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Friar Pedro Binds El Maragato with a Rope
UPDATE public.artworks
SET historical_context_ko = '프란시스코 데 고야는 자신의 기쁨이나 몇몇 안목 있는 후원자를 위해 제작한 작고 생동감 넘치는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 프라이어 페드로 데 살디비아에 의해 악명 높은 범죄자 엘 마라가토가 붙잡힌 현대 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 도적을 능가하여 그의 총을 빼앗고, 도망치려는 그를 허벅지에 쏘아 결국 묶어버렸습니다. 이 이야기는 19세기 초 매우 인기가 있었고, 스페인 예술가들은 이를 이미지, 시, 노래로 기념했습니다.'
WHERE id = 'a2cad79e-df04-4c93-90f8-de8d22fd169c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Apples and Grapes
UPDATE public.artworks
SET short_description_ko = '모네는 아마도 이 정물화와 다른 정물화를 그리면서 그것들이 그의 풍경화보다 더 시장성이 있을 것임을 알고 있었던 것 같습니다. 그러나 여기서 그는 가장 인상파적인 풍경에서 발견되는 색상, 빛, 질감의 복잡성을 사용했습니다. 특히 천의 표면에서 두드러지는데, 수평 붓질 위의 빛은 그가 비슷한 색상의 수평선을 사용하여 햇빛에 반짝이는 물결을 암시했던 이전 작품들을 떠올리게 합니다.'
WHERE id = 'a41a794e-2377-40a8-884b-4be3a7060747'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Apples and Grapes
UPDATE public.artworks
SET historical_context_ko = '클로드 모네는 아마도 1879-80년에 이 정물화와 다른 정물화를 그리면서 그것들이 그의 풍경화보다 더 쉽게 시장성이 있을 것임을 알고 있었던 것 같습니다. 그러나 <사과와 포도>에서는 가장 인상파적인 풍경에서 발견되는 색상, 빛, 질감의 복잡성을 사용했습니다. 이는 광범위한 천 표면에서 특히 두드러지며, 수평 붓질 위의 빛의 놀이(테이블보의 주름을 나타냄)는 모네가 햇빛에 반짝이는 물결을 암시하기 위해 비슷한 짧은 수평선을 사용했던 이전 캔버스를 떠올리게 합니다.'
WHERE id = 'a41a794e-2377-40a8-884b-4be3a7060747'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Madame Roulin Rocking the Cradle (La berceuse)
UPDATE public.artworks
SET short_description_ko = '반 고흐는 오귀스탱 루랭과 그녀의 남편 조셉, 그리고 그들의 자녀들에서 사랑과 가족 생활의 모델을 보았습니다. 그는 1889년에 이 작품을 완성했으며, 이는 폴 고갱의 복잡한 이탈 이후 병원에 머물렀던 후에 이루어진 것입니다. 마담 루랭은 고갱의 의자에 앉아 있으며, 이는 반 고흐가 나이 많은 예술가가 남긴 공간을 채우려는 시도입니다. 1889년 5월, 반 고흐는 이 캔버스를 고갱에게 화해와 우정의 제스처로 주었으며, 해바라기 두 점 사이에 걸리도록 지시했습니다.'
WHERE id = 'ad6bb453-dfba-4e78-b287-604fe98f7b27'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Madame Roulin Rocking the Cradle (La berceuse)
UPDATE public.artworks
SET historical_context_ko = '빈센트 반 고흐는 오귀스탱 루랭과 그녀의 남편 조셉, 그리고 그들의 자녀들에서 사랑과 가족 생활의 모델을 보았습니다. 이 초상화에서 루랭은 로프를 당겨 아기를 재우고 있습니다. 제목인 <라 베르쎄즈>는 위로하는 인물을 암시하며, 예술가는 자신의 팔레트를 편안한 "색상의 자장가"라고 설명했습니다. 반 고흐는 이 이미지를 다섯 번 그렸습니다. 그는 1889년 1월에 이 작품을 완성했으며, 이는 폴 고갱의 복잡한 이탈 이후 병원에 머물렀던 후에 이루어진 것입니다. 마담 루랭은 고갱의 의자에 앉아 있으며, 이는 반 고흐가 나이 많은 예술가가 남긴 공간을 채우려는 시도입니다. 1889년 5월, 반 고흐는 이 캔버스를 고갱에게 화해와 우정의 제스처로 주었으며, 해바라기 두 점 사이에 걸리도록 지시했습니다.'
WHERE id = 'ad6bb453-dfba-4e78-b287-604fe98f7b27'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Stacks of Wheat (End of Day, Autumn)
UPDATE public.artworks
SET short_description_ko = '클로드 모네는 1890년과 1891년 사이에 지베르니에 있는 자신의 농가 밖에 서 있는 밀 더미를 묘사한 일련의 그림을 제작했습니다. 그는 여러 개의 이젤에서 동시에 작업하며 현장에서 그리고, 스튜디오에서 회화의 조화를 다듬었습니다. 이 작품과 거의 모든 가을 풍경에서 밀 더미의 원뿔형 꼭대기가 수평선을 가르고 하늘로 뻗어 있습니다.'
WHERE id = 'a61852ac-b554-4a9d-9229-ff22c3ef8221'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Stacks of Wheat (End of Day, Autumn)
UPDATE public.artworks
SET historical_context_ko = '클로드 모네가 그의 밀 더미 시리즈에서 묘사한 거대한 밀 더미는 15피트에서 20피트 높이로, 예술가의 농가 바로 밖에 서 있었습니다. 1890년과 1891년 동안 그는 현장에서 여러 개의 이젤에서 동시에 작업하며, 스튜디오에서 회화의 조화를 다듬었습니다. 1891년 5월, 모네는 파리의 뒤랑-뤼엘 갤러리의 작은 방에 이 캔버스 15점을 나란히 걸었습니다. 전례 없는 비평적 및 재정적 성공을 거둔 이 전시는 모네의 경력과 프랑스 미술의 역사에서 중요한 전환점을 의미했습니다. 이 작품과 시리즈의 거의 모든 가을 풍경에서 밀 더미의 원뿔형 꼭대기가 수평선을 가르고 하늘로 뻗어 있습니다. 그러나 시리즈의 핵심을 이루는 대부분의 겨울 풍경에서는 밀 더미가 언덕과 들판의 띠에 둘러싸인 듯 보이며, 마치 계절을 위해 눕혀진 것처럼 보입니다. 모네에게 밀 더미는 생명 유지와 생존의 상징적인 의미를 지녔습니다. 그는 이 그룹 이후로 포플러, 루앙 대성당의 정면, 그리고 나중에는 지베르니의 자신의 정원을 묘사한 추가 시리즈를 제작했습니다. 시카고 미술관은 세계에서 가장 많은 모네의 밀 더미 작품을 소장하고 있습니다.'
WHERE id = 'a61852ac-b554-4a9d-9229-ff22c3ef8221'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 포르마를리의 센 강, 모래더미
UPDATE public.artworks
SET short_description_ko = '알프레드 시슬레가 1875년부터 1878년까지 살았던 프랑스의 마를리-르-로이에서 그린 풍경 중에서, 바지선 통행을 원활하게 하기 위해 모래를 준설하는 작업자들의 장면이 아마도 가장 독창적입니다. 다른 인상파 화가들이 센 강을 파리 시민들의 주말 여가 공간으로 묘사한 것과 달리, 시슬레는 근무 주 동안의 강과 그 생계를 위해 강에 의존하는 몇몇 남성들을 그렸습니다.'
WHERE id = 'a981bdd2-cea5-456c-95d1-2e7a5bc58eaa'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 포르마를리의 센 강, 모래더미
UPDATE public.artworks
SET historical_context_ko = '알프레드 시슬레가 1875년부터 1878년까지 마를리-르-로이에서 그린 풍경 중에서, 바지선 통행을 원활하게 하기 위해 모래를 준설하는 작업자들의 장면이 아마도 가장 독창적입니다. 일반적으로 인상파 화가들은 센 강을 파리 시민들의 주말 여가 공간으로 묘사하며 보트 타기, 요트, 산책, 식사와 같은 활동을 그렸습니다. 시슬레는 근무 주 동안의 강과 그 생계를 위해 강에 의존하는 몇몇 남성들을 그렸습니다.'
WHERE id = 'a981bdd2-cea5-456c-95d1-2e7a5bc58eaa'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Friar Pedro Offers Shoes to El Maragato and Prepares to Push Aside His Gun
UPDATE public.artworks
SET short_description_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 후원자를 위해 제작한 작고 생동감 있는 그림에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 악명 높은 범죄자 엘 마라가토의 체포에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 도둑질을 저질렀고, 프라이어 페드로 데 살디비아와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도보다 한 수 앞서 그를 허벅지에 총을 쏘고 묶어버렸습니다.'
WHERE id = 'ae081495-44a1-4327-9803-aaa3c6edf8ad'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Friar Pedro Offers Shoes to El Maragato and Prepares to Push Aside His Gun
UPDATE public.artworks
SET historical_context_ko = '프란시스코 데 고야는 자신의 즐거움이나 몇몇 안목 있는 후원자를 위해 제작한 작고 생동감 넘치는 그림들에서 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 시리즈는 1806년 프리어 페드로 데 살디비아에 의해 악명 높은 범죄자 엘 마라가토가 붙잡힌 현대 사건에서 영감을 받았습니다. 엘 마라가토는 감옥에서 탈출한 후 두 달 동안 음식을 훔치고, 총과 돈을 훔친 후 프리어 페드로와 다른 무고한 사람들을 인질로 잡으려 했습니다. 그러나 프리어는 강도를 능가하여 그의 총을 빼앗고, 도망치려는 그를 허벅지에 총을 쏘고, 결국 그를 묶었습니다. 이 이야기는 19세기 초 매우 인기가 있었고 스페인 예술가들은 이를 이미지, 시, 노래로 기념했습니다.'
WHERE id = 'ae081495-44a1-4327-9803-aaa3c6edf8ad'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Breaking Storm, Coast of Maine
UPDATE public.artworks
SET historical_context_ko = '《브레이킹 스톰, 메인 해안》은 강한 수평선에 따라 구성된 색상의 대비를 연구한 작품으로, 두꺼운 어두운 선으로 강조됩니다. 호머는 수평선에서 다가오는 나쁜 날씨의 징후를 나타내고 있지만, 이 수채화는 폭풍 전의 고요한 순간에 초점을 맞추고 있습니다. 물의 청록색 표면은 순수하고 투명한 물감을 사용하여 부드럽고 평온하게 표현되었습니다. 전경의 거친 해안에 대한 예술가의 느슨하고 추상적인 표현은 그의 붓놀림의 순수한 아름다움에 주목하게 합니다. 호머는 젖은 물감 위에 젖은 물감을 칠함으로써 비와 습기를 통해 본 땅, 바다, 하늘의 효과를 불러일으켰습니다. 이렇게 함으로써 예술가는 여전히 젖어 있는 물감에 새로운 물감을 도입하여 색상이 경계 없이 흐르고 혼합되도록 했습니다. 증거에 따르면 호머는 일본 수묵화를 연구하면서 이 기법을 배웠고 1889년부터 광범위하게 사용하기 시작했습니다.'
WHERE id = 'b0504f3c-8e3d-4b99-bc6c-65dd0d365026'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 푸르빌의 절벽 산책
UPDATE public.artworks
SET short_description_ko = '1880년대, 모네는 노르망디에서 그림을 그리기 위해 갔고 그의 주변 환경에 점점 더 매료되었습니다. 그는 두 번째 아내와 그녀의 아이들에게 "시골이 얼마나 아름다워지고 있는지, 그리고 여러분에게 이 모든 즐거운 구석구석을 보여줄 수 있다면 얼마나 기쁠 것인지!"라고 썼습니다. 결국 그들은 그와 함께 푸르빌에 합류했습니다. 여기 산책하는 두 젊은 여성은 아마도 그의 장녀들일 것입니다.'
WHERE id = 'b1b3d535-0a29-4eb6-afc5-791e5121adfc'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 푸르빌의 절벽 산책
UPDATE public.artworks
SET historical_context_ko = '1882년 2월, 클로드 모네는 노르망디로 그림을 그리러 갔으며, 이는 1880년대에 그가 여러 차례 진행한 원정 중 하나입니다. 이는 개인적이고 직업적인 압박에서 벗어나기 위한 피난처이기도 했습니다. 그의 아내 카미유는 3년 전에 세상을 떠났고, 모네는 앨리스 호셰데와 가정적인 관계를 맺었습니다(그는 그녀의 남편이 사망한 후 1892년에 그녀와 결혼할 것입니다). 프랑스는 모네의 판매에 영향을 미친 긴 경제 불황 속에 있었습니다. 또한, 예술가는 다가오는 제7회 인상파 전시회에 대해 열의가 없었습니다. 이 시점에서 그룹 내의 분열이 뚜렷해졌고, 그는 자신의 기여에 대한 책임을 그의 딜러인 폴 뒤랑-뤼엘에게 위임했습니다. 디에프 항구 도시 주변 지역에 실망한 모네는 너무 도시적이라고 느끼고 푸르빌에 정착하여 4월 중순까지 이 어촌 마을에 머물렀습니다. 그는 주변 환경에 점점 더 매료되어 호셰데와 그녀의 아이들에게 "시골이 얼마나 아름다워지고 있는지, 그리고 여러분에게 이 모든 즐거운 구석구석을 보여줄 수 있다면 얼마나 기쁠 것인지!"라고 썼습니다. 그는 6월에 그들이 푸르빌에 합류했을 때 그렇게 할 수 있었습니다. 《푸르빌의 절벽 산책》에서 산책하는 두 젊은 여성은 아마도 마르트와 블랑슈, 호셰데의 장녀들일 것입니다. 이 작품에서 모네는 풍경에 인물을 삽입하는 문제를 다루었으며, 그 화풍의 통일성을 방해하지 않도록 하였습니다. 그는 질감과 색상을 통해 이러한 요소들을 서로 통합했습니다. 짧고 경쾌한 곡선의 붓놀림으로 구성된 풀은 바람에 흔들리는 듯 보이며, 같은 붓놀림과 색조의 미세하게 수정된 버전은 여성들의 바람에 휘날리는 드레스와 숄, 그리고 바다의 물결을 암시합니다. X선 촬영 결과 모네는 바다와 하늘의 비율을 맞추기 위해 오른쪽 끝의 바위 돌출부를 줄였습니다.'
WHERE id = 'b1b3d535-0a29-4eb6-afc5-791e5121adfc'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Young Girl Holding a Basket
UPDATE public.artworks
SET historical_context_ko = '이 대형 드로잉은 《체리 나무》 (1891, 뮈제 마르모탕 모네, 파리)의 스터디입니다. 모델은 베르트 모리조의 조카인 잔 고비야르로, 과일을 따기 위해 바구니를 들어올리고 있습니다. 노란 파스텔의 밝은 부분은 그녀의 모자, 머리, 드레스에 반사되는 햇빛의 얼룩을 암시합니다. 모리조가 사용한 분홍색 종이는 이 야외 장면에 추가적인 광채를 더합니다.'
WHERE id = 'b430b06c-3a4c-414e-a192-5e370311e2e2'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Lucie Berard (Child in White)
UPDATE public.artworks
SET historical_context_ko = '오귀스트 르누아르는 그의 생애 동안 아동기의 미묘한 표정을 포착한 것으로 찬사를 받았다. 이를 인식한 그의 후원자 폴-앙투안 베라르는 르누아르에게 자신의 아내와 자신을 포함한 네 자녀의 초상화를 그려줄 것을 의뢰했다. 여기서 르누아르는 베라르의 막내딸이자 그의 가장 좋아하는 모델 중 한 명인 루시를 세 살의 순수한 모습으로 묘사했다. 그녀의 작은 손은 다소 형식적으로 옆에 위치해 있으며, 르누아르의 다른 아동 초상화에서 발견되는 장난감이나 책과 같은 액세서리가 없다. 그녀의 흰 드레스와 미소는 젊음의 고요하지만 덧없는 순간을 불러일으킨다.'
WHERE id = 'b802d21c-9fa3-4335-a3df-e4ee23ff206a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Crucifixion
UPDATE public.artworks
SET historical_context_ko = '1626년, 스페인 세비야의 도미니코 수도원인 산 파블로 엘 레알은 젊은 프란시스코 데 수르바란에게 예수 책형을 포함한 일련의 그림을 의뢰했다. 이 작품은 수도원의 어두운 공간에 설치되어 방문객들이 그릴을 통해 볼 수 있었다. 초기 평론가들은 이 작품이 마치 조각처럼 보일 정도로 강력한 3차원적 환상을 자아낸다고 언급했다. 어두운 배경에 대비된 극적으로 조명된 그리스도의 모습은 시간과 장소를 초월한 듯 보이며, 고요한 아름다움 속에서 이상화되면서도 개별화된 얼굴과 강렬한 사실성으로 인간적인 면모를 드러낸다.'
WHERE id = 'beb07f39-517a-4f86-bc1e-53ba4f5167b2'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Branch of the Seine near Giverny (Mist)
UPDATE public.artworks
SET short_description_ko = '클로드 모네는 에프트 강이 세느 강으로 흘러드는 지점에 정박한 평저선에서 세느 강의 아침을 주제로 한 18개의 작품을 그렸다. 그는 새벽에서 낮으로 빛이 변하는 동안 하나의 캔버스에서 다른 캔버스로 작업을 이어갔다. 작품을 정리하기 위해 그는 번호를 매기고, 보트에 설치된 홈에 배치하며, 자신의 조수로 고용한 정원사에게 건네받았다.'
WHERE id = 'bf57b1a6-a747-4112-bf42-dccc1b78fb9c'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Branch of the Seine near Giverny (Mist)
UPDATE public.artworks
SET historical_context_ko = '이 평온한 풍경은 에너지 넘치는 창작 과정의 결과물이다. 클로드 모네는 몇 달 동안 새벽에 일어나 노 젓는 배를 타고 세느 강의 같은 장소로 이동하여 14개의 캔버스를 동시에 그리며 빛의 변화에 따라 재작업을 했다. 이 그림은 흐릿하고 모호해 보이지만, 모네는 의도적인 기술적 결정을 내렸다. 예를 들어, 한때 뚜렷했던 수평선을 강하게 혼합된 붓질로 흐리게 하여 바깥쪽으로 퍼져 나가면서 점점 느슨해지게 했다. 모네는 거의 정사각형인 캔버스를 맞춤 주문했으며, 이는 장면의 혼란스러운 성격에 기여한다. 이 장면의 절반은 물에 비친 모습이다. 이러한 기법을 통해 모네는 빛과 안개가 덧없음을 포착하고자 했으며, 이는 그의 경력 전반에 걸쳐 추구한 주제이다.'
WHERE id = 'bf57b1a6-a747-4112-bf42-dccc1b78fb9c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: After the Hurricane, Bahamas
UPDATE public.artworks
SET historical_context_ko = '미국의 수채화 대가로 존경받는 윈즐로 호머는 37세의 성숙한 나이에야 비로소 이 매체로 작업하기 시작했다. 수채화가로서 호머는 그가 방문한 다양한 장소에 맞춰 자신의 작업 방식을 조정했다. 그는 열대 지역에서 바하마, 버뮤다, 쿠바, 플로리다의 여러 장소를 여행했다. 각 새로운 환경에서 자생적인 화가는 유연한 매체를 새로운 방향으로 발전시켰으며, 색채와 빛에 대한 점점 더 정교한 이해를 새로운 대기 조건에 적용했다. 이 매력적인 수채화는 1898-99년 겨울 호머의 두 번째 바하마 여행 중에 그려졌다. 해변에 밀려온 불행한 남자를 묘사하며, 그의 부서진 배의 조각들로 둘러싸인 모습은 이 지역의 빠르고 위험한 날씨 변화에 대한 화가의 매력을 보여준다. 여기서 햇빛은 점점 얇아지는 폭풍 구름 사이로 비친다. 호머는 모래 위에 던져진 해초를 위해 두껍게 적용된 불투명한 빨강과 노랑 색소를 사용하여, 후퇴하는 파도를 표현하기 위해 사용한 얇은 물감과 유동적인 붓질과 대조를 이룬다.'
WHERE id = 'bfd8df9d-d74e-4466-8277-4ad78aab3985'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 그랑자트 섬의 일요일 오후
UPDATE public.artworks
SET short_description_ko = '조르주 쇠라는 그의 가장 크고 잘 알려진 작품인 <그랑자트 섬의 일요일 오후>에서 파리 시민들이 세느 강의 그랑자트 공원에서 산책하고, 쉬고, 배를 타고, 낚시를 하는 다양한 여가 활동을 즐기는 모습을 묘사했습니다. 그는 광학 및 색채 이론에서 영감을 받은 점묘법이라는 혁신적인 기법을 사용하여, 관람객이 하나의 색조로 인식하게 되는 다양한 색상의 작은 점들을 적용했습니다.'
WHERE id = 'c7cf0daf-4aca-46ad-a119-2eac58ccf8ef'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 그랑자트 섬의 일요일 오후
UPDATE public.artworks
SET historical_context_ko = '영화 <페리스의 하루>에서 페리스의 가장 친한 친구인 카메론 프라이가 시카고 미술관에서 이 거의 3미터에 달하는 그림을 집중적으로 연구하는 장면이 있습니다. 세느 강가에서 모든 연령과 사회 계층의 사람들이 등장하는 <그랑자트 섬의 일요일 오후>는 1924년 미술관에 도착한 이후로 관람객들을 매료시켜 왔습니다. 카메론처럼 그림에 가까이 다가가면, 인물과 형태가 점과 대조색의 선으로 분해되어 쇠라의 점묘법 기법의 특징을 드러냅니다. 쇠라는 이 장엄하게 구성된 장면을 위해 풍경과 인물의 매개변수를 설정한 여러 개의 큰 캔버스와 많은 작은 스케치를 그렸습니다. 작업 시작 후 2년이 지나 쇠라는 일부 인물의 실루엣을 강조하고 다른 인물들을 추가했습니다. 목줄에 매인 원숭이와 같은 일부 인물은 최종 구성에 필수적인 것처럼 보이지만, 가장 먼 거리에서 신문을 들고 있는 남자와 같은 다른 인물은 거의 눈에 띄지 않습니다. 그러나 예술가에게는 모든 결정이 현대 생활을 고전 그리스의 프리즈에 해당하는 그림으로 만들기 위한 목표에 필수적이었습니다.'
WHERE id = 'c7cf0daf-4aca-46ad-a119-2eac58ccf8ef'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Netting the Fish
UPDATE public.artworks
SET historical_context_ko = '열렬한 낚시꾼이자 스포츠맨인 호머는 그의 작품에서 낚시와 사냥 장면을 자주 묘사했습니다. 이러한 주제를 탐구한 그의 많은 수채화는 아디론댁 산맥으로의 빈번한 여행 중에 그려졌습니다. <물고기 잡기>는 신사 스포츠맨에 초점을 맞춘 점에서 독특합니다. 젊고 잘 다듬어진 모습의 이 수채화 속 낚시꾼은 호머의 다른 아디론댁 작품에 등장하는 소박한 가이드들과 대조를 이룹니다. 호머의 유동적인 붓놀림은 물의 매끄러운 표면을 묘사하고, 배경의 물감은 멀리 보이는 나무가 우거진 해안을 연상시킵니다. <물고기 잡기>는 호머의 몇 안 되는 그리자유(단색) 수채화 중 하나로, 에칭 <플라이 피싱, 사라낙 호수>를 위한 값의 연구로 그려졌습니다.'
WHERE id = 'c80ad54d-3199-4f41-acd1-daba8488e31a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 레스타크에서 본 마르세유 만
UPDATE public.artworks
SET historical_context_ko = '폴 세잔은 친구이자 스승인 카미유 피사로에게 보낸 편지에서 레스타크에서의 바다 전망을 간단한 형태와 색깔로 된 카드에 비유했습니다. 그는 풍경의 구성과 색상에 매료되었습니다. 이 그림은 1880년대 동안 세잔이 그린 12개 이상의 그러한 경치 중 하나입니다. 세잔은 캔버스를 네 개의 구역—건축, 물, 산, 하늘—으로 나누었습니다. 이러한 네 가지 요소는 인상파 화가들의 작품에서 반복적으로 나타나지만, 세잔의 작품은 동료 화가들과 매우 다릅니다. 그들의 주요 목적이 빛의 일시적인 효과를 기록하는 것이었다면, 세잔은 그가 그린 경치의 기본 구조와 구성을 탐구했습니다. 강렬하고 대조적인 색상으로 정의된 형태로 캔버스를 채우고 수평, 수직, 대각선의 복잡한 격자 무늬를 만들어, 전통적으로 구조화된 풍경화에 회귀하면서도 입체파의 혁신을 예고하는 매우 밀집되고 역동적인 물, 하늘, 땅, 마을의 패턴을 창조했습니다. 블록 같은 붓놀림을 사용하여 공간을 구축한 세잔은 2차원과 3차원 모두처럼 보이는 구성을 만들어냈습니다. 그의 형태는 단단히 고정되어 있지 않고 계속해서 접촉하고 이동하는 것처럼 보이며, 이는 구성의 볼륨과 공간감을 강화하고 생동감을 불어넣습니다.'
WHERE id = 'c88a0192-269a-46f0-9f78-5e00f736c685'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: North Woods Club, Adirondacks (The Interrupted Tete-a-Tete)
UPDATE public.artworks
SET historical_context_ko = '호머는 수많은 수채화에서 아디론댁 지역의 사슴 사냥 관행에 대한 논란의 측면을 탐구했지만, 자신의 의견을 노골적으로 표현하지는 않았습니다. <노스 우즈 클럽, 아디론댁 (중단된 대화)>에서 사냥은 암시적으로만 나타납니다. 호머는 산속 초원의 가장자리에 있는 두 마리 흰꼬리 사슴, 암사슴과 수사슴을 그렸습니다. 그는 사슴이 다른 존재를 인식하는 정확한 순간을 선택했으며, 그 존재의 정체는 관람객의 상상에 맡겨졌습니다. 그는 차가운 보라색과 파란색 산과 함께 노란색-녹색 꽃이 만발한 초원을 대조시켜 매혹적인 여름 경관을 창조했습니다. 그러나 호머는 그의 동시대인들에게 분명했을 덜 유익한 이야기를 암시했습니다. 두 그루의 키 큰 화이트 파인이 경치를 배경으로 실루엣을 이루며 두 마리 사슴을 반영하고 있습니다. 이 시기에 화이트 파인은 위험하게 과도하게 수확되었으며, 아디론댁에서의 그 수가 줄어드는 것에 대한 우려는 사슴의 과도한 사냥에 대한 우려와 평행을 이룹니다. 호머는 수채화를 추가하기 전에 연필로 소나무와 사슴을 신중하게 그려 두 위협받는 종의 독특한 특성이 명확하게 식별될 수 있도록 했습니다.'
WHERE id = 'ca730e2d-b305-48c6-a665-1e0ae6d7c0f4'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 헤라클레스와 레르네의 히드라
UPDATE public.artworks
SET historical_context_ko = '가족을 죽인 죄를 속죄하기 위해, 고대 그리스의 신화적 영웅 헤라클레스는 열두 가지의 어려운 과업을 수행해야 했다. 그의 두 번째 과업은 여러 개의 뱀 같은 머리를 가진 수중 괴물인 레르네의 히드라를 처치하는 것이었다. 귀스타브 모로는 1876년 파리 살롱에서 전시된 이 작품에서 그들의 만남을 묘사하며, 기괴한 것에 대한 그의 취향을 드러냈다. 헤라클레스는 갈색 물감으로 표현된 원시적인 진흙으로 뒤덮인 늪 같은 풍경 속에서 히드라와 맞서고 있으며, 이전 희생자들의 파편화되고 부패한 시체들이 흩어져 있다. 차분하고 젊은 헤라클레스는 학살의 한가운데에서 무기를 들고 서 있으며, 나중에 묻을 히드라의 일곱 번째 ''불사의'' 머리를 베어낼 준비를 하고 있다.

폭력적인 주제에도 불구하고, 이 그림은 섬뜩할 정도로 고요하고 거의 얼어붙은 듯 보인다. 이 신비로운 특성을 강화하는 것은 모로의 제안적이고 화려한 필치와 집착적인 세부 묘사를 결합하는 능력이다. 그의 정밀한 드래프트와 비현실적인 색조는 그의 힘든 작업의 결과물이다. 그는 구성의 모든 세부 사항에 대해 수많은 예비 연구를 수행했으며, 파리 동물원에서 살아있는 뱀을 스케치하기도 했다.

모로는 이 신화적 그림이 현대 정치적 우려를 표현하기 위한 것이라고 생각했을지도 모른다. 그는 1870-71년 프러시아의 손에 프랑스가 군사적으로 패배한 것에 깊은 영향을 받았다. 헤라클레스는 문자 그대로 프랑스를 의인화할 수 있으며, 히드라는 프러시아를 나타낼 수 있다. 이것이 작가의 의도였는지는 알 수 없지만, 이 기념비적인 작품은 선과 악의 힘 간의 도덕적 전투를 강렬하고 힘 있게 묘사하며, 역사, 신화, 신비주의, 기괴한 것에 대한 매력을 결합하고 있다.'
WHERE id = 'cad899a4-4eeb-4406-8faf-fe872dd38a98'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Drinkers
UPDATE public.artworks
SET short_description_ko = '생 레미에서 정신병원에 수용되어 있는 동안, 반 고흐는 그가 존경하는 예술가들의 작품을 자주 모사했으며, 이는 그가 독창적인 구성을 만들어야 하는 부담에서 벗어나 해석에 집중할 수 있게 해주었다. 오노레 도미에의 목판화 ''음주자의 생리학''에 대한 그의 생동감 넘치는 해석에서는 남자들이 마치 영적 갈증을 해소하려는 듯 진지하게 술을 마시는 모습에서 진정한 비애와 절망이 느껴진다.'
WHERE id = 'cd3607a1-2ae5-4adf-b29f-940afd04690a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Drinkers
UPDATE public.artworks
SET historical_context_ko = '빈센트 반 고흐는 아를 근처의 작은 마을 생 폴 정신병원에 있는 동안, 그가 존경하는 예술가들의 작품을 여러 차례 복사했으며, 이는 그가 독창적인 구성을 만들어야 하는 부담에서 벗어나 해석에 집중할 수 있게 해주었다. 이 이미지를 위해 반 고흐는 오노레 도미에의 ''음주자들''에서 목판화를 복사했으며, 이는 인간의 네 가지 연대를 풍자한 작품이다. 과장된 인물 유형은 도미에의 특유의 유머를 포착하고 알코올 중독의 끔찍함에 대한 슬픈 메시지를 전달한다. 녹색의 팔레트는 악명 높은 알코올 음료인 압생트를 암시할 수 있다.

이 작품은 윈터보탐 컬렉션의 35점 중 하나이다. 컬렉션에 대해 더 알아보려면 여기를 클릭하세요.'
WHERE id = 'cd3607a1-2ae5-4adf-b29f-940afd04690a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Violet and Silver—The Deep Sea
UPDATE public.artworks
SET historical_context_ko = '제임스 애벗 맥닐 휘슬러는 훨씬 작은 규모의 해양 풍경을 그린 지 몇 년 후, 프랑스 브리타니 근처의 물에서 더운 여름날을 포착하기 위해 대형 캔버스로 잠시 돌아왔다. 예술가는 아마도 해안에서 보트에 탑승한 상태에서 이 해양 풍경을 그렸을 것이며, 이는 구성 전반에 걸쳐 보이는 비정상적으로 넓은 물감 처리와 두꺼운 색소의 터치로 설명될 수 있다. 특히 구름과 부드럽게 일렁이는 파도에서 그러하다. 여기서 휘슬러는 끊임없이 변화하는 바다가 제공하는 색상의 무수한 관계에 대한 그의 지속적인 열정을 보여주었다.'
WHERE id = 'ce0c5e52-6afb-4628-9a34-37841b5ce023'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Vase of Tulips
UPDATE public.artworks
SET short_description_ko = '폴 세잔의 작품답게, 이 그림은 신중하게 고려되었으며 구성이 힘겹게 완성되었다. 왼쪽 하단에 있는 최소 세 개의 다른 과일의 흔적은 세잔이 배열을 완성하기 위해 고군분투했음을 증명한다. 최종 버전에서도 물체들 간의 긴장된 공간적 관계가 남아 있으며, 이들은 테이블 위에 고정되어 있는 것처럼 보이지 않고 오히려 그림 평면에서 떠 있는 듯하다.'
WHERE id = 'ce5f6cf8-9222-42da-b97a-66d442fa274d'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Vase of Tulips
UPDATE public.artworks
SET historical_context_ko = '이 정물화에서 꽃과 과일이 놓인 테이블은 폴 세잔의 다른 여러 작품에도 등장하지만, 학자들은 이 가구가 세잔의 어느 거주지에 있었는지에 대해 의견이 일치하지 않는다. 세잔의 작품에서 흔히 볼 수 있는 것처럼, 이 그림은 신중하게 구성되었고, 그 구성을 완성하기 위해 많은 노력이 필요했다. 왼쪽 하단과 꽃병 근처에 있는 최소 세 개의 과일(아마도 오렌지)의 흔적은 작가가 배치를 성공적으로 만들기 위해 고군분투하면서 변화하는 의견을 증명한다. 최종 버전에서도 물체들 간의 긴장된 공간적 관계가 남아 있으며, 이들은 테이블 위에 고정되어 있는 것이 아니라 그림 평면에서 떠 있는 것처럼 보인다.'
WHERE id = 'ce5f6cf8-9222-42da-b97a-66d442fa274d'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Henri Degas and His Niece Lucie Degas (The Artist's Uncle and Cousin)
UPDATE public.artworks
SET short_description_ko = '인상파 그룹에서 가장 섬세한 초상화 화가인 에드가 드가는 1970년대 중반에 이 이중 초상화를 그렸다. 이 작품은 그의 고아인 사촌 루시와 그녀의 삼촌 앙리의 모습을 담고 있으며, 루시는 최근에 삼촌의 보호 아래 놓이게 되었다. 두 사람은 새로운 관계의 상황을 조심스럽게 받아들이고 있다. 자신의 아버지를 최근에 잃은 드가는 주제에 대해 인식과 민감성을 가지고 접근했다.'
WHERE id = 'd25601b3-a6be-46b5-b3ad-ab221366a5a4'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Henri Degas and His Niece Lucie Degas (The Artist's Uncle and Cousin)
UPDATE public.artworks
SET historical_context_ko = '에드가 드가는 거의 위임을 받아들이지 않았다. 그의 초상화 주제는 대개 가까운 친구와 가족 구성원들로, 특히 그가 자주 방문했던 피렌체와 나폴리의 이탈리아 쪽 가족들이다. 그는 아마도 1875년 나폴리에서의 4개월 체류 동안 이 이중 초상화를 그렸을 것이다. 이 작품은 그의 고아인 사촌 루시와 그녀의 삼촌 앙리의 모습을 담고 있으며, 루시는 최근에 삼촌의 보호 아래 놓이게 되었다. 이 그림에서 드가는 나이 차이가 많은 두 사람이 새로운 관계의 상황을 조심스럽게 받아들이고 있는 모습을 보여주었다. 최근에 자신의 아버지를 잃은 드가는 이러한 주제에 대해 솔직하고 민감하게 접근했다. 얇은 물감과 해결되지 않은 세부 사항들은 이 작품이 결코 완성되지 않았음을 암시한다. 그럼에도 불구하고 배경의 간결한 처리 방식은 인물의 머리와 상체를 효과적으로 강조한다. 드가는 두 인물의 머리 기울임과 검은 애도복을 통해 그들의 연결을 표현했다. 동시에 배경의 프랑스 문 가장자리와 앙리의 의자 뒷면은 인물들을 캔버스의 별도 구역으로 나누어 그들의 심리적 불편함을 미묘하게 암시한다. 친밀하면서도 거리감이 느껴지고, 격식이 있으면서도 경계가 있는 이 초상화는 두 인물 간의 가족 유대의 연약함과 필요성을 표현하고 있으며, 이는 종이로 가득한 테이블의 반대편에서 그들을 그린 세 번째 친척과의 관계에도 해당된다.'
WHERE id = 'd25601b3-a6be-46b5-b3ad-ab221366a5a4'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 런던 국회의사당
UPDATE public.artworks
SET short_description_ko = '모네는 세인트 토마스 병원의 테라스에서 오후와 석양에 런던 국회의사당을 그렸다. 이 시점은 1834년 구 국회의사당 복합체의 대부분을 파괴한 화재에 대한 비전적인 그림을 그린 영국 화가 J. M. W. 터너의 시점과 가깝다. 그러나 모네는 황혼과 안개의 시에 대한 반응에서, 실제로는 템스 강의 더 최근 화가인 제임스 애벗 맥닐 휘슬러의 작업에서 영감을 받았다.'
WHERE id = 'd38f4e5c-ce7a-4b95-b33f-a9b4fbce1505'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 런던 국회의사당
UPDATE public.artworks
SET historical_context_ko = '클로드 모네는 런던에서의 작업 중 세인트 토마스 병원의 테라스에서 늦은 오후와 석양에 런던 국회의사당을 그렸다. 이 시점은 1834년 구 국회의사당 복합체의 대부분을 파괴한 화재에 대한 비전적인 그림을 그린 영국 화가 J. M. W. 터너의 시점과 가깝다. 그러나 모네는 황혼과 안개의 시에 대한 반응에서, 실제로는 템스 강의 더 최근 화가인 미국의 제임스 애벗 맥닐 휘슬러의 작업에서 영감을 받았다.'
WHERE id = 'd38f4e5c-ce7a-4b95-b33f-a9b4fbce1505'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Trees (study for La Grande Jatte)
UPDATE public.artworks
SET historical_context_ko = '나무는 조르주 쇠라가 그의 걸작인 <일요일, 라 그랑드 자트>를 위해 만든 40개의 연구 중 하나입니다. 이 연구를 통해 작가는 구성의 개별 요소를 다듬어 조화로운 전체를 형성하도록 했습니다. 여기서 그는 강둑 근처의 나무에 집중하여, 콘테 크레용의 풍부한 색조와 거친 종이 표면을 사용하여 그의 그림의 외관을 근사했습니다. 최종 그림에서는 전경의 나무와 강 위로 기울어진 나무를 결합하여 구성을 물쪽으로 향하게 했습니다.'
WHERE id = 'd805f839-f6e6-4c24-916f-2b63910fba1f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Waterloo Bridge, Gray Weather
UPDATE public.artworks
SET short_description_ko = '안개가 없었다면, 클로드 모네는 한때 "런던은 아름다운 도시가 아닐 것이다. 안개가 그에게 장대한 넓이를 준다."라고 언급했습니다. 그는 런던 시리즈 작업을 하면서 매일 아침 일찍 일어나 워털루 다리를 그렸고, 정오에는 차링 크로스 다리로 이동했습니다. 그는 사보이 호텔 5층 창문에서 두 가지 주제를 관찰했습니다.'
WHERE id = 'd9bb7ad4-0a1e-4a2d-b6fd-f338914931ef'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Waterloo Bridge, Gray Weather
UPDATE public.artworks
SET historical_context_ko = '클로드 모네는 한때 "런던은 아름다운 도시가 아닐 것이다. 안개가 그에게 장대한 넓이를 준다."라고 언급했습니다. 그는 런던 시리즈 작업을 하면서 매일 아침 일찍 일어나 워털루 다리를 그렸고, 정오에는 차링 크로스 다리로 이동했습니다. 그는 사보이 호텔 5층 창문에서 두 가지 주제를 관찰했습니다. 시카고 미술관의 두 개의 워털루 다리 그림은 1900년과 1903년으로 날짜가 적혀 있지만, 두 작품 모두 1900년에 시작되었고 모네가 완성되었다고 느낄 때만 날짜가 적혀졌을 가능성이 큽니다. 그는 모든 런던 그림을 지베르니의 작업실에서 작업했으며, 작품이 전체적으로 만족스러워질 때까지 어떤 작품도 그의 딜러에게 보내지 않았습니다.'
WHERE id = 'd9bb7ad4-0a1e-4a2d-b6fd-f338914931ef'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Study for Paris Street; Rainy Day
UPDATE public.artworks
SET historical_context_ko = '이 준비 드로잉은 현장에서 자유롭게 스케치된 것으로 보이며, 스튜디오에서 직선자와 컴퍼스를 사용하여 원근법 선을 정리했습니다.'
WHERE id = 'db3e06c9-c6ae-4f2a-83f6-634b190f582a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Star
UPDATE public.artworks
SET historical_context_ko = '에드가 드가의 파스텔에 나타난 프리마 발레리나는 스페인 무용수 로시타 마우리로 확인되었습니다. 그녀는 카탈로니아에서 파리로 이주하여 1870년대 후반 파리 오페라에서 명성을 얻었습니다.'
WHERE id = 'dc973abc-460a-4c87-ad0d-de7bcd1d1974'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Apostle Jean Journet
UPDATE public.artworks
SET historical_context_ko = '장 자르네는 19세기 세속적인 복음 전도자로, 프랑스와 벨기에 전역을 여행하며 사회적 조화를 추구하는 유토피아적 사회주의의 한 형태인 푸리에 운동을 위해 설교했습니다. 이 자르네의 초상화는 독자가 도덕적 변화를 촉구하는 노래로 부르도록 의도된 구절들로 둘러싸여 있습니다. 쿠르베는 이미지와 결합된 이러한 텍스트 형식을 사용하여 운동과 그 대중적 뿌리에 대한 연대를 나타냅니다.'
WHERE id = 'df375685-ab5a-4cdc-9afa-6e152c5fa6db'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: 파리의 거리, 비 오는 날
UPDATE public.artworks
SET short_description_ko = '귀스타브 카유보트의 걸작으로 여겨지는 이 바쁜 교차로의 모습은 빠르게 변화하는 파리의 일상적인 순간과 새로운 모든 것을 포착하고 있습니다. 옷은 최신 유행입니다. 접이식 우산이 막 발명되었습니다. 수십 년에 걸친 개조 작업이 파리의 중세 거리를 여기 보이는 웅장한 대로로 변모시켰습니다. 이 그림은 당신이 걸어 들어가고 싶어지는 작품입니다.'
WHERE id = 'df837ab5-77ff-4c30-982f-b8e6b9a85c8a'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: 파리의 거리, 비 오는 날
UPDATE public.artworks
SET historical_context_ko = '이 기념비적인 그림은 귀스타브 카유보트의 가장 크고 야심찬 작품으로, 1964년 시카고 미술관이 소장한 이후로 관람객들에게 인기 있는 작품이 되었습니다. 이는 작가의 인상파 운동에 대한 기여가 널리 인정받기 훨씬 이전의 일입니다. 카유보트는 자신의 집에서 가까운 바쁜 파리의 교차로를 포착했습니다. 사실, 그의 파리 그림은 그의 익숙한 동네를 넘어서는 지역을 거의 묘사하지 않습니다. 카유보트는 현대 도시 생활을 주제로 인상파와의 친밀감을 보여주었지만, 이러한 환경을 보다 사실적인 기법으로 접근했습니다. 장면의 극적인 크롭은 새롭게 대중화된 사진 매체에서 영감을 받았을 수 있습니다. 두 중앙 인물은 프레임 밖의 무언가에 주목하며 관람객에게 곧바로 걸어오는 것처럼 보입니다. 당시 예술가들은 사람의 움직임을 묘사하려고 시도하지 않았습니다. 카유보트는 배경 인물들을 신중하게 배치하여 분주한 도시 거리의 느낌을 불러일으켰습니다. 인상파와 함께 전시를 시작했을 때, 카유보트는 장면의 분위기를 묘사하는 데도 집중했습니다. 여기서 그는 날씨를 나타내기 위해 비를 명시적으로 그리는 대신, 새롭게 사용 가능한 접이식 우산과 젖은 자갈에 비치는 미세한 반사를 통해 이를 암시합니다.'
WHERE id = 'df837ab5-77ff-4c30-982f-b8e6b9a85c8a'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Calf's Head and Ox Tongue
UPDATE public.artworks
SET short_description_ko = '카유보트는 파리의 가족 집 아래에 있는 정육점에서 영감을 받아 이 잔인한 동물 부위의 장면을 그렸을 수 있습니다. 이 그림은 시각적으로 불쾌한 물체들로 관람객을 맞이하지만, 매우 장식적인 파스텔 색상과 부드러운 붓질로 표현되었습니다.'
WHERE id = 'dff4c5b9-a1db-4309-9756-a034a02b4b25'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Calf's Head and Ox Tongue
UPDATE public.artworks
SET historical_context_ko = '귀스타브 카유보트는 파리의 가족 집 아래에 있는 정육점에서 영감을 받아 이 잔인한 동물 부위의 장면을 그렸을 수 있습니다. ''송아지 머리와 소 혀''는 관람객에게 시각적으로 불쾌한 물체들을 제시하지만, 매우 장식적인 파스텔 색상과 부드러운 붓질로 표현되었습니다. 이러한 정물화는 카유보트의 가장 독창적인 구성 중 하나이며, 그의 동시대인인 클로드 모네와 오귀스트 르누아르의 매력적이고 상업적으로 성공적인 정물화와 대조를 이룹니다.'
WHERE id = 'dff4c5b9-a1db-4309-9756-a034a02b4b25'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Croquet Scene
UPDATE public.artworks
SET short_description_ko = '미국의 대표적인 화가 중 한 명인 윈즐로 호머는 일러스트레이터로 경력을 시작했습니다. 1860년대 후반, 그는 유화로 전환하여 햇빛에 비친 인물들을 묘사했습니다. 이 초기 작품들은 상류층의 여가 활동을 담고 있으며, 이 경우에는 최근 영국 제도에서 미국으로 도입된 인기 스포츠인 크로켓을 하는 남녀를 그렸습니다.'
WHERE id = 'e0be2cc3-6fa6-4ba9-ad28-b0e957abcd47'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Croquet Scene
UPDATE public.artworks
SET historical_context_ko = '미국의 대표적인 화가 중 한 명인 윈즐로 호머는 남북 전쟁 중 일러스트레이터로 경력을 시작했습니다. 1860년대 후반, 그는 뛰어난 관찰력과 기술을 바탕으로 유화로 전환하여 야외에서 햇빛에 비친 인물들을 묘사했습니다. 이 초기 작품들은 종종 시리즈로 제작되었으며, 상류층의 여가 활동을 담고 있습니다. 이 경우에는 남녀가 최근 영국 제도에서 미국으로 도입된 인기 스포츠인 크로켓에서 서로 경쟁하는 장면을 그렸습니다. ''크로켓 장면''은 호머가 이 주제로 완성한 다섯 점의 작품 중 하나로, ''그랜드 라운드''의 진행 상황이 상당히 진전된 것으로 보입니다. 쭈그리고 앉은 남성 인물은 빨간 드레스를 입은 여성의 공을 위치시키고 있으며, 그녀는 아마도 왼쪽 전경에 있는 여성의 공을 크로켓하려고 하고 있습니다. 그녀는 밝은 오후 햇빛을 피하기 위해 눈을 가리고 있습니다. 대담한 패턴, 강한 윤곽선, 그리고 빛의 효과가 두드러진 이 작품은 바람이 부는 여름 오후의 정수를 잘 나타냅니다.'
WHERE id = 'e0be2cc3-6fa6-4ba9-ad28-b0e957abcd47'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Sketchbook
UPDATE public.artworks
SET historical_context_ko = '1881년 귀스타브 카유보트는 형 마르티알과 함께 파리 외곽의 농촌 마을인 아르장퇴유 근처에 집을 구입했으며, 이로 인해 그의 예술적 생산성이 현저히 감소했습니다. 카유보트의 ''잃어버린 세월''은 이 스케치북의 사용과 일치합니다. 이 책의 그림 주제—파노라마 뷰, 초상화, 친밀한 정원 장면, 나무와 건축의 세부 사항, 그리고 다른 작품의 복사본—는 카유보트가 이전의 도시 파리 사람들에 대한 묘사에서 벗어나는 변화를 반영합니다. 이들은 이후 작품을 위한 연구가 아니며, 대신 이 스케치북은 카유보트가 수채화와 야외 드로잉의 사용을 개발하는 데 집중한 실험적인 성격을 띱니다.'
WHERE id = 'e189d60f-d079-459d-aeff-cb41904ad6e9'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Friar Pedro Shoots El Maragato as His Horse Runs Off
UPDATE public.artworks
SET short_description_ko = '프란시스코 데 고야는 스페인 생활의 풍자적이고 대중적인 측면을 탐구했습니다. 이 작품은 악명 높은 범죄자 엘 마라가토에 관한 시리즈 중 하나로, 그의 체포 장면을 담고 있습니다. 그는 감옥에서 탈출한 후 두 달 동안 음식, 총기, 돈을 훔치다가 프라이어 페드로 데 살디비아와 다른 사람들을 인질로 잡으려 했습니다. 그러나 프라이어는 강도를 능가하여 그의 총을 빼앗고 허벅지를 쏘았습니다.'
WHERE id = 'e3691e9d-52f0-4479-8e2f-c8e1310a615d'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Friar Pedro Shoots El Maragato as His Horse Runs Off
UPDATE public.artworks
SET historical_context_ko = '1806년 여름, 스페인에서 감옥에서 탈출한 악명 높은 강도 엘 마라가토는 한 가족을 집에서 붙잡고 인질로 삼았습니다. 가족 중에는 구걸을 하러 집에 들른 평신도 프란치스코 형제 페드로 데 살디비아가 있었습니다. 겸손한 수도사는 그의 포로에게 반격하여 엘 마라가토의 소총을 빼앗고 허벅지를 쏘아 그가 말에서 다른 총을 잡기 전에 제압했습니다. 이 영웅적인 프라이어의 이야기는 신문과 팸플릿뿐만 아니라 발라드와 판화를 통해 스페인 전역에 퍼졌습니다. 당시 프란시스코 고야는 스페인 왕의 수석 화가였지만, 그는 현재의 사건을 포함한 인간 경험의 범위에 관심이 있었고, 살디비아와 엘 마라가토의 이야기는 그의 상상력을 사로잡았습니다. 이 작은 생동감 있는 그림은 시카고 미술관에 있는 여섯 점의 시리즈 중 하나로, 현대의 만화처럼 이야기를 극적으로 묘사합니다. 여기서 클라이맥스 장면은 강도의 비참하고 유머러스한 몰락을 보여줍니다. 모든 패널에서 고야의 넓고 빠른 붓질은 불필요한 세부 사항을 생략하고 순간의 본질적인 드라마를 강조합니다. 이 서사적 시리즈는 고야의 많은 회화 작품을 구성하는 왕족과 귀족의 초상화와 뚜렷한 대조를 이룹니다. 그의 다른 소형 작품들도 전통적인 여가 활동, 미신, 일상 생활의 장면을 다루며, 종종 어두운 유머가 가미된 대중적 사실주의를 보여줍니다. 고야는 엘 마라가토 시리즈를 위탁받은 것이 아니라 자신의 즐거움을 위해 창작했을 가능성이 있으며, 이들은 1812년 목록에서도 그의 소유물로 남아 있었습니다.'
WHERE id = 'e3691e9d-52f0-4479-8e2f-c8e1310a615d'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Self-Portrait with a Hat
UPDATE public.artworks
SET historical_context_ko = '귀스타브 카유보트는 파리의 중산층 가정에서 태어나 인상파로 알려진 젊은 예술가들의 혁신에 매료되었습니다. 그는 1876년 4월 두 번째 전시회에서 공식적으로 이 그룹에 합류하였고, 1877년 전시회를 조직하여 그의 걸작인 ''파리의 거리, 비 오는 날''을 선보였습니다.'
WHERE id = 'e47e0d3c-f072-4ff4-a12f-f049ac079e78'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Place du Havre, Paris
UPDATE public.artworks
SET historical_context_ko = '조르주 쇠라가 발전시킨 네오인상파 스타일로 실험한 후, 카미유 피사로는 이전 인상파 작품에서 사용했던 느슨하고 다방향의 붓질로 돌아왔습니다. 그는 1890년대에 동료들이 거의 포기한 인상파 주제인 현대 도시를 다시 다루었습니다. 이 분주한 장면은 1893년 초 몇 주간 머물렀던 파리의 오텔 가르니에 창문에서 바라본 풍경으로, 교통과 보행자의 소음과 움직임으로 가득 차 있습니다. 캔버스 왼쪽 가장자리에 있는 건물은 생라자르 역입니다.'
WHERE id = 'ea65e6ed-6aeb-439b-ac27-75b503472c25'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Saint Francis Kneeling in Meditation
UPDATE public.artworks
SET short_description_ko = '성 프란시스는 그의 성인성과 관련된 상징들로 둘러싸여 나타납니다. 예를 들어, 책은 그의 헌신적인 연구를 나타내고, 해골은 죽음의 불가피성을 상기시킵니다. 이 그림은 관람객이 성인이 십자가에 못 박힌 예수의 조각상 앞에서 기도하는 것과 같은 방식으로 성 프란시스를 묵상하도록 유도합니다.'
WHERE id = 'ebcb9a51-87b2-4c0a-9e22-a58468405bab'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Saint Francis Kneeling in Meditation
UPDATE public.artworks
SET historical_context_ko = '성 프란시스는 그의 성인성과 관련된 상징들로 둘러싸여 나타납니다. 예를 들어, 책은 그의 헌신적인 연구를 나타내고, 해골은 죽음의 불가피성을 상기시킵니다. 이 그림은 관람객이 성인이 그리스도의 조각상 앞에서 기도하는 것과 같은 방식으로 성 프란시스를 묵상하도록 유도합니다. 엘 그레코의 이 구성의 다른 버전이 적어도 12개 존재하며, 이는 그가 경력을 쌓은 스페인 톨레도의 프란시스의 엄청난 인기를 증명합니다.'
WHERE id = 'ebcb9a51-87b2-4c0a-9e22-a58468405bab'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Self-Portrait
UPDATE public.artworks
SET historical_context_ko = '상대적으로 젊은 예술가의 작품으로 놀라운 세련미를 지닌 이 에칭은 분명히 렘브란트의 초기 그래픽 자화상에서 영감을 받았습니다. 드가는 바르크 양식의 거장으로부터 설득력 있는 존재가 드러나는 분위기를 창조하는 능력을 배웠습니다. 이 탐구적인 자기 평가 작업은 예술가가 겨우 스물세 살 때 이루어졌습니다. 드가의 시선의 성숙함은 그의 기법의 세련됨과 일치합니다. 그는 이 에칭을 개인화된 풍부한 판화로 인쇄하여 그의 후속 모노타입 작업을 예고합니다.'
WHERE id = 'eca6ef0e-3870-4b98-9563-0fa47d08d491'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Grey and Silver: Old Battersea Reach
UPDATE public.artworks
SET short_description_ko = '제임스 애벗 맥닐 휘슬러는 그의 경력 전반에 걸쳐 해양 주제를 그렸습니다. 이 작품에서는 런던의 템스 강의 산업적 특성에 초점을 맞추었습니다. 배와 바지선, 일하는 남자들, 연기가 나는 굴뚝이 그려져 있습니다. 주제의 사실성에도 불구하고, 휘슬러는 능숙한 붓놀림과 갈색과 회색의 미묘한 팔레트를 사용하여 구성을 통합하였으며, 이는 그의 후속 작품에서 섬세한 색조 조화에 대한 관심을 예고합니다.'
WHERE id = 'ee6267db-e005-432a-895d-2ac47c06b79f'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Grey and Silver: Old Battersea Reach
UPDATE public.artworks
SET historical_context_ko = '제임스 애벗 맥닐 휘슬러는 그의 경력 전반에 걸쳐 해양 장면을 그렸으며, 이 작품은 런던에 거주할 때 자주 다룬 템스 강을 묘사하고 있습니다. 여기서 그는 강의 산업적 요소인 배와 바지선, 일하는 남자들, 연기가 나는 굴뚝에 초점을 맞추었습니다. 휘슬러는 능숙한 붓놀림과 갈색과 회색의 미묘한 팔레트를 사용하여 구성을 통합하였으며, 이는 그의 후속 작품에서 섬세한 색조 조화에 대한 관심을 예고합니다. 이 작품의 대담한 사실성과 두껍게 칠해진 표면은 프랑스 화가 귀스타브 쿠르베에게서 영감을 받았으며, 휘슬러는 1850년대 중반과 1860년대 파리에서 그의 작품을 접했습니다.'
WHERE id = 'ee6267db-e005-432a-895d-2ac47c06b79f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Letter
UPDATE public.artworks
SET historical_context_ko = '메리 카사트는 1890년에 일본 색판화에 대한 의존성과 실내 인물에 대한 주제를 잘 보여주는 색상 판화 시리즈를 시작했습니다. ''편지''에서 카사트는 여성의 드레스와 벽지의 패턴, 그리고 생생한 인쇄 잉크를 사용하여 일본 예술에서 영감을 받은 공간과 형식 요소를 조작했습니다. 주제는 당시 사회적 관습이 여성의 외부 활동을 제한했기 때문에 실내의 여성에 대한 예술가의 초점을 반영합니다.'
WHERE id = 'eeeda6eb-96b3-4aef-843e-bc9ef96ca1a6'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Young Peasant Having Her Coffee
UPDATE public.artworks
SET historical_context_ko = '1880년대, 많은 원래 인상파 화가들이 독립적인 스타일을 추구하기 시작했을 때, 카미유 피사로는 그룹을 유지하기 위해 적극적으로 노력했습니다. 그는 귀스타브 카유보트와 클로드 모네에게 1882년 제7회 인상파 전시회에 참여하도록 설득하였고, 자신의 농촌 소녀 그림도 여러 점 전시했습니다. 여기서 작은 붓질은 서로 옆에 배치되거나 때때로 두꺼운 물감으로 덮여져 불규칙하게 쌓인 표면을 만들어내어 인물과 배경을 통합하고 젊은 여성의 양모 의복의 질감을 불러일으킵니다.'
WHERE id = 'ef426859-ee94-4a65-8477-67cd8af5c325'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Bordighera
UPDATE public.artworks
SET short_description_ko = '모네는 1884년에 이탈리아 리비에라의 보르디게라를 여행하면서 이 작품을 창작했습니다. 조각가 오귀스트 로댕에게 보낸 편지에서 그는 찬란한 지중해의 빛을 포착하기 위한 노력을 설명하며, "태양과 씨름하고 있다"고 말했습니다. 이 빛이 가득한 구성은 언덕 꼭대기에서 그려졌으며, 소나무의 엮인 줄기 사이로 바다가 거의 보이지 않습니다.'
WHERE id = 'f04ff558-e77b-422b-a8f8-c6806041e49e'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Bordighera
UPDATE public.artworks
SET historical_context_ko = '1884년 초, 클로드 모네는 이탈리아 리비에라에 위치한 보르디게라로 여행을 떠났습니다. 이곳은 이탈리아와 프랑스의 국경 근처에 있는 마을로, 3주간의 작업 방문이 거의 3개월로 늘어났습니다. 조각가 오귀스트 로댕에게 보낸 편지에서 모네는 지중해의 찬란한 빛을 포착하기 위한 노력을 설명하며 "태양과 격투하고 있다"고 선언했습니다. 다른 편지에서는 이 지역의 풍부한 식생 속에서 적절한 주제를 찾는 것이 불가능하다고 불평했습니다. 이 해가 내리쬐는 구성은 언덕 꼭대기에서 그려졌으며, 지역 소나무의 얽힌 줄기를 통해 바다가 거의 보이지 않습니다.'
WHERE id = 'f04ff558-e77b-422b-a8f8-c6806041e49e'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Mount Washington
UPDATE public.artworks
SET short_description_ko = '뉴햄프셔의 장엄한 화이트 마운틴은 예술가, 작가, 자연주의자들에 의해 황야로 찬양받았습니다. 그러나 1868년 윈즐로 호머가 하퍼스 위클리의 의뢰로 도착했을 때, 이 지역은 관광객, 화려한 호텔, 철도, 걷기와 승마를 위한 잘 정돈된 길로 가득 차 있었습니다. 호머는 풍경을 묘사하는 새로운 접근 방식을 취하여, 그것을 숭고한 낙원이 아닌 인간 활동을 위한 무대로 보여주었습니다.'
WHERE id = 'f07ea2fc-e844-4498-b7be-092a676c7537'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Mount Washington
UPDATE public.artworks
SET historical_context_ko = '뉴햄프셔의 화이트 마운틴은 예술가, 여행 작가, 자연주의자들에 의해 그 장엄한 황야로 찬양받았습니다. 19세기 중반, 하드슨 리버 스쿨 화가들은 거친 풍경을 즐겼지만, 1868년 윈즐로 호머가 하퍼스 위클리의 의뢰로 도착했을 때, 이 지역은 관광객과 그들이 요구하는 편안함으로 지배되고 있었습니다: 화려한 호텔, 철도, 걷기와 승마를 위한 잘 정돈된 길. 호머는 동부 풍경을 기독교적이고 민족주의적 연관성이 가득한 숭고한 낙원이 아닌 인간 활동을 위한 무대로 묘사했습니다. 이는 남북 전쟁 이후 풍경화에 대한 새로운 접근 방식이었습니다.'
WHERE id = 'f07ea2fc-e844-4498-b7be-092a676c7537'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: After the Bullfight
UPDATE public.artworks
SET short_description_ko = '메리 카사트는 전형적인 스페인 주제를 선택하여, 세비야에서의 오랜 체류 동안 전통 의상을 갖춘 투우사, 즉 토레로의 구성을 완성했습니다. 필라델피아와 파리에서 훈련한 카사트는 스페인으로 가서 이 나라의 르네상스 및 바로크 작품을 연구하고 에두아르 마네와 같은 프랑스 아방가르드 예술가들의 길을 따르기로 했습니다.'
WHERE id = 'f278fc11-eb1f-4b6e-84dc-b9e3c3af23e1'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: After the Bullfight
UPDATE public.artworks
SET historical_context_ko = '메리 카사트는 전형적인 스페인 주제를 선택하여, 세비야에서의 오랜 체류 동안 전통 의상을 갖춘 투우사, 즉 토레로의 구성을 완성했습니다. 필라델피아와 파리에서 훈련한 카사트는 스페인으로 가서 이 나라의 르네상스 및 바로크 작품을 연구하고 에두아르 마네와 같은 프랑스 아방가르드 예술가들의 길을 따르기로 했습니다. 카사트는 공연자가 링의 스펙타클과 폭력에서 멀리 떨어진 편안한 순간을 묘사하며 서사적 세부사항을 생략했습니다. 대신 현대적인 감각으로 남성 인물을 캐주얼한 자세로 집중하여, 강렬한 붓질과 풍부한 색소를 사용해 투우사의 의상을 묘사하고 그의 전형적인 용기를 암시했습니다.'
WHERE id = 'f278fc11-eb1f-4b6e-84dc-b9e3c3af23e1'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Maternal Caress
UPDATE public.artworks
SET historical_context_ko = '메리 카사트는 1890년에 1891년 파리의 영향력 있는 Galerie Durand-Ruel 전시회를 위해 의도된 10개의 색판 시리즈를 시작했습니다. 이 판화들은 그녀의 구성, 주제, 기법 선택에 대한 일본 색 목판화의 영향을 잘 보여줍니다. Maternal Caress에서 카사트는 아기를 품에 안고 있는 여성을 묘사했습니다. 그녀는 인물과 가구를 단순화된 평면 형태로 표현하여 의자와 벽지의 꽃무늬와 제한된 색상 팔레트가 두드러지게 하여 장면의 따뜻한 분위기를 조성했습니다.'
WHERE id = 'f3cc7ea2-cae0-4756-8a26-d4162dfd025c'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Snow at Louveciennes
UPDATE public.artworks
SET historical_context_ko = '카미유 피사로는 파리 서쪽의 루베시엔 마을에서 나무와 집들이 두꺼운 눈으로 덮인 모습을 담은 작은 패널에 유채 그림을 그렸습니다. 그는 차가운 겨울날의 회색 하늘과 갓 내린 눈을 표현하기 위해 흰색, 갈색, 파란색, 황갈색, 회색, 녹색의 제한된 색조 팔레트를 사용했습니다. 피사로는 야외에서 그린 작품의 신선함과 자발성을 지닌 장면을 창조했습니다. 나무들 사이로 걷고 있는 외로운 인물의 발자국만이 이 친밀하고 시적인 겨울 장면의 고요함을 깨뜨립니다.'
WHERE id = 'f8fb1c6f-c0c4-4f32-8ea3-b5d4ca7aed68'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: Peach Blossoms
UPDATE public.artworks
SET short_description_ko = '호머는 초기 경력에서 여가의 장면을 자주 묘사했으며, 이 작품에서는 복숭아 꽃을 바라보는 젊은 여성을 그렸습니다. 배경은 사라져가는 농촌 과거에 대한 향수를 반영합니다. 호머의 밝은 색조 사용은 인상주의에서 영감을 받았으며, 나무의 선형성은 일본 서예를 연상시킵니다. 비평가들은 호머의 작품에서 본질적인 미국적 특성을 자주 언급했지만, 이 그림은 그 시대의 글로벌 예술 교류를 나타냅니다.'
WHERE id = 'f9c5e1fe-150a-45e5-b24c-7bda7617044f'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: Peach Blossoms
UPDATE public.artworks
SET historical_context_ko = '윈즐로 호머는 초기 경력에서 여가의 장면을 자주 묘사했습니다. 이 그림은 복숭아 꽃이 만개한 모습을 바라보는 젊은 여성을 특징으로 하며, 이는 이른 봄과 그녀의 젊음을 나타냅니다. 호머의 작품에서 자주 반복되는 이 배경은 사라져가는 농촌 과거에 대한 향수를 반영합니다. 당시 비평가들은 이 작가의 스타일이 외국의 영향을 받지 않는다고 언급하며 본질적으로 미국적인 특성을 제안했습니다. 그러나 그의 스타일적 결정은 이 작품을 프랑스와 일본 예술과 연결시킵니다. 인상주의는 호머의 밝은 색조 사용에 영감을 주었고, 나무의 선형성에 대한 주의는 일본 서예를 연상시킵니다. 이 그림은 19세기 후반의 글로벌 예술 교류의 시각적 증거로 작용합니다.'
WHERE id = 'f9c5e1fe-150a-45e5-b24c-7bda7617044f'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: A Peasant Woman Digging in Front of Her Cottage
UPDATE public.artworks
SET short_description_ko = '빈센트 반 고흐는 1883년 헤이그에서 경험한 외로움과 가난에 이끌려 네덜란드의 부모님 집으로 돌아갔습니다. 그곳에서 그는 마을을 걸으며 본 오두막을 바탕으로 한 일련의 그림을 제작했습니다. 그는 형에게 "나는 둥지와 보금자리에 대해 느낀다—특히 그 인간의 보금자리, 그 황무지의 오두막과 그 거주자들에 대해."라고 썼습니다.'
WHERE id = 'fe49ffc7-b702-47cb-ad0c-07904a9a41f1'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: A Peasant Woman Digging in Front of Her Cottage
UPDATE public.artworks
SET historical_context_ko = '빈센트 반 고흐는 1883년 말, 헤이그에서의 외로움과 가난을 겪은 후 네덜란드 누넨에 있는 부모님의 집으로 돌아가 전적으로 그림에 몰두하게 되었습니다. 누넨에서 그는 네덜란드 초기 시절에 사용했던 갈색, 녹색, 회색의 단조로운 팔레트로 돌아갔습니다. 그는 마을을 산책하며 이 그림을 포함한 일련의 오두막을 그렸습니다. 그는 이 시리즈를 형에게 이렇게 설명했습니다: “나는 둥지와 보금자리에 대한 감정을 느낍니다—특히 그 인간의 보금자리, 그 황야의 오두막과 그 거주자들에 대해.” 반 고흐는 여성, 오두막, 그리고 배경을 같은 자연적인 색조와 느슨하고 방향성 있는 붓질의 질감으로 세심하게 표현했습니다. 그렇게 함으로써 그는 그녀가 이 장소에 속해 있음을, 그리고 이 장소가 그녀에게 속해 있음을 강조했습니다.'
WHERE id = 'fe49ffc7-b702-47cb-ad0c-07904a9a41f1'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artworks: The Crystal Palace
UPDATE public.artworks
SET short_description_ko = '카미유 피사로와 그의 가족은 1870-71년 프랑스를 떠나 런던 외곽의 로워 노우드로 이주했습니다. 인근 시덴햄에서 그는 조셉 팩스턴이 1851년 런던 하이드 파크를 위해 설계한 유리와 철로 된 크리스탈 팰리스를 그렸습니다. 여기서 피사로는 세계에서 가장 큰 건물로 여겨졌던 크리스탈 팰리스를 캔버스 왼쪽으로 배치하여, 마을의 최근에 지어진 중산층 주택을 지나가는 사람들의 장면에 동등한 공간을 주는 듯한 구성을 취했습니다.'
WHERE id = 'fe625824-346e-4f2a-8605-106a3f9adf5b'
  AND (short_description_ko IS NULL OR btrim(short_description_ko) = '');

-- artworks: The Crystal Palace
UPDATE public.artworks
SET historical_context_ko = '카미유 피사로와 그의 가족은 1870-71년 프로이센 침공과 그에 따른 시민 봉기를 피하기 위해 프랑스를 떠났습니다(이 사건은 코뮌으로 알려져 있습니다). 그들은 런던 외곽의 로워 노우드에서 이 시기를 보냈습니다. 이웃 도시인 시덴햄에서 피사로는 조셉 팩스턴이 1851년 런던 하이드 파크를 위해 설계한 유리와 철로 된 크리스탈 팰리스를 그렸습니다. 이 건물은 현대 건축으로 즉각 찬사를 받았지만, 불과 2년 후에 해체되어 시덴햄에 재조립되었습니다.(1936년에 화재로 파괴되었습니다.) 이 작은 유화에서 피사로는 세계에서 가장 큰 건물로 여겨졌던 크리스탈 팰리스를 캔버스 왼쪽으로 배치하여, 시덴햄의 최근에 지어진 중산층 주택을 지나가는 가족과 마차의 ''현대적 삶'' 장면에 동등한 공간을 주는 듯한 구성을 취했습니다.'
WHERE id = 'fe625824-346e-4f2a-8605-106a3f9adf5b'
  AND (historical_context_ko IS NULL OR btrim(historical_context_ko) = '');

-- artist_profiles: 방혜자
UPDATE public.artist_profiles
SET short_bio_ko = '프랑스-한국 예술가 (1937-2022)'
WHERE id = '73248647-d677-435a-9f34-77a41de2ce49'
  AND (short_bio_ko IS NULL OR btrim(short_bio_ko) = '');

