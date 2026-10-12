/**
 * Curated artist-level descriptors and structured biographies for the NORMAL app.
 *
 * Prefer this module over repeating text on every artwork row.
 * Do not invent biographies at runtime — omit when a profile is missing.
 *
 * CONTENT STANDARD (existing + all future batches) — see docs/curated-artist-profiles.md:
 * - life_ko (생애): ≥5 meaningful sentences, normally 5–7, ~250–500 Korean chars
 * - art_style_ko (작품 특징): ≥5 meaningful sentences, normally 5–7, ~250–500 Korean chars
 * - Cards use descriptor_ko only; detail UI uses 생애 + 작품 특징
 * - source_urls: ≥1 authoritative museum/foundation URL (Wikipedia alone is not enough)
 *
 * Tone: museum-docent Korean (-습니다). Do not store one undifferentiated giant bio
 * as the primary fields.
 */

export type CuratedArtistProfile = {
  /** Stable lookup key (usually canonical English or Hangul name). */
  key: string;
  name_ko: string;
  name: string;
  /** Extra lookup aliases beyond name_ko / name. */
  aliases?: readonly string[];
  /** Card / glance line, e.g. "한국 추상미술가 · 한국 모더니즘" */
  descriptor_ko: string;
  lifespan?: string | null;
  places_ko?: string | null;
  /**
   * 생애 — chronological, selective life context.
   * Minimum 5 meaningful sentences; normally 5–7 (~250–500 Korean characters).
   */
  life_ko: string | null;
  /**
   * 작품 특징 — art-historical (subjects, technique, style change, what to look for).
   * Minimum 5 meaningful sentences; normally 5–7 (~250–500 Korean characters).
   * Not a second biography.
   */
  art_style_ko: string | null;
  source_urls: readonly string[];
};

export const CURATED_ARTIST_PROFILES: readonly CuratedArtistProfile[] = [
  // ---------------------------------------------------------------------------
  // Korean modern / contemporary (catalog priority)
  // ---------------------------------------------------------------------------
  {
    key: "kim-whanki",
    name_ko: "김환기",
    name: "Kim Whanki",
    aliases: ["KIM Whanki", "Whanki Kim", "김 환기"],
    descriptor_ko: "한국 추상미술가 · 한국 모더니즘",
    lifespan: "1913–1974",
    places_ko: "한국 · 파리 · 뉴욕",
    life_ko:
      "전남 신안 기좌도에서 성장해 1930년대 일본에서 서양화를 수학하며 추상 실험을 모색했습니다. 귀국 후 서울을 중심으로 활동했고, 유영국·이규상 등과 신사실파를 결성하며 한국 모더니즘의 축을 이끌었습니다. 홍익대학교 등에서 교학에 관여했고, 1956년 파리로 건너 약 3년간 작업과 전시를 이어갔습니다. 1963년 상파울루 비엔날레 참가 직후 뉴욕으로 이주해 만년까지 그곳을 주요 무대로 삼았습니다. 재료와 화면 구성을 끊임없이 바꾸며 실험하다 1974년 뉴욕에서 생을 마감했습니다.",
    art_style_ko:
      "초기부터 달·산·매화·학·항아리처럼 한국의 자연과 생활 모티프를 단순화해 다루었습니다. 파리 시기에는 선과 색면을 더욱 간결하게 정리하며 푸른 색조가 화면에 두드러지기 시작했습니다. 뉴욕 정착 이후에는 점·선·면의 기본 요소를 집중적으로 탐구했고, 1970년대 전면 점화로 추상 공간을 완성해 갔습니다. 묽은 안료로 점을 반복해 번지거나 층이 쌓이는 효과를 만들거나, 점을 사각형·곡선으로 배열해 화면 전체에 리듬을 두었습니다. 작품을 볼 때는 모티프가 얼마나 기호처럼 정제되는지, 점의 밀도·간격·방향이 어떻게 공간을 만드는지 함께 보시면 좋습니다.",
    source_urls: [
      "http://whankimuseum.org/en/kim-whanki/artist/",
      "http://whankimuseum.org/en/kim-whanki/artwork/",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=196",
    ],
  },
  {
    key: "lee-jung-seob",
    name_ko: "이중섭",
    name: "Lee Jung-seob",
    aliases: ["Lee Jung Seob", "Lee Jungseob", "LEE Jungseob"],
    descriptor_ko: "한국 근대 화가 · 표현적 회화",
    lifespan: "1916–1956",
    places_ko: "평양 · 원산 · 제주 · 부산 · 통영 · 서울",
    life_ko:
      "평안남도에서 태어나 오산학교와 일본 문화학원에서 그림을 익혔고, 김환기·유영국 등과 교류했습니다. 해방 이후 원산과 서울을 오가며 활동하다가 한국전쟁으로 부산과 제주 서귀포로 피난했습니다. 서귀포에서는 가족과 함께 지내며 아이와 일상 장면을 많이 그렸고, 가족이 일본으로 떠난 뒤에는 통영·진주·서울 등을 옮겨 다녔습니다. 통영에서는 나전칠기 기술자 양성소에서 일하며 비교적 집중적으로 작업했고, 소 연작과 풍경을 남겼습니다. 만년에는 건강이 크게 나빠졌고 1956년 서울에서 생을 마감했습니다.",
    art_style_ko:
      "소, 아이, 가족, 게·물고기 같은 동식물을 반복적으로 다루며 강한 선과 대비감으로 화면을 구성했습니다. 일본 시절 드로잉과 초기 작품에는 성인·동물 모티프가 역동적으로 나타나고, 제주 피난기에 가족과 함께한 일상이 따뜻하게 읽힙니다. 재료가 부족한 상황에서 은박지 대방에 선을 새긴 은지화를 만들었습니다. 이 기법은 그의 대표적 실험으로 남아 있습니다. 통영 시기에는 축소된 포즈와 단단한 선각, 대담한 색면이 두드러집니다. 작품을 볼 때는 선의 속도와 반복, 화면을 가득 채운 동물·인물의 배치, 은지화의 새김 흔적을 함께 관찰하면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9D%B4%EC%A4%91%EC%84%AD&wrkinfoSeqno=10755",
      "https://ssam.seogwipo.go.kr/writer/1",
      "https://mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201603160000414",
    ],
  },
  {
    key: "park-soo-keun",
    name_ko: "박수근",
    name: "Park Soo-keun",
    aliases: ["Park Sookeun", "PARK Sookeun", "Park Su-geun"],
    descriptor_ko: "한국 근대 화가 · 서민 풍속화",
    lifespan: "1914–1965",
    places_ko: "양구 · 평양 · 서울",
    life_ko:
      "강원도 양구에서 태어나 정규 미술 교육을 받지 못한 채 독학으로 그림을 익혔습니다. 어린 시절 장 프랑수아 밀레의 그림을 보고 화가의 길을 결심했고, 이후 여러 공모전에 입선하며 이름을 알리기 시작했습니다. 한국전쟁 이후 서울 창신동에 자리를 잡았고, 생계를 위해 미군 PX에서 초상화를 그리면서도 창작을 이어갔습니다. 1953년 국전 특선 이후 주요 전람회에 참여하며 중견 화가로 활동했습니다. 미국 개인전을 준비하던 중 병으로 건강이 악화되어 1965년 세상을 떠났습니다.",
    art_style_ko:
      "농촌과 전후 서울의 소박한 일상, 특히 길을 걷거나 일하는 인물의 모습을 자주 그렸습니다. 세부와 명암을 과장하지 않고 형태를 단순화해 색면적으로 배치하는 경우가 많습니다. 물감을 여러 겹 쌓아 올려 거칠고 두꺼운 질감의 표면을 만들었습니다. 이 표면 질감이 그의 화면을 특징짓습니다. 대체로 회색·갈색 톤이 화면을 지배하지만, 인물의 윤곽과 몸짓은 또렷하게 남습니다. 작품을 볼 때는 표면의 두께와 단순한 인체 비례, 일상의 동작이 어떻게 기념비적으로 보이는지 함께 보시면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhId=202101190001360",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6791",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202101190001363",
    ],
  },
  {
    key: "chang-ucchin",
    name_ko: "장욱진",
    name: "Chang Ucchin",
    aliases: ["Chang Uc-chin", "CHANG Ucchin"],
    descriptor_ko: "한국 근대 화가 · 서정적 회화",
    lifespan: "1917–1990",
    places_ko: "한국",
    life_ko:
      "충청북도에서 태어나 일본에서 서양화를 공부한 뒤 한국에서 활동했습니다. 해방 후 김환기·유영국 등과 교류하며 신사실파 전시에 참여했습니다. 평생 큰 화면의 수사보다 집 앞뜰의 작은 풍경과 일상을 즐겨 관찰했습니다. 서울과 덕소·양평 등 교외 생활 공간을 오가며 작업했습니다. 가족·나무·새·집·길이 그의 화면에 반복적으로 등장하며, 소박한 일상을 조형의 중심으로 삼았습니다. 1990년까지 간결한 형태와 밝은 색면을 유지하며 독자적인 서정 회화를 이어갔습니다.",
    art_style_ko:
      "집·나무·아이·개·새처럼 가까운 일상의 소재를 단순하고 명료한 형태로 그렸습니다. 세부 묘사보다 선각과 색면으로 장면을 요약해, 동화처럼 친근한 화면을 만들었습니다. 작은 화면에서도 하늘과 땅, 집과 사람의 비율을 자유롭게 조정합니다. 시간이 지나도 주제가 크게 바뀌지 않습니다. 그러나 색과 배치의 리듬은 작품마다 달라지며, 여백의 쓰임도 화면마다 미묘하게 변합니다. 작품을 볼 때는 과장된 세부 대신 형태들의 윤곽, 여백과 색면이 만드는 정기를 중심으로 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9E%A5%EC%9A%B1%EC%A7%84",
    ],
  },
  {
    key: "yoo-young-kuk",
    name_ko: "유영국",
    name: "Yoo Young-kuk",
    aliases: ["Yoo Youngkuk", "YOO Youngkuk", "유 영국"],
    descriptor_ko: "한국 추상미술가 · 기하 추상",
    lifespan: "1916–2002",
    places_ko: "울진 · 서울 · 도쿄",
    life_ko:
      "경북 울진에서 태어나 일본에서 서양화를 수학하며 추상 경향을 익혔습니다. 귀국 후 김환기·이규상과 신사실파를 결성하고 한국 추상미술의 초기에 참여했습니다. 전후에는 서울을 중심으로 활동하면서도 설악과 바다 등 자연 경험을 작업의 출발점으로 삼았습니다. 기하학적 형태와 강렬한 색면을 결합한 추상을 오랜 기간 탐구했습니다. 그는 산과 바다의 인상을 평면의 구조로 옮기는 데 집중했습니다. 2002년까지 한국 모더니즘 추상에 대한 작가로 활동을 이어갔습니다.",
    art_style_ko:
      "산·바다·태양 같은 자연 인상을 삼각·사다리꼴·색면으로 재구성한 기하 추상이 중심입니다. 대담한 형태 대비와 색의 대비로 면의 맞물림에 공간을 만들었습니다. 초기에는 구상의 흔적이 남아 있습니다. 이후 간결한 면 분할로 정리되는 양상이 보이며, 면과 면의 경계가 화면의 골격을 이룹니다. 노랑·파랑·초록 등 강한 색이 화면에 긴장감을 더해 줍니다. 작품을 볼 때는 자연 모티프가 어떤 평면으로 바뀌었는지, 색면이 만나는 경계선이 어떻게 균형을 이루는지 관찰하면 좋습니다.",
    source_urls: [
      "http://www.yooyoungkuk.org/eng/",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
    ],
  },
  {
    key: "chun-kyung-ja",
    name_ko: "천경자",
    name: "Chun Kyung-ja",
    aliases: ["CHUN Kyungja", "Chun Kyungja"],
    descriptor_ko: "한국 화가 · 채색화",
    lifespan: "1924–2015",
    places_ko: "한국",
    life_ko:
      "고흥에서 태어나 일본과 한국에서 채색화 교육을 받았습니다. 해방 이후 한국화단에서 여성상과 꽃, 환상적 풍경을 중심으로 개성적 화면을 구축했습니다. 서울을 주요 활동 무대로 삼았고, 국내외 전시를 통해 작품 세계를 알렸습니다. 전통 채색 기법을 바탕으로 하면서도 서양화의 구성과 색채 감각을 폭넓게 받아들였습니다. 그는 장식성과 서사를 한 화면에 결합하는 방식을 꾸준히 밀어붙였습니다. 만년에도 자화상과 인물, 상징적 이미지를 계속 탐구하며 2015년 생을 마감했습니다.",
    art_style_ko:
      "여성과 꽃, 뱀·달·보름달 같은 상징적 모티프를 강렬한 채색으로 다루는 경우가 많습니다. 짙고 고른 색면 위에 섬세한 문양과 선각이 겹쳐 장식성과 서사를 동시에 만듭니다. 자화상과 인물상에서는 시선과 표정, 환상적 분위기가 화면의 중심이 됩니다. 전통 채색화의 재료 감각을 유지하면서도 개인적 이미지로 주제를 확장했습니다. 색의 밀도와 문양의 반복이 장면을 지탱합니다. 작품을 볼 때는 색의 밀도, 장식 문양의 반복, 인물과 배경이 어떻게 한 장면처럼 엮이는지 함께 보시면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%B2%9C%EA%B2%BD%EC%9E%90",
    ],
  },
  {
    key: "lee-ungno",
    name_ko: "이응노",
    name: "Lee Ungno",
    aliases: ["Lee Ung-no", "LEE Ungno"],
    descriptor_ko: "한국 화가 · 문자 추상",
    lifespan: "1904–1989",
    places_ko: "한국 · 파리",
    life_ko:
      "홍성에서 태어나 전통 서화 교육을 받으며 화가의 길을 시작했습니다. 한국에서 활동을 이어가다 정치적 고난을 겪은 뒤 파리로 건너가 만년까지 그곳을 중심으로 작업했습니다. 유럽에서 동양 서예와 문자의 구조를 서구 추상과 연결하는 실험을 본격화했습니다. 파리의 아카데미 등을 통해 교학에도 관여하며 국제적으로 교류했습니다. 그는 문자와 군상을 추상의 단위로 다루며 독자적 어법을 만들었습니다. 1989년 파리에서 생을 마칠 때까지 문자 추상과 군상 이미지를 탐구했습니다.",
    art_style_ko:
      "서예의 필획과 한자의 구조를 해체·재구성한 추상 회화가 핵심입니다. 먹과 수성 재료의 번짐, 반복되는 기호 같은 형태가 화면 전체를 리듬으로 채웁니다. 사람 군상을 기호로 요약해 군집처럼 보이게 한 작업도 두드러집니다. 전통 서화의 기운을 유지하면서도 서구 앵포르멜·추상과 대화하는 지점이 중요합니다. 글자와 형상 사이의 경계를 흐리게 하는 방식이 특징입니다. 작품을 볼 때는 글자인지 형상인지 경계가 흐려지는 지점, 먹의 농담과 여백의 호흡을 중심으로 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.leeungnomuseum.or.kr/",
    ],
  },
  {
    key: "park-seo-bo",
    name_ko: "박서보",
    name: "Park Seo-bo",
    aliases: ["Park Seo Bo", "PARK Seo-Bo"],
    descriptor_ko: "한국 추상미술가 · 단색화",
    lifespan: "1931–2023",
    places_ko: "한국",
    life_ko:
      "경북 예천에서 태어나 한국전쟁의 경험을 안고 화가로 성장했습니다. 홍익대학교에서 수학한 뒤 1961년 파리에서 앵포르멜 경향을 익히며 표현적 추상을 실험했습니다. 이후 서울을 중심으로 단색조의 방법론을 모색했고, 1960년대 후반부터 묘법(Écriture) 연작을 전개했습니다. 대학에서 오랜 기간 교육자로 활동하며 한국 단색화의 제도적 기반에도 관여했습니다. 그는 반복된 행위를 통해 화면을 비우는 방식을 밀어붙였습니다. 2023년까지 재료 실험을 이어가며 단색화의 대표 작가로 자리매김했습니다.",
    art_style_ko:
      "젖은 단색 바탕 위에 연필 선을 반복적으로 그어 행위와 물질의 흔적을 남기는 방식이 알려져 있습니다. 초기에는 회색·백색 계열의 단조로운 화면이 많고, 표현적 제스처보다 규칙적 선이 강조됩니다. 1980년대 이후에는 한지를 붙여 표면을 만들고 대나무 막대 등으로 선을 눌렀습니다. 이로써 재료와 행위가 한 몸이 되게 했습니다. 후기에는 색이 다시 개입하면서도 반복과 비움의 구조는 유지됩니다. 작품을 볼 때는 선의 방향·밀도, 바탕과 종이가 만든 두께, 손의 남긴 압력의 차이를 가까이에서 관찰하면 좋습니다.",
    source_urls: [
      "https://www.whitecube.com/artists/park-seo-bo",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201203200000055",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201905030001151",
    ],
  },
  {
    key: "lee-ufan",
    name_ko: "이우환",
    name: "Lee Ufan",
    aliases: ["Lee U-fan", "LEE Ufan"],
    descriptor_ko: "한국 현대미술가 · 모노하 · 단색화",
    lifespan: "1936–",
    places_ko: "한국 · 일본 · 파리",
    life_ko:
      "경남에서 태어나 서울에서 잠시 미술을 배운 뒤 일본으로 건너가 철학을 공부했습니다. 1960년대 후반 일본에서 모노하(もの派)의 이론가이자 실천가로 주목받았습니다. 돌·철판·유리 같은 재료의 관계를 다루는 설치와 함께, 점·선·여백이 반복되는 회화를 병행했습니다. 1970년대부터 파리에도 스튜디오를 두고 일본·파리를 오가며 국제적으로 활동했습니다. 그는 제한된 행위로 관계를 드러내는 태도를 일관되게 유지했습니다. 한국 단색화와도 관계 속에서 독자적인 철학적 작업을 이어가고 있습니다.",
    art_style_ko:
      "조각·설치에서는 가공을 최소화한 돌과 산업 재료를 나란히 두어 사물 자체와 관계를 드러냅니다. 회화에서는 제한된 붓질로 점 또는 선을 반복하고, 나머지 화면은 넓은 여백으로 남겨 둡니다. 작가의 행위와 재료, 공간, 관람자의 시선이 함께 작품을 완성한다는 태도가 중요합니다. 시간이 지나며 붓질의 수와 배치가 변해도, 과장된 장식 없이 관계를 드러내는 태도는 일관됩니다. 여백은 비움이 아니라 관계의 장으로 기능합니다. 작품을 볼 때는 그려진 부분만이 아니라 돌의 무게감, 바닥과 벽, 여백이 만드는 거리감을 함께 천천히 보면 좋습니다.",
    source_urls: [
      "http://web.guggenheim.org/exhibitions/leeufan/biography/",
      "https://www.tate.org.uk/press/press-releases/lee-ufan-works-acquired-tate-gallery",
      "https://www.guggenheim.org/wp-content/uploads/2021/08/leeufanpresskit.pdf",
    ],
  },
  {
    key: "yun-hyong-keun",
    name_ko: "윤형근",
    name: "Yun Hyong-keun",
    aliases: ["Yun Hyongkeun", "YUN Hyongkeun"],
    descriptor_ko: "한국 추상미술가 · 단색화",
    lifespan: "1928–2007",
    places_ko: "한국",
    life_ko:
      "충북에서 태어나 서울에서 미술을 공부하며 전후 한국 화단에서 활동을 시작했습니다. 정치적 억압과 사회적 시련을 겪으면서도 회화 작업을 이어갔습니다. 1970년대 이후 넓은 색면을 번지고 스미게 하는 방식으로 단색화의 대표적 어법을 구축했습니다. 서울을 중심으로 작업하며 국내외 전시에 참여했습니다. 그는 푸른색과 흙색을 섞은 어두운 톤으로 화면을 조직하며 ‘천지문’ 연작으로 알려졌습니다. 2007년까지 차분하고 가까운 추상 화면을 탐구하며 활동을 마감했습니다.",
    art_style_ko:
      "대개 수직·수평의 넓은 색면을 캔버스 가장자리나 서로 맞닿은 채 번져 스며들게 했습니다. 바탕이 스며들어 경계가 흐려지고, 갈색·먹색·단색 계열의 단조로운 톤이 공간을 만듭니다. 엄격한 기하학적 마스킹이나 제스처보다 물감의 스며듦과 시간의 층이 드러납니다. 단색화의 물질성·행위성과 맞닿아 있으면서도, 풍경처럼 읽히는 기운이 남아 있습니다. 가장자리의 번짐이 화면의 핵심 사건이 됩니다. 작품을 볼 때는 색면이 만나는 가장자리, 캔버스 가장자리의 여백, 가까이에서 보이는 스며든 결을 천천히 따라가 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201808080001076",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201203200000055",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9C%A4%ED%98%95%EA%B7%BC",
    ],
  },
  {
    key: "paik-nam-june",
    name_ko: "백남준",
    name: "Nam June Paik",
    aliases: ["PAIK Nam June", "Baek Nam-jun", "백 남준"],
    descriptor_ko: "한국 출신 미디어아티스트 · 비디오아트",
    lifespan: "1932–2006",
    places_ko: "서울 · 일본 · 독일 · 뉴욕",
    life_ko:
      "서울에서 태어나 음악을 공부하다 한국전쟁 중 가족과 함께 홍콩을 거쳐 일본으로 피난했습니다. 일본에서 미학을 배운 뒤 독일로 건너가 전위음악과 플럭서스 서클에 참여했습니다. 1964년 뉴욕에 정착해 텔레비전과 비디오를 미술 매체로 본격적으로 탐구하기 시작했습니다. 존 케이지, 샬롯 무어먼 등과 작업하며 퍼포먼스·설치·방송 작업을 확장했습니다. 그는 방송과 위성 생중계까지 실험의 범위를 넓혔습니다. 대규모 모니터 설치를 남긴 뒤 2006년 생을 마감했습니다.",
    art_style_ko:
      "브라운관 모니터를 조각처럼 쌓거나 배열해 대담하고 유머러스한 이미지를 공간 설치로 바꿨습니다. 초기의 음악·플럭서스 경험은 영상 리듬과 즉흥성으로 이어집니다. 엔지니어 아베 슈야와 함께 비디오 신시사이저로 이미지를 왜곡·합성하는 실험을 선도했습니다. TV 부처처럼 매체와 전통 도상을 병치하기도 합니다. 정원을 연상시키는 모니터 숲으로 기술과 자연의 관계를 묻기도 합니다. 작품을 볼 때는 화면 속 영상만이 아니라 모니터의 배치, 소리, 관람자가 대면하는 경로를 함께 살펴보시면 좋습니다.",
    source_urls: [
      "https://americanart.si.edu/research/paik/biography",
      "https://www.tate.org.uk/art/artists/nam-june-paik-6380",
      "https://www.moma.org/artists/4469",
    ],
  },
  {
    key: "ko-hui-dong",
    name_ko: "고희동",
    name: "Ko Hui-dong",
    aliases: ["KO Huidong", "Go Hui-dong", "고 희동"],
    descriptor_ko: "한국 근대 화가 · 서양화 선구",
    lifespan: "1886–1965",
    places_ko: "한국 · 일본",
    life_ko:
      "서울에서 태어나 전통 서화를 익힌 뒤 일본 도쿄미술학교에서 서양화를 공부한 한국 근대 서양화의 선구자입니다. 귀국 후 유화와 자화상·풍경 실험을 통해 새로운 표현을 모색했습니다. 한국화단의 제도 정비와 미술 단체 활동에도 참여했습니다. 그는 서양화와 동양화의 경계를 오가며 표현 방식을 조정했습니다. 만년에는 다시 수묵·채색 쪽으로 방향을 바꾸며 작업을 이어갔습니다. 1965년까지 한국 근대 미술의 전환기를 몸소 통과한 작가이자 교육자로 평가됩니다.",
    art_style_ko:
      "초기 유화에서는 자화상과 인물·풍경을 통해 서양화의 명암과 질감을 실험했습니다. 전통 회화 교육을 받은 뒤 유화를 익혔기 때문에, 재료와 시점의 전환이 작품에서 중요합니다. 인물의 표정과 옷의 질감, 실내외 공간의 빛 처리를 관찰하면 초기 근대 서양의 수용 과정을 읽을 수 있습니다. 후기에는 수묵·채색의 어법을 다시 폭넓게 사용하는 양상이 보입니다. 기법의 전환 자체가 그의 근대성을 보여 줍니다. 작품을 볼 때는 무엇을 그렸는가보다 어떤 재료와 기법으로 근대적 화면을 만들었는지를 함께 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EA%B3%A0%ED%9D%AC%EB%8F%99",
      "https://encykorea.aks.ac.kr/Article/E0004097",
    ],
  },
  {
    key: "oh-chi-ho",
    name_ko: "오지호",
    name: "Oh Chi-ho",
    aliases: ["OH Chiho", "O Chi-ho"],
    descriptor_ko: "한국 근대 화가 · 인상주의적 풍경화",
    lifespan: "1905–1982",
    places_ko: "한국",
    life_ko:
      "광주에서 태어나 일본에서 서양화를 공부한 뒤 한국에서 풍경화가로 활동했습니다. 야외 사생을 중시하며 제도와 광주의 자연·마을을 풍경에 반복적으로 그렸습니다. 한국 근대 화단에서 인상주의적 색채 표현을 선도한 인물로 평가됩니다. 교직과 창작을 병행하며 호남 지역 서양화 교육에도 영향을 주었습니다. 그는 밝은 빛 아래의 향토 풍경을 일관되게 탐구하며 야외 사생의 중요성을 강조했습니다. 1982년까지 밝은 색조와 자연 관찰에 기반한 풍경을 이어갔습니다.",
    art_style_ko:
      "햇살 아래의 산·강·마을을 짧은 붓질과 밝은 색채로 포착하는 풍경화가 중심입니다. 스튜디오의 이상화된 산수보다, 야외에서 관찰한 빛과 대기의 변화를 중시합니다. 보색 대비와 생긴 초록·노랑·파랑이 화면에 자주 등장합니다. 형태를 세밀히 그리기보다 색면으로 계절과 시간을 암시합니다. 그림자의 색 처리가 인상주의적 관찰을 드러냅니다. 작품을 볼 때는 그림자가 어떻게 색으로 처리되는지, 같은 장소라도 빛에 따라 톤이 어떻게 달라지는지 비교해 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%98%A4%EC%A7%80%ED%98%B8",
      "https://encykorea.aks.ac.kr/Article/E0038551",
    ],
  },
  {
    key: "lee-sang-beom",
    name_ko: "이상범",
    name: "Lee Sang-beom",
    aliases: ["LEE Sangbeom", "Lee Sangbeom", "청전"],
    descriptor_ko: "한국 화가 · 실경산수",
    lifespan: "1897–1972",
    places_ko: "한국",
    life_ko:
      "경기도에서 태어나 전통 산수화 교육을 받으며 화가로 성장했습니다. 청전(靑田)이라는 호로 불리며 근대 한국화단에서 사경산수를 발전시킨 대표 작가입니다. 실제 자연을 답사하고 관찰한 경험을 화면에 옮기는 태도를 중시했습니다. 서울을 중심으로 활동하며 후학을 지도하고 전시에 참여했습니다. 그는 가까운 산야의 풍경을 담백한 필묵으로 정리하며 사경산수의 관찰 태도를 지켰습니다. 1972년까지 담담한 필묵으로 한국의 산과 들, 계절의 습윤함을 그렸습니다.",
    art_style_ko:
      "이상향의 관념 산수보다 실제 경치를 바탕으로 한 사경산수가 특징입니다. 담묵과 중묵을 겹쳐 쌓아 대세와 대기감을 만들며, 과장된 기교보다 담백한 배치를 선호합니다. 근접 경의 나무·길·집이 배치되어 사람이 살아 있는 풍경처럼 보이게 하는 경우가 많습니다. 계절과 습도에 따라 먹의 농담과 여백의 호흡이 달라집니다. 시선의 깊이를 만드는 길의 배치가 중요합니다. 작품을 볼 때는 연등점이 있는 시선 방향, 안개처럼 비워 둔 여백, 시선이 깊숙이 들어가도록 만든 길의 배치를 따라가 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9D%B4%EC%83%81%EB%B2%94",
      "https://www.mmca.go.kr/digitals/digitalMovInfo.do?mbId=202306010001268",
    ],
  },
  {
    key: "kwon-jin-kyu",
    name_ko: "권진규",
    name: "Kwon Jin-kyu",
    aliases: ["KWON Jinkyu", "Kwon Jinkyu"],
    descriptor_ko: "한국 조각가 · 근대 조각",
    lifespan: "1922–1973",
    places_ko: "한국 · 일본",
    life_ko:
      "함경도에서 태어나 일본에서 조각을 공부한 뒤 한국과 일본을 오가며 활동했습니다. 전후 한국에서 인물 흉상과 여성상을 통해 내면적 표현이 강한 조형 세계를 구축했습니다. 테라코타와 석고 등 재료를 다루며 인체의 구조와 표정을 진지하게 탐구했습니다. 서울을 중심으로 작업과 전시를 이어갔습니다. 그는 이상화된 미보다 관찰된 인체의 긴장감과 테라코타 물질의 거칠기를 중시했습니다. 1973년 생을 마칠 때까지 한국 근대 조각의 중요한 자리를 차지했습니다.",
    art_style_ko:
      "인물 흉상과 여성상에서 머리·코·입의 구조를 또렷하게 잡으면서도 표면에 거친 손의 흔적을 보여 줍니다. 이상화된 미보다 관찰과 심리의 긴장감이 드러나는 조형이 많습니다. 테라코타의 흙 질감과 소성 흔적이 작품의 물질감을 강화합니다. 전신상보다 흉상·두상에 집중해 표정과 몸짓을 전면에 내세웁니다. 옆모습의 선각과 표면의 파인 흔적이 조형을 지탱합니다. 작품을 볼 때는 정면에서만이 아니라 옆모습의 선각, 표면의 파인 흔적과 광택의 차이를 함께 관찰하면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EA%B6%8C%EC%A7%84%EA%B7%9C",
    ],
  },
  {
    key: "kim-ki-chang",
    name_ko: "김기창",
    name: "Kim Ki-chang",
    aliases: ["KIM Kichang", "운보"],
    descriptor_ko: "한국 화가 · 한국화",
    lifespan: "1913–2001",
    places_ko: "한국",
    life_ko:
      "서울에서 태어나 어린 시절 병을 앓은 뒤에도 그림을 모색하며 한국화가로 성장했습니다. 운보(雲甫)라는 호로 알려져 있으며, 인물·풍속·산수 등 폭넓은 주제를 다루었습니다. 전통 필묵과 채색을 바탕으로 현대적 구성을 실험했습니다. 한국화단의 주요 전람회와 교육 활동에 참여하며 영향력을 넓혔습니다. 그는 사실적 묘사와 자유로운 변형을 시기에 따라 오가며 한국화의 양식을 확장했습니다. 2001년까지 구상과 실험을 화면에 오가며 긴 작가 생활을 이어갔습니다.",
    art_style_ko:
      "인물과 풍속 장면에서 동작과 표정을 또렷한 필선으로 잡아 이야기의 흐름을 만듭니다. 산수와 동물 소재에서는 전통 어법을 사용하면서도 구도와 색을 대담하게 단순화하기도 합니다. 시기에 따라 사실적 묘사와 더 자유로운 변형 사이를 오갔습니다. 먹의 강약과 채색의 대비로 화면의 리듬을 조절합니다. 배경을 간결히 처리해 중심 인물을 전면에 내세우는 경우가 많습니다. 작품을 볼 때는 이야기의 중심 인물, 배경의 간결한 처리, 필선의 속도가 어떻게 장면을 이끄는지 함께 보시면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EA%B9%80%EA%B8%B0%EC%B0%BD",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=7864",
    ],
  },
  {
    key: "park-rae-hyun",
    name_ko: "박래현",
    name: "Park Rae-hyun",
    aliases: ["Park Rehyun", "PARK Rehyun", "박 래현"],
    descriptor_ko: "한국 화가 · 한국화 · 판화",
    lifespan: "1920–1976",
    places_ko: "한국",
    life_ko:
      "평안도에서 태어나 일본과 한국에서 미술을 공부한 뒤 한국화가로 활동했습니다. 김기창과 함께 작업·전시하며 근대 여성 화가로서 독자적인 위치를 구축했습니다. 인물과 정물을 출발점으로 삼아 점차 추상에 가까운 조형 실험으로 나아갔습니다. 판화와 한국화를 넘나들며 재료와 기법을 확장했습니다. 그는 장식적 패턴과 공간 분할을 현대적으로 재조직하며 한국화 화면의 장식과 구성을 한층 단순화했습니다. 1976년까지 국내외 전시에서 작품 세계를 선보였습니다.",
    art_style_ko:
      "초기에는 인물과 정물을 부드러운 색면과 선각으로 다루었고, 이후 형태를 분할·해체하는 추상적 화면으로 발전했습니다. 판화에서는 겹침과 농담, 반복되는 단위 형태가 두드러집니다. 한국화의 종이·바탕 감각을 유지하면서도 구성은 현대적으로 단순화했습니다. 장식적 패턴과 공간 분할이 화면의 리듬을 만듭니다. 구상에서 추상으로 넘어가는 경계가 그의 작업에서 중요합니다. 작품을 볼 때는 구상에서 추상으로 넘어가는 경계, 판화의 층과 여백이 만드는 깊이를 중심으로 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EB%B0%95%EB%9E%98%ED%98%84",
    ],
  },
  {
    key: "lee-in-sung",
    name_ko: "이인성",
    name: "Lee In-sung",
    aliases: ["LEE Insung", "Lee Insung"],
    descriptor_ko: "한국 근대 화가 · 향토적 서정",
    lifespan: "1912–1950",
    places_ko: "대구 · 한국",
    life_ko:
      "대구에서 태어나 그곳을 주요 무대로 활동한 근대 화가입니다. 향토적 풍경과 인물을 서정적으로 그리며 짧은 생 동안 개성적 어법을 남겼습니다. 일본 유학과 국내 전람회 활동을 통해 기법을 익히고 작품 세계를 넓혔습니다. 대구와 인근의 자연·생활 장면을 반복적으로 관찰했습니다. 그는 지역 풍경을 근대 유화의 색조와 빛으로 옮기는 데 힘썼습니다. 1950년 이른 나이에 세상을 떠나 작품 수는 제한적이지만 한국 근대 회화사에서 중요한 위치를 차지합니다.",
    art_style_ko:
      "향토적 풍경과 인물을 부드러운 색조와 서정적인 분위기로 이어가는 경우가 많습니다. 세부 묘사보다 분위기와 빛의 여운이 우선합니다. 인물이 등장할 때도 풍경의 일부처럼 자연스럽게 배치됩니다. 근대 서양화법을 수용하면서도 지역적 소재와 정서를 중심에 둡니다. 하늘과 나무의 색층이 향토적 장면의 서사와 계절의 감각을 함께 지탱해 줍니다. 작품을 볼 때는 인물의 표정만이 아니라 하늘·나무의 색층과 계절감이 어떻게 서사를 만드는지 함께 보시면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9D%B4%EC%9D%B8%EC%84%B1",
    ],
  },
  {
    key: "choi-wook-kyung",
    name_ko: "최욱경",
    name: "Choi Wook-kyung",
    aliases: ["CHOI Wookkyung", "Choi Wookkyung"],
    descriptor_ko: "한국 추상미술가 · 색면 추상",
    lifespan: "1940–1985",
    places_ko: "한국 · 미국",
    life_ko:
      "서울에서 태어나 한국과 미국에서 미술을 공부하며 추상화가로 성장했습니다. 미국 체류기에 색면과 제스처가 강조된 추상 표현을 폭넓게 실험했습니다. 귀국 후에는 강렬한 색채와 자유로운 붓질을 유지하며 한국 추상화단의 개성적 위치를 만들었습니다. 교육과 창작을 병행하며 국내외 전시에 참여했습니다. 그는 색의 충돌과 붓질의 리듬을 화면의 중심으로 삼아 밀도 높은 추상을 전개했습니다. 1985년 이른 나이에 세상을 떠났지만, 짙고 밀도 높은 추상 세계를 남겼습니다.",
    art_style_ko:
      "넓은 색면과 즉흥적인 붓질, 겹쳐진 형태가 화면을 역동적으로 만듭니다. 단일한 모티프보다 색의 충돌과 리듬 자체가 주제가 되는 경우가 많습니다. 미국에서 익힌 추상 표현주의·색면 추상의 어법을 개인화해 전개했습니다. 시간이 지나며 색의 대비가 더 선명해지고 형태의 경계는 자유로워집니다. 물감이 겹친 층과 붓의 방향이 화면의 구조를 분명하게 만듭니다. 작품을 볼 때는 물감이 겹친 층, 붓의 방향, 여백이 남은 고드른 지점을 따라가 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%B5%9C%EC%9A%B1%EA%B2%BD",
    ],
  },
  {
    key: "ha-chong-hyun",
    name_ko: "하종현",
    name: "Ha Chong-hyun",
    aliases: ["Ha Chonghyun", "HA Chonghyun"],
    descriptor_ko: "한국 추상미술가 · 단색화",
    lifespan: "1935–",
    places_ko: "한국",
    life_ko:
      "산청에서 태어나 서울에서 미술을 공부하며 전후 실험미술과 단색화의 흐름에 참여했습니다. 1960–70년대 한국 화단의 물질·행위 실험 속에서 독자적인 방법을 찾았습니다. 마포 뒤에서 물감을 밀어 넣는 방식으로 잘 알려진 접합(Conjunction) 제재를 오랜 기간 발전시켰습니다. 서울을 기반으로 국내외 전시에 폭넓게 참여해 왔습니다. 그는 천과 안료의 대항을 화면의 사건으로 만들었습니다. 오늘에도 재료의 대항과 표면의 긴장을 탐구하는 작업을 이어가고 있습니다.",
    art_style_ko:
      "거친 마포 뒤에서 유색 안료를 밀어 넣어 앞면으로 배어 나오게 하는 접합 기법이 핵심입니다. 물감과 천 사이로 불규칙하게 스며들어, 행위의 압력과 재료의 대항이 그대로 표면에 남습니다. 단색처럼 보이면서도 가까이 보면 알갱이·돌기 같은 물질 흔적이 드러납니다. 색과 밀도를 바꾸며 시리즈를 확장했지만, 앞·뒤와 배어 나옴의 구조는 일관됩니다. 멀리서의 색면감과 가까에서의 텍스처가 대비됩니다. 작품을 볼 때는 멀리서의 색면감과 가까에서의 텍스처를 번갈아 비교해 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201203200000055",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%ED%95%98%EC%A2%85%ED%98%84",
    ],
  },
  {
    key: "chung-sang-hwa",
    name_ko: "정상화",
    name: "Chung Sang-hwa",
    aliases: ["Chung Sanghwa", "CHUNG Sanghwa"],
    descriptor_ko: "한국 추상미술가 · 단색화",
    lifespan: "1932–",
    places_ko: "한국 · 일본 · 프랑스",
    life_ko:
      "영덕에서 태어나 서울에서 미술을 공부한 뒤 일본과 프랑스 등지에서도 활동했습니다. 초기의 실험적 화면을 거쳐 물감을 바르고 벗겨내는 과정 자체를 작업의 중심으로 삼았습니다. 격자 구조의 단색 추상으로 한국 단색화의 대표적 방법론을 만들었습니다. 귀국 후에도 같은 어법을 심화하며 국내외에서 발표를 이어갔습니다. 그는 제작 과정의 흔적을 화면의 구조로 고정하며 격자를 완성했습니다. 현재까지도 반복된 제작 과정을 통해 표면과 구조를 탐구하고 있습니다.",
    art_style_ko:
      "캔버스에 여러 겹 바른 안료를 벗겨내거나 다시 메우며 격자 같은 형태와 표면을 만듭니다. 과정의 결과가 그대로 드러나, 균열·잔흔·메움의 흔적이 패턴처럼 보입니다. 색은 대개 제한되어 있지만 층의 깊이로 미묘한 변화가 생깁니다. 단색화의 행위성과 물질성을 구조적 격자로 조직한 점이 특징입니다. 격자 한 칸의 표면 상태가 작품 전체의 리듬을 만듭니다. 작품을 볼 때는 격자 한 칸의 표면 상태, 빛에 따라 달라지는 두께, 전체가 만드는 조용한 리듬을 관찰하면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202101290001367",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=201203200000055",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%A0%95%EC%83%81%ED%99%94",
    ],
  },
  {
    key: "kim-tschang-yeul",
    name_ko: "김창열",
    name: "Kim Tschang-yeul",
    aliases: ["Kim Tschang Yeul", "Kim Chang-yeol", "김 창열"],
    descriptor_ko: "한국 현대미술가 · 물방울 회화",
    lifespan: "1929–2021",
    places_ko: "한국 · 뉴욕 · 파리",
    life_ko:
      "함경도에서 태어나 한국전쟁을 겪고 이후 서울과 해외를 오가며 화가의 길을 이어갔습니다. 뉴욕에서 추상과 오브제적 실험을 익힌 뒤 파리에 정착해 만년까지 작업했습니다. 1970년대부터 사실적으로 묘사된 물방울 모티프를 집중적으로 전개했습니다. 전쟁과 이주 경험을 배경으로 하면서도, 작품에서는 물방울이라는 단일 이미지로 조형 탐구를 이어갔습니다. 그는 투명한 방울의 부피와 그림자를 오랜 기간 반복해 그렸습니다. 2021년 파리에서 생을 마칠 때까지 물방울 회화의 대표 작가로 알려졌습니다.",
    art_style_ko:
      "캔버스나 신문·한지 위의 배경에 투명한 물방울을 극도로 세밀하게 그리는 방식이 특징입니다. 하이라이트와 그림자로 방울의 부피와 무게를 강조해, 실제 물처럼 보이게 만듭니다. 초기 추상·오브제 실험에서 물방울이라는 단일 모티프로 수렴하는 변화가 중요합니다. 배경의 질감과 글자·텍스처가 물방울의 현실성과 대비됩니다. 방울의 간격과 크기가 화면의 리듬을 만듭니다. 작품을 볼 때는 방울의 크기와 간격, 배경과의 경계, 빛이 맺힌 지점을 천천히 비교해 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhFlag=1&exhId=202507070001974",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EA%B9%80%EC%B0%BD%EC%97%B4",
    ],
  },
  {
    key: "suh-do-ho",
    name_ko: "서도호",
    name: "Do Ho Suh",
    aliases: ["Suh Do Ho", "서 도호"],
    descriptor_ko: "한국 현대미술가 · 설치 · 공간",
    lifespan: "1962–",
    places_ko: "서울 · 뉴욕 · 런던",
    life_ko:
      "서울에서 태어나 한국에서 전통 회화와 조각을 배운 뒤 미국으로 유학했습니다. 뉴욕과 런던을 중심으로 활동하며 이주와 집, 공간의 기억을 주제로 삼았습니다. 자신이 살았던 집과 복도, 문·계단 같은 건축 요소를 천으로 재현하는 설치로 국제적 주목을 받았습니다. 개인의 이동 경험을 보편적인 공간 문제로 확장해 왔습니다. 그는 거주 공간을 가볍고 이동 가능한 막으로 다시 정의했습니다. 오늘에도 여러 도시를 오가며 장소 특정적 설치와 평면 작업을 이어가고 있습니다.",
    art_style_ko:
      "반투명 천으로 집과 복도의 실제 치수에 가까운 구조를 만들어, 관람자가 그 안을 거닐며 공간을 체험하게 합니다. 건축을 가볍고 운반 가능하며 이동 가능한 막으로 치환해 거주성을 다시 정의합니다. 바른지점과 출입문, 문·손잡이 같은 디테일이 기억과 기능을 동시에 남깁니다. 설치뿐 아니라 도면처럼 펼친 평면 작업에서도 공간의 이동과 경계가 주제입니다. 몸이 통과하는 감각이 작품의 핵심이 됩니다. 작품을 볼 때는 천 사이로 비치는 방빛, 출입문의 높이 같은 디테일, 자신의 몸이 공간을 통과하는 감각을 함께 천천히 보면 좋습니다.",
    source_urls: [
      "https://www.moma.org/artists/8198",
      "https://www.tate.org.uk/art/artists/do-ho-suh-13099",
      "https://www.tate.org.uk/whats-on/tate-modern/the-genesis-exhibition-do-ho-suh",
    ],
  },
  {
    key: "lee-bul",
    name_ko: "이불",
    name: "Lee Bul",
    aliases: ["LEE Bul"],
    descriptor_ko: "한국 현대미술가 · 설치 · 조각",
    lifespan: "1964–",
    places_ko: "한국",
    life_ko:
      "영주에서 태어나 서울에서 조각을 공부하며 퍼포먼스와 설치로 주목받기 시작했습니다. 1990년대부터 신체·사이보그·유토피아 같은 주제로 국제 무대에서 활발히 발표했습니다. 한국을 기반으로 하면서도 비엔날레와 해외 미술관 전시를 통해 작업 반경을 넓혔습니다. 재료와 스케일을 바꾸며 조각·설치·드로잉·구조물을 실험해 왔습니다. 그는 이상 사회와 기계 문명에 대한 질문을 조형으로 옮겨 왔습니다. 오늘에도 기계 문명과 이상 사회에 대한 질문을 조형적으로 이어가고 있습니다.",
    art_style_ko:
      "인체를 변형하거나 기계와 결합한 조각, 거울·금속·투명 재료로 만든 건축적 설치가 대표적입니다. 초기의 퍼포먼스와 유기 재료 실험은 이후 더 큰 스케일의 드로잉·환경 설치로 확장됩니다. 유토피아적 건축과 디스토피아적 폐해를 동시에 암시하는 형태가 자주 등장합니다. 반사면과 복잡한 구조는 관람자의 몸을 작품 안으로 끌어들입니다. 인체와 기계의 경계가 조형의 핵심 질문이 됩니다. 작품을 볼 때는 인체·기계의 경계, 재료의 광택과 균열, 자신이 비치는 위치까지 함께 관찰하면 좋습니다.",
    source_urls: [
      "https://www.hauserwirth.com/artists/lee-bul/",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EC%9D%B4%EB%B6%88",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
    ],
  },
  {
    key: "moon-shin",
    name_ko: "문신",
    name: "Moon Shin",
    aliases: ["MOON Shin", "문 신"],
    descriptor_ko: "한국 조각가 · 추상 조각",
    lifespan: "1923–1995",
    places_ko: "한국 · 프랑스",
    life_ko:
      "마산에서 태어나 일본에서 미술을 공부한 뒤 한국과 프랑스를 오가며 조각가로 활동했습니다. 파리 체류기는 추상 조형의 어법을 심화하는 중요한 전환이 되었습니다. 귀국 후에는 대칭과 유기적 형태가 돋보이는 조각을 선보였습니다. 마산 등지에 작업의 뿌리를 두면서도 국제적으로도 작품을 발표했습니다. 그는 생명의 성장과 확장을 암시하는 유기적 형태를 꾸준히 추구하며 추상 조각을 전개했습니다. 1995년까지 생명감을 머금은 추상 조형 세계를 구축했습니다.",
    art_style_ko:
      "좌우 대칭과 부드러운 곡면을 결합한 추상 조각이 특징입니다. 인체의 장부를 직접 재현하기보다 생명의 성장·확장을 암시하는 유기적 몸짓을 만듭니다. 나무와 금속 등 재료의 표면이 빛과 그림자가 형태를 따라 바뀌게 합니다. 파리 시기 이후 형태가 더 간결하고 기념비적으로 정리되는 경향이 있습니다. 돌아가며 달라지는 선각이 조형의 리듬을 만듭니다. 작품을 볼 때는 정면의 대칭뿐 아니라 돌아가며 달라지는 선각, 표면의 반사와 그림자를 함께 보면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EB%AC%B8%EC%8B%A0",
    ],
  },
  {
    key: "kim-chong-yung",
    name_ko: "김종영",
    name: "Kim Chong-yung",
    aliases: ["Kim Chongyung", "KIM Chongyung", "김 종영"],
    descriptor_ko: "한국 조각가 · 추상 조각",
    lifespan: "1915–1982",
    places_ko: "한국",
    life_ko:
      "창원에서 태어나 일본과 한국에서 조각을 공부하며 한국 근대 추상 조각의 선구자로 활동했습니다. 서울대학교 등에서 교학에 관여하며 조각 교육의 토대도 마련했습니다. 돌과 나무의 물성을 살린 간결한 추상 형태를 오랜 기간 탐구했습니다. 구상과 추상 사이를 오가면서도 재료의 본성을 드러내는 태도를 유지했습니다. 그는 최소한의 가공으로 돌과 나무의 무게와 결, 균형을 차분히 드러냈습니다. 1982년까지 한국 전후 조각의 기초를 마련한 작가로 평가됩니다.",
    art_style_ko:
      "돌과 나무의 결·무게를 최소한의 가공으로 드러내는 추상 조형이 중심입니다. 복잡한 서술보다 덩어리의 균형과 선각의 긴장감이 중요합니다. 인체나 자연 형태를 암시하면서도 완전한 재현으로 가지 않는 지점에 머무릅니다. 표면을 과도하게 다듬기보다 재료의 성질을 그대로 다루는 경우가 많습니다. 돌결과 나뭇결이 형태와 만나며 조형의 골격과 무게감을 완성합니다. 작품을 볼 때는 정면 몸짓과 측면의 윤곽, 돌결·나뭇결이 형태와 어떻게 만나는지 관찰하면 좋습니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EA%B9%80%EC%A2%85%EC%98%81",
    ],
  },

  // ---------------------------------------------------------------------------
  // International artists frequent in the catalog
  // ---------------------------------------------------------------------------
  {
    key: "vincent-van-gogh",
    name_ko: "빈센트 반 고흐",
    name: "Vincent van Gogh",
    aliases: ["Van Gogh", "빈센트 반고흐"],
    descriptor_ko: "네덜란드 화가 · 후기인상주의",
    lifespan: "1853–1890",
    places_ko: "네덜란드 · 파리 · 아를 · 생레미 · 오베르",
    life_ko:
      "1853년 네덜란드 그루트준데르트에서 목사의 아들로 태어났습니다. 미술관 중개상·교직·전도 활동을 거친 뒤, 약 27세에 화가의 길을 택했습니다. 헤이그와 뉘넌 등에서 농민과 직조공의 일상을 그리며 기초를 쌓았고, 1886년 파리로 옮겨 동생 테오와 함께 살았습니다. 1888년 아를로 간 뒤 정신 건강의 위기를 겪었으며, 생레미의 요양원에서도 작업을 이어갔습니다. 1890년 파리 근교 오베르쉬르우아즈에서 짧은 화업을 마감했습니다. 동생 테오의 지원이 그의 작업 생활을 지탱한 중요한 배경이었습니다.",
    art_style_ko:
      "초기의 네덜란드 작품은 어두운 톤과 두꺼운 붓질로 농촌 인물을 다루었습니다. 파리에서 인상주의와 신인상주의의 색채를 접한 뒤 팔레트가 밝아지고 붓 자국이 분절되었습니다. 아를과 생레미 시기에는 보색 대비, 일본 판화의 영향, 리드미컬한 선과 두꺼운 임파스토가 두드러집니다. 자화상·풍경·정물을 반복하며 색과 선의 관계를 탐구했습니다. 미술관에서는 멀리서 본 색면과 가까이서 본 붓질의 차이를 함께 보시면 좋습니다. 편지에서도 색의 대비와 구성에 대한 생각을 자주 남겼습니다.",
    source_urls: [
      "https://www.vangoghmuseum.nl/en/art-and-stories/vincents-life-1853-1890",
      "https://www.metmuseum.org/toah/hd/gogh/hd_gogh.htm",
      "https://www.moma.org/artists/2206",
    ],
  },
  {
    key: "claude-monet",
    name_ko: "클로드 모네",
    name: "Claude Monet",
    aliases: ["모네"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1840–1926",
    places_ko: "파리 · 르아브르 · 지베르니",
    life_ko:
      "1840년 파리에서 태어나 노르망디 르아브르에서 성장했습니다. 외젠 부댕과 용킨트의 영향으로 야외 사생을 익힌 뒤, 파리의 글레르 화실에서 르누아르·시슬레·바지유를 만났습니다. 1874년 독립 전시에 《인상, 해돋이》를 선보이며 인상주의라는 명칭의 계기가 되었습니다. 1883년 지베르니에 정착해 같은 모티프를 시간대별로 그리는 연작을 본격화했습니다. 만년에는 수련 연못에 집중하다 1926년 지베르니에서 세상을 떠났습니다. 런던과 노르망디, 지중해 연안을 오가며 빛과 대기의 차이를 계속 관찰했습니다.",
    art_style_ko:
      "순간적인 빛과 대기의 변화를 포착하기 위해 야외에서 직접 그리는 방식을 중시했습니다. 윤곽선보다 색채의 병치와 짧은 붓질로 형태의 윤곽을 암시합니다. 건초더미·포플러·루앙 대성당처럼 같은 주제를 반복한 연작이 대표적입니다. 말년 수련 작품에서는 지평선을 없애고 수면의 반사에 집중해 추상에 가까운 화면을 만들었습니다. 전시장에서는 멀리서의 인상과 가까이서의 색점·질감을 번갈아 관찰해 보세요. 같은 모티프를 여러 캔버스에 나눠 그리며 빛의 변화를 기록했습니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/claude-monet-18495",
      "https://www.musee-orangerie.fr/en/node/197502",
      "https://www.metmuseum.org/essays/claude-monet-1840-1926",
    ],
  },
  {
    key: "pierre-auguste-renoir",
    name_ko: "오귀스트 르누아르",
    name: "Pierre-Auguste Renoir",
    aliases: ["Pierre Auguste Renoir", "Auguste Renoir", "피에르 오귀스트 르누아르", "르누아르"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1841–1919",
    places_ko: "파리 · 프랑스",
    life_ko:
      "1841년 리모주에서 태어나 파리에서 성장했습니다. 도자기 장식을 배우며 그림을 익힌 뒤 글레르 화실에서 모네 등과 교류했습니다. 1870년대 인상주의 전시에 참여하며 파리의 여가와 인물을 따뜻한 빛으로 그렸습니다. 1870년대 후반 이후 그룹전을 떠나 고전 회화를 연구했고, 1881년 이탈리아 여행으로 양식 전환을 심화했습니다. 말년에는 손의 불편함 속에서도 붓을 이어가며 인물과 누드를 탐구하다 1919년 카뉴쉬르메르에서 별세했습니다.",
    art_style_ko:
      "초기에는 밝은 야외 빛과 느슨한 붓질로 인물과 군상을 그렸습니다. 피부와 의상의 따뜻한 색조, 부드러운 광선 처리가 특징입니다. 1880년대부터는 구조와 윤곽을 강조하며 조각처럼 단단한 인체 표현으로 옮아갔습니다. 풍경은 인상주의적으로 남기면서도 인물은 더 선명하게 구획하는 대비가 나타납니다. 미술관에서는 초기의 번지는 빛과 중기 이후의 윤곽·입체감을 비교해 보시면 변화가 분명해집니다. 인물의 살결과 옷감의 온기를 색채로 전달하는 데 특히 능숙했습니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/pierre-auguste-renoir-20487",
      "https://www.metmuseum.org/toah/hd/augu/hd_augu.htm",
    ],
  },
  {
    key: "edgar-degas",
    name_ko: "에드가 드가",
    name: "Edgar Degas",
    aliases: ["Hilaire Germain Edgar Degas", "드가"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1834–1917",
    places_ko: "파리",
    life_ko:
      "1834년 파리의 부유한 가문에서 태어났습니다. 고전 교육을 받은 뒤 루브르에서 르네상스 작품을 모사하며 선을 훈련했습니다. 1850년대 후반 이탈리아를 여행하며 프레스코와 고전 회화에 깊이 연마했습니다. 인상주의 전시에는 참여했으나 야외 사생보다는 실내와 현대 일상을 선호했습니다. 만년에는 시력 저하 속에서도 파스텔과 조각을 이어가다 1917년 파리에서 세상을 떠났습니다. 사진과 일본 판화에 대한 관심은 그의 구도 실험과 오래 맞물려 있었습니다.",
    art_style_ko:
      "무희·세탁부·경마 등 현대 도시의 동작을 관찰의 대상으로 삼았습니다. 일본 판화와 사진의 영향으로 비대칭 구도와 대담한 화면 절단을 사용합니다. 선묘를 중시하면서도 파스텔·모노타이프·유화 등 매체 실험을 반복했습니다. 순간적인 자세와 반복 연습의 장면을 통해 움직임의 리듬을 포착합니다. 전시장에서는 인물이 잘린 자리, 높은 시점, 색채의 층이 어떻게 시선을 유도하는지 보시면 좋습니다. 무대 뒤와 연습실처럼 ‘보여지지 않는 노동’의 공간도 자주 그렸습니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/edgar-degas-10947",
      "https://www.metmuseum.org/essays/edgar-degas-1834-1917-painting-and-drawing",
    ],
  },
  {
    key: "paul-cezanne",
    name_ko: "폴 세잔",
    name: "Paul Cézanne",
    aliases: ["Paul Cezanne", "세잔"],
    descriptor_ko: "프랑스 화가 · 후기인상주의",
    lifespan: "1839–1906",
    places_ko: "엑상프로방스 · 파리",
    life_ko:
      "1839년 엑상프로방스에서 태어났습니다. 파리에서 공부했으나 살롱의 반복적 거절을 겪으며 고향과 파리를 오갔습니다. 1870년대 피사로와 교류하며 인상주의적 야외 작업을 경험했습니다. 이후에는 프로방스로 돌아와 정물·목욕하는 인물·생빅투아르 산을 반복적으로 탐구했습니다. 1906년 엑상프로방스에서 별세했으며, 그의 구조적 회화는 이후 입체주의에 큰 영향을 주었습니다. 친구 에밀 졸라와의 결별 이후에도 프로방스의 모티프를 고집스럽게 반복했습니다.",
    art_style_ko:
      "초기의 어두운 톤과 팔레트 나이프 질감에서 점차 절제된 색면 구성으로 옮아갔습니다. 형태를 색의 미묘한 단계와 ‘구축적 붓질’로 쌓아 올리는 방식이 핵심입니다. 원근을 엄격히 따르기보다 여러 시점을 한 화면에 병치하기도 합니다. 정물에서는 과일과 천의 부피를, 풍경에서는 산과 나무의 기하학적 골격을 강조합니다. 미술관에서는 윤곽선 대신 색면의 경계가 형태를 만드는지 가까이서 확인해 보세요. 사과와 산을 반복하며 보는 방식을 재구성하려 했습니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/paul-cezanne-7541",
      "https://www.metmuseum.org/essays/paul-cezanne-1839-1906",
    ],
  },
  {
    key: "katsushika-hokusai",
    name_ko: "가쓰시카 호쿠사이",
    name: "Katsushika Hokusai",
    aliases: ["Hokusai", "호쿠사이", "葛飾北斎"],
    descriptor_ko: "일본 우키요에 화가 · 목판화",
    lifespan: "1760–1849",
    places_ko: "에도(도쿄)",
    life_ko:
      "1760년경 에도에서 태어나 우키요에 화공으로 활동했습니다. 여러 화호를 바꾸며 배우·풍속·풍경을 폭넓게 그렸습니다. 만년에 가까워질수록 풍경과 자연 모티프에 집중했습니다. 1830년대 《후가쿠 삼십육경》 연작으로 후지산을 다양한 시점과 날씨 속에서 탐구했습니다. 1849년 에도에서 생을 마감할 때까지 장수를 누리며 많은 판화와 화보를 남겼습니다. 그는 스스로를 그리기 시작한 지 오래된 화공이라 부르며 끝까지 습작을 강조했습니다. 만년의 화보는 후대 화가들에게 구성과 선의 교본처럼 읽혔습니다.",
    art_style_ko:
      "목판화의 선과 평평한 색면을 활용해 대담한 구성을 만들었습니다. 후지산을 중심으로 인물·도로·바다를 배치하며 가까운 것과 먼 것의 대비를 강조합니다. 파도와 구름처럼 움직임이 큰 형태를 장식적 리듬으로 정리하는 점이 특징입니다. 풍속화의 전통을 풍경 장르로 확장해 명소 그림의 가능성을 넓혔습니다. 전시에서는 인쇄의 그라데이션, 여백, 시점의 높낮이를 함께 보시면 구성의 의도가 드러납니다. 과장된 파도와 작은 인물의 대비는 자연의 규모를 감각적으로 전달합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/hoku/hd_hoku.htm",
      "https://www.britishmuseum.org/collection/term/BIOG31439",
    ],
  },
  {
    key: "georges-seurat",
    name_ko: "조르주 쇠라",
    name: "Georges Seurat",
    aliases: ["쇠라"],
    descriptor_ko: "프랑스 화가 · 신인상주의",
    lifespan: "1859–1891",
    places_ko: "파리",
    life_ko:
      "1859년 파리에서 태어났습니다. 에콜 데 보자르에서 앵그르 계열의 소묘를 익히며 고전적 구성을 학습했습니다. 인상주의의 야외 색채를 연구하되, 더 체계적인 방법을 모색했습니다. 1880년대 중반 점묘법에 기초한 대형 현대 풍속을 발표하며 신인상주의의 중심이 되었습니다. 짧은 화업 끝에 1891년 파리에서 세상을 떠났습니다. 이론과 관찰을 결합한 그의 방법은 짧은 생애에도 큰 영향을 남겼습니다. 대규모 작품을 준비할 때 수많은 습작과 드로잉을 남겼습니다.",
    art_style_ko:
      "작은 색점을 병치해 시청각적 혼합을 유도하는 점묘·분할주의 기법을 발전시켰습니다. 인상주의의 즉흥성 대신 고전적 균형과 기념비적 구도를 추구했습니다. 강변·공원·여가의 군상을 현대 생활의 주제로 다루면서도 화면은 정적입니다. 콩테 소묘에서는 미세한 명암 단계로 유사한 진동감을 만듭니다. 전시장에서는 가까이서의 색점과 떨어져서 합쳐지는 색조를 번갈아 관찰하는 것이 핵심입니다. 색채 이론은 화면의 질서를 만드는 도구였지, 장식적 효과가 전부가 아니었습니다.",
    source_urls: [
      "https://www.artic.edu/artists/40810/georges-seurat",
      "https://www.nationalgallery.org.uk/artists/georges-seurat",
      "https://www.metmuseum.org/toah/hd/seur/hd_seur.htm",
    ],
  },
  {
    key: "winslow-homer",
    name_ko: "윈즐로 호머",
    name: "Winslow Homer",
    aliases: ["호머"],
    descriptor_ko: "미국 화가 · 사실주의",
    lifespan: "1836–1910",
    places_ko: "미국 · 메인",
    life_ko:
      "1836년 보스턴에서 태어나 상업 판화와 잡지 삽화로 경력을 시작했습니다. 남북전쟁 시기 《하퍼스 위클리》 통신 화가로 전선을 취재했습니다. 1870년대 수채화를 본격화하며 미국 각지를 여행했습니다. 1881–83년 영국 컬러코츠에 머문 뒤, 1883년 메인주 프라우츠넥에 정착했습니다. 만년에는 해안 풍경을 집중적으로 그리다 1910년 프라우츠넥 작업실에서 세상을 떠났습니다. 버뮤다와 플로리다 등지로의 여행은 후기 수채화의 색채를 넓혀 주었습니다.",
    art_style_ko:
      "초기에는 전쟁과 전후 사회의 장면을 서술적으로 그렸습니다. 이후 어부·해안·자연과 인간의 관계를 더 집중적으로 탐구했습니다. 수채화에서는 빛의 투명함과 자유로운 붓질이, 만년 유화 해경에서는 파도의 질량과 움직임이 두드러집니다. 1890년대 이후에는 서사보다 바다 자체의 힘과 대기 효과로 옮아갑니다. 미술관에서는 수평선·파도 덩어리·인물의 비율이 긴장감을 어떻게 만드는지 보시면 좋습니다. 인물이 사라져도 바다의 리듬만으로 극적인 긴장감을 유지합니다.",
    source_urls: [
      "https://www.metmuseum.org/essays/winslow-homer-1836-1910",
      "https://www.nga.gov/collection/artist-info.1404.html",
    ],
  },
  {
    key: "gustave-courbet",
    name_ko: "귀스타브 쿠르베",
    name: "Gustave Courbet",
    aliases: ["쿠르베"],
    descriptor_ko: "프랑스 화가 · 사실주의",
    lifespan: "1819–1877",
    places_ko: "오르낭 · 파리",
    life_ko:
      "1819년 프랑스 동부 오르낭에서 태어났습니다. 파리에서 활동하며 살롱에 농촌과 일상의 대작을 제출해 논쟁을 일으켰습니다. 이상을 배제한 사실주의 입장을 공개적으로 주장하며 미술의 사회적 역할을 강조했습니다. 1871년 파리 코뮌과 관련된 혐의로 투옥된 뒤, 1873년 스위스로 망명했습니다. 1877년 스위스에서 별세했습니다. 스스로 독립 전시를 열며 제도 밖의 발표 방식도 실험했습니다. 오르낭의 풍경과 인물은 평생 그의 중요한 출발점이었습니다.",
    art_style_ko:
      "역사화에 쓰이던 큰 화면에 농민·노동자·지역 공동체의 장면을 올렸습니다. 이상화된 미보다 관찰된 신체와 물질의 질감을 강조합니다. 두꺼운 물감과 팔레트 나이프 질감으로 흙·돌·직물의 무게를 전달합니다. 풍경과 자화상에서도 자기를 신화화하기보다 현재의 존재로 제시하는 경향이 있습니다. 전시장에서는 인물의 크기, 화면의 평평함, 세부 이상화의 거부를 함께 보시면 사실주의의 도전이 분명해집니다. 가까운 거리에서 보면 물감의 물질성이 주제만큼 강하게 다가옵니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/gustave-courbet-9278",
      "https://www.metmuseum.org/toah/hd/gust/hd_gust.htm",
    ],
  },
  {
    key: "mary-cassatt",
    name_ko: "메리 카사트",
    name: "Mary Cassatt",
    aliases: ["카사트"],
    descriptor_ko: "미국 화가 · 인상주의",
    lifespan: "1844–1926",
    places_ko: "파리 · 미국",
    life_ko:
      "1844년 펜실베이니아에서 태어나 어린 시절 유럽을 오가며 자랐습니다. 펜실베이니아 미술아카데미를 거친 뒤 파리에서 공부하고 살롱에 입선했습니다. 1877년 드가의 초대로 인상주의 그룹에 합류해 여러 차례 출품했습니다. 어머니와 아이, 여성의 일상을 중심으로 파리에서 작업했습니다. 미국 출신으로서 인상주의와 공식적으로 연결된 드문 사례로 평가되며, 1926년 프랑스에서 세상을 떠났습니다. 미국 수집가들에게 인상주의 작품을 소개하는 역할도 함께 했습니다.",
    art_style_ko:
      "실내와 상자석 등 여성의 일상 공간을 친밀한 시선으로 구성합니다. 드가의 영향으로 비대칭 구도와 대담한 절단을 활용하면서도 색채는 밝고 조화롭습니다. 파스텔과 컬러 판화에서도 평면적 색면과 선묘를 실험했습니다. 모성 주제를 감상적으로만 다루지 않고, 시선·손짓·공간 관계로 심리와 친밀함을 암시합니다. 미술관에서는 인물의 시선 방향과 여백, 패턴의 평면성을 주의 깊게 보시면 좋습니다. 일본 판화의 평면성과 패턴도 그녀의 구도에 자주 스며듭니다. 관객과의 거리감을 조절하는 구도가 친밀함과 관찰을 동시에 만듭니다.",
    source_urls: [
      "https://www.metmuseum.org/essays/mary-stevenson-cassatt-1844-1926",
      "https://www.nga.gov/collection/artist-info.1153.html",
    ],
  },
  {
    key: "camille-pissarro",
    name_ko: "카미유 피사로",
    name: "Camille Pissarro",
    aliases: ["피사로"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1830–1903",
    places_ko: "프랑스 · 파리",
    life_ko:
      "1830년 당시 덴마크령 세인트토머스에서 태어났습니다. 파리에서 코로와 쿠르베를 연구하며 풍경 작업을 시작했습니다. 인상주의 전시 여덟 번에 모두 참여한 핵심 인물이었습니다. 1880년대 중반에는 쇠라·시냐크와 교류하며 신인상주의 기법을 잠시 시도했습니다. 만년에는 다시 자유로운 인상주의적 붓질로 돌아와 도시와 교외를 그리다 1903년 파리에서 별세했습니다. 프랑코-프로이센 전쟁 시기에는 런던으로 피신해 모네와 교류했습니다. 자녀들에게도 회화를 가르치며 작업과 교육을 병행했습니다.",
    art_style_ko:
      "시골의 밭과 농민 노동, 도시의 거리와 항구를 꾸준히 관찰했습니다. 대기와 계절의 변화에 민감한 색채 조율이 두드러집니다. 신인상주의 시기에는 작은 색점으로 더 체계적인 화면을 만들었고, 이후 다시 유연한 붓질로 복귀했습니다. 젊은 화가들에게 열린 조언자로 알려져 교류의 축이 되기도 했습니다. 전시장에서는 같은 장소의 여러 시점·날씨 표현을 비교하면 그의 관찰법이 분명해집니다. 농촌과 도시를 오가며 근대 풍경의 폭을 넓힌 화가입니다. 작은 터치의 밀도가 대기의 두께를 느끼게 합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/camille-pissarro-19966",
      "https://www.metmuseum.org/toah/hd/cami/hd_cami.htm",
    ],
  },
  {
    key: "berthe-morisot",
    name_ko: "베르트 모리조",
    name: "Berthe Morisot",
    aliases: ["모리조"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1841–1895",
    places_ko: "파리",
    life_ko:
      "1841년 파리의 상류층 가정에서 태어났습니다. 살롱에 출품하며 경력을 시작한 뒤, 1868년경 루브르에서 마네를 만났습니다. 1874년 인상주의 첫 전시에 참여했고, 여덟 번 중 일곱 번에 출품했습니다. 같은 해 외젠 마네와 결혼한 뒤에도 독립적으로 작업을 이어갔습니다. 여성 인상주의 화가로서 동료들과 동등하게 전시에 참여하다 1895년 파리에서 세상을 떠났습니다. 마네의 모델이기도 했지만, 동료들 사이에서는 독립된 화가로 평가받았습니다. 딸 쥘리를 자주 그리며 가족 일상을 화면의 중심으로 삼았습니다.",
    art_style_ko:
      "정원·실내·공원 등 여성과 아이의 일상을 주요 소재로 삼았습니다. 빠른 붓질과 밝은 파스텔 톤으로 빛의 흔들림을 포착합니다. 미완성처럼 보이는 표면을 허용하며 손의 움직임을 화면에 남깁니다. 로코코의 밝은 색조를 의식하면서도 이상화된 서사보다는 현재의 장면을 중시했습니다. 미술관에서는 붓질의 방향과 여백, 인물과 배경의 경계가 얼마나 열려 있는지 보시면 좋습니다. 흰색과 회색의 미묘한 변화가 화면의 공기를 만듭니다. 인물과 풍경의 경계가 열려 있어 순간의 빛이 더 생생합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/berthe-morisot-18069",
      "https://www.nationalgallery.org.uk/artists/berthe-morisot",
      "https://www.nga.gov/collection/artist-info.1725.html",
    ],
  },
  {
    key: "rembrandt",
    name_ko: "렘브란트",
    name: "Rembrandt van Rijn",
    aliases: ["Rembrandt", "Rembrandt Harmensz. van Rijn"],
    descriptor_ko: "네덜란드 화가 · 바로크",
    lifespan: "1606–1669",
    places_ko: "레이덴 · 암스테르담",
    life_ko:
      "1606년 레이덴에서 태어났습니다. 스바넌버르흐와 라스트만에게 배운 뒤 고향에서 활동을 시작했습니다. 1630년대 초 암스테르담으로 옮겨 초상과 역사화로 명성을 얻었습니다. 1642년 《야경》을 전후로 양식이 더 사색적으로 변했고, 이후 재정 위기 속에서도 작업을 이어갔습니다. 만년에도 주요 주문을 받으며 활동하다 1669년 암스테르담에서 별세했습니다. 판화에서도 빛과 이야기의 극적 구성을 적극적으로 탐구했습니다. 암스테르담의 다양한 후원자층과 함께 성장하고 변화했습니다.",
    art_style_ko:
      "강한 명암 대비로 장면의 극적 초점을 만듭니다. 초기에는 정밀한 묘사가, 후기에는 더 자유롭고 두꺼운 붓질이 두드러집니다. 초상·자화상·성서 장면에서 인물의 심리와 관계의 미묘함을 관찰합니다. 단체 초상에서도 정적인 배열 대신 동작과 순간을 구성에 넣었습니다. 전시장에서는 빛의 방향, 어두운 배경 속 살결의 질감, 후기 표면의 거칠기를 가까이서 보시면 좋습니다. 자화상을 통해 나이와 역할, 표현의 가능성을 평생 시험했습니다. 어두운 바탕 위에서 손과 얼굴만 밝히는 구성이 자주 반복됩니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/people/rembrandt-van-rijn",
      "https://www.metmuseum.org/toah/hd/rmbt/hd_rmbt.htm",
    ],
  },
  {
    key: "johannes-vermeer",
    name_ko: "요하네스 페르메이르",
    name: "Johannes Vermeer",
    aliases: ["Jan Vermeer", "Vermeer", "페르메이르"],
    descriptor_ko: "네덜란드 화가 · 델프트 회화",
    lifespan: "1632–1675",
    places_ko: "델프트",
    life_ko:
      "1632년 델프트에서 태어나 생애 대부분을 그 도시에서 보냈습니다. 화가 조합의 일원으로 활동했으나 제자나 대규모 공방에 대한 기록은 거의 없습니다. 소수의 후원자 중심으로 작품을 제작해 현존 작품 수가 매우 적습니다. 실내 풍속과 도시 전망을 천천히 다듬으며 작업했습니다. 1675년 델프트에서 세상을 떠났고, 명성은 19세기 말에 본격적으로 재평가되었습니다. 델프트의 좁은 후원자 네트워크 안에서 천천히 완성도를 높이는 방식을 택했습니다. 현존작이 적어 각각의 실내 장면이 더욱 신중하게 읽힙니다.",
    art_style_ko:
      "창문으로 들어오는 자연광이 벽과 사물에 닿는 방식을 정밀하게 관찰합니다. 실내의 여성과 일상을 고요한 구도로 다루며 공간의 깊이를 측정하듯 배치합니다. 색면은 절제되어 있고, 세부 하이라이트로 질감을 암시합니다. 풍속화의 서사보다 빛·비율·침묵의 균형이 화면을 이끕니다. 미술관에서는 창문 쪽 빛, 지도·타일·직물의 질감, 인물의 시선이 만드는 정적을 천천히 따라가 보세요. 작은 화면 안에서도 비례와 침묵의 균형이 또렷합니다. 작은 하이라이트가 금속과 천의 질감을 또렷이 구분합니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/people/johannes-vermeer",
      "https://www.metmuseum.org/toah/hd/verm/hd_verm.htm",
    ],
  },
  {
    key: "paul-gauguin",
    name_ko: "폴 고갱",
    name: "Paul Gauguin",
    aliases: ["고갱"],
    descriptor_ko: "프랑스 화가 · 후기인상주의",
    lifespan: "1848–1903",
    places_ko: "파리 · 브르타뉴 · 타히티",
    life_ko:
      "1848년 파리에서 태어나 어린 시절의 일부를 페루에서 보냈습니다. 선원과 증권중개인으로 일한 뒤 독학으로 그림을 시작했습니다. 피사로의 소개로 인상주의 전시에 참여했습니다. 브르타뉴 퐁타뱅을 거쳐 타히티와 마르키즈 제도로 옮겨 작업했습니다. 유럽의 산업 사회를 떠나 다른 환경을 찾으려 한 행보는 논쟁적이지만, 1903년 프랑스령 폴리네시아에서 별세했습니다. 퐁타뱅에서는 베르나르 등과 교류하며 색면 표현을 더 단순화했습니다. 타히티 체류는 단일한 사건이 아니라 여러 차례의 이동으로 이어졌습니다.",
    art_style_ko:
      "인상주의의 순간 묘사에서 벗어나 단순화된 형태와 평평한 색면을 사용했습니다. 윤곽을 강조하고 원근을 압축해 장식적·상징적 화면을 만듭니다. 브르타뉴와 남태평양 소재를 통해 일상과 신화적 장면을 결합했습니다. 회화뿐 아니라 판화·조각·공예 경계에서도 실험했습니다. 전시장에서는 색면의 경계, 평면성, 시선의 단순화가 서양 원근법과 어떻게 다른지 비교해 보시면 좋습니다. 색을 ‘보고 느낀 그대로’보다 ‘구성의 필요’에 따라 배치하는 경향이 강합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/paul-gauguin-12892",
      "https://www.metmuseum.org/toah/hd/gaug/hd_gaug.htm",
      "https://www.nga.gov/collection/artist-info.1330.html",
    ],
  },
  {
    key: "gustav-klimt",
    name_ko: "구스타프 클림트",
    name: "Gustav Klimt",
    aliases: ["클림트"],
    descriptor_ko: "오스트리아 화가 · 빈 분리파",
    lifespan: "1862–1918",
    places_ko: "빈",
    life_ko:
      "1862년 빈 근교에서 태어났습니다. 응용미술학교에서 장식과 벽화를 배우며 공적 장식 작업을 시작했습니다. 1897년 빈 분리파 창립에 참여하며 기존 아카데미 체제에 도전했습니다. 초상과 알레고리, 장식적 화면으로 빈의 주요 후원을 받았습니다. 공공 천장화 논쟁을 겪기도 했으며, 1918년 빈에서 세상을 떠났습니다. 빈 분리파 전시와 장식 작업을 통해 새로운 미술 환경을 만들려 했습니다. 장식미술 훈련은 후기 황금빛 화면의 기술적 바탕이 되었습니다.",
    art_style_ko:
      "인물의 심리와 장식 문양을 한 화면에 결합합니다. 금박과 평면적 패턴으로 공간을 압축하고, 얼굴·손 등 일부만 사실적으로 남기기도 합니다. 상징주의와 아르누보의 장식 언어를 초상·알레고리에 적용했습니다. 초기 공공 벽화에서 후기 풍경과 초상으로 소재는 넓어지지만, 화면의 장식적 밀도는 유지됩니다. 미술관에서는 금빛 평면과 인체 모델링의 대비, 패턴의 반복 리듬을 보시면 좋습니다. 장식은 배경이 아니라 의미와 리듬을 만드는 주된 언어입니다. 얼굴의 사실성과 장식 평면의 대비가 시선의 초점을 만듭니다.",
    source_urls: [
      "https://www.belvedere.at/en/gustav-klimt",
      "https://www.metmuseum.org/toah/hd/klim/hd_klim.htm",
    ],
  },
  {
    key: "francisco-goya",
    name_ko: "프란시스코 고야",
    name: "Francisco Goya",
    aliases: ["Francisco de Goya", "Francisco José de Goya y Lucientes", "Goya (Francisco de Goya y Lucientes)", "프란시스코 데 고야", "고야"],
    descriptor_ko: "스페인 화가 · 낭만주의",
    lifespan: "1746–1828",
    places_ko: "스페인 · 보르도",
    life_ko:
      "1746년 스페인 푸엔데토도스에서 태어났습니다. 사라고사와 마드리드에서 학습한 뒤 왕실 태피스트리 만화 작업으로 궁정과 연결되었습니다. 궁정 화가로서 초상을 그리며 지위를 쌓았습니다. 전쟁과 정치적 격변의 시기를 지나 판화 연작과 어두운 후기작을 남겼습니다. 청력 저하 이후에도 판화와 초상 작업을 멈추지 않았습니다. 만년에는 보르도로 이주해 1828년 그곳에서 별세했습니다. 궁정 초상과 개인 판화를 병행하며 표현의 폭을 넓힌 긴 화업이었습니다.",
    art_style_ko:
      "초기에는 밝은 풍속과 궁정 장식에 가까운 장면이 많았습니다. 이후 초상에서는 관찰의 예리함과 자유로운 붓질이 두드러집니다. 판화에서는 사회 풍자와 폭력의 장면을 날카로운 명암으로 구성합니다. 후기 작품은 상상과 현실의 경계를 흐리며 더 대담한 형태 왜곡을 허용합니다. 판화의 검은 선은 회화의 붓질과는 다른 날카로운 리듬을 만듭니다. 전시장에서는 살롱 초상의 절제된 빛과 판화·후기작의 거친 대비를 비교해 보시면 시기 변화가 분명합니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/goya-y-lucientes-francisco-de/b88fd42c-5fcc-4cdb-b337-dab60bd18ea6",
      "https://www.metmuseum.org/toah/hd/goya/hd_goya.htm",
    ],
  },
  {
    key: "edouard-manet",
    name_ko: "에두아르 마네",
    name: "Édouard Manet",
    aliases: ["Edouard Manet", "마네"],
    descriptor_ko: "프랑스 화가 · 근대 회화",
    lifespan: "1832–1883",
    places_ko: "파리",
    life_ko:
      "1832년 파리에서 태어났습니다. 해군 장교의 길을 접은 뒤 토마 쿠튀르 밑에서 공부하고 루브르를 모사했습니다. 1860년대 《풀밭 위의 점심》《올랭피아》 등으로 살롱에서 격렬한 논쟁을 불러일으켰습니다. 인상주의 전시에는 참여하지 않았으나 모네·모리조 등과 교류하며 현대 주제를 공유했습니다. 말년에도 정물과 인물을 이어가다 1883년 파리에서 별세했습니다. 살롱에서의 인정과 거부를 오가며 근대 회화의 쟁점을 드러냈습니다. 스페인 회화 수집과 여행은 그의 인물 표현에 자극을 주었습니다.",
    art_style_ko:
      "현대 도시의 인물과 일상을 고전 구성의 뼈대 위에 올려 재해석했습니다. 중간 톤을 줄이고 밝은 면과 어두운 면을 대담하게 맞붙여 평면성을 강조합니다. 넓은 붓질과 간결한 음영으로 ‘완성된 살롱 화풍’과 거리를 둡니다. 스페인 회화와 일본 판화의 자극도 구도와 시선 처리에 나타납니다. 미술관에서는 윤곽의 단단함, 배경의 평평함, 시선의 직설성을 중심으로 보시면 좋습니다. 관객을 똑바로 바라보는 시선은 그의 근대성을 읽는 중요한 단서입니다. 검은색의 사용은 형태를 단순화하면서도 무게를 줍니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/edouard-manet-16354",
      "https://www.metmuseum.org/essays/edouard-manet-1832-1883",
    ],
  },
  {
    key: "utagawa-hiroshige",
    name_ko: "우타가와 히로시게",
    name: "Utagawa Hiroshige",
    aliases: ["Ando Hiroshige", "Hiroshige", "히로시게"],
    descriptor_ko: "일본 우키요에 화가 · 목판화",
    lifespan: "1797–1858",
    places_ko: "에도(도쿄)",
    life_ko:
      "1797년 에도에서 태어나 우타가와파에서 우키요에를 배웠습니다. 초기에는 배우화 등도 그렸으나 이후 풍경화로 명성을 쌓았습니다. 1830년대 《도카이도 오십삼차》로 여행길의 명소와 날씨를 널리 알렸습니다. 만년에는 《명소 에도 백경》 등으로 에도의 거리와 계절을 탐구했습니다. 여행과 계절의 정서를 대중적 판화 연작으로 퍼뜨린 그의 작업은 유럽 화가들에게도 자극을 주었습니다. 에도의 일상 공간을 명소 그림의 중심으로 끌어올린 점이 중요합니다. 1858년 에도에서 세상을 떠났습니다.",
    art_style_ko:
      "비·눈·안개 같은 대기 변화를 목판의 그라데이션으로 섬세하게 표현합니다. 호쿠사이의 대담한 구성과 달리 친숙한 시점과 서정적인 거리감이 두드러집니다. 도로·다리·상점가 등 일상 공간을 명소 그림으로 승화했습니다. 세로 구도와 과감한 전경 배치로 깊이감을 만듭니다. 전시에서는 비의 사선, 야간의 색면, 작은 인물의 비율이 분위기를 어떻게 만드는지 보시면 좋습니다. 날씨의 정서를 색면과 여백으로 번역하는 능력이 돋보입니다. 전경의 큰 요소가 시야를 가리며 깊이를 역설적으로 강화합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/hiro/hd_hiro.htm",
      "https://www.britishmuseum.org/collection/term/BIOG31124",
    ],
  },
  {
    key: "piet-mondrian",
    name_ko: "피에트 몬드리안",
    name: "Piet Mondrian",
    aliases: ["Pieter Cornelis Mondriaan", "몬드리안"],
    descriptor_ko: "네덜란드 화가 · 신조형주의",
    lifespan: "1872–1944",
    places_ko: "네덜란드 · 파리 · 뉴욕",
    life_ko:
      "1872년 네덜란드 아메르스포르트에서 태어났습니다. 암스테르담에서 풍경과 정물을 그리며 출발했습니다. 1911년경 입체주의를 접한 뒤 파리로 옮겨 형태를 점점 추상화했습니다. 데 스테일과 함께 신조형주의를 정립했고, 이후 런던을 거쳐 뉴욕으로 이주했습니다. 만년 뉴욕에서 리듬이 더 활발한 화면을 탐구하다 1944년 별세했습니다. 신지학에 대한 관심은 초기 상징적 작품과 이후 추상 탐구의 배경이 되었습니다. 파리와 뉴욕의 도시 환경은 추상 화면의 리듬에도 영향을 주었습니다.",
    art_style_ko:
      "초기 풍경의 나무와 파사드를 단순화하다가 수직·수평선만 남기는 방향으로 나아갔습니다. 원색과 흑·백·회색의 직사각형 면으로 균형을 탐구합니다. 자연 모티프를 출발점으로 삼되, 최종적으로는 재현을 떠나 관계의 질서를 그립니다. 뉴욕 시기에는 색선과 리듬이 더 활발해진 화면이 나타납니다. 미술관에서는 선 두께·면의 크기·여백의 비대칭 균형이 화면을 안정시키는 방식을 관찰해 보세요. 격자 안에서도 면의 크기와 위치는 대칭이 아니라 긴장된 균형입니다.",
    source_urls: [
      "https://www.moma.org/artists/4057",
      "https://www.tate.org.uk/art/artists/piet-mondrian-1651",
    ],
  },
  {
    key: "leonardo-da-vinci",
    name_ko: "레오나르도 다 빈치",
    name: "Leonardo da Vinci",
    aliases: ["Léonard de Vinci", "Leonard de Vinci", "Leonardo di ser Piero da Vinci", "Léonard de Vinci (Leonardo di ser Piero da Vinci, dit Leonardo da Vinci)"],
    descriptor_ko: "이탈리아 화가 · 르네상스",
    lifespan: "1452–1519",
    places_ko: "피렌체 · 밀라노 · 프랑스",
    life_ko:
      "1452년 빈치 인근에서 태어났습니다. 피렌체에서 베로키오 공방에 들어가 회화와 조각을 배웠습니다. 밀라노와 피렌체를 오가며 궁정과 후원자 밑에서 활동했습니다. 인체·자연·기계에 대한 관찰을 노트에 남기며 회화와 연구를 병행했습니다. 만년에는 프랑스에 머물다 1519년 클로뤼세에서 세상을 떠났습니다. 남긴 노트와 소묘는 회화 못지않게 후대 연구에서 중요하게 다뤄집니다. 밀라노와 피렌체에서의 후원 관계는 대형 주문의 조건을 바꿨습니다. 남긴 미완성 계획도 그의 탐구 범위를 보여 줍니다.",
    art_style_ko:
      "스푸마토로 윤곽을 부드럽게 녹여 공기 원근과 심리적 깊이를 만듭니다. 인체의 해부학적 관찰을 바탕으로 포즈와 손짓을 정교하게 설계합니다. 완성작 수는 적지만 소묘와 습작에서 실험의 폭이 넓습니다. 초상과 종교화 모두에서 표정과 시선의 미묘한 긴장을 중시합니다. 전시장에서는 가장자리의 흐림, 빛의 점진, 손과 눈의 상호 관계를 천천히 따라가 보시면 좋습니다. 관찰과 이상화가 한 화면에서 만나는 지점을 찾는 화가였습니다. 손의 제스처는 이야기의 방향을 조용히 안내합니다.",
    source_urls: [
      "https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana",
      "https://www.metmuseum.org/essays/leonardo-da-vinci-1452-1519",
    ],
  },
  {
    key: "pablo-picasso",
    name_ko: "파블로 피카소",
    name: "Pablo Picasso",
    aliases: ["피카소"],
    descriptor_ko: "스페인 화가 · 입체주의",
    lifespan: "1881–1973",
    places_ko: "스페인 · 파리 · 프랑스",
    life_ko:
      "1881년 스페인 말라가에서 태어났습니다. 바르셀로나와 마드리드에서 미술 교육을 받은 뒤 파리로 활동 중심을 옮겼습니다. 20세기 초 청색·장밋빛 시기를 지나 브라크와 함께 입체주의를 발전시켰습니다. 이후에도 고전주의·초현실주의적 요소를 넘나들며 매체를 확장했습니다. 긴 생애 동안 양식을 바꾸며 작업하다 1973년 프랑스에서 세상을 떠났습니다. 스페인 내전과 세계대전의 시기를 지나며 정치적 주제도 다루었습니다. 공방과 조수 체계를 활용하면서도 양식의 전환을 스스로 주도했습니다.",
    art_style_ko:
      "하나의 양식에 머무르지 않고 시기에 따라 형태 언어를 바꿉니다. 입체주의에서는 대상을 여러 면으로 분해해 평면 위에 재구성합니다. 선과 윤곽의 힘이 강하고, 인물·정물·신화 주제를 반복적으로 변형합니다. 판화·도자·조각으로도 같은 모티프를 실험했습니다. 미술관에서는 시기별 팔레트와 형태의 해체·재조립 방식을 비교하면 변화가 가장 분명하게 보입니다. 같은 주제를 여러 시기로 다시 그리며 형태의 가능성을 넓혔습니다. 윤곽선이 강해질수록 색면은 더 독립적으로 작동합니다.",
    source_urls: [
      "https://www.moma.org/artists/4609",
      "https://www.tate.org.uk/art/artists/pablo-picasso-1752",
    ],
  },
  {
    key: "alfred-sisley",
    name_ko: "알프레드 시슬레",
    name: "Alfred Sisley",
    aliases: ["시슬레"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1839–1899",
    places_ko: "프랑스 · 파리 근교",
    life_ko:
      "1839년 파리에서 영국인 부모 사이에서 태어났습니다. 상업을 준비하려 런던에 머물렀다가 회화로 방향을 바꿨습니다. 글레르 화실에서 모네·르누아르·바지유를 만났습니다. 인상주의 전시에 참여하며 파리 근교와 센강 일대를 그렸고, 1880년경 모레쉬르루앙 근처에 정착했습니다. 생전에 널리 인정받지 못한 채 1899년 모레에서 별세했습니다. 영국 국적이었으나 활동과 주제의 중심은 프랑스 풍경에 있었습니다. 홍수와 눈 오는 날 같은 대기 조건도 자주 관찰의 대상이 되었습니다.",
    art_style_ko:
      "거의 전적으로 풍경에 전념한 인상주의 화가입니다. 강·하늘·계절의 습기와 빛 변화를 섬세한 색조로 포착합니다. 인물보다 대기와 수면의 반사가 화면의 중심입니다. 구성은 담담하지만 붓질의 방향이 바람과 물의 움직임을 암시합니다. 전시장에서는 하늘과 물의 색 관계, 가로수의 리듬, 날씨에 따른 명도 차이를 비교해 보시면 좋습니다. 극적인 사건보다 평범한 날씨의 미세한 차이를 그리는 화가입니다. 하늘이 화면의 절반 이상을 차지하는 경우도 많아 대기가 주제가 됩니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/alfred-sisley-22284",
      "https://www.metmuseum.org/toah/hd/sisl/hd_sisl.htm",
      "https://www.tate.org.uk/art/artists/alfred-sisley-1948",
    ],
  },
  {
    key: "el-greco",
    name_ko: "엘 그레코",
    name: "El Greco",
    aliases: ["Domenikos Theotokopoulos", "El Greco (Domenikos Theotokopoulos)"],
    descriptor_ko: "그리스 출신 화가 · 매너리즘",
    lifespan: "1541–1614",
    places_ko: "크레타 · 이탈리아 · 톨레도",
    life_ko:
      "1541년 크레타에서 태어나 이콘 화가로 훈련을 받았습니다. 1560년대 후반 베네치아로 옮겨 티치아노와 틴토레토의 세계를 흡수했습니다. 로마를 거쳐 1570년대에 스페인으로 향했고, 톨레도에 정착했습니다. 궁정에서의 성공은 제한적이었으나 톨레도에서 종교화와 초상으로 독자적 위치를 얻었습니다. 1614년 톨레도에서 세상을 떠났습니다. 톨레도의 교회와 귀족 후원 아래에서 독자적 양식을 굳혀 갔습니다. 아들 호르헤 마누엘이 공방을 도우며 작업을 이어갔습니다.",
    art_style_ko:
      "길게 늘어난 인체와 불안정한 비례가 화면의 긴장을 만듭니다. 베네치아적 색채와 비잔틴적 비자연주의를 결합한 독특한 양식입니다. 드라마틱한 빛과 구름, 나선적 구도로 종교적 장면을 고조시킵니다. 초상에서는 정신성과 사회적 지위를 동시에 드러내는 단정함이 보입니다. 미술관에서는 인체의 신장 비율, 색의 차갑고 날카로운 대비, 하늘과 옷주름의 소용돌이를 주의 깊게 보시면 좋습니다. 영적 고양을 시각화하기 위해 비례를 의도적으로 변형했습니다. 불꽃처럼 올라가는 형태는 종교화의 감정을 시각적으로 밀어 올립니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/el-greco-domenikos-theotokopoulos/b031da57-6a7e-43f2-a855-293275efc340",
      "https://www.metmuseum.org/essays/el-greco-1541-1614",
    ],
  },
  {
    key: "james-mcneill-whistler",
    name_ko: "제임스 애벗 맥닐 휘슬러",
    name: "James McNeill Whistler",
    aliases: ["James Abbott McNeill Whistler", "Whistler", "휘슬러"],
    descriptor_ko: "미국 화가 · 미학주의",
    lifespan: "1834–1903",
    places_ko: "미국 · 파리 · 런던",
    life_ko:
      "1834년 미국 매사추세츠에서 태어났습니다. 어린 시절 상트페테르부르크에서 그림을 접했고, 웨스트포인트 퇴학 후 에칭을 배웠습니다. 파리에서 공부한 뒤 런던을 주된 무대로 삼았습니다. ‘예술을 위한 예술’을 주장하며 비평가 러스킨과 소송으로도 유명해졌습니다. 톤과 분위기를 중시한 작업을 이어가다 1903년 런던에서 별세했습니다. 에칭과 석판화에서도 톤의 절제를 중요하게 다루었습니다. 파리와 런던의 미술계를 오가며 국제적 명성을 쌓았습니다. 전시 연출과 액자까지 전체 조화를 중시했습니다.",
    art_style_ko:
      "주제의 이야기보다 톤과 하모니를 우선합니다. 초상과 야경을 ‘편성(arrangement)’이나 ‘야상곡’처럼 음악적 제목으로 다루었습니다. 일본 미술의 평면성과 여백을 흡수해 절제된 화면을 만듭니다. 붓질은 섬세하고, 색은 제한된 음역 안에서 조율됩니다. 전시장에서는 윤곽보다 전체의 회색·갈색 균형, 인물과 배경의 톤 차이를 먼저 보시면 좋습니다. 세부 서사보다 전체의 음색이 작품을 성립시키는 기준이었습니다. 서명 나비 문양조차 화면 균형의 일부로 배치되었습니다.",
    source_urls: [
      "https://www.nga.gov/collection/artist-info.1929.html",
      "https://www.tate.org.uk/art/artists/james-abbott-mcneill-whistler-598",
      "https://www.metmuseum.org/essays/james-mcneill-whistler-1834-1903",
    ],
  },
  {
    key: "jean-baptiste-camille-corot",
    name_ko: "장바티스트 카미유 코로",
    name: "Jean-Baptiste-Camille Corot",
    aliases: ["Jean Baptiste Camille Corot", "Camille Corot", "코로"],
    descriptor_ko: "프랑스 화가 · 바르비종파",
    lifespan: "1796–1875",
    places_ko: "프랑스 · 이탈리아",
    life_ko:
      "1796년 파리에서 태어났습니다. 상업 가문에서 자랐으나 회화로 진로를 바꾸었습니다. 이탈리아를 여러 차례 여행하며 고전적 풍경 구성을 익혔습니다. 프랑스에서는 퐁텐블로 숲과 교외 풍경을 관찰했고, 바르비종파와 교류했습니다. 1875년 파리에서 별세했으며, 부드러운 대기 표현은 이후 인상주의 세대에도 영향을 남겼습니다. 이탈리아에서 배운 구성과 프랑스 야외 관찰을 평생 결합했습니다. 후배 화가들에게 야외 관찰의 중요성을 보여주는 선례가 되었습니다.",
    art_style_ko:
      "초기에는 지형과 나무를 또렷이 관찰한 구축적 풍경이 많습니다. 후기로 갈수록 은빛 대기와 부드러운 명암으로 형태가 녹아듭니다. 야외 스케치를 바탕으로 하면서도 스튜디오에서 조율을 마무리하는 방식을 취했습니다. 신화적 인물을 넣더라도 핵심은 빛의 공기감입니다. 미술관에서는 나뭇잎의 떨림, 중경의 안개, 전체의 은회색 조율을 천천히 보시면 좋습니다. 가까운 나뭇잎의 반짝임과 먼 대기의 흐림을 동시에 다루는 점이 특징입니다. 스튜디오에서 다듬은 톤이 야외 관찰을 시적으로 정리합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/jean-baptiste-camille-corot-8953",
      "https://www.metmuseum.org/toah/hd/crot/hd_crot.htm",
      "https://www.metmuseum.org/toah/hd/bfpn/hd_bfpn.htm",
    ],
  },
  {
    key: "frans-hals",
    name_ko: "프란스 할스",
    name: "Frans Hals",
    aliases: ["할스"],
    descriptor_ko: "네덜란드 화가 · 초상화",
    lifespan: "1582–1666",
    places_ko: "하를럼",
    life_ko:
      "1582/83년경 태어나 하를럼을 중심으로 활동했습니다. 개인 초상과 시민 경비대 단체 초상으로 명성을 얻었습니다. 1616년경 안트베르펜을 방문한 경험이 화면에 더 자유로운 움직임을 더했을 가능성이 있습니다. 장수하며 하를럼 사회 각층의 인물을 그렸습니다. 1666년 하를럼에서 세상을 떠났고, 19세기 사실주의·인상주의 화가들이 그의 붓질을 다시 주목했습니다. 하를럼의 시민 사회를 초상의 주된 무대로 삼았습니다. 장수하는 동안 초상 양식의 변화를 화면에 고스란히 남겼습니다.",
    art_style_ko:
      "즉흥적으로 보이는 빠른 붓질로 생동하는 표정을 포착합니다. 검은 옷과 흰 칼라의 대비 속에서도 회색 계열의 섬세한 번쩍임이 풍부합니다. 단체 초상에서는 인물마다 동작과 시선을 달리해 장면의 활기를 만듭니다. 심리의 신비보다 순간의 성격과 사회적 현존을 중시합니다. 전시장에서는 멀리서의 닮음과 가까이서의 붓 획이 어떻게 분리되는지 보시면 그의 기법이 분명해집니다. 웃는 표정마저도 유형이 아니라 개인적 순간의 포착으로 읽힙니다. 칼라와 소매의 흰 붓질이 인물의 움직임을 증폭합니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/people/frans-hals",
      "https://www.metmuseum.org/essays/frans-hals-158283-1666",
    ],
  },
  {
    key: "peter-paul-rubens",
    name_ko: "페테르 파울 루벤스",
    name: "Peter Paul Rubens",
    aliases: ["Rubens", "루벤스"],
    descriptor_ko: "플랑드르 화가 · 바로크",
    lifespan: "1577–1640",
    places_ko: "안트베르펜 · 이탈리아",
    life_ko:
      "1577년 독일 지겐에서 태어나 어린 시절 안트베르펜으로 이주했습니다. 훈련을 마친 뒤 이탈리아에서 약 8년간 르네상스와 고전 작품을 연구했습니다. 안트베르펜에 돌아와 대규모 공방을 운영하며 제단화와 궁정 주문을 소화했습니다. 외교 사절로도 활동하며 유럽 궁정을 오갔습니다. 바로크 회화의 국제적 중심으로 일하다 1640년 안트베르펜에서 별세했습니다. 수집가이자 인문주의자로서 고전 지식과 회화를 연결했습니다. 제단화는 그의 공방이 가장 큰 규모로 작동한 분야였습니다.",
    art_style_ko:
      "역동적인 대각선 구도와 풍부한 색채로 바로크 장관을 만듭니다. 신화·종교·초상에서 신체의 질량과 움직임을 강조합니다. 티치아노 등 베네치아 색채와 고전 조각의 형태를 흡수해 재해석했습니다. 공방 체계를 통해 스케치와 완성의 단계를 효율적으로 조직했습니다. 미술관에서는 인체의 나선 운동, 살결의 따뜻한 색, 빛의 드라마를 따라가며 보시면 좋습니다. 살결과 옷주름의 운동감이 화면 전체를 하나의 흐름으로 묶습니다. 여러 인물이 얽혀도 시선과 몸짓의 흐름이 끊기지 않습니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/rbn/hd_rbn.htm",
      "https://www.nationalgallery.org.uk/artists/peter-paul-rubens",
      "https://www.nga.gov/collection/artist-info.1847.html",
    ],
  },
  {
    key: "titian",
    name_ko: "티치아노",
    name: "Titian",
    aliases: ["Tiziano Vecellio", "Titian (Tiziano Vecellio)", "티치아노 베첼리오"],
    descriptor_ko: "이탈리아 화가 · 베네치아 르네상스",
    lifespan: "1488–1576",
    places_ko: "베네치아",
    life_ko:
      "1488/90년경 베네치아 공화국에서 태어났습니다. 베네치아에서 조르조네 등과 교류하며 성장했습니다. 페라라·교황청·신성로마제국 등 국제적 후원을 받았습니다. 긴 생애 동안 초상·신화·종교화를 아우르며 양식을 변화시켰습니다. 만년까지 작업하다 1576년 베네치아에서 세상을 떠났습니다. 황제와 교황을 포함한 최고위 후원자들과 직접 교류했습니다. 베네치아 화파의 색채 전통을 유럽 전역의 궁정 취향과 연결했습니다. 긴 수명 덕분에 여러 세대의 양식 변화를 몸소 관통했습니다.",
    art_style_ko:
      "풍부한 색채와 공기감으로 베네치아 회화의 중심을 이룹니다. 초기에는 형태가 또렷하고 균형 잡힌 구성이 많습니다. 만년에는 붓질이 느슨해지고 윤곽이 녹아 거의 추상에 가까운 표면이 나타납니다. 신화화에서는 서사와 감각적 색채를, 초상에서는 지위의 위엄과 살아 있는 피부를 동시에 추구합니다. 전시장에서는 중기의 선명한 색과 만년의 거친 붓 자국을 비교해 보시면 변화가 뚜렷합니다. 색채 자체가 형태를 만드는 방식은 이후 유럽 회화에 깊은 영향을 주었습니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/tita/hd_tita.htm",
      "https://www.nationalgallery.org.uk/artists/titian",
      "https://www.nga.gov/collection/artist-info.1935.html",
    ],
  },
  {
    key: "diego-velazquez",
    name_ko: "디에고 벨라스케스",
    name: "Diego Velázquez",
    aliases: ["Velázquez", "Velázquez (Diego Rodríguez de Silva y Velázquez)", "Diego Rodríguez de Silva y Velázquez", "벨라스케스"],
    descriptor_ko: "스페인 화가 · 바로크",
    lifespan: "1599–1660",
    places_ko: "세비야 · 마드리드",
    life_ko:
      "1599년 세비야에서 태어났습니다. 프란시스코 파체코 공방에서 수련한 뒤 초기에는 주방 장면과 종교화를 그렸습니다. 1623년 펠리페 4세의 초상으로 궁정 화가가 되어 마드리드에 정착했습니다. 이탈리아를 두 차례 여행하며 시야를 넓혔습니다. 왕실 초상과 궁정 장면을 이어가다 1660년 마드리드에서 별세했습니다. 궁정 안에서 승진하며 기사 작위까지 받았습니다. 왕실 컬렉션의 베네치아 작품을 가까이에서 연구할 수 있었습니다. 궁정 일상과 신화 주제를 같은 관찰의 눈으로 다루었습니다.",
    art_style_ko:
      "관찰의 절제와 정확한 톤으로 ‘있는 그대로’의 현존감을 만듭니다. 초기에는 강한 명암의 자연주의가, 이후에는 더 밝은 대기와 자유로운 붓질이 나타납니다. 왕실 초상에서도 과장된 이상화보다 거리감 있는 관찰을 유지합니다. 공간과 거울, 시선의 교차로 복잡한 화면 구조를 만들기도 합니다. 미술관에서는 최소한의 붓질로 질감이 완성되는 지점과 공기의 거리를 주의 깊게 보시면 좋습니다. 멀리서 보면 사실이고, 가까이서 보면 추상에 가까운 붓질이 공존합니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/velazquez-diego-rodriguez-de-silva-y/88582f75-2594-4c92-a7b6-8c87f41d9d99",
      "https://www.metmuseum.org/essays/velazquez-1599-1660",
    ],
  },
  {
    key: "gustave-caillebotte",
    name_ko: "귀스타브 카유보트",
    name: "Gustave Caillebotte",
    aliases: ["카유보트"],
    descriptor_ko: "프랑스 화가 · 인상주의",
    lifespan: "1848–1894",
    places_ko: "파리",
    life_ko:
      "1848년 파리의 부유한 가정에서 태어났습니다. 공학을 공부하다 회화로 전환해 에콜 데 보자르에서 학습했습니다. 1876년 인상주의 전시에 참여하며 화가이자 조직·후원자로 활동했습니다. 동료 작품 수집에도 힘써 인상주의 정착에 기여했습니다. 도시의 현대적 장면을 그리며 활동하다 1894년 주느비예에서 세상을 떠났습니다. 유언으로 인상주의 컬렉션을 국가에 남기려 해 제도적 수용을 앞당겼습니다. 요트와 정원에도 관심을 두며 후기 풍경의 소재를 넓혔습니다.",
    art_style_ko:
      "파리의 거리·다리·실내 노동 등 현대 도시 생활을 주요 소재로 삼았습니다. 사진처럼 잘린 시점과 급격한 원근이 자주 등장합니다. 인상주의 색채를 쓰면서도 형태는 비교적 단단하고 구조적입니다. 후기 풍경에서는 붓질이 더 자유로워지는 경향이 보입니다. 전시장에서는 바닥의 원근선, 우산·난간의 반복, 인물의 배치가 만드는 도시적 리듬을 보시면 좋습니다. 현대적 재료와 건축을 화면에 넣어 도시 변화를 기록했습니다. 빗물에 젖은 포석의 반사는 도시 공간의 촉감을 전달합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/gustave-caillebotte-6638",
      "https://www.artic.edu/artists/33887/gustave-caillebotte",
    ],
  },

  // ---------------------------------------------------------------------------
  // Batch 2026-09-26 — next 50 catalog artists by coverage priority
  // ---------------------------------------------------------------------------
  {
    key: "jan-steen",
    name_ko: "얀 스텐",
    name: "Jan Steen",
    aliases: ["얀 스테인"],
    descriptor_ko: "네덜란드 화가 · 풍속화",
    lifespan: "1626–1679",
    places_ko: "레이덴 · 하를럼 · 헤이그",
    life_ko:
      "1626년 레이덴에서 태어나 그곳과 하를럼·헤이그 등을 오가며 활동했습니다. 회화와 함께 양조·여관 사업에도 관여한 기록이 남아 있습니다. 일상과 축제의 장면을 유머러스하게 그린 풍속화로 이름을 알렸습니다. 성서·우화 주제도 다루었지만, 가정의 소란과 여흥의 장면이 특히 잘 알려져 있습니다. 1679년 레이덴에서 생을 마쳤습니다. 그의 화면은 교훈과 웃음을 동시에 담아, 동시대 풍속화 중에서도 특히 서사가 풍부합니다.",
    art_style_ko:
      "혼잡한 실내와 여관, 축제처럼 사람이 많은 장면을 생동감 있게 구성합니다. 표정과 몸짓, 흩어진 소품으로 이야기와 교훈을 암시하는 경우가 많습니다. 밝은 색채와 자유로운 붓질이 화면의 활기를 더합니다. 정적인 초상보다 순간의 소란과 시선 교환이 중심이 됩니다. 작품을 볼 때는 누가 무엇을 하는지, 바닥에 놓인 물건과 시선이 어떻게 이야기를 만드는지 따라가 보면 좋습니다. 인물 중에는 화가 자신의 모습을 희화화해 넣은 경우도 있어, 관찰자의 시선을 한층 복잡하게 만듭니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/people/jan-steen",
      "https://www.metmuseum.org/essays/genre-painting-in-northern-europe",
      "https://www.nga.gov/collection/artist-info.1853.html",
    ],
  },
  {
    key: "jacob-van-ruisdael",
    name_ko: "야코프 판 라위스달",
    name: "Jacob van Ruisdael",
    aliases: ["야코프 반 라이스달", "Jacob van Ruysdael"],
    descriptor_ko: "네덜란드 화가 · 풍경화",
    lifespan: "1628/29–1682",
    places_ko: "하를럼 · 암스테르담",
    life_ko:
      "하를럼 출신으로, 풍경화가 집안에서 성장했습니다. 초기의 하를럼 근교 풍경을 그린 뒤 암스테르담으로 활동 무대를 옮겼습니다. 숲과 폭포, 평원과 하늘처럼 자연 공간을 웅장하게 구성하는 작품으로 평가받았습니다. 동시대 화가들에게도 영향을 주며 네덜란드 황금시대 풍경화의 중심 인물이 되었습니다. 1682년 암스테르담에서 생을 마쳤습니다. 폭포와 성채, 유태인 묘지 같은 주제를 통해 자연의 숭고함과 시간의 흐름을 함께 탐구했습니다.",
    art_style_ko:
      "낮게 깔린 지평선 위로 크고 움직이는 구름이 화면의 무게를 잡는 구성이 많습니다. 나무·물·바위·길의 질감을 세밀하게 관찰하면서도 전체 분위기를 우선합니다. 햇살과 그림자의 대비로 공간의 깊이를 만듭니다. 이상화된 아르카디아보다 북유럽의 자연 감각이 두드러집니다. 작품을 볼 때는 하늘의 비율, 빛의 방향, 앞·가운데·먼 경의 층이 어떻게 이어지는지 살펴보면 도움이 됩니다. 나무의 개별적인 형태와 물의 움직임이 세밀히 구분되어, 전체가 하나의 장엄한 무대로 읽힙니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/people/jacob-van-ruisdael",
      "https://www.metmuseum.org/toah/hd/rush/hd_rush.htm",
      "https://www.nga.gov/collection/artist-info.1849.html",
    ],
  },
  {
    key: "anthony-van-dyck",
    name_ko: "안토니 반 다이크",
    name: "Anthony van Dyck",
    aliases: ["Antoon van Dyck", "Sir Anthony van Dyck"],
    descriptor_ko: "플랑드르 화가 · 초상화 · 바로크",
    lifespan: "1599–1641",
    places_ko: "안트베르펜 · 이탈리아 · 런던",
    life_ko:
      "안트베르펜에서 태어나 젊은 시절 루벤스의 작업실에서 일하며 기량을 쌓았습니다. 이탈리아에서 초상과 종교화를 연구한 뒤 다시 플랑드르로 돌아왔습니다. 1632년 이후 잉글랜드 궁정 화가로 활동하며 찰스 1세와 귀족 초상을 집중적으로 그렸습니다. 우아한 자세와 세련된 의상 표현으로 영국 초상 전통에 깊은 영향을 남겼습니다. 1641년 런던에서 생을 마쳤습니다.",
    art_style_ko:
      "인물의 자세와 손, 옷감의 질감을 세련되게 다듬어 품격을 강조합니다. 부드러운 명암과 긴 실루엣이 특징이며, 배경은 종종 풍경이나 단정한 공간으로 처리됩니다. 종교화와 신화 주제도 다루었지만, 궁정 초상에서 개성이 가장 분명합니다. 루벤스의 역동성보다 절제된 우아함이 두드러집니다. 작품을 볼 때는 손의 포즈, 천의 주름, 시선이 만드는 거리감을 중심으로 관찰하면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/collection/artist-info.1250.html",
      "https://www.metmuseum.org/toah/hd/dyck/hd_dyck.htm",
      "https://www.npg.org.uk/collections/search/person/mp04616",
    ],
  },
  {
    key: "gustave-moreau",
    name_ko: "귀스타브 모로",
    name: "Gustave Moreau",
    aliases: ["모로"],
    descriptor_ko: "프랑스 화가 · 상징주의",
    lifespan: "1826–1898",
    places_ko: "파리",
    life_ko:
      "파리에서 태어나 그곳을 중심으로 활동한 상징주의 화가입니다. 고전·신화·성서 주제를 환상적 이미지로 재해석하며 독자적 화면을 만들었습니다. 살롱과 개인 작업실을 오가며 후학을 지도했고, 마티스 등에게도 영향을 주었습니다. 만년에는 자신의 집을 미술관으로 남길 구상을 구체화했습니다. 1898년 파리에서 생을 마쳤고, 이후 귀스타브 모로 미술관이 공개되었습니다.",
    art_style_ko:
      "신화와 성서의 인물을 보석처럼 빛나는 색과 세밀한 장식으로 둘러쌉니다. 사실적 공간보다 몽환적 분위기와 상징이 우선합니다. 여성 인물과 환상적 동물이 자주 등장하며, 화면은 종종 빽빽한 문양으로 채워집니다. 인상주의의 일상·빛 관찰과는 다른 방향으로 19세기 후반 회화를 확장했습니다. 작품을 볼 때는 중심 인물의 시선, 장식 무늬의 밀도, 색이 만드는 초현실적 공간을 천천히 따라가 보면 좋습니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/gustave-moreau-18070",
      "https://www.metmuseum.org/toah/hd/more/hd_more.htm",
      "https://www.musee-moreau.fr/",
    ],
  },
  {
    key: "alfred-stieglitz",
    name_ko: "알프레드 스티글리츠",
    name: "Alfred Stieglitz",
    aliases: ["스티글리츠"],
    descriptor_ko: "미국 사진가 · 모더니즘",
    lifespan: "1864–1946",
    places_ko: "뉴욕 · 유럽",
    life_ko:
      "미국 뉴저지에서 태어나 유럽에서 사진과 기술을 익힌 뒤 뉴욕을 무대로 활동했습니다. 사진이 예술이 될 수 있음을 주장하며 잡지와 전시를 조직했습니다. 291 갤러리를 통해 유럽 모더니즘과 미국 작가들을 소개했습니다. 조지아 오키프와의 교류·작업도 잘 알려져 있습니다. 1946년까지 뉴욕과 그 주변에서 사진과 예술 운동의 중심 인물로 남았습니다. 카메라 워크와 편집 활동을 통해 미국 모더니즘 사진의 제도적 기반을 마련하는 데도 기여했습니다.",
    art_style_ko:
      "도시 거리, 구름, 초상처럼 일상의 대상을 세심하게 프레임에 담습니다. 초기에는 회화적 회화주의 사진에서 출발했고, 이후 더 직접적인 ‘스트레이트’ 사진으로 나아갔습니다. 빛과 대기, 형태의 리듬을 강조해 사진의 조형성을 드러냅니다. 전시기획자로서의 시선도 작품 선택과 시리즈 구성에 반영됩니다. 작품을 볼 때는 구도의 단순화, 톤의 대비, 도시나 자연의 질감이 어떻게 추상에 가까워지는지 관찰하면 도움이 됩니다. 같은 주제를 시리즈로 반복해 형태가 점점 추상에 가까워지는 과정을 보여 주기도 했습니다.",
    source_urls: [
      "https://www.moma.org/artists/5664",
      "https://www.metmuseum.org/toah/hd/stgl/hd_stgl.htm",
      "https://www.nga.gov/collection/artist-info.1898.html",
    ],
  },
  {
    key: "jacques-louis-david",
    name_ko: "자크루이 다비드",
    name: "Jacques-Louis David",
    aliases: ["Jacques Louis David", "David, Jacques-Louis", "자크 루이 다비드"],
    descriptor_ko: "프랑스 화가 · 신고전주의",
    lifespan: "1748–1825",
    places_ko: "파리 · 로마 · 브뤼셀",
    life_ko:
      "파리에서 태어나 로마에서 고전 조각을 연구하며 화풍을 확립했습니다. 귀국 후 엄격한 구성과 도덕적 주제로 신고전주의의 중심 화가가 되었습니다. 프랑스 혁명과 나폴레옹 시기 공식 초상·역사화를 제작하며 정치와 미술이 깊게 얽힌 경력을 쌓았습니다. 왕정복고 이후 브뤼셀로 망명해 만년을 보냈습니다. 1825년 브뤼셀에서 생을 마쳤습니다. 제자들을 통해 유럽 각지에 신고전주의 어법을 전파하며 19세기 초 회화 교육에도 큰 영향을 남겼습니다.",
    art_style_ko:
      "조각처럼 또렷한 윤곽과 맑은 색면, 연극적 제스처로 장면을 구성합니다. 배경은 종종 단순화되고, 인물의 몸과 손의 이야기가 전달됩니다. 로마 역사와 당대 정치적 순간을 도덕적·영웅적 장면으로 제시하는 경우가 많습니다. 로코코의 장식성에서 벗어나 엄격한 질서를 추구했습니다. 작품을 볼 때는 인물의 배치가 만드는 삼각형·대각선, 시선의 교환, 옷주름의 조각적 처리를 주목하면 좋습니다. 옷주름과 갑옷의 조각적 처리는 고대 부조를 연상시키며 이야기의 무게를 더합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/jldv/hd_jldv.htm",
      "https://www.nga.gov/collection/artist-info.1212.html",
      "https://www.louvre.fr/en/explore/the-palace",
    ],
  },
  {
    key: "eugene-delacroix",
    name_ko: "외젠 들라크루아",
    name: "Eugène Delacroix",
    aliases: ["Eugene Delacroix", "Delacroix, Eugène", "들라크루아"],
    descriptor_ko: "프랑스 화가 · 낭만주의",
    lifespan: "1798–1863",
    places_ko: "파리 · 북아프리카",
    life_ko:
      "파리 근교에서 태어나 그로스의 화실에서 수학했습니다. 문학·역사·동방의 장면을 강렬한 색과 움직임으로 그리며 낭만주의의 대표 화가가 되었습니다. 1832년 모로코 여행은 이후 색채와 주제에 큰 영향을 주었습니다. 공식 주문과 개인 작업을 병행하며 파리 화단의 중심에서 활동했습니다. 1863년 파리에서 생을 마쳤습니다. 일기와 스케치를 풍부히 남겨, 색채와 구성에 대한 자신의 생각을 후대가 추적할 수 있게 했습니다.",
    art_style_ko:
      "격렬한 동작과 대비되는 색채로 감정과 드라마를 전면에 내세웁니다. 윤곽보다 색면과 붓질의 에너지가 형태를 만듭니다. 문학·역사·북아프리카 여행의 인상이 반복적으로 등장합니다. 신고전주의의 절제된 구성과 분명한 차이를 보이며 후대 화가들에게도 영향을 주었습니다. 작품을 볼 때는 보색 대비, 대각선 구도, 인파나 말·천이 만드는 리듬을 따라가 보면 도움이 됩니다. 인파와 동물의 움직임이 화면을 가로지르며, 정지된 고전 구도와 분명한 대비를 이룹니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/eugene-delacroix-10948",
      "https://www.metmuseum.org/toah/hd/dela/hd_dela.htm",
      "https://www.louvre.fr/en/explore/the-palace",
    ],
  },
  {
    key: "hans-memling",
    name_ko: "한스 멤링",
    name: "Hans Memling",
    aliases: ["멤링"],
    descriptor_ko: "플랑드르 화가 · 초기 네덜란드 회화",
    lifespan: "c.1430–1494",
    places_ko: "브뤼헤",
    life_ko:
      "독일 지역에서 태어난 것으로 추정되며, 이후 브뤼헤에 정착해 활동했습니다. 로히르 판 데르 베이덴의 영향 아래 초상과 종교화를 발전시켰습니다. 브뤼헤의 시민·상인·외국인 후원자층을 대상으로 제단화와 초상을 제작했습니다. 섬세한 유화물감 기법으로 북유럽 초기 회화의 완성도를 높였습니다. 1494년 브뤼헤에서 생을 마쳤습니다. 이탈리아 상인 등 국제 후원자층을 상대로 일하며 브뤼헤 미술의 국제적 성격을 보여 주었습니다.",
    art_style_ko:
      "고요한 표정과 정밀한 피부·직물 묘사가 특징입니다. 풍경 배경을 부드럽게 열어 두고, 인물을 단정한 실루엣으로 배치합니다. 제단화에서는 여러 장면을 질서 있게 연결합니다. 극적인 몸짓보다 침착한 시선과 세부 장식이 화면을 지탱합니다. 작품을 볼 때는 손과 보석·옷감의 디테일, 배경 풍경의 깊이, 인물의 차분한 정면을 함께 관찰하면 좋습니다. 성인의 손에 들린 물건과 풍경의 작은 사건들이 조용히 이야기를 보완합니다.",
    source_urls: [
      "https://www.museabrugge.be/en/visit/locations/hospitaalmuseum",
      "https://www.metmuseum.org/toah/hd/meml/hd_meml.htm",
      "https://www.nga.gov/collection/artist-info.1711.html",
    ],
  },
  {
    key: "kim-hong-do",
    name_ko: "김홍도",
    name: "Kim Hong-do",
    aliases: ["단원", "檀園", "Kim Hongdo"],
    descriptor_ko: "조선 화가 · 풍속화 · 진경산수",
    lifespan: "1745–c.1806",
    places_ko: "한양 · 조선",
    life_ko:
      "조선 후기 도화서 화원으로 활동하며 단원이라는 호로 불렸습니다. 어린 시절 강세황의 지도를 받았다는 기록이 전합니다. 영조·정조 대의 어진과 기록화에 참여하며 궁중 회화의 중심에서 일했습니다. 산수·인물·화조·풍속 등 여러 화목을 폭넓게 다루었습니다. 말년에는 지방 관직을 거친 뒤에도 창작을 이어간 것으로 알려져 있습니다. 금강산 등지를 사생하며 진경산수에서도 독자적인 필묵을 드러냈고, 화조화와 도석 인물도 능숙히 다뤘습니다.",
    art_style_ko:
      "서당·씨름·노동처럼 일상의 장면을 간결한 배경과 힘 있는 필선으로 포착합니다. 인물의 몸짓과 표정이 해학적으로 살아나며, 불필요한 배경은 자주 생략됩니다. 진경산수에서는 실제 산천을 관찰한 필묵으로 공간을 구성합니다. 궁중 화풍의 정교함과 민간 풍속의 생동감이 함께 나타납니다. 작품을 볼 때는 인물의 동작 연결, 여백의 쓰임, 선과 담채의 리듬을 따라가 보면 좋습니다. 노동과 놀이의 순간을 포착할 때 인물 간의 시선과 손짓이 짧은 희곡처럼 연결됩니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0011079",
      "https://www.museum.go.kr/MUSEUM/contents/M0202010000.do?exhiSpThemId=3515965&listType=list&menuId=current&schM=view",
      "https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_n303100",
    ],
  },
  {
    key: "shin-yun-bok",
    name_ko: "신윤복",
    name: "Shin Yun-bok",
    aliases: ["혜원", "蕙園", "Hyewon"],
    descriptor_ko: "조선 화가 · 풍속화",
    lifespan: "c.1758–after 1813",
    places_ko: "한양 · 조선",
    life_ko:
      "조선 후기 화원 집안에서 성장한 것으로 전하며, 혜원이라는 호로 알려져 있습니다. 도화서와 관련된 활동 기록이 있으나 생애 세부에는 불확실한 부분이 많습니다. 도시의 남녀 풍속과 유흥·산책 장면을 세련된 필치로 그렸습니다. 김홍도와 함께 조선 후기 풍속화의 양대 축으로 평가됩니다. 정확한 몰년은 단정하기 어려워 작품 연대와 화풍으로 활동 시기를 가늠합니다. 도시 풍속의 세련된 장면을 통해 조선 후기 사회상의 한 단면을 시각적으로 남겼습니다.",
    art_style_ko:
      "도회적 인물과 복식, 남녀의 만남·유람 장면을 섬세한 선과 맑은 채색으로 다룹니다. 김홍도의 노동·해학 장면과 달리 세련된 분위기와 서정적 정서가 두드러집니다. 인물의 옷주름과 표정, 공간의 여백이 이야기를 만듭니다. 배경은 단순하면서도 계절감과 장소를 암시합니다. 작품을 볼 때는 시선의 교환, 옷차림의 디테일, 인물이 차지하는 공간의 리듬을 관찰하면 도움이 됩니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0031810",
      "https://www.museum.go.kr/",
      "https://www.mmca.go.kr/",
    ],
  },
  {
    key: "jeong-seon",
    name_ko: "정선",
    name: "Jeong Seon",
    aliases: ["겸재", "謙齋", "Chong Son"],
    descriptor_ko: "조선 화가 · 진경산수",
    lifespan: "1676–1759",
    places_ko: "한양 · 금강산 · 조선",
    life_ko:
      "조선 후기 문인·화가로, 겸재라는 호로 널리 알려져 있습니다. 실제 산천을 직접 보고 그리는 진경산수를 확립한 인물로 평가됩니다. 금강산과 한양 일대의 명승을 반복적으로 사생하며 작품화했습니다. 중국 남종화의 이상을 따르면서도 조선의 지형을 독자적 필법으로 담았습니다. 1759년 생을 마칠 때까지 산수 표현의 새로운 기준을 남겼습니다. 금강내산·외산과 한양의 명승을 반복해 그리며, ‘실경을 바탕으로 한 산수’의 전범을 만들었습니다.",
    art_style_ko:
      "실제 지형의 골격을 미점과 짧은 준법으로 쌓아 올려 산의 구조를 분명히 합니다. 이상향의 관념 산수보다 ‘이곳’의 산과 물이 중심입니다. 시점은 자주 높고 넓어, 능선과 마을의 배치를 한눈에 보여 줍니다. 먹의 농담과 여백으로 거리와 대기를 암시합니다. 작품을 볼 때는 산등성이의 방향, 점과 선의 밀도 변화, 길이 시선으로 이끄는 방식을 따라가 보면 좋습니다. 바위와 소나무의 질감이 짧은 준법으로 쌓이며, 실제 지형의 골격이 또렷이 드러납니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0050416",
      "https://www.museum.go.kr/",
      "https://www.mmca.go.kr/",
    ],
  },
  {
    key: "an-jung-sik",
    name_ko: "안중식",
    name: "An Jung-sik",
    aliases: ["심전", "心田", "Ahn Jung-sik"],
    descriptor_ko: "한국 근대 화가 · 한국화",
    lifespan: "1861–1919",
    places_ko: "서울 · 한국",
    life_ko:
      "조선 말에서 대한제국·일제 강점 초기를 살며 전통 회화와 근대적 전환을 연결한 화가입니다. 심전이라는 호로 활동했으며, 산수와 인물·화훼를 폭넓게 그렸습니다. 도화서 전통을 이으면서도 새로운 화단 제도 속에서 후학을 지도했습니다. 고희동 등 후대 화가들과의 관계 속에서도 근대 전환기의 중요한 스승으로 언급됩니다. 1919년 생을 마쳤습니다. 서화 교육과 화단 활동으로 전통 화목을 근대 제도 안으로 옮기는 가교 역할을 했습니다.",
    art_style_ko:
      "전통 필묵의 산수·화훼를 바탕으로 하되, 근대적 구도와 정물의 감각을 실험했습니다. 선과 담채의 균형이 단정하고, 장식적 과잉보다 형상의 명확성을 중시합니다. 전환기 화단에서 고전 화목을 유지하면서 새로운 감성을 수용한 점이 특징입니다. 작품에 따라 문인화적 여운과 화원적 정교함이 교차합니다. 작품을 볼 때는 필선의 속도, 여백의 처리, 전통 소재가 어떻게 근대 화면으로 정리됐는지 살펴보면 도움이 됩니다. 꽃과 새, 산수의 소재에서도 형의 윤곽을 또렷이 세워 감정의 과장 대신 형식을 강조합니다.",
    source_urls: [
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://encykorea.aks.ac.kr/Article/E0035465",
      "https://www.museum.go.kr/",
    ],
  },
  {
    key: "chae-yong-shin",
    name_ko: "채용신",
    name: "Chae Yong-shin",
    aliases: ["Chae Yongshin", "채용신", "石芝"],
    descriptor_ko: "한국 근대 화가 · 초상화",
    lifespan: "1850–1941",
    places_ko: "전라도 · 한국",
    life_ko:
      "조선 말에서 근대기까지 활동한 초상화가로, 석지라는 호로도 알려져 있습니다. 전라도를 기반으로 관리·유지·승려 등 다양한 인물의 초상을 제작했습니다. 전통화법의 전신사조를 지키면서도 사실적 묘사를 강화했습니다. 고종의 초상 관련 작업으로도 언급되며, 긴 생애 동안 초상 주문을 이어갔습니다. 1941년 생을 마칠 때까지 한국 초상화의 근대적 전환을 보여 주었습니다. 지방 유지와 승려 초상을 다수 남겨, 근대기 초상 수요의 넓이를 보여 줍니다.",
    art_style_ko:
      "얼굴의 이목구비와 주름, 수염을 세밀히 관찰해 인물의 개별성을 분명히 합니다. 옷과 좌식 자세는 신분과 역할을 암시하도록 정제됩니다. 배경은 대개 절제되어 얼굴과 손에 시선이 모입니다. 전통 초상의 격식을 유지하면서 사실성을 높인 점이 특징입니다. 작품을 볼 때는 눈매와 입선의 미묘한 비대칭, 옷주름의 리듬, 인물이 정면을 마주하는 태도를 관찰하면 좋습니다. 관복과 좌식 자세의 격식을 지키면서도, 얼굴의 개별 특징을 우선해 관찰합니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0055601",
      "https://www.mmca.go.kr/eng/exhibitions/exhibitionsDetail.do?exhId=202107060001451",
      "https://www.museum.go.kr/",
    ],
  },
  {
    key: "charles-le-brun",
    name_ko: "샤를 르 브룅",
    name: "Charles Le Brun",
    descriptor_ko: "프랑스 화가 · 장식화가 · 바로크",
    lifespan: "1619–1690",
    places_ko: "파리 · 로마 · 베르사유",
    life_ko:
      "1619년 파리에서 태어나 시몽 부에의 작업실에서 기초를 닦았고, 재상 세기에의 후원으로 로마에 유학하며 니콜라 푸생과 고전 양식을 가까이했습니다. 귀국 후 왕실·귀족의 장식과 역사화를 맡으며 루이 14세 궁정에서 영향력을 키웠습니다. 1660년대에는 왕의 제1화가로 활동했고, 왕립 회화·조각 아카데미와 고블랭 왕실 공방을 이끌며 회화·가구·태피스트리의 양식을 조율했습니다. 베르사유 거울의 방과 루브르 아폴론 갤러리처럼 국가적 규모의 장식 사업을 감독했습니다. 알렉산더 대제 연작 등 이젤화도 남겼으며, 1690년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "역사화와 알레고리를 명확한 구도와 과장된 몸짓으로 짜서 왕권과 영웅의 서사를 전달합니다. 표정·감정 이론을 중시해 얼굴과 손짓으로 장면의 절정을 강조하는 방식이 두드러집니다. 색채는 바로크적으로 풍부하지만, 선과 설계의 질서는 프랑스 고전주의에 가깝습니다. 단독 화면보다 천장·벽면·태피스트리와 맞물린 장식 전체가 작품의 핵심이 됩니다. 작품을 볼 때는 중심 인물의 제스처와 주변 알레고리 인물이 어떤 왕실 메시지를 만드는지, 시선이 어디로 모이는지 따라가 보면 좋습니다.",
    source_urls: [
      "https://en.chateauversailles.fr/discover/history/great-characters/charles-brun",
      "https://www.metmuseum.org/art/collection/search/657697",
      "https://collections.louvre.fr/en/ark:/53355/cl010064706",
    ],
  },
  {
    key: "jean-antoine-houdon",
    name_ko: "장앙투안 우동",
    name: "Jean-Antoine Houdon",
    aliases: ["Jean Antoine Houdon"],
    descriptor_ko: "프랑스 조각가 · 초상 조각 · 신고전주의",
    lifespan: "1741–1828",
    places_ko: "베르사유 · 로마 · 파리 · 미국",
    life_ko:
      "1741년 베르사유에서 태어나 파리에서 조각 교육을 받은 뒤 로마 상원 아카데미에 유학하며 고전 조각을 연구했습니다. 귀국 후 살롱에 출품하며 초상 흉상으로 명성을 쌓았고, 볼테르·루소·디드로·프랭클린 등 계몽기 인물의 얼굴을 생생하게 남겼습니다. 1785년 미국을 방문해 조지 워싱턴을 직접 관찰한 뒤 흉상과 전신상을 제작했습니다. 대리석·테라코타·청동을 폭넓게 다루며 궁정과 시민 후원자 모두를 위한 초상을 만들었습니다. 1828년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "대리석과 테라코타 흉상에서 피부의 미묘한 굴곡과 눈동자의 생기를 세밀하게 잡아내 살아 있는 인상을 만듭니다. 이상화된 고전 유형보다 대상의 개별 표정·주름·성격이 우선이며, 의상과 가발은 절제하면서도 시대 감각을 분명히 드러냅니다. 전신상에서도 균형 잡힌 자세와 자연스러운 무게 중심이 특징입니다. 신고전주의의 명료함과 관찰의 사실성이 한 인물 안에 공존합니다. 작품을 볼 때는 눈과 입가의 미세한 표정, 피부 표면의 광택이 어떻게 생기를 만드는지 가까이에서 살펴보면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/2134-jean-antoine-houdon",
      "https://www.metmuseum.org/art/collection/search/192714",
      "https://collections.louvre.fr/en/ark:/53355/cl010092919",
    ],
  },
  {
    key: "john-singer-sargent",
    name_ko: "존 싱어 사전트",
    name: "John Singer Sargent",
    descriptor_ko: "미국 화가 · 초상화 · 수채화",
    lifespan: "1856–1925",
    places_ko: "피렌체 · 파리 · 런던 · 보스턴",
    life_ko:
      "1856년 피렌체에서 미국인 부모 사이에 태어나 유럽을 오가며 성장했고, 파리에서 카롤뤼스뒤랑 밑에서 배우며 살롱에 초상을 발표했습니다. 1884년 《마담 X》가 논란을 일으키자 거점을 런던으로 옮겼고, 이후 영국과 미국을 오가며 상류층 초상 의뢰를 받았습니다. 1890년대에는 양안의 가장 인기 있는 초상 화가 중 한 명이 되었습니다. 후년에는 초상을 줄이고 풍경·수채화와 보스턴 공공 벽화에 힘을 쏟았습니다. 미국 시민권을 유지한 채 1925년 런던에서 생을 마쳤습니다.",
    art_style_ko:
      "대담하고 빠른 붓질로 옷감과 살결의 빛을 한 번에 잡아 내는 초상으로 잘 알려져 있습니다. 포즈와 실루엣을 세련되게 잡으면서도 인물의 개성과 분위기를 놓치지 않습니다. 수채화와 야외 스케치에서는 즉흥적 색면과 대기의 흔들림이 두드러집니다. 벨 에포크의 화려함과 현대적 관찰이 한 화면에 공존하는 점이 특징입니다. 작품을 볼 때는 얼굴보다 먼저 팔과 옷깃의 하이라이트, 배경의 성긴 터치가 어떻게 인물을 살아 보이게 하는지 보면 좋습니다.",
    source_urls: [
      "https://www.metmuseum.org/essays/john-singer-sargent-1856-1925",
      "https://www.tate.org.uk/art/artists/john-singer-sargent-475",
      "https://www.musee-orsay.fr/en/program/whats-on/exhibitions/presentation/john-singer-sargent-eblouir-paris",
    ],
  },
  {
    key: "georges-de-la-tour",
    name_ko: "조르주 드 라 투르",
    name: "Georges de La Tour",
    descriptor_ko: "프랑스 화가 · 바로크 · 야경화",
    lifespan: "1593–1652",
    places_ko: "빅쉬르세유 · 뤼네빌 · 로렌",
    life_ko:
      "1593년 로렌의 빅쉬르세유에서 빵집 집안에서 태어나 1617년 결혼 후 아내의 고향 뤼네빌에 작업실을 마련했습니다. 종교화와 도박·점술 같은 풍속 장면을 그리며 지방 후원자와 궁정에 작품을 공급했습니다. 1630년대 말에는 루이 13세의 화가로 인정받았고, 로렌의 종교적 분위기 속에서 명상적 화면을 발전시켰습니다. 촛불과 등불의 빛으로 고요한 실내를 구성하는 작품이 20세기 재발견 이후 특히 주목받았습니다. 1652년 뤼네빌에서 생을 마쳤습니다.",
    art_style_ko:
      "강한 명암 대비 속에서도 인물과 공간을 단순하고 정적으로 정리하는 점이 특징입니다. 촛불이 얼굴과 손, 작은 소품만 비추어 시선의 초점을 좁히고, 드라마틱한 몸짓보다 고요한 응시와 기하학적 형태가 두드러집니다. 카라바조주의 영향을 받으면서도 이탈리아식 격정보다 북부적인 절제와 친밀함이 강합니다. 낮 장면에서도 형태를 단순화해 긴장과 침묵을 만듭니다. 작품을 볼 때는 빛의 근원에서 퍼지는 원을 따라가며, 어둠 속에 남는 윤곽과 손의 표현을 천천히 살펴보면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/1461-georges-de-la-tour",
      "https://www.metmuseum.org/art/collection/search/436839",
      "https://collections.louvre.fr/en/ark:/53355/cl010059998",
    ],
  },
  {
    key: "nicolas-poussin",
    name_ko: "니콜라 푸생",
    name: "Nicolas Poussin",
    descriptor_ko: "프랑스 화가 · 고전주의 · 역사화",
    lifespan: "1594–1665",
    places_ko: "레장들리 · 파리 · 로마",
    life_ko:
      "1594년 노르망디 레장들리에서 태어나 파리에서 활동한 뒤 1624년 로마에 정착해 거의 평생을 그곳에서 보냈습니다. 신화·성서·고대사를 주제로 한 역사화를 중심으로 작업했고, 학자·수집가와 교류하며 지적인 화면을 추구했습니다. 1640–42년 잠시 파리로 돌아와 루이 13세의 제1화가를 맡았으나 대형 장식보다 이젤화를 선호해 곧 로마로 돌아갔습니다. 만년에는 풍경과 사계절 알레고리처럼 질서 있는 자연관을 담은 작품을 남겼습니다. 1665년 로마에서 생을 마쳤습니다.",
    art_style_ko:
      "인물의 제스처와 배치를 설계처럼 계산해 이야기의 논리를 분명히 전달합니다. 초기에는 베네치아적 색감이 보이다가, 이후 라파엘로와 고대 조각을 닮은 절제된 선과 명료한 윤곽이 강해집니다. 감정은 과장보다 절도와 균형으로 표현되며, 풍경조차 서사와 도덕적 질서를 뒷받침하는 무대로 기능합니다. 프랑스 고전주의 회화의 기준점으로 오래 읽혀 왔습니다. 작품을 볼 때는 누가 무엇을 가리키는지, 시선과 손의 연쇄가 어떻게 장면을 읽히게 하는지 따라가면 좋습니다.",
    source_urls: [
      "https://www.metmuseum.org/essays/nicolas-poussin-1594-1665",
      "https://www.nga.gov/artists/1798-nicolas-poussin",
      "https://www.nationalgallery.org.uk/artists/nicolas-poussin",
    ],
  },
  {
    key: "rembrandt-peale",
    name_ko: "렘브란트 피일",
    name: "Rembrandt Peale",
    descriptor_ko: "미국 화가 · 초상화",
    lifespan: "1778–1860",
    places_ko: "필라델피아 · 볼티모어 · 유럽",
    life_ko:
      "1778년 펜실베이니아에서 화가이자 박물관 운영자인 찰스 윌슨 피일의 아들로 태어나 일찍부터 초상을 그리기 시작했습니다. 거의 칠십 년에 걸쳐 초상과 역사화를 제작하며 미국 초상 전통의 중요한 자리를 차지했습니다. 영국과 파리를 여행하며 기법을 익혔고, 귀국 후 조지 워싱턴의 이상화된 초상 연작으로 널리 알려졌습니다. 미술관·교육 활동과 글쓰기를 통해 미술의 공적 역할을 주장하기도 했습니다. 1860년 필라델피아에서 생을 마쳤습니다.",
    art_style_ko:
      "초상에서 인물의 존엄과 공적 이미지를 차분한 명암과 단정한 구도로 정리합니다. 워싱턴 ‘파트리아에 파테르’ 유형처럼 이상화된 국가 초상을 반복·변주하며 초상과 기념 이미지를 연결했습니다. 사실적 관찰과 교훈적 역사 주제가 함께 나타나며, 후기에는 빅토리아조 취향의 감정적 주제화도 그렸습니다. 피일 가문의 미술관적 관심과 초상 전통이 화면에 스며 있습니다. 작품을 볼 때는 얼굴의 빛과 옷깃의 질감, 배경이 인물의 공적 역할을 어떻게 뒷받침하는지 살펴보면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/collection/artist-info.1786.html",
      "https://americanart.si.edu/artist/rembrandt-peale-3728",
      "https://www.metmuseum.org/toah/hd/peal/hd_peal.htm",
    ],
  },
  {
    key: "john-singleton-copley",
    name_ko: "존 싱글턴 코플리",
    name: "John Singleton Copley",
    descriptor_ko: "미국·영국 화가 · 초상화 · 역사화",
    lifespan: "1738–1815",
    places_ko: "보스턴 · 이탈리아 · 런던",
    life_ko:
      "1738년 보스턴에서 태어나 의붓아버지 판화가 피터 펠럼의 영향 아래 초상과 여러 매체를 익혔습니다. 식민지 상류층의 사실적 초상으로 자리를 잡았고, 1760년대에는 작품을 런던에 보내 평가를 받기도 했습니다. 1774년 유럽으로 건너가 이탈리아를 거친 뒤 가족과 함께 런던에 정착했습니다. 왕립 아카데미에서 활동하며 동시대 사건을 다룬 대형 역사화와 초상을 병행했습니다. 1815년 런던에서 생을 마쳤습니다.",
    art_style_ko:
      "미국 시기 초상은 옷감·가구·피부의 물질감을 거의 촉감적으로 묘사해 인물의 신분과 직업을 분명히 드러냅니다. 런던 시기에는 화면이 커지고 드라마틱한 서사 구성이 강화되며, 사실성과 영국 그랜드 매너 초상의 형식이 결합됩니다. 동시대 사건 역사화에서는 군중의 시선과 동작으로 이야기의 긴장을 만듭니다. 관찰의 정밀함이 두 시기를 관통하는 공통점입니다. 작품을 볼 때는 손과 옷의 질감, 시선이 만드는 거리감이 인물의 성격을 어떻게 말하는지 관찰하면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/1162-john-singleton-copley",
      "https://www.metmuseum.org/toah/hd/copl/hd_copl.htm",
      "https://www.tate.org.uk/art/artists/john-singleton-copley-119",
    ],
  },
  {
    key: "auguste-rodin",
    name_ko: "오귀스트 로댕",
    name: "Auguste Rodin",
    descriptor_ko: "프랑스 조각가 · 근대 조각",
    lifespan: "1840–1917",
    places_ko: "파리 · 뫼동",
    life_ko:
      "1840년 파리에서 태어나 장식미술 교육을 받은 뒤 여러 작업실과 공공 장식 현장에서 경험을 쌓았습니다. 《청동 시대》 이후 인체 표현으로 주목받았고, 《지옥의 문》 구상을 중심으로 수많은 인물상을 파생시켰습니다. 《생각하는 사람》, 《키스》, 《칼레의 시민》, 《발자크 기념상》 등이 널리 알려졌습니다. 생전에 작품을 국가에 기증해 로댕 미술관의 기반을 만들었고, 근대 조각의 중심 인물로 자리 잡았습니다. 1917년 뫼동에서 생을 마쳤습니다.",
    art_style_ko:
      "인체의 근육과 표면을 살아 움직이는 질감으로 남겨 감정의 흐름을 드러냅니다. 완성된 매끄러움보다 손의 흔적과 부분 조각의 힘이 중요하며, 고전적 주제를 다루면서도 자세의 불완전함과 긴장으로 근대적 감각을 만듭니다. 청동과 대리석에서 빛과 그림자가 표면을 따라 끊임없이 바뀌고, 파편처럼 독립된 손·몸통도 완결된 표현이 됩니다. 움직임과 내면의 에너지를 형태로 옮기는 점이 핵심입니다. 작품을 볼 때는 전신이 아니라 손·등·무릎의 표면을 천천히 돌며 빛에 따라 형태가 어떻게 달라지는지 보면 좋습니다.",
    source_urls: [
      "https://www.musee-rodin.fr/en/auguste-rodin",
      "https://www.musee-orsay.fr/en/artworks/auguste-rodin-penseur-1530",
      "https://www.metmuseum.org/toah/hd/rodn/hd_rodn.htm",
    ],
  },
  {
    key: "jmw-turner",
    name_ko: "조지프 말러드 윌리엄 터너",
    name: "Joseph Mallord William Turner",
    aliases: ["J. M. W. Turner", "Turner"],
    descriptor_ko: "영국 화가 · 풍경화 · 낭만주의",
    lifespan: "1775–1851",
    places_ko: "런던 · 유럽 각지",
    life_ko:
      "1775년 런던에서 태어나 왕립 아카데미에서 교육을 받고 일찍부터 수채와 유채로 풍경·지형도를 발표했습니다. 영국과 유럽을 폭넓게 여행하며 항구·산·대기 변화를 스케치와 색채 연구로 기록했습니다. 클로드 로랭의 고전 풍경을 존중하면서도 빛과 색의 실험을 밀어붙였고, 만년에는 형태가 빛 속에 녹아드는 듯한 화면으로 후대에도 큰 영향을 남겼습니다. 방대한 스케치와 유작을 국가에 남기는 유산을 마련했습니다. 1851년 런던에서 생을 마쳤습니다.",
    art_style_ko:
      "바다와 하늘의 빛이 화면의 주인공이 되는 경우가 많으며, 세부보다 대기·수증기·햇살의 움직임이 구조를 만듭니다. 초기의 지형적 정확함에서 후기의 색면적·거의 추상에 가까운 표현으로 점차 이동합니다. 역사·신화 주제도 풍경의 장엄한 기운 안에 녹여 넣고, 색의 층과 붓질로 순간적 기후를 포착합니다. 낭만주의 풍경의 감흥과 근대적 색채 실험이 맞물립니다. 작품을 볼 때는 수평선과 광원의 위치를 먼저 찾고, 형태가 빛 속으로 녹아드는 가장자리를 천천히 따라가 보면 좋습니다.",
    source_urls: [
      "https://www.tate.org.uk/art/artists/joseph-mallord-william-turner-558",
      "https://www.nga.gov/artists/1937-joseph-mallord-william-turner",
      "https://www.metmuseum.org/toah/hd/trnr/hd_trnr.htm",
    ],
  },
  {
    key: "jan-van-eyck",
    name_ko: "얀 반 에이크",
    name: "Jan van Eyck",
    descriptor_ko: "플랑드르 화가 · 초기 네덜란드 회화",
    lifespan: "c. 1390–1441",
    places_ko: "브뤼헤 · 헤이그 · 릴",
    life_ko:
      "1390년경 태어나 1420년대 부르고뉴 공작 필리프 선량공의 화가·외교 사절로 기록에 등장합니다. 궁정 업무와 함께 브뤼헤를 중심으로 초상과 종교화를 제작했습니다. 기름 매체의 정교한 사용과 극히 세밀한 관찰로 북유럽 회화의 기술적·시각적 기준을 세웠습니다. 《롤랭 재상의 성모》처럼 후원자와 성스러운 장면을 한 공간에 연결하는 작품을 남겼습니다. 1441년 브뤼헤에서 생을 마쳤고, 동생 후베르트와 함께 겐트 제단화에도 이름이 연결됩니다.",
    art_style_ko:
      "극히 세밀한 표면 묘사로 직물·보석·피부의 질감을 분명히 구분하고, 빛은 공간 전체를 고르게 비추며 상징적 소품까지 또렷이 드러냅니다. 원근과 거울·금속의 반사 관찰이 사실감을 높이며, 종교화에서도 일상적 공간과 물질의 구체성이 신앙의 장면을 지탱합니다. 미세한 디테일이 화면의 깊이와 의미를 동시에 확장합니다. 초기 네덜란드 회화의 시각적 정밀함을 대표합니다. 작품을 볼 때는 거울·창문·옷의 자수처럼 작은 디테일이 어떻게 공간과 의미를 확장하는지 확대해 보면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/1257-jan-van-eyck",
      "https://www.metmuseum.org/toah/hd/eyck/hd_eyck.htm",
      "https://collections.louvre.fr/en/ark:/53355/cl010061986",
    ],
  },
  {
    key: "francois-boucher",
    name_ko: "프랑수아 부셰",
    name: "François Boucher",
    descriptor_ko: "프랑스 화가 · 로코코",
    lifespan: "1703–1770",
    places_ko: "파리 · 이탈리아",
    life_ko:
      "1703년 파리에서 태어나 판화와 회화로 경력을 시작했고, 와토 작품의 판화 제작을 통해 페트 갈랑트 어휘를 익혔습니다. 이탈리아 여행 후 아카데미에 입회해 신화·전원 장면과 장식 설계로 루이 15세 궁정의 취향을 대변했습니다. 마담 드 퐁파두르의 후원을 받으며 회화·태피스트리·무대 장식을 폭넓게 맡았습니다. 살롱과 왕실 장식을 오가며 로코코의 대표적인 화면을 만들었습니다. 1770년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "부드러운 살결과 분홍·하늘색의 밝은 팔레트로 신화와 목가 장면을 연출합니다. 구도는 비대칭적이고 장식적이며, 화면은 가벼움과 유희의 분위기를 유지합니다. 여성 인물과 풍성한 직물·꽃이 자주 등장하고, 엄숙한 역사화보다 감각적 쾌락과 우아한 환상이 중심입니다. 가구·커튼·풍경까지 장식적 리듬으로 연결됩니다. 작품을 볼 때는 인물의 곡선과 천의 주름, 작은 큐피드나 소품이 어떻게 장식적 리듬을 만드는지 따라가면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/996-francois-boucher",
      "https://www.metmuseum.org/art/collection/search/435739",
      "https://collections.louvre.fr/en/ark:/53355/cl010059545",
    ],
  },
  {
    key: "thomas-eakins",
    name_ko: "토마스 에이킨스",
    name: "Thomas Eakins",
    descriptor_ko: "미국 화가 · 사실주의",
    lifespan: "1844–1916",
    places_ko: "필라델피아 · 파리 · 스페인",
    life_ko:
      "1844년 필라델피아에서 태어나 펜실베이니아 미술아카데미와 해부학 강의를 병행하며 인체 연구를 심화했습니다. 1866년 파리로 가 제롬 등에게 배운 뒤 스페인에서 벨라스케스를 관찰하고 귀국했습니다. 고향을 중심으로 초상·스포츠·의학 장면을 사실적으로 그렸고, 교육자로서 해부와 사진 연구를 중시하며 후학을 지도했습니다. 생전에는 평가가 제한적이었으나 이후 미국 사실주의의 핵심 인물로 재평가되었습니다. 1916년 필라델피아에서 생을 마쳤습니다.",
    art_style_ko:
      "인체의 구조와 동작을 해부학적 정확성으로 관찰하며, 이상화보다 일상과 직업 현장의 구체성이 우선입니다. 사진과 연구를 보조 수단으로 쓰면서도 회화적 무게감을 유지하고, 빛은 드라마보다 형태를 분명히 보여 주는 데 쓰입니다. 초상과 장면에서 인물이 하는 일—노 젓기, 수술, 연주—이 성격 묘사의 중심이 됩니다. 필라델피아의 중산층 세계를 솔직하게 담습니다. 작품을 볼 때는 손과 어깨의 긴장, 공간의 깊이를 만드는 시선 배치가 인물의 일과 성격을 어떻게 말하는지 살펴보면 좋습니다.",
    source_urls: [
      "https://www.nga.gov/artists/1260-thomas-eakins",
      "https://www.metmuseum.org/toah/hd/eaki/hd_eaki.htm",
      "https://philamuseum.org/collection/object/104415",
    ],
  },
  {
    key: "francisco-de-zurbaran",
    name_ko: "프란시스코 데 수르바란",
    name: "Francisco de Zurbarán",
    descriptor_ko: "스페인 화가 · 바로크 · 종교화",
    lifespan: "1598–1664",
    places_ko: "푸엔테데칸토스 · 세비야 · 마드리드",
    life_ko:
      "1598년 에스트레마두라의 푸엔테데칸토스에서 태어나 세비야에서 본격적으로 활동했습니다. 수도원과 교회를 위한 성인전·수도원 장면을 집중적으로 그렸고, 강한 명암과 절제된 구성으로 신앙의 고요함을 강조했습니다. 1630년대 헤레스·과달루페 등 대규모 수도원 연작이 경력의 정점에 해당합니다. 후년에는 마드리드에서도 작업했으나 세비야 시절의 종교화가 가장 잘 알려져 있습니다. 1664년 마드리드에서 생을 마쳤습니다.",
    art_style_ko:
      "어두운 배경 앞에 성인이나 수도사를 단독으로 세워 존재감을 극대화합니다. 흰색 수도복과 거친 직물의 주름을 조각처럼 단단하게 묘사하고, 장식은 최소한으로 줄인 채 손·책·두개골 같은 상징 소품이 의미를 집중시킵니다. 정물적 고요함과 강한 빛이 장면을 명상적으로 만들며, 정물화에서도 같은 기하학적 엄격함이 드러납니다. 스페인 바로크의 경건한 사실성을 대표합니다. 작품을 볼 때는 옷의 흰색이 받는 빛과 손의 제스처가 어떻게 침묵 속의 신앙을 드러내는지 천천히 보면 좋습니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/zurbaran-francisco-de/9c8d19fd-a3eb-4fb4-b8b6-e7d37423b0c0",
      "https://www.metmuseum.org/toah/hd/zurb/hd_zurb.htm",
      "https://www.nga.gov/artists/1987-francisco-de-zurbaran",
    ],
  },
  {
    key: "hans-holbein-the-younger",
    name_ko: "한스 홀바인",
    name: "Hans Holbein the Younger",
    aliases: ["한스 홀바인 2세", "Holbein"],
    descriptor_ko: "독일·영국 화가 · 르네상스 초상",
    lifespan: "c.1497–1543",
    places_ko: "아우크스부르크 · 바젤 · 런던",
    life_ko:
      "아우크스부르크에서 태어나 바젤에서 활동한 뒤 잉글랜드로 건너갔습니다. 인문주의자들과 교류하며 초상과 종교·장식 작업을 했습니다. 헨리 8세 궁정에서 공식 초상가로 일하며 왕실과 외교관들의 얼굴을 남겼습니다. 정밀한 관찰과 상징적 소품으로 북유럽 초상의 기준을 세웠습니다. 1543년 런던에서 생을 마쳤습니다. 바젤 시기에는 인문주의 서적 장정과 종교 이미지 작업도 병행하며 북유럽 르네상스의 시각 언어를 익혔습니다.",
    art_style_ko:
      "얼굴과 손, 직물·보석을 극도로 선명하게 묘사합니다. 배경은 단정하고, 인물의 존재감이 전면에 나옵니다. 외교·권력의 상징물이 초상 속에 조용히 배치되는 경우가 많습니다. 선이 또렷하고 색면이 정돈되어 있습니다. 작품을 볼 때는 눈매의 긴장, 손의 위치, 소품이 암시하는 신분과 역할을 함께 읽으면 좋습니다. 피부와 금속, 모피의 질감이 각각 다르게 구분되어 인물의 사회적 위상을 감각적으로 전달합니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/hans-holbein-the-younger",
      "https://www.metmuseum.org/toah/hd/holb/hd_holb.htm",
      "https://www.nga.gov/collection/artist-info.1392.html",
    ],
  },
  {
    key: "henri-de-toulouse-lautrec",
    name_ko: "앙리 드 툴루즈로트레크",
    name: "Henri de Toulouse-Lautrec",
    aliases: ["Toulouse-Lautrec", "툴루즈로트레크"],
    descriptor_ko: "프랑스 화가 · 후기인상주의 · 포스터",
    lifespan: "1864–1901",
    places_ko: "알비 · 파리",
    life_ko:
      "알비의 귀족 가문에서 태어나 파리에서 본격적으로 활동했습니다. 몽마르트르의 카바레와 공연장을 관찰하며 포스터와 회화를 제작했습니다. 석판화 포스터로 대중 시각문화에도 큰 영향을 주었습니다. 짧은 생애 동안 도시의 밤 문화와 인물을 집중적으로 기록했습니다. 1901년 생을 마쳤습니다. 무용수와 가수, 관객을 반복적으로 관찰하며 도시의 밤 문화를 시각 기록로 남긴 기록자이기도 했습니다.",
    art_style_ko:
      "대담한 윤곽과 평평한 색면, 비스듬한 구도로 공연과 군중을 포착합니다. 일본 판화의 영향이 단순화된 형태와 시점에 나타납니다. 인물의 실루엣과 몸짓이 성격처럼 읽힙니다. 포스터에서는 글자와 이미지가 한 화면으로 결합됩니다. 작품을 볼 때는 실루엣의 강조, 여백의 쓰임, 시선이 끊기는 과감한 크롭을 관찰하면 도움이 됩니다. 무대의 조명처럼 인물을 잘라 내고, 시선이 화면 밖으로 이어지도록 구도를 기울이기도 합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/henri-de-toulouse-lautrec-24117",
      "https://www.metmuseum.org/toah/hd/laut/hd_laut.htm",
      "https://www.nga.gov/collection/artist-info.1936.html",
    ],
  },
  {
    key: "sandro-botticelli",
    name_ko: "산드로 보티첼리",
    name: "Sandro Botticelli",
    aliases: [
      "Alessandro di Mariano Filipepi",
      "Botticelli",
      "Botticelli (Alessandro di Mariano Filipepi)",
    ],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스",
    lifespan: "c.1445–1510",
    places_ko: "피렌체",
    life_ko:
      "피렌체에서 활동하며 메디치 가문과 연결된 작업을 남겼습니다. 신화와 종교 주제를 우아한 선과 리듬으로 그렸습니다. 《비너스의 탄생》과 《봄》으로 후대에 특히 잘 알려졌습니다. 만년에는 종교적 분위기 속에서 양식이 더 엄격해지는 경향을 보입니다. 1510년 피렌체에서 생을 마쳤습니다. 단테의 《신곡》 삽화처럼 문학 주제도 다루며, 피렌체 인문주의의 상상력을 회화로 옮겼습니다.",
    art_style_ko:
      "흐르는 윤곽선과 춤추듯 배치된 인체가 화면의 리듬을 만듭니다. 해부학적 무게감보다 선율적인 형태미가 우선합니다. 신화 장면에서는 꽃·옷자락·바람이 장식적 패턴처럼 이어집니다. 색채는 맑고 평면적이며 이야기를 부드럽게 전달합니다. 작품을 볼 때는 선의 흐름, 손짓의 연결, 인물들이 만드는 원형·곡선 구도를 따라가 보면 좋습니다. 머리카락과 옷자락의 파동이 화면 전체를 하나의 장식적 리듬으로 연결합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bott/hd_bott.htm",
      "https://www.nga.gov/collection/artist-info.1003.html",
      "https://www.uffizi.it/en/artworks/birth-of-venus",
    ],
  },
  {
    key: "elisabeth-vigee-le-brun",
    name_ko: "엘리자베스 루이즈 비제 르 브룅",
    name: "Élisabeth Louise Vigée Le Brun",
    aliases: ["Elisabeth Louise Vigée Le Brun", "Vigée Le Brun", "비제 르 브룅"],
    descriptor_ko: "프랑스 화가 · 초상화",
    lifespan: "1755–1842",
    places_ko: "파리 · 이탈리아 · 러시아 · 스위스",
    life_ko:
      "파리에서 태어나 일찍 초상화가로 성공했습니다. 마리 앙투아네트의 초상으로 궁정과 연결되었습니다. 혁명 이후 유럽을 이동하며 이탈리아·러시아 등에서 초상 주문을 이어갔습니다. 자서전을 남겨 자신의 경력을 기록으로도 정리했습니다. 1842년 파리에서 긴 생애를 마쳤습니다. 유럽 각국의 궁정과 귀족 사회를 오가며, 여성 초상화가로서 드물게 넓은 국제 경력을 쌓았습니다.",
    art_style_ko:
      "밝은 색채와 부드러운 피부 표현으로 인물을 생생하게 그립니다. 자연스러운 포즈와 친밀한 시선이 공식 초상에 온기를 더합니다. 여성과 어린이 초상에서 섬세한 감정 표현이 돋보입니다. 의상과 배경은 우아하지만 과도한 장식에 가리지 않습니다. 작품을 볼 때는 표정과 손의 제스처, 천의 빛, 시선이 관람자와 만드는 거리를 관찰하면 좋습니다. 자녀를 안은 모습이나 자연스러운 실외 분위기처럼, 격식과 친밀함의 균형을 자주 실험했습니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/vigue/hd_vigue.htm",
      "https://www.nga.gov/collection/artist-info.1952.html",
      "https://www.louvre.fr/en",
    ],
  },
  {
    key: "jean-leon-gerome",
    name_ko: "장레옹 제롬",
    name: "Jean-Léon Gérôme",
    aliases: ["Jean-Leon Gerome", "Gérôme"],
    descriptor_ko: "프랑스 화가 · 아카데미즘 · 오리엔탈리즘",
    lifespan: "1824–1904",
    places_ko: "파리 · 근동 여행",
    life_ko:
      "베스툴에서 태어나 파리에서 아카데미 회화를 익혔습니다. 역사·신화·근동 여행의 장면을 정밀한 기법으로 그렸습니다. 에콜 데 보자르에서 후학을 가르치며 제도권 미술의 중심에서 활동했습니다. 사진처럼 세밀한 완성도로 sal롱에서 큰 인기를 얻었습니다. 1904년 파리에서 생을 마쳤습니다. 근동과 북아프리카 여행을 스케치로 기록한 뒤, 작업실에서 고도의 완성도로 재구성했습니다.",
    art_style_ko:
      "매끈한 표면과 정확한 원근으로 장면을 ‘목격’처럼 보이게 만듭니다. 건축·의상·소품의 고증적 세부기 중요합니다. 근동을 배경으로 한 장면에서는 이국적 공간이 무대로 쓰입니다. 인상주의와 달리 붓질을 감추는 마무리가 특징입니다. 작품을 볼 때는 공간의 깊이, 소품의 정밀함, 빛이 돌과 피부에 닿는 방식에 주목하면 도움이 됩니다. 관람자는 종종 장면의 목격자처럼 배치되어, 극적 순간의 긴장감을 공유하게 됩니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/jean-leon-gerome-13051",
      "https://www.metmuseum.org/toah/hd/gero/hd_gero.htm",
      "https://www.nga.gov/collection/artist-info.1326.html",
    ],
  },
  {
    key: "bartolome-esteban-murillo",
    name_ko: "바르톨로메 에스테반 무리요",
    name: "Bartolomé Esteban Murillo",
    aliases: ["Murillo", "Bartolome Esteban Murillo"],
    descriptor_ko: "스페인 화가 · 바로크",
    lifespan: "1617–1682",
    places_ko: "세비야",
    life_ko:
      "세비야에서 태어나 그곳을 중심으로 활동했습니다. 종교화와 함께 거리의 어린이·일상 장면으로도 잘 알려져 있습니다. 세비야 화단의 지도적 위치에서 교회와 개인 후원자를 위해 작업했습니다. 부드러운 종교 이미지로 국내외에서 큰 인기를 얻었습니다. 1682년 세비야에서 생을 마쳤습니다. 세비야의 자선 시설과 교회를 위한 연작을 많이 남겨, 도시의 신앙 생활과 깊게 연결되었습니다.",
    art_style_ko:
      "부드러운 명암과 온화한 표정으로 성모와 성인 장면을 그립니다. 초기에는 더 대비가 강하고, 후기로 갈수록 형태가 온화하게 녹아듭니다. 아동과 거리 풍속 장면에서는 관찰과 서정이 결합됩니다. 색채는 따뜻하고 대기감이 있습니다. 작품을 볼 때는 얼굴의 부드러운 전환, 천의 흐르는 주름, 시선이 만드는 친밀감을 관찰하면 좋습니다. 아이의 표정과 뉘앙스 있는 손짓이 종교적 이상과 일상의 온기를 동시에 전달합니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/murillo-bartolome-esteban/b88fd42c",
      "https://www.metmuseum.org/toah/hd/muri/hd_muri.htm",
      "https://www.nga.gov/collection/artist-info.1735.html",
    ],
  },
  {
    key: "salvador-dali",
    name_ko: "살바도르 달리",
    name: "Salvador Dalí",
    aliases: ["Salvador Dali", "Dalí"],
    descriptor_ko: "스페인 화가 · 초현실주의",
    lifespan: "1904–1989",
    places_ko: "피게레스 · 마드리드 · 파리 · 미국",
    life_ko:
      "카탈루냐 피게레스에서 태어나 마드리드에서 미술을 공부했습니다. 파리에서 초현실주의 그룹과 교류하며 국제적으로 알려졌습니다. 스페인 내전과 제2차 세계대전 전후 미국과 유럽을 오가며 회화·디자인·영화 협업을 확장했습니다. 고향에 극장을 겸한 박물관을 세우는 등 만년에도 활동을 이어갔습니다. 1989년 피게레스에서 생을 마쳤습니다. 영화·광고·디자인과의 협업을 통해 회화 밖에서도 초현실적 이미지를 대중화했습니다.",
    art_style_ko:
      "극도로 세밀한 기법으로 꿈같은 장면을 마치 눈앞의 풍경처럼 그립니다. 늘어난 시계, 황량한 지평선, 변형된 인체 같은 모티프가 반복됩니다. 고전적 원근과 초현실적 이미지가 한 화면에 결합됩니다. 시기에 따라 종교·과학 주제도 적극 끌어들입니다. 작품을 볼 때는 가까운 세부 묘사와 먼 공간의 스케일 차이, 사물이 변형되는 지점을 비교해 보면 도움이 됩니다. 지평선이 끝없이 열리는 공간 위에 사물이 고립되어, 스케일의 낯선 감각을 만듭니다.",
    source_urls: [
      "https://www.moma.org/artists/1364",
      "https://www.tate.org.uk/art/artists/salvador-dali-923",
      "https://www.salvador-dali.org/en/",
    ],
  },
  {
    key: "henri-rousseau",
    name_ko: "앙리 루소",
    name: "Henri Rousseau",
    aliases: ["le Douanier", "Henri Rousseau (le Douanier)", "세관원 루소"],
    descriptor_ko: "프랑스 화가 · 나이브 아트",
    lifespan: "1844–1910",
    places_ko: "파리",
    life_ko:
      "라발에서 태어나 파리에서 세관 관련 일을 하며 독학으로 그림을 그렸습니다. 공식 아카데미 교육 없이 살롱 데 장데팡당 등에 출품했습니다. 열대 정글처럼 보이는 상상 풍경으로 주목받았고, 피카소 등 후배 화가들과도 연결되었습니다. 만년에야 더 넓은 인정을 받기 시작했습니다. 1910년 파리에서 생을 마쳤습니다. 공식 비평의 조롱과 지지가 교차하는 가운데에서도 자신만의 정글과 초상 구성을 꾸준히 밀고 나갔습니다.",
    art_style_ko:
      "평면적 원근과 또렷한 윤곽, 반복되는 잎과 동물이 화면을 채웁니다. 실제 열대 체험보다 식물원·이미지·상상에서 온 정글이 많습니다. 인물과 동물이 무대처럼 배치되어 이야기의 순간을 만듭니다. 세밀한 장식성과 소박한 구성이 공존합니다. 작품을 볼 때는 앞·뒤 층의 겹침, 잎의 패턴, 인물이 차지하는 고요한 중심을 관찰하면 좋습니다. 큰 잎사귀가 화면을 층층이 막아, 깊이가 투시보다 겹침으로 만들어지는 경우가 많습니다.",
    source_urls: [
      "https://www.moma.org/artists/5056",
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/henri-rousseau-20599",
      "https://www.nga.gov/collection/artist-info.1843.html",
    ],
  },
  {
    key: "andy-warhol",
    name_ko: "앤디 워홀",
    name: "Andy Warhol",
    aliases: ["Warhol", "Andrew Warhola"],
    descriptor_ko: "미국 미술가 · 팝아트",
    lifespan: "1928–1987",
    places_ko: "피츠버그 · 뉴욕",
    life_ko:
      "피츠버그에서 태어나 상업 일러스트레이터로 경력을 시작한 뒤 뉴욕에서 팝아트의 중심 인물이 되었습니다. 실크스크린으로 유명인과 상품 이미지를 반복 제작했습니다. ‘팩토리’라 불린 스튜디오에서 영화·출판·협업을 확장했습니다. 대중문화와 예술의 경계를 실험하며 20세기 후반 시각문화에 큰 영향을 주었습니다. 1987년 뉴욕에서 생을 마쳤습니다. 잡지와 영화, 음악 장면과의 협업을 통해 ‘팩토리’를 예술과 대중문화가 만나는 공간으로 만들었습니다.",
    art_style_ko:
      "사진·광고 이미지를 실크스크린으로 반복해 대량생산의 감각을 드러냅니다. 강렬한 평면 색면과 어긋난 판 맞춤이 종종 보입니다. 유명인의 얼굴과 일상의 상품이 동일한 시각 언어로 다루어집니다. 손맛보다 기계적 복제와 변형이 전면에 나옵니다. 작품을 볼 때는 반복 속 미세한 차이, 색의 충돌, 이미지가 아이콘처럼 평면화되는 방식을 관찰하면 도움이 됩니다. 같은 얼굴이 가로로 반복될 때, 색과 판 어긋남이 대량 복제의 불완전함을 드러냅니다.",
    source_urls: [
      "https://www.moma.org/artists/6246",
      "https://www.tate.org.uk/art/artists/andy-warhol-2121",
      "https://www.warhol.org/",
    ],
  },
  {
    key: "aubrey-beardsley",
    name_ko: "오브리 비어즐리",
    name: "Aubrey Beardsley",
    aliases: ["Aubrey Vincent Beardsley", "Beardsley"],
    descriptor_ko: "영국 일러스트레이터 · 아르누보",
    lifespan: "1872–1898",
    places_ko: "런던 · 유럽",
    life_ko:
      "영국에서 태어나 짧은 생애 동안 흑백 일러스트레이션으로 이름을 알렸습니다. 《살로메》 등 문학 작품의 삽화로 주목받았습니다. 아르누보와 심미주의 흐름 속에서 대담한 선과 장식 패턴을 발전시켰습니다. 건강이 악화된 가운데에도 출판 작업을 이어갔습니다. 1898년 프랑스에서 젊은 나이로 생을 마쳤습니다. 잡지 《옐로 북》 등과 연결되어 세기말 런던의 심미주의 시각문화를 상징하는 인물이 되었습니다.",
    art_style_ko:
      "흰 여백과 검은 면의 강한 대비, 흐르는 곡선이 화면을 지배합니다. 인체와 식물 모티프가 장식적 패턴으로 얽힙니다. 세부 음영보다 실루엣과 선의 리듬이 중요합니다. 출판 지면의 제한 속에서도 연극적 장면을 압축합니다. 작품을 볼 때는 흑백의 균형, 선의 속도, 여백이 형태를 떠받치는 방식을 따라가 보면 좋습니다. 검은 면이 덩어리로 뭉치고, 가는 선이 장식을 수놓아 무대처럼 읽히는 장면을 만듭니다.",
    source_urls: [
      "https://www.tate.org.uk/art/artists/aubrey-beardsley-716",
      "https://www.vam.ac.uk/articles/aubrey-beardsley",
      "https://www.metmuseum.org/art/collection/search?q=Aubrey%20Beardsley",
    ],
  },
  {
    key: "george-caleb-bingham",
    name_ko: "조지 케일럽 빙엄",
    name: "George Caleb Bingham",
    aliases: ["Bingham"],
    descriptor_ko: "미국 화가 · 장르화 · 서부 풍경",
    lifespan: "1811–1879",
    places_ko: "미주리 · 미국",
    life_ko:
      "버지니아에서 태어나 미주리에서 성장하며 화가로 활동했습니다. 강의 뱃사공과 선거·일상 장면으로 서부의 사회상을 그렸습니다. 정치 활동에도 참여하며 지역의 공공 삶과 연결되었습니다. 유럽 연수 후 기법과 구성을 다듬었습니다. 1879년 미주리에서 생을 마쳤습니다. 선거와 강변 생활 장면을 통해 서부 사회의 공공성과 일상적 유머를 시각화했습니다. 초상과 풍속을 함께 다루며 지역의 얼굴을 화면에 남겼습니다. 미주리 지역의 정치·사회 장면을 회화로 풀어낸 점이 중요합니다.",
    art_style_ko:
      "강변과 뱃사공처럼 미국 서부의 노동·여가를 명확한 구도로 담습니다. 인물은 또렷한 실루엣으로 배치되어 이야기처럼 읽힙니다. 빛은 대개 고르고, 공간은 무대처럼 정돈됩니다. 풍속과 풍경이 결합된 장르 회화의 성격을 띱니다. 작품을 볼 때는 인물 그룹의 배치, 강의 수평선, 시선이 모이는 중심 동작을 관찰하면 도움이 됩니다. 인물들이 삼각형이나 원형으로 모여 앉아, 대화와 일상의 리듬이 한눈에 들어오게 구성됩니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/10166",
      "https://americanart.si.edu/artist/george-caleb-bingham-418",
      "https://www.nga.gov/collection/artist-info.968.html",
    ],
  },
  {
    key: "luis-melendez",
    name_ko: "루이스 멜렌데스",
    name: "Luis Meléndez",
    aliases: ["Luis Melendez", "Meléndez"],
    descriptor_ko: "스페인 화가 · 정물화",
    lifespan: "1716–1780",
    places_ko: "마드리드 · 나폴리",
    life_ko:
      "나폴리에서 태어나 마드리드를 중심으로 활동한 정물화가입니다. 궁정 화가의 길을 모색했으나 정물 작업에서 독자적 성취를 남겼습니다. 식재료와 주방 기물을 극도로 세밀하게 관찰해 그렸습니다. 만년에도 정물 주문을 이어가며 스페인 정물화의 중요 위치를 차지했습니다. 1780년 마드리드에서 생을 마쳤습니다. 궁정 정물 연작을 염두에 둔 작업으로, 스페인 식재료의 풍요로움을 기록하려는 의도도 읽힙니다.",
    art_style_ko:
      "빵·과일·그릇을 낮은 시점과 강한 존재감으로 배치합니다. 표면의 질감과 무게가 손으로 만져질 듯 묘사됩니다. 배경은 어둡고 절제되어 물체에 빛이 모입니다. 화려한 알레고리보다 물질의 리얼리티가 주제입니다. 작품을 볼 때는 물체 사이의 간격, 하이라이트의 위치, 질감의 차이를 가까이에서 비교해 보면 좋습니다. 구리 냄비와 도자기, 빵의 표면이 서로 다른 반사와 흡수로 구분되어 촉각적 대비를 만듭니다.",
    source_urls: [
      "https://www.museodelprado.es/en/the-collection/artist/melendez-luis/b88fd42c",
      "https://www.metmuseum.org/toah/hd/meln/hd_meln.htm",
      "https://www.nga.gov/collection/artist-info.1710.html",
    ],
  },
  {
    key: "jean-baptiste-simeon-chardin",
    name_ko: "장바티스트시메옹 샤르댕",
    name: "Jean-Baptiste-Siméon Chardin",
    aliases: ["Jean Siméon Chardin", "Chardin", "장 시메옹 샤르댕"],
    descriptor_ko: "프랑스 화가 · 정물 · 풍속화",
    lifespan: "1699–1779",
    places_ko: "파리",
    life_ko:
      "파리에서 태어나 평생 그곳을 중심으로 활동했습니다. 정물과 소박한 실내 풍속으로 아카데미와 살롱에서 인정받았습니다. 화려한 신화 주제보다 일상의 물건과 장면을 진지하게 다룬 점이 특징입니다. 만년에는 파스텔 초상도 제작했습니다. 1779년 파리에서 생을 마쳤습니다. 살롱에서 정물의 진지함을 인정받으며, 장식적 회화가 우세하던 시대에 관찰의 가치를 옹호했습니다.",
    art_style_ko:
      "고요한 빛 아래 그릇·과일·생활용품의 질감을 두툼한 붓질로 쌓아 올립니다. 구성은 단순하지만 물체의 무게와 간격이 정교합니다. 풍속 장면에서도 소란보다 집중과 침묵이 느껴집니다. 로코코의 화려함과 거리를 둔 관찰의 회화입니다. 작품을 볼 때는 물체 가장자리의 부드러운 경계, 반투명한 하이라이트, 여백의 숨결을 관찰하면 좋습니다. 물체 사이의 미세한 간격과 그림자가 고요한 균형을 이루며, 과장된 서사 없이도 긴장을 유지합니다.",
    source_urls: [
      "https://www.louvre.fr/en",
      "https://www.metmuseum.org/toah/hd/chard/hd_chard.htm",
      "https://www.nga.gov/collection/artist-info.1128.html",
    ],
  },
  {
    key: "giovanni-bellini",
    name_ko: "조반니 벨리니",
    name: "Giovanni Bellini",
    aliases: ["Bellini"],
    descriptor_ko: "이탈리아 화가 · 베네치아 르네상스",
    lifespan: "c.1430–1516",
    places_ko: "베네치아",
    life_ko:
      "베네치아의 화가 집안에서 태어나 그곳 화단의 중심에서 활동했습니다. 초기 템페라에서 유화로 기법을 확장하며 색과 빛의 표현을 심화했습니다. 제단화와 성모자 이미지를 통해 베네치아 회화의 抒情적 전통을 확립했습니다. 조르조네·티치아노 등 후대에 큰 영향을 주었습니다. 1516년 베네치아에서 생을 마쳤습니다. 긴 생애 동안 기법과 색채를 갱신하며, 베네치아 회화가 빛과 대기를 중시하는 방향으로 나아가는 데 기여했습니다.",
    art_style_ko:
      "부드러운 대기와 따뜻한 색채로 종교 장면을 감싸는 느낌이 강합니다. 풍경 배경이 이야기의 무대로 자연스럽게 이어집니다. 윤곽은 또렷하면서도 명암이 부드럽게 전환됩니다. 성모자의 고요한 정서가 반복적으로 탐구됩니다. 작품을 볼 때는 하늘과 풍경의 톤, 인물의 침착한 시선, 색면이 만드는 깊이를 따라가 보면 도움이 됩니다. 성모의 옷색과 하늘·언덕의 톤이 부드럽게 이어져, 종교 장면이 자연 속에 자리한 듯 보입니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bell/hd_bell.htm",
      "https://www.nga.gov/collection/artist-info.948.html",
      "https://www.nationalgallery.org.uk/artists/giovanni-bellini",
    ],
  },
  {
    key: "jean-baptiste-carpeaux",
    name_ko: "장바티스트 카르포",
    name: "Jean-Baptiste Carpeaux",
    aliases: ["Carpeaux"],
    descriptor_ko: "프랑스 조각가 · 19세기 조각",
    lifespan: "1827–1875",
    places_ko: "발랑시엔 · 파리 · 로마",
    life_ko:
      "발랑시엔에서 태어나 파리와 로마에서 조각을 수학했습니다. 로마 대상 수상 후 고전 주제를 생동감 있게 재해석했습니다. 파리의 공공 건축 장식과 초상 조각으로 이름을 알렸습니다. 움직임과 감정을 강조한 표현으로 아카데미 조각에 활력을 더했습니다. 1875년 생을 마쳤습니다. 파리 오페라 파사드 장식 등 공공 조각으로 도시 공간에 역동적인 인체 표현을 남겼습니다.",
    art_style_ko:
      "회전하는 인체와 흐르는 옷자락으로 움직임의 순간을 포착합니다. 표면은 빛에 민감하게 반응하도록 다듬어집니다. 초상에서는 표정과 머리 움직임이 생생합니다. 고전 주제라도 정지된 이상미보다 생명감이 우선합니다. 작품을 볼 때는 실루엣의 회전, 손의 제스처, 표면의 반사를 돌아가며 관찰하면 좋습니다. 웃음이나 춤의 순간처럼, 감정이 얼굴과 몸 전체에 동시에 퍼지도록 모델링합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/jean-baptiste-carpeaux-7050",
      "https://www.metmuseum.org/toah/hd/carp/hd_carp.htm",
      "https://www.nga.gov/collection/artist-info.1098.html",
    ],
  },
  {
    key: "pierre-puvis-de-chavannes",
    name_ko: "피에르 퓌뷔 드 샤반",
    name: "Pierre Puvis de Chavannes",
    aliases: ["Puvis de Chavannes"],
    descriptor_ko: "프랑스 화가 · 상징주의 · 벽화",
    lifespan: "1824–1898",
    places_ko: "리옹 · 파리",
    life_ko:
      "리옹에서 태어나 파리에서 대형 벽화와 상징적 인물 구성을 발전시켰습니다. 공공 건물 장식을 통해 침착하고 기념비적인 화면을 선보였습니다. 상징주의와 후대 화가들에게 영향을 주며 19세기 말 화단에서 독특한 위치를 차지했습니다. 강렬한 사실주의나 인상주의와 다른 절제된 길을 걸었습니다. 1898년 파리에서 생을 마쳤습니다. 팡테옹과 공공 건물 벽화를 통해 프랑스 상징주의 세대에게 중요한 시각적 선례를 제공했습니다.",
    art_style_ko:
      "옅고 고요한 색면과 단순화된 인물로 알레고리 장면을 구성합니다. 원근을 과장하지 않고 부조처럼 평면에 가깝게 배치합니다. 동작은 절제되어 명상적 분위기를 만듭니다. 벽화적 스케일에서도 소란보다 균형이 우선합니다. 작품을 볼 때는 인물의 간격, 담채처럼 옅은 색층, 수평적 리듬을 천천히 따라가 보면 도움이 됩니다. 인물들은 서로 멀리 떨어져 있어도 손짓과 시선으로 조용히 연결되어, 벽화의 큰 호흡을 만듭니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/pierre-puvis-de-chavannes-20222",
      "https://www.metmuseum.org/toah/hd/puvi/hd_puvi.htm",
      "https://www.nga.gov/collection/artist-info.1814.html",
    ],
  },
  {
    key: "pieter-bruegel-the-elder",
    name_ko: "피테르 브뢰헐",
    name: "Pieter Bruegel the Elder",
    aliases: ["Pieter Brueghel the Elder", "Bruegel", "브뤼헐"],
    descriptor_ko: "플랑드르 화가 · 풍속 · 풍경",
    lifespan: "c.1525–1569",
    places_ko: "안트베르펜 · 브뤼셀",
    life_ko:
      "플랑드르에서 활동하며 농민의 일상과 넓은 풍경을 그린 화가입니다. 이탈리아 여행 뒤에도 북유럽의 생활 장면을 중심으로 작업했습니다. 판화 설계와 회화를 병행하며 계절·속담·마을 축제를 시각화했습니다. 짧은 생애 동안 개성적인 시점을 확립했습니다. 1569년 브뤼셀에서 생을 마쳤습니다. 속담과 계절 노동을 시각화한 연작으로, 농촌 생활을 고상한 역사화와 동등한 주제로 끌어올렸습니다.",
    art_style_ko:
      "높은 시점에서 마을과 들판을 넓게 내려다보는 구성이 많습니다. 수많은 작은 인물이 각자의 일을 하며 화면을 채웁니다. 자연과 일상이 도덕적·해학적 이야기와 겹칩니다. 세부 관찰과 전체 구조의 균형이 중요합니다. 작품을 볼 때는 전경의 작은 에피소드부터 먼 지평선까지 시선이 이동하는 경로를 따라가 보면 좋습니다. 작은 해프닝들이 화면 곳곳에 숨겨져 있어, 가까이 볼수록 이야기가 늘어납니다.",
    source_urls: [
      "https://www.kunsthistorischesmuseum.at/en/",
      "https://www.metmuseum.org/toah/hd/brue/hd_brue.htm",
      "https://www.nga.gov/collection/artist-info.1030.html",
    ],
  },
  {
    key: "jacopo-bassano",
    name_ko: "야코포 바사노",
    name: "Jacopo Bassano",
    aliases: ["Jacopo da Ponte", "Bassano"],
    descriptor_ko: "이탈리아 화가 · 베네치아 화파",
    lifespan: "c.1510–1592",
    places_ko: "바사노 · 베네치아",
    life_ko:
      "바사노 델 그라파에서 태어나 그곳과 베네치아 사이를 무대로 활동했습니다. 종교 장면에 농촌의 동물·노동을 결합한 독특한 화면으로 알려졌습니다. 가족 공방과 함께 많은 제단화와 야경 장면을 제작했습니다. 빛과 일상적 세부 묘사로 베네치아 회화에 개성을 더했습니다. 1592년 고향에서 생을 마쳤습니다. 가족 공방과 함께 일하며 같은 구성을 변형·반복해, 베네치아 지방 수요에 대응했습니다.",
    art_style_ko:
      "성서 이야기가 농가와 가축이 있는 일상 공간에서 펼쳐집니다. 후기에는 촛불과 횃불의 야경 효과가 두드러집니다. 동물의 생태와 노동 도구가 세밀히 관찰됩니다. 장엄함보다 생활감 있는 종교 서사가 특징입니다. 작품을 볼 때는 성스러운 사건과 일상의 소품이 맞닿는 지점, 빛의 원천, 동물의 배치를 관찰하면 도움이 됩니다. 가축의 눈과 털, 솥과 바구니 같은 기물이 성서 이야기에 구체적 시간을 부여합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bass/hd_bass.htm",
      "https://www.nga.gov/collection/artist-info.926.html",
      "https://www.nationalgallery.org.uk/artists/jacopo-bassano",
    ],
  },
  {
    key: "caravaggio",
    name_ko: "카라바조",
    name: "Caravaggio",
    aliases: ["Michelangelo Merisi", "Michelangelo Merisi da Caravaggio", "Caravaggio (Michelangelo Merisi)"],
    descriptor_ko: "이탈리아 화가 · 바로크",
    lifespan: "1571–1610",
    places_ko: "밀라노 · 로마 · 나폴리 · 몰타",
    life_ko:
      "밀라노 근처에서 태어나 로마에서 본격적으로 이름을 알렸습니다. 강한 명암 대비와 현실적 인물 표현으로 종교화의 새로운 방향을 열었습니다. 법적 문제로 로마를 떠나 나폴리·몰타·시칠리아 등을 전전했습니다. 짧은 생애 동안 유럽 바로크 회화에 깊은 영향을 남겼습니다. 1610년 이동 중 생을 마쳤습니다. 제단화 주문과 개인 수집을 오가며, 로마와 남이탈리아에서 급속히 영향력을 넓혔습니다.",
    art_style_ko:
      "어두운 배경에서 인물을 강한 빛으로 드러내는 키아로스쿠로가 핵심입니다. 성인조차 거리의 사람처럼 구체적인 몸과 표정으로 나타납니다. 드라마는 손짓과 시선의 순간적 긴장으로 전달됩니다. 이상화된 아름다움보다 관찰된 현실이 우선합니다. 작품을 볼 때는 빛의 방향, 손의 제스처, 어둠 속에 남는 윤곽을 따라가 보면 좋습니다. 테이블 모서리와 손끝이 화면 앞으로 돌출하듯 보여, 관람자를 장면 안으로 끌어들입니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/cava/hd_cava.htm",
      "https://www.nga.gov/collection/artist-info.1092.html",
      "https://www.nationalgallery.org.uk/artists/michelangelo-merisi-da-caravaggio",
    ],
  },
  {
    key: "gerard-david",
    name_ko: "헤라르트 다비트",
    name: "Gerard David",
    aliases: ["Gheeraert David"],
    descriptor_ko: "플랑드르 화가 · 초기 네덜란드 회화",
    lifespan: "c.1460–1523",
    places_ko: "브뤼헤",
    life_ko:
      "아우데나르데 출신으로 추정되며 브뤼헤에 정착해 활동했습니다. 멤링 이후 브뤼헤 화단의 중요 화가로 제단화와 초상을 제작했습니다. 정밀한 풍경 배경과 침착한 인물 표현으로 평가받았습니다. 도시 화가 길드에서 중심적 역할을 했습니다. 1523년 브뤼헤에서 생을 마쳤습니다. 브뤼헤의 국제 무역 도시 환경 속에서, 정밀한 풍경과 침착한 신앙 이미지를 결합했습니다.",
    art_style_ko:
      "맑고 정돈된 색채와 세밀한 풍경 배경이 특징입니다. 인물은 고요한 표정으로 배치되고, 자연은 깊고 질서 있게 펼쳐집니다. 종교 장면에서 세부 상징과 일상적 경치가 결합됩니다. 북유럽 초기 유화의 투명한 층위가 잘 드러납니다. 작품을 볼 때는 먼 경치의 정밀함, 인물의 손과 시선, 색면의 맑은 경계를 관찰하면 도움이 됩니다. 숲과 물의 세부 묘사가 종교 장면의 무대를 현실의 연장처럼 보이게 만듭니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/davd/hd_davd.htm",
      "https://www.nga.gov/collection/artist-info.1210.html",
      "https://www.museabrugge.be/en",
    ],
  },
  {
    key: "honore-daumier",
    name_ko: "오노레 도미에",
    name: "Honoré Daumier",
    aliases: ["Honore Daumier", "Daumier"],
    descriptor_ko: "프랑스 화가 · 풍자화 · 리얼리즘",
    lifespan: "1808–1879",
    places_ko: "파리 · 마르세유",
    life_ko:
      "마르세유에서 태어나 파리에서 석판 풍자화로 이름을 알렸습니다. 정치·법률·도시 생활을 날카롭게 관찰한 만화가로 대중에게 알려졌습니다. 동시에 회화와 조각에서도 일상과 군중의 모습을 탐구했습니다. 만년에는 시력이 나빠졌으나 작품 활동을 이어갔습니다. 1879년 근교에서 생을 마쳤습니다. 신문 석판화를 통해 넓게 유통되며, 도시 중산층과 하층민의 표정을 대중에게 익숙하게 만들었습니다.",
    art_style_ko:
      "과장된 표정과 몸짓으로 사회적 유형을 포착합니다. 회화에서는 두껍고 거친 붓질과 어두운 톤이 자주 보입니다. 법정·기차·세탁부 같은 도시 장면이 반복됩니다. 풍자의 선과 회화의 물질감이 서로 연결됩니다. 작품을 볼 때는 실루엣의 과장, 군중의 밀집, 얼굴의 유형화된 표정을 관찰하면 좋습니다. 군중이 한 덩어리로 움직일 때조차 개별 얼굴의 유형이 또렷이 구분됩니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/honore-daumier-10870",
      "https://www.metmuseum.org/toah/hd/daum/hd_daum.htm",
      "https://www.nga.gov/collection/artist-info.1211.html",
    ],
  },
  {
    key: "jean-francois-millet",
    name_ko: "장 프랑수아 밀레",
    name: "Jean-François Millet",
    aliases: ["Jean-Francois Millet", "Millet"],
    descriptor_ko: "프랑스 화가 · 바르비종파 · 농민 화",
    lifespan: "1814–1875",
    places_ko: "노르망디 · 바르비종",
    life_ko:
      "노르망디 농촌에서 태어나 셰르부르와 파리에서 그림을 배웠습니다. 1849년 이후 바르비종에 정착해 농민의 노동과 일상을 그렸습니다. 들판의 작업을 기념비적으로 다루며 당대에 논쟁과 지지를 동시에 받았습니다. 풍경과 인물을 결합한 화면으로 후대 화가에게도 영향을 주었습니다. 1875년 바르비종에서 생을 마쳤습니다. 바르비종 화가들과 교류하며 야외의 자연광과 농촌 정경을 지속해서 관찰했습니다.",
    art_style_ko:
      "땅을 갈거나 이삭을 줍는 인물을 단순하고 묵직한 실루엣으로 배치합니다. 몸짓은 반복적 노동의 리듬을 보여 줍니다. 색조는 대개 흙빛·회색으로 절제됩니다. 풍경은 배경이면서 동시에 노동의 조건입니다. 작품을 볼 때는 인체의 무게중심, 손의 동작, 지평선과 인물의 비율을 천천히 비교해 보면 도움이 됩니다. 고개를 숙인 자세와 넓은 들판의 대비가 노동의 지속성과 공간의 넓이를 동시에 전달합니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/jean-francois-millet-17324",
      "https://www.metmuseum.org/toah/hd/mill/hd_mill.htm",
      "https://www.nga.gov/collection/artist-info.1718.html",
    ],
  },
  {
    key: "raphael",
    name_ko: "라파엘로",
    name: "Raphael",
    aliases: [
      "Raffaello Sanzio",
      "Raffaello Sanzio da Urbino",
      "Raphael Sanzio",
      "Raffaello Santi",
      "Raphael (Raffaello Sanzio or Santi)",
    ],
    descriptor_ko: "이탈리아 화가 · 성기 르네상스",
    lifespan: "1483–1520",
    places_ko: "우르비노 · 피렌체 · 로마",
    life_ko:
      "우르비노에서 태어나 피렌체와 로마에서 활동했습니다. 로마에서는 교황 궁의 벽화와 제단화를 제작하며 성기 르네상스의 중심 화가가 되었습니다. 조화로운 구성과 우아한 인체 표현으로 후대 아카데미의 모범이 되었습니다. 건축과 설계에도 참여하며 짧은 생애에 폭넓은 작업을 남겼습니다. 1520년 로마에서 생을 마쳤습니다. 바티칸 방들의 벽화를 통해 철학·신학·시학의 주제를 조화로운 인체 군상으로 정리했습니다.",
    art_style_ko:
      "균형 잡힌 삼각형 구도와 맑은 색채로 장면을 안정시킵니다. 인체의 포즈는 자연스러우면서도 이상화된 비례를 따릅니다. 성모자와 그리스·로마적 알레고리에서 조화와 명료함이 강조됩니다. 공간은 질서 있게 열려 이야기가 읽히기 쉽습니다. 작품을 볼 때는 인물 그룹의 균형, 시선의 연결, 부드러운 명암 전환을 관찰하면 좋습니다. 중심 인물을 둘러싼 좌우 균형과 부드러운 원호 배치가 화면을 안정적으로 읽히게 합니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/raph/hd_raph.htm",
      "https://www.nga.gov/collection/artist-info.1823.html",
      "https://www.museivaticani.va/content/museivaticani/en.html",
    ],
  },
  {
    key: "franz-anton-bustelli",
    name_ko: "프란츠 안톤 부스텔리",
    name: "Franz Anton Bustelli",
    aliases: ["Bustelli"],
    descriptor_ko: "스위스·독일 도자 조각가 · 로코코",
    lifespan: "1723–1763",
    places_ko: "로카르노 · 뮌헨 · 님펜부르크",
    life_ko:
      "티치노 지역에서 태어나 뮌헨 인근 님펜부르크 도자기 공장의 모델러로 활동했습니다. 짧은 재임 기간 동안 로코코 감각의 소규모 인물상을 집중적으로 설계했습니다. 코메디아 델라르테 배역과 궁정풍 인물이 대표작으로 남아 있습니다. 도자 조형에 경쾌한 움직임과 우아한 실루엣을 도입했습니다. 1763년 젊은 나이에 생을 마쳤습니다. 님펜부르크 자기 공장의 전성기를 시각적으로 이끌며, 로코코 도자 조형의 표준을 남겼습니다.",
    art_style_ko:
      "작은 자기 인물을 비틀린 자세와 흐르는 옷주름으로 생동감 있게 만듭니다. 흰색 자기 위에 섬세한 채색이 더해지기도 합니다. 연극적 제스처와 시선 교환이 미니어처 무대를 형성합니다. 무거운 기념비성보다 경쾌한 리듬이 특징입니다. 작품을 볼 때는 몸의 회전, 손짓, 옷자락의 곡선이 만드는 실루엣을 여러 각도에서 관찰하면 도움이 됩니다. 짝을 이루는 남녀 상은 서로 시선을 주고, 작은 탁상 조각이 짧은 연극처럼 보이게 만듭니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Bustelli",
      "https://www.nga.gov/collection/artist-info.1056.html",
      "https://www.porzellanmuseummunich.bayern/",
    ],
  },

  // ---------------------------------------------------------------------------
  // Batch 2026-09-26 — batch 2 next 50 catalog artists
  // ---------------------------------------------------------------------------
  {
    key: "polidoro-da-caravaggio",
    name_ko: "폴리도로 다 카라바조",
    name: "Polidoro da Caravaggio",
    aliases: ["Polidoro Caldara", "Polidoro di Caravaggio"],
    descriptor_ko: "이탈리아 화가 · 매너리즘 · 파사드 프레스코",
    lifespan: "c.1499–1543",
    places_ko: "카라바조 · 로마 · 나폴리 · 메시나",
    life_ko:
      "롬바르디아의 카라바조에서 태어나 로마로 옮겨 라파엘로 공방에서 일했습니다. 정식 화실 교육보다 바티칸 공사 현장에서의 실무로 기량을 키웠습니다. 마투리노 다 피렌체와 함께 로마 궁전 파사드의 단색 프레스코로 이름을 알렸습니다. 1527년 로마 약탈 이후 나폴리를 거쳐 시칠리아 메시나로 이주했습니다. 메시나에서는 종교화를 제작하며 활동하다 1543년경 그곳에서 생을 마쳤습니다. 훗날의 미켈란젤로 메리시 다 카라바조와는 동명이향일 뿐 직접 관계는 없습니다.",
    art_style_ko:
      "로마 파사드에서는 고대 부조를 본뜬 단색 장면과 고전 모티프를 전면에 배치했습니다. 산 실베스트로 알 퀴리날레 등의 작품에서는 풍경이 인물보다 크게 읽히는 구성을 선보였습니다. 메시나 시기에는 표현이 더 격해지며 북유럽적 종교 도상이 섞이기도 합니다. 유화 스케치처럼 자유로운 붓질로 구성을 시험한 점도도 남아 있습니다. 작품을 볼 때는 단색 장식의 조각적 리듬과, 풍경이 이야기를 압도하는 비율을 함께 관찰하면 좋습니다. 후대 판화로 전해진 파사드 도안에서는 니치와 인물의 배치를 따라가 보세요.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/polidoro-da-caravaggio",
      "https://www.metmuseum.org/art/collection/search/402691",
      "https://www.nga.gov/collection/artist-info.1097.html",
    ],
  },
  {
    key: "raphael-morghen",
    name_ko: "라파엘 모르헨",
    name: "Raphael Morghen",
    aliases: ["Raffaello Morghen", "Raffaello Sanzio Morghen"],
    descriptor_ko: "이탈리아 판화가 · 동판화 · 복제 판화",
    lifespan: "1758–1833",
    places_ko: "나폴리 · 로마 · 피렌체",
    life_ko:
      "1758년 나폴리에서 태어나 판화가 집안에서 자랐습니다. 로마에서 조반니 볼파토 아래에서 복제 판화를 익혔습니다. 1793년 토스카나 대공의 요청으로 피렌체로 옮겨 판화 학교를 이끌었습니다. 레오나르도와 라파엘로 등의 명작을 정밀한 동판화로 옮기며 유럽에 널리 유통시켰습니다. 1800년경 《최후의 만찬》 판화는 사진 이전 시대의 대표적인 복제 이미지로 남았습니다. 1833년 피렌체에서 생을 마쳤습니다.",
    art_style_ko:
      "원작의 명암과 선 구조를 동판의 평행선·교차선으로 세밀하게 재현합니다. 중개 드로잉을 거쳐 판을 파내는 협업 방식이 자주 사용되었습니다. 인물의 표정과 손짓이 또렷이 읽히도록 톤을 조절합니다. 대형 성화 복제에서는 중앙 원근과 군상 배치를 특히 정교하게 다룹니다. 작품을 볼 때는 선각의 밀도 변화와 밝은 면의 여백이 어떻게 형태를 만드는지 관찰하면 좋습니다. 같은 원작의 다른 판화와 비교하면 모르헨의 톤 조절이 더 분명해집니다.",
    source_urls: [
      "https://www.nga.gov/artists/42521-raphael-morghen",
      "https://www.metmuseum.org/art/collection/search/717185",
      "https://research.rkd.nl/en/detail/https%3A%2F%2Fdata.rkd.nl%2Fartists%2F57744",
    ],
  },
  {
    key: "clodion",
    name_ko: "클로디옹",
    name: "Clodion",
    aliases: ["Claude Michel", "Clodion (Claude Michel)"],
    descriptor_ko: "프랑스 조각가 · 테라코타 · 로코코",
    lifespan: "1738–1814",
    places_ko: "낭시 · 로마 · 파리",
    life_ko:
      "낭시에서 태어나 조각가 집안에서 성장했습니다. 로마 프랑스 아카데미에서 공부하며 고대 조각을 테라코타로 연구했습니다. 1762–71년과 이후 이탈리아 체류에서 수집가용 소형 테라코타 작품을 발전시켰습니다. 파리로 돌아와 바쿠스·요정·어린이 등 고전 신화 장면을 경쾌하게 조형했습니다. 혁명기와 나폴레옹 시대에도 활동을 이어가며 대형 장식과 소형 수집품을 병행했습니다. 1814년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "고도로 마감된 테라코타 소상에서 움직이는 인체와 옷주름을 생생히 잡습니다. 바카날·전원 장면을 로코코적 유머로 풀어냅니다. 점토의 부드러운 표면과 섬세한 도구 자국이 살결과 직물을 구분합니다. 고대 대리석을 참조하면서도 규모는 실내용 수집품으로 축소합니다. 작품을 볼 때는 여러 각도에서 몸의 비틀림과 시선 교환을 따라가 보세요. 방패·투구·포도 같은 소품의 가는 선각이 완성도를 높입니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/206339",
      "https://www.nga.gov/collection/artist-info.1150.html",
      "https://www.louvre.fr/en/explore/the-artist/clodion-claude-michel",
    ],
  },
  {
    key: "david-roentgen",
    name_ko: "다비트 뢴트겐",
    name: "David Roentgen",
    aliases: ["David Röntgen"],
    descriptor_ko: "독일 가구 장인 · 상감 가구 · 기계장치",
    lifespan: "1743–1807",
    places_ko: "노이비트 · 파리 · 상트페테르부르크",
    life_ko:
      "가구 장인 아브라함 뢴트겐의 아들로 노이비트에서 성장했습니다. 1772년경 가업을 이어받아 유럽 궁정을 겨냥한 고급 가구 사업으로 키웠습니다. 파리에서 루이 16세와 마리 앙투아네트에게 작품을 납품하며 에베니스트로 인정받았습니다. 러시아의 예카테리나 2세에게도 대규모 주문을 받았습니다. 상감 장식과 함께 서랍·독서대가 나타나는 기계장치를 장착한 가구로 유명해졌습니다. 프랑스 혁명 이후 시장이 흔들리며 사업 규모가 줄었고 1807년 생을 마쳤습니다.",
    art_style_ko:
      "정교한 마퀘트리로 풍경·건축·기하 문양을 나무 표면에 펼칩니다. 피터 킨징 등과 협업한 시계·스프링 장치가 가구 기능을 연극처럼 바꿉니다. 프랑스 취향의 청동 장식과 독일 공방의 정밀함이 결합됩니다. 색이 다른 나무를 배치해 그림처럼 읽히는 패널을 만듭니다. 작품을 볼 때는 상감의 윤곽선과, 숨은 서랍·경사면이 어떻게 열리는지 구조를 따라가면 좋습니다. 표면의 그림 같은 장면과 실제 기계 작동을 함께 상상해 보세요.",
    source_urls: [
      "https://www.getty.edu/art/collection/person/103JZW",
      "https://collections.vam.ac.uk/item/O71040/commode-roentgen-david/",
      "https://www.metmuseum.org/art/collection/search?q=David+Roentgen",
    ],
  },
  {
    key: "robert-adam",
    name_ko: "로버트 애덤",
    name: "Robert Adam",
    aliases: [],
    descriptor_ko: "스코틀랜드 건축가 · 신고전주의 실내장식",
    lifespan: "1728–1792",
    places_ko: "에든버러 · 로마 · 런던",
    life_ko:
      "1728년 스코틀랜드에서 태어나 건축가 집안에서 성장했습니다. 그랜드 투어로 로마와 달마티아의 유적을 조사하며 고전 건축을 연구했습니다. 런던으로 돌아와 동생들과 함께 애덤 스타일의 저택·공공건축·실내장식을 전개했습니다. 건축 외피와 가구·천장 장식을 하나의 양식으로 통합하려 했습니다. 케들스턴·시언·오스터리 등 영국 저택 프로젝트로 명성을 쌓았습니다. 1792년 런던에서 생을 마쳤습니다.",
    art_style_ko:
      "가벼운 고전 장식, 타원형 공간, 섬세한 회반죽 천장으로 실내를 구성합니다. 가구와 벽면 장식까지 같은 모티프를 반복해 통일감을 줍니다. 무거운 바로크보다 밝은 색면과 가는 아라베스크가 특징입니다. 로마·그리스 모티프를 영국 저택 규모에 맞게 재해석합니다. 작품을 볼 때는 천장·벽·가구의 문양이 어떻게 이어지는지 전체를 한 세트로 보시면 좋습니다. 가구 단독보다 방 전체의 리듬을 따라가며 관찰하세요.",
    source_urls: [
      "https://www.soane.org/collections/architectural-drawings/adam",
      "https://www.vam.ac.uk/collections/robert-adam",
      "https://www.metmuseum.org/toah/hd/adam/hd_adam.htm",
    ],
  },
  {
    key: "augustus-saint-gaudens",
    name_ko: "오거스터스 세인트고던즈",
    name: "Augustus Saint-Gaudens",
    aliases: ["Augustus Saint Gaudens", "Saint-Gaudens"],
    descriptor_ko: "미국 조각가 · 기념 조각 · 부조",
    lifespan: "1848–1907",
    places_ko: "더블린 · 뉴욕 · 파리 · 코니시",
    life_ko:
      "아일랜드 더블린에서 태어나 뉴욕에서 성장했습니다. 에콜 데 보자르에서 조각을 익히고 파리·로마에서 작업했습니다. 미국으로 돌아와 남북전쟁 기념비와 공공 조각을 제작하며 미국 보자르 조각의 중심 인물이 되었습니다. 셰리든·셔먼·쇼 연대 기념비 등 도시 공간의 기념물을 남겼습니다. 뉴햄프셔 코니시에 스튜디오를 두고 만년 작업을 이어갔습니다. 1907년 생을 마쳤으며 그의 스튜디오는 역사 유적지로 보존되어 있습니다.",
    art_style_ko:
      "사실적인 인체와 의상의 주름을 정교하게 다루면서도 전체 실루엣은 기념비적으로 단순화합니다. 저부조에서는 회화적 깊이와 문자 장식을 결합합니다. 청동 주조와 도금으로 표면의 빛 반사를 조절합니다. 공공 조각에서는 인물의 자세와 기단의 부조가 역사 서사를 함께 전달합니다. 작품을 볼 때는 얼굴의 개별성과 옷주름의 흐름, 기단 부조의 이야기를 함께 읽으면 좋습니다. 가까이서는 표면의 망치 자국과 패티나를 관찰하세요.",
    source_urls: [
      "https://www.metmuseum.org/exhibitions/listings/2009/augustus-saint-gaudens",
      "https://www.nga.gov/collection/artist-info.1850.html",
      "https://www.nps.gov/saga/index.htm",
    ],
  },
  {
    key: "william-vile",
    name_ko: "",
    name: "William Vile",
    aliases: ["Vile and Cobb", "William Vile and John Cobb"],
    descriptor_ko: "영국 가구 장인 · 조지 시대 가구",
    lifespan: "c.1700/1715–1767",
    places_ko: "서머싯 · 런던",
    life_ko:
      "영국에서 활동한 18세기 가구 장인으로, 런던 세인트마틴스 레인 일대에서 공방을 운영했습니다. 1750년경 존 코브와 파트너십을 맺었습니다. 1761–64년경 조지 3세의 왕실 가구·실내장식 납품으로 공식 인정을 받았습니다. 마호가니를 중심으로 정교한 조각과 상감을 결합한 고급 가구를 제작했습니다. 1765년경 은퇴했고 1767년 런던에서 생을 마쳤습니다. 왕실 와런트는 이후 공방 출신 장인들에게 이어졌습니다.",
    art_style_ko:
      "쿠바산 마호가니 등 고급 목재의 결을 살린 견고한 캐비닛 워크가 특징입니다. 조각 장식은 과장보다 정밀한 몰딩과 패널 구성에 무게를 둡니다. 서재용 테이블·보석함·서랍장처럼 궁정·귀족 일상의 기능을 담습니다. 파트너 코브의 실내장식과 결합되어 가구와 공간이 한 세트로 읽히기도 합니다. 작품을 볼 때는 모서리 조각, 상감선, 다리와 상판의 비례를 가까이에서 관찰하면 좋습니다. 표면의 광택과 나무결의 방향이 어떻게 면을 나누는지도 확인해 보세요.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/195134",
      "https://www.metmuseum.org/art/collection/search/202600",
      "https://www.vam.ac.uk/collections?q=William+Vile",
    ],
  },
  {
    key: "scheggia",
    name_ko: "스케자",
    name: "Giovanni di ser Giovanni Guidi",
    aliases: ["Lo Scheggia", "Scheggia", "Giovanni di ser Giovanni Guidi (called Scheggia)"],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스 · 카소네",
    lifespan: "1406–1486",
    places_ko: "산조반니발다르노 · 피렌체",
    life_ko:
      "1406년 산조반니발다르노에서 태어나 마사치오의 동생으로 자랐습니다. 가족과 함께 피렌체로 옮겨 회화와 가구 장식을 배웠습니다. 1430년 성 루카 길드에 가입하고 카소네·출산 쟁반 등 생활용 회화를 제작했습니다. 메디치 가문의 로렌초 탄생을 기념한 《명성의 개선》 출산 쟁반이 대표작으로 남아 있습니다. 제단화와 가구 패널을 병행하며 피렌체에서 오래 활동했습니다. 1486년 피렌체에서 생을 마쳤습니다.",
    art_style_ko:
      "축하·행렬·도시 풍경을 밝은 색면과 또렷한 윤곽으로 그립니다. 카소네와 출산 쟁반처럼 가로로 긴 형식에 서사를 배열합니다. 원근과 건축 배경으로 공간을 정리하면서도 장식적 리듬을 유지합니다. 형 마사치오의 기념비성보다 행사와 풍속의 생동감이 두드러집니다. 작품을 볼 때는 인물 행렬의 방향과 배경 건물이 만드는 도시 무대를 따라가 보세요. 테두리 장식과 중앙 장면의 대비도 함께 보시면 좋습니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/436641",
      "https://www.nga.gov/collection/artist-info.1827.html",
      "https://www.uffizi.it/en/artworks/desco-da-parto",
    ],
  },
  {
    key: "gerhard-emmoser",
    name_ko: "",
    name: "Gerhard Emmoser",
    aliases: ["Gerhard Emmoser clockmaker"],
    descriptor_ko: "독일·오스트리아 시계장인 · 천구의",
    lifespan: "active 1556–1584",
    places_ko: "튀빙겐 · 아우크스부르크 · 빈",
    life_ko:
      "16세기 중반 독일권에서 활동한 시계장인입니다. 1556년경 팔츠의 오토 하인리히를 위해 행성적 시계·천구 장치 제작에 참여했습니다. 아우크스부르크 시계 길드와 연결된 뒤 합스부르크 궁정으로 불려갔습니다. 막시밀리안 2세와 루돌프 2세의 궁정 시계장인으로 재임했습니다. 1579년 은·황동으로 만든 시계 장치 천구의가 대표작으로 남아 있습니다. 1584년 생을 마칠 때까지 황실 시계 제작을 이어갔습니다.",
    art_style_ko:
      "천체의 회전을 시계 장치로 재현하는 과학 기구이자 궁정 장식품입니다. 부분 도금 은과 황동 케이스가 기계 구조를 감쌉니다. 페가수스 지지대처럼 장식 조각과 정밀 기어가 한 작품에 결합됩니다. 관측·과시·수집의 기능을 동시에 수행합니다. 작품을 볼 때는 구체 표면의 별자리 표기와 받침 조각의 실루엣을 먼저 보고, 회전 장치의 축을 상상해 보세요. 장식과 계측이 만나는 지점이 핵심 관찰 포인트입니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/193606",
      "https://www.getty.edu/art/collection/object/103R3N",
      "https://www.metmuseum.org/toah/hd/clock/hd_clock.htm",
    ],
  },
  {
    key: "simone-mosca",
    name_ko: "시모네 모스카",
    name: "Simone Mosca",
    aliases: ["Simone Mosca Settignano"],
    descriptor_ko: "이탈리아 조각가 · 건축 장식 조각",
    lifespan: "1492–1553",
    places_ko: "세티냐노 · 피렌체 · 오르비에토",
    life_ko:
      "1492년 피렌체 근교 세티냐노에서 태어나 석공 전통 속에서 성장했습니다. 안토니오 다 상갈로 아래에서 건축 장식 조각을 익혔습니다. 1520년대 후반 미켈란젤로의 메디치 예배당 장식에 참여했습니다. 아레초의 팔라초 장식과 로마·로레토의 건축 조각도 맡았습니다. 이후 오르비에토 대성당 공사에 깊이 관여하며 장식 제단과 건축 감독을 수행했습니다. 1553년경 오르비에토에서 생을 마쳤습니다.",
    art_style_ko:
      "기둥·엔타블레이처 같은 건축 질서와 가면·조개·식물 장식을 한 화면에 결합합니다. 피에트라 세레나 등 회색 사암을 정교하게 깎아 건축과 조각의 경계를 흐립니다. 표면의 밀고 당기는 요철로 미켈란젤로식 공간감을 건축 장식에 적용합니다. 분수·벽난로처럼 기능 가구에 기념비적 장식을 입힙니다. 작품을 볼 때는 멀리서 건축 골격과 가까이서 세부의 굴곡을 번갈아 보시면 좋습니다. 마스크와 식물 장식이 구조선과 어떻게 맞물리는지 따라가 보세요.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/205351",
      "https://www.treccani.it/enciclopedia/simone-mosca_(Enciclopedia-Italiana)/",
      "https://www.nga.gov/collection/artist-info.5489.html",
    ],
  },
  {
    key: "jan-van-mekeren",
    name_ko: "",
    name: "Jan van Mekeren",
    aliases: ["Johannes van Mekeren"],
    descriptor_ko: "네덜란드 가구 장인 · 꽃 상감",
    lifespan: "1658–1733",
    places_ko: "암스테르담",
    life_ko:
      "1658년생으로 암스테르담에서 고급 상감 가구를 제작했습니다. 귀족과 부유층을 위한 캐비닛·스탠드 장식을 전문으로 했습니다. 다양한 수종과 염색 목재로 정물화처럼 읽히는 꽃다발 패널을 만들었습니다. 1700년경의 캐비닛 작품군이 그의 이름으로 전합니다. 회화적 마퀘트리로 네덜란드 황금시대 이후의 장식 취향을 이어갔습니다. 1733년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "장미목·올리브·흑단·매자나무 등 색이 다른 목재로 꽃과 잎을 구성합니다. 큰 꽃다발 패널이 가구 전면을 거의 회화처럼 채웁니다. 염색으로 얻은 흰색·노랑 톤이 꽃잎의 입체감을 만듭니다. 가구 형태는 비교적 단순한 상자형으로, 표면 그림이 주인공이 됩니다. 작품을 볼 때는 꽃의 윤곽을 이루는 나무결의 방향과 색 대비를 가까이에서 관찰하세요. 정물화의 구도와 가구 패널의 구도가 어떻게 겹치는지도 비교해 보시면 좋습니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/208523",
      "https://www.rijksmuseum.nl/en/collection/BK-1962-24",
      "https://www.metmuseum.org/art/collection/search?q=Jan+van+Mekeren",
    ],
  },
  {
    key: "joseph-wright-of-derby",
    name_ko: "조셉 라이트",
    name: "Joseph Wright of Derby",
    aliases: ["Joseph Wright", "Wright of Derby", "Joseph Wright (Wright of Derby)"],
    descriptor_ko: "영국 화가 · 야경화 · 산업·과학 장면",
    lifespan: "1734–1797",
    places_ko: "더비 · 리버풀 · 이탈리아",
    life_ko:
      "1734년 더비에서 태어나 런던에서 토마스 허드슨에게 초상화를 배웠습니다. 고향과 중부 잉글랜드의 산업·과학 실험 장면을 그리며 독자적 명성을 얻었습니다. 이탈리아 여행 후 화산·고전 풍경도 다루었습니다. 리버풀과 더비를 오가며 초상과 주제화를 병행했습니다. 계몽주의 시대의 실험과 공장 야경을 회화로 기록한 인물로 평가됩니다. 1797년 더비에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "한 점의 강한 인공광이 어두운 실내를 가르는 야경 구성이 특징입니다. 과학 실험·대장간·램프 아래 인물을 연극적 명암으로 연출합니다. 초상에서는 더 차분한 톤을 쓰면서도 관찰의 정확성을 유지합니다. 산업과 계몽의 소재를 장엄한 바로크적 빛으로 승화합니다. 작품을 볼 때는 광원에서 얼굴·손으로 이어지는 하이라이트 경로를 따라가 보세요. 어둠 속에 남은 관객 인물의 표정도 장면의 감정을 전달합니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/joseph-wright-of-derby",
      "https://www.tate.org.uk/art/artists/joseph-wright-of-derby-615",
      "https://www.metmuseum.org/toah/hd/wrgt/hd_wrgt.htm",
    ],
  },
  {
    key: "emanuel-leutze",
    name_ko: "에마누엘 로이체",
    name: "Emanuel Leutze",
    aliases: ["Emanuel Gottlieb Leutze"],
    descriptor_ko: "독일계 미국 화가 · 역사화",
    lifespan: "1816–1868",
    places_ko: "슈바벤 · 필라델피아 · 뒤셀도르프 · 뉴욕",
    life_ko:
      "1816년 뷔르템베르크에서 태어나 어린 시절 미국으로 이주했습니다. 필라델피아에서 그림을 배운 뒤 독일 뒤셀도르프에서 역사화를 공부했습니다. 유럽에 머물며 미국 역사와 자유를 주제로 한 대형 작품을 그렸습니다. 《델라웨어 강을 건너는 워싱턴》으로 널리 알려졌습니다. 이후 미국으로 돌아와 공공 건물 장식과 역사화를 이어갔습니다. 1868년 워싱턴 D.C.에서 생을 마쳤습니다.",
    art_style_ko:
      "국가적 서사를 대형 화면에 연극처럼 구성합니다. 인물의 몸짓과 깃발·빙판 같은 소품이 장면을 읽히게 만듭니다. 뒤셀도르프파의 세밀한 묘사와 극적인 조명이 결합됩니다. 역사적 사건을 이상화된 영웅 서사로 재구성합니다. 작품을 볼 때는 중심 인물의 자세와 주변 인물의 시선이 만드는 대각선 구도를 따라가 보세요. 전경의 얼음·물결과 배경 도시의 대비도 관찰 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/11417",
      "https://americanart.si.edu/artist/emanuel-leutze-2913",
      "https://www.nga.gov/collection/artist-info.1486.html",
    ],
  },
  {
    key: "paul-ferdinand-gachet",
    name_ko: "폴 페르디낭 가셰",
    name: "Dr. Paul-Ferdinand Gachet",
    aliases: ["Paul Gachet", "Paul van Ryssel", "Dr. Paul Gachet"],
    descriptor_ko: "프랑스 의사 · 아마추어 판화가",
    lifespan: "1828–1909",
    places_ko: "릴 · 파리 · 오베르쉬르우아즈",
    life_ko:
      "1828년 릴 근처에서 태어나 의학을 공부한 의사입니다. 파리와 오베르쉬르우아즈에서 진료하며 화가들과 교류했습니다. 본인도 에칭·드라이포인트를 제작했고, 출생지 이름에서 따온 ‘폴 반 레이셀’로 서명했습니다. 집에 동판 인쇄기를 두어 동료 작가들의 판화 실험을 도왔습니다. 자신의 판화에는 인물·풍경·시사적 주제가 고루 나타납니다. 1909년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "가는 드라이포인트 선과 애쿼틴트 톤으로 소규모 판화를 제작합니다. 인물 두상과 풍경에서 즉흥적 선이 두드러집니다. 전문 화가의 완결성보다 관찰과 실험의 흔적이 강합니다. 인쇄기와 판을 공유하는 아마추어·후원자적 실천이 작품 배경에 있습니다. 작품을 볼 때는 선의 속도와 판 가장자리의 여백, 서명 ‘van Ryssel’을 확인하면 좋습니다. 같은 주제의 다른 인상주의 판화와 비교하면 그의 손맛이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/399610",
      "https://www.metmuseum.org/art/collection/search/893379",
      "https://www.musee-orsay.fr/en/artworks/le-docteur-paul-gachet-730",
    ],
  },
  {
    key: "guercino",
    name_ko: "구에르치노",
    name: "Guercino",
    aliases: ["Giovanni Francesco Barbieri", "Guercino (Giovanni Francesco Barbieri)", "Il Guercino"],
    descriptor_ko: "이탈리아 화가 · 바로크",
    lifespan: "1591–1666",
    places_ko: "첸토 · 로마 · 볼로냐",
    life_ko:
      "1591년 첸토에서 태어나 조반니 프란체스코 바르비에리로 불렸고, 별명은 구에르치노입니다. 초기에는 강한 명암의 바로크 양식으로 종교화를 그렸습니다. 1621년경 로마에서 교황 그레고리오 15세 관련 주문을 수행했습니다. 이후 첸토와 볼로냐를 중심으로 제단화와 천장화를 제작했습니다. 만년에는 명암이 부드러워지고 색조가 밝아지는 변화를 보입니다. 1666년 볼로냐에서 생을 마쳤습니다.",
    art_style_ko:
      "초기작에서는 대각선 구도와 깊은 그림자로 드라마를 만듭니다. 인물의 몸짓이 크고 감정적 호소가 강합니다. 로마 이후·만년에는 더 고전적이고 밝은 색채로 전환됩니다. 종교적 환시와 일상적 세부 묘사가 한 화면에 공존합니다. 작품을 볼 때는 광원이 얼굴을 비추는 방향과 손짓의 리듬을 따라가 보세요. 초기와 만년 작품을 비교하면 명암의 완화가 분명히 드러납니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nga.gov/collection/artist-info.1352.html",
      "https://www.metmuseum.org/toah/hd/guer/hd_guer.htm",
      "https://www.nationalgallery.org.uk/artists/guercino",
    ],
  },
  {
    key: "jean-auguste-dominique-ingres",
    name_ko: "장오귀스트도미니크 앵그르",
    name: "Jean-Auguste-Dominique Ingres",
    aliases: ["Jean Auguste Dominique Ingres", "Ingres"],
    descriptor_ko: "프랑스 화가 · 신고전주의 · 초상화",
    lifespan: "1780–1867",
    places_ko: "몽토방 · 파리 · 로마 · 플로렌스",
    life_ko:
      "1780년 몽토방에서 태어나 자크루이 다비드 아래에서 수학했습니다. 로마 대상 수상 후 이탈리아에서 오래 머물며 고전 조각을 연구했습니다. 파리와 로마를 오가며 초상화와 역사화로 아카데미의 중심 인물이 되었습니다. 에콜 데 보자르와 프랑스 아카데미 원장직을 맡으며 후학을 가르쳤습니다. 선과 윤곽을 중시하는 태도로 낭만주의와 긴장 관계를 이루었습니다. 1867년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "매끄러운 윤곽선과 이상화된 인체 비례가 화면을 지배합니다. 초상에서는 의상의 직물감과 얼굴의 정밀한 묘사가 공존합니다. 역사·신화 주제에서도 감정 과잉보다 형태의 질서를 우선합니다. 일부 누드에서는 해부학적 변형으로 리듬을 만들기도 합니다. 작품을 볼 때는 윤곽의 연속선과 살결의 톤 전환이 얼마나 매끄러운지 관찰하세요. 배경을 단순화해 인물을 돋보이게 하는 방식도 핵심입니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/artworks/artists/jean-auguste-dominique-ingres-1298",
      "https://www.metmuseum.org/toah/hd/ingr/hd_ingr.htm",
      "https://www.nga.gov/collection/artist-info.1405.html",
    ],
  },
  {
    key: "albrecht-durer",
    name_ko: "알브레히트 뒤러",
    name: "Albrecht Dürer",
    aliases: ["Albrecht Durer", "Dürer"],
    descriptor_ko: "독일 화가 · 판화가 · 북부 르네상스",
    lifespan: "1471–1528",
    places_ko: "뉘른베르크 · 베네치아 · 네덜란드",
    life_ko:
      "1471년 뉘른베르크의 금세공 집안에서 태어났습니다. 미하엘 볼게무트 아래에서 그림을 배우고 이탈리아를 여행하며 르네상스 원근과 인체를 연구했습니다. 목판화·동판화로 유럽 전역에 명성을 얻었습니다. 신성로마황제 막시밀리안 1세 등과 연결되며 인문주의 네트워크 속에 활동했습니다. 이론서에서 비례와 측량을 정리하기도 했습니다. 1528년 뉘른베르크에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "세밀한 선각으로 질감·빛·공간을 동시에 표현합니다. 자화상과 자연 관찰 드로잉에서 관찰의 정확성이 두드러집니다. 판화에서는 상징과 일상 세부이 밀도 높게 얽힙니다. 이탈리아적 비례와 북유럽적 관찰이 결합됩니다. 작품을 볼 때는 선이 만드는 명암의 층과, 작은 세부(동물·식물·도구)의 배치를 따라가 보세요. 판화는 확대하듯 가까이에서 선 밀도를 보면 구조가 드러납니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/durr/hd_durr.htm",
      "https://www.nga.gov/collection/artist-info.1256.html",
      "https://www.britishmuseum.org/collection/term/BIOG26010",
    ],
  },
  {
    key: "paolo-veronese",
    name_ko: "파올로 베로네세",
    name: "Paolo Veronese",
    aliases: ["Paolo Caliari", "Paolo Veronese (Paolo Caliari)"],
    descriptor_ko: "이탈리아 화가 · 베네치아 르네상스",
    lifespan: "1528–1588",
    places_ko: "베로나 · 베네치아",
    life_ko:
      "1528년 베로나에서 태어나 파올로 칼리아리로 불렸습니다. 베네치아로 이주해 대규모의 연회·천장화·제단화를 제작했습니다. 산 세바스티아노 교회와 도제궁 장식 등 공공·종교 주문이 이어졌습니다. 화려한 건축 배경과 군상으로 베네치아 회화의 장관을 이끌었습니다. 종교재판에서 연회화의 세부 표현이 논란이 되기도 했습니다. 1588년 베네치아에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "밝은 색채와 웅장한 건축 무대로 군상을 배치합니다. 비단·대리석·하늘이 한 화면에서 화려하게 공존합니다. 대각선과 계단으로 시선이 올라가는 연출이 많습니다. 일상적 세부와 성서 주제를 같은 잔치 공간에 섞습니다. 작품을 볼 때는 중앙 인물보다 먼저 건축의 층위와 색 덩어리의 리듬을 보시면 좋습니다. 의상의 광택과 기둥의 수직선이 만드는 대비를 따라가 보세요. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/vero/hd_vero.htm",
      "https://www.nationalgallery.org.uk/artists/paolo-veronese",
      "https://www.nga.gov/collection/artist-info.1959.html",
    ],
  },
  {
    key: "canaletto",
    name_ko: "카날레토",
    name: "Canaletto",
    aliases: ["Giovanni Antonio Canal", "Canaletto (Giovanni Antonio Canal)"],
    descriptor_ko: "이탈리아 화가 · 베네치아 전망화",
    lifespan: "1697–1768",
    places_ko: "베네치아 · 런던",
    life_ko:
      "1697년 베네치아에서 태어나 무대 화가 집안에서 성장했습니다. 도시의 광장·운하·축제 장면을 정밀하게 그린 전망화로 그랜드 투어 여행객에게 인기를 얻었습니다. 1740–50년대에는 런던에 머물며 템스강과 영국 건축을 그렸습니다. 다시 베네치아로 돌아와 만년까지 활발히 제작했습니다. 조카 벨로토와 함께 도시 전망 장르를 유럽에 확산시켰습니다. 1768년 베네치아에서 생을 마쳤습니다.",
    art_style_ko:
      "건축의 원근과 수면 반사를 맑은 빛 아래에서 정리합니다. 작은 인물과 배가 스케일을 알려 주는 역할을 합니다. 축제 장면에서는 군중과 깃발이 리듬을 만듭니다. 카메라 옵스쿠라 사용 여부가 논의될 만큼 시점이 안정적입니다. 작품을 볼 때는 수평선과 건물 파사드의 반복, 물결의 하이라이트를 관찰하세요. 전경의 그림자 띠가 공간을 나누는 방식도 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/canaletto",
      "https://www.metmuseum.org/toah/hd/cana/hd_cana.htm",
      "https://www.nga.gov/collection/artist-info.1088.html",
    ],
  },
  {
    key: "giotto-di-bondone",
    name_ko: "조토 디 본도네",
    name: "Giotto di Bondone",
    aliases: ["Giotto"],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스 선구",
    lifespan: "c.1267–1337",
    places_ko: "피렌체 · 파도바 · 나폴리 · 아시시",
    life_ko:
      "13세기 후반 피렌체 근교에서 태어났다고 전합니다. 치마부에의 영향 속에서 출발해 독자적인 공간과 인체 표현을 발전시켰습니다. 파도바 스크로베니 예배당의 벽화가 대표작으로 남아 있습니다. 아시시·나폴리·피렌체 등에서 대형 벽화와 건축·조각 관련 일도 맡았습니다. 중세 이콘식 평면에서 벗어나 감정과 무게감 있는 인물을 제시했습니다. 1337년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인물에 부피와 심리적 반응을 부여해 이야기를 읽히게 만듭니다. 건축 배경으로 공간을 암시하지만 완전한 원근법은 아닙니다. 제스처와 시선이 장면의 감정을 전달합니다. 청색 하늘과 단순한 풍경이 무대를 정리합니다. 작품을 볼 때는 인물의 손짓과 얼굴 표정이 어떻게 이야기 줄기를 만드는지 따라가 보세요. 같은 벽화 연작에서 장면 간 반복 모티프도 관찰하면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/grot/hd_grot.htm",
      "https://www.nationalgallery.org.uk/artists/giotto",
      "https://www.uffizi.it/en/artworks/giotto-badia-polyptych",
    ],
  },
  {
    key: "gian-lorenzo-bernini",
    name_ko: "잔 로렌초 베르니니",
    name: "Gian Lorenzo Bernini",
    aliases: ["Giovanni Lorenzo Bernini", "Bernini"],
    descriptor_ko: "이탈리아 조각가 · 건축가 · 바로크",
    lifespan: "1598–1680",
    places_ko: "나폴리 · 로마",
    life_ko:
      "1598년 나폴리에서 태어나 로마에서 성장했습니다. 아버지 피에트로 아래에서 조각을 익히고 일찍이 교황 궁정의 주요 조각가가 되었습니다. 성 베드로 대성당의 발다키노와 광장 설계 등 건축·조각을 통합한 작업을 이끌었습니다. 분수의 네 강·성녀 테레사 등 극적 대리석 군상으로 바로크 조각을 정의했습니다. 만년까지 로마의 공공 공간을 조각과 건축으로 재구성했습니다. 1680년 로마에서 생을 마쳤습니다.",
    art_style_ko:
      "대리석에서 살결과 직물, 구름의 질감을 극적으로 구분합니다. 인체는 한순간을 포착한 듯 비틀리고 시선이 위로 열립니다. 건축·조명·조각이 하나의 연극적 장면을 만듭니다. 분수에서는 물과 돌의 대비가 도시를 무대화합니다. 작품을 볼 때는 여러 각도에서 실루엣이 바뀌는 지점과, 표면 광택의 차이를 관찰하세요. 손끝·머리카락처럼 돌이 공기처럼 보이는 부분을 가까이에서 보시면 좋습니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bern/hd_bern.htm",
      "https://www.nga.gov/collection/artist-info.955.html",
      "https://www.museivaticani.va/content/museivaticani/en.html",
    ],
  },
  {
    key: "donatello",
    name_ko: "도나텔로",
    name: "Donatello",
    aliases: ["Donato di Niccolò di Betto Bardi"],
    descriptor_ko: "이탈리아 조각가 · 초기 르네상스",
    lifespan: "c.1386–1466",
    places_ko: "피렌체 · 파도바 · 시에나",
    life_ko:
      "피렌체에서 태어나 금세공·조각 공방에서 훈련했습니다. 브루넬레스키와 교류하며 고전 조각과 원근을 탐구했습니다. 청동 《다비드》와 파도바의 가타멜라타 기마상 등 혁신적 작품을 남겼습니다. 피렌체 두오모·오르산미켈레의 공공 조각을 담당했습니다. 만년에는 표현이 더 격렬해진 목조·청동 작품을 제작했습니다. 1466년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인체에 실제 무게와 심리를 부여한 조각으로 중세 양식을 넘어서려 했습니다. 저부조(릴리보 스키아차토)로 얕은 면에 깊은 공간을 암시합니다. 청동과 대리석, 목조를 주제와 장소에 맞게 선택합니다. 성인과 영웅의 자세에서 고전적 균형과 날카로운 관찰이 만납니다. 작품을 볼 때는 몸의 중심축과 옷주름의 흐름, 시선의 방향을 따라가 보세요. 얕은 부조에서는 선처럼 깎인 윤곽이 공간을 만듭니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/dona/hd_dona.htm",
      "https://www.nga.gov/collection/artist-info.1244.html",
      "https://www.vam.ac.uk/collections/donatello",
    ],
  },
  {
    key: "antonio-canova",
    name_ko: "안토니오 카노바",
    name: "Antonio Canova",
    aliases: ["Canova"],
    descriptor_ko: "이탈리아 조각가 · 신고전주의",
    lifespan: "1757–1822",
    places_ko: "포사뇨 · 베네치아 · 로마",
    life_ko:
      "1757년 베네토의 포사뇨에서 태어나 조부 아래에서 조각을 익혔습니다. 베네치아를 거쳐 로마에 정착해 고대 조각을 연구했습니다. 유럽 궁정과 교황청의 주문을 받으며 신고전주의 조각의 대표 인물이 되었습니다. 《프시케와 쿠피드》 《파올리나 보르게세》 등으로 이상화된 대리석 인체를 제시했습니다. 나폴레옹 시기 약탈 미술품 반환에도 관여했습니다. 1822년 생을 마쳤고 고향에 사원이 세워졌습니다.",
    art_style_ko:
      "매끄럽게 연마된 대리석 표면으로 이상적 누드를 만듭니다. 감정은 절제되고 포즈는 고전 조각처럼 균형 잡혀 있습니다. 신화 주제를 우아한 곡선과 맑은 실루엣으로 번역합니다. 의자·받침 같은 소품도 단순하고 정제됩니다. 작품을 볼 때는 살결과 직물, 머리카락의 표면 처리 차이를 빛 아래에서 관찰하세요. 여러 각도에서 윤곽선이 끊기지 않는 흐름을 따라가 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/cnva/hd_cnva.htm",
      "https://www.nga.gov/collection/artist-info.1087.html",
      "https://www.vam.ac.uk/articles/antonio-canova",
    ],
  },
  {
    key: "caspar-david-friedrich",
    name_ko: "카스파 다비드 프리드리히",
    name: "Caspar David Friedrich",
    aliases: ["Caspar David Friederich"],
    descriptor_ko: "독일 화가 · 낭만주의 풍경",
    lifespan: "1774–1840",
    places_ko: "그라이프스발트 · 드레스덴",
    life_ko:
      "1774년 발트해 연안 그라이프스발트에서 태어났습니다. 코펜하겐 아카데미에서 그림을 배운 뒤 드레스덴에 정착했습니다. 산·바다·안개 속 인물을 통해 자연과 내면의 관계를 탐구했습니다. 독일 낭만주의 회화의 중심 인물로 평가됩니다. 만년에는 건강과 취향 변화로 주문이 줄었지만 작업을 이어갔습니다. 1840년 드레스덴에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "뒷모습을 보이는 인물(뤼켄피구어)이 풍경을 바라보는 구성이 반복됩니다. 안개·달빛·폐허로 고요하고 숭고한 분위기를 만듭니다. 색채는 절제되고 윤곽은 맑게 정리됩니다. 자연은 배경이 아니라 사유의 무대입니다. 작품을 볼 때는 인물의 시선이 향하는 지평선과, 전경의 십자가·바위 같은 표지를 따라가 보세요. 가까운 세부보다 공간의 깊이와 정적 리듬이 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/frdr/hd_frdr.htm",
      "https://www.nga.gov/collection/artist-info.1330.html",
      "https://www.hamburger-kunsthalle.de/en/caspar-david-friedrich",
    ],
  },
  {
    key: "thomas-gainsborough",
    name_ko: "토머스 게인즈버러",
    name: "Thomas Gainsborough",
    aliases: ["Gainsborough"],
    descriptor_ko: "영국 화가 · 초상화 · 풍경",
    lifespan: "1727–1788",
    places_ko: "서퍽 · 배스 · 런던",
    life_ko:
      "1727년 서퍽에서 태어나 런던에서 그림을 배웠습니다. 입스위치와 배스에서 초상화로 성공한 뒤 런던으로 옮겼습니다. 왕립미술원 창립 회원으로 활동했습니다. 초상과 함께 풍경을 평생의 애호로 그렸습니다. 조슈아 레이놀즈와 함께 18세기 영국 초상화의 양대 축으로 여겨집니다. 1788년 런던에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "가벼운 붓질로 비단과 나뭇잎의 질감을 암시합니다. 인물을 풍경 속에 자연스럽게 배치하는 구성이 많습니다. 공식 초상보다 부드러운 분위기와 색채가 두드러집니다. 만년 풍경에서는 더 자유로운 터치가 나타납니다. 작품을 볼 때는 의상의 하이라이트와 배경 나뭇가지의 빠른 선을 비교해 보세요. 얼굴은 또렷하고 주변은 숨쉬듯 흐려지는 대비가 특징입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/thomas-gainsborough",
      "https://www.tate.org.uk/art/artists/thomas-gainsborough-199",
      "https://www.metmuseum.org/toah/hd/gain/hd_gain.htm",
    ],
  },
  {
    key: "rogier-van-der-weyden",
    name_ko: "로히어르 판 데르베이던",
    name: "Rogier van der Weyden",
    aliases: ["Roger van der Weyden", "Rogier de la Pasture"],
    descriptor_ko: "플랑드르 화가 · 초기 네덜란드 회화",
    lifespan: "c.1399–1464",
    places_ko: "투르네 · 브뤼셀",
    life_ko:
      "투르네에서 태어나 로베르 캉팽의 영향 아래 그림을 익혔다고 여겨집니다. 브뤼셀의 도시 화가로 활동하며 제단화와 초상을 제작했습니다. 이탈리아에도 알려질 만큼 유럽적으로 영향력이 컸습니다. 《십자가에서 내림》 등에서 감정의 밀도를 높인 구성을 선보였습니다. 후대 플랑드르·독일 화가들에게 모범이 되었습니다. 1464년 브뤼셀에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인물의 슬픔과 몸짓을 압축된 공간에 강하게 배치합니다. 금박·직물·눈물 같은 세부 질감이 정밀합니다. 감정적 연출과 엄격한 선이 함께 작동합니다. 초상에서는 손과 시선으로 성격을 암시합니다. 작품을 볼 때는 중심 인물의 곡선적 자세와 주변 인물의 반응을 연결해 읽으세요. 옷주름의 각진 선이 감정을 어떻게 강화하는지도 관찰 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/rwey/hd_rwey.htm",
      "https://www.nga.gov/collection/artist-info.1957.html",
      "https://www.museodelprado.es/en/the-collection/art-work/the-descent-from-the-cross/45175dc4-d847-4463-9cc7-ff0a27714dc2",
    ],
  },
  {
    key: "antoine-watteau",
    name_ko: "앙투안 바토",
    name: "Antoine Watteau",
    aliases: ["Jean-Antoine Watteau"],
    descriptor_ko: "프랑스 화가 · 로코코 · 축제 풍경",
    lifespan: "1684–1721",
    places_ko: "발랑시엔 · 파리",
    life_ko:
      "1684년 발랑시엔에서 태어나 파리로 옮겨 그림을 배웠습니다. 연극과 코메디아 델라르테 인물에 매료되어 축제적 야외 장면을 그렸습니다. ‘축제 풍경(페트 갈랑트)’ 장르를 아카데미에 인정받았습니다. 짧은 생애 동안 드로잉과 유화에서 섬세한 색채를 발전시켰습니다. 건강이 좋지 않았고 1721년 젊은 나이에 생을 마쳤습니다. 이후 로코코 회화의 출발점으로 읽힙니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "공원과 무대 같은 공간에 우아한 남녀를 배치합니다. 흐릿한 나뭇잎과 반짝이는 비단이 대조됩니다. 이야기는 명확한 사건보다 분위기와 시선으로 암시됩니다. 색채는 부드럽고 붓질은 가볍게 흔들립니다. 작품을 볼 때는 누가 누구를 바라보는지, 배경의 조각상과 인물이 어떻게 조응하는지 따라가 보세요. 전경의 정밀함과 원경의 흐림이 만드는 깊이도 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/watt/hd_watt.htm",
      "https://www.nga.gov/collection/artist-info.1965.html",
      "https://www.louvre.fr/en/explore/the-artist/jean-antoine-watteau",
    ],
  },
  {
    key: "jean-honore-fragonard",
    name_ko: "장오노레 프라고나르",
    name: "Jean-Honoré Fragonard",
    aliases: ["Jean Honore Fragonard", "Jean Honoré Fragonard", "Fragonard"],
    descriptor_ko: "프랑스 화가 · 로코코",
    lifespan: "1732–1806",
    places_ko: "그라스 · 파리 · 로마",
    life_ko:
      "1732년 그라스에서 태어나 파리에서 샤르댕·부셰의 영향을 받으며 수학했습니다. 로마 대상 수상 후 이탈리아에서 풍경과 스케치를 익혔습니다. 파리로 돌아와 사랑·유희·정원 장면을 경쾌하게 그렸습니다. 《그네》 등으로 로코코의 세속적 우아함을 대표하게 되었습니다. 혁명 이후 취향이 바뀌며 공식 주문이 줄었습니다 작업을 이어갔습니다. 1806년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "빠른 붓질과 밝은 색채로 순간의 유희를 포착합니다. 정원·커튼·옷자락이 바람처럼 흔들립니다. 에로틱한 암시와 연극적 제스처가 장면을 만듭니다. 만년에는 더 자유로운 스케치풍이 두드러집니다. 작품을 볼 때는 인물의 시선과 손짓이 만드는 삼각형 구도, 나뭇잎의 밝은 터치 리듬을 관찰하세요. 세부보다 전체의 운동감이 먼저 읽히는지 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/frag/hd_frag.htm",
      "https://www.nga.gov/collection/artist-info.1321.html",
      "https://www.louvre.fr/en/explore/the-artist/jean-honore-fragonard",
    ],
  },
  {
    key: "andrea-mantegna",
    name_ko: "안드레아 만테냐",
    name: "Andrea Mantegna",
    aliases: ["Mantegna"],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스",
    lifespan: "c.1431–1506",
    places_ko: "파도바 · 만토바",
    life_ko:
      "1431년경 이탈리아 북부에서 태어나 파도바에서 수련했습니다. 고대 유적과 원근법에 강한 관심을 보였습니다. 만토바의 곤차가 가문 궁정 화가가 되어 카메라 데글리 스포시 등을 그렸습니다. 동판화로도 작품을 널리 퍼뜨렸습니다. 조각처럼 단단한 인체와 낮은 시점의 구성으로 후대에 영향을 주었습니다. 1506년 만토바에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "조각상처럼 단단한 윤곽과 암석질 풍경이 특징입니다. 아래에서 올려다보는 시점과 강한 단축법이 자주 사용됩니다. 고전 건축과 유적 모티프가 배경을 채웁니다. 판화에서는 선이 금속처럼 날카롭습니다. 작품을 볼 때는 발바닥·턱밑처럼 단축된 부분과 돌의 균열 묘사를 관찰하세요. 천장화에서는 눈속임 건축이 실제 공간과 맞물리는 지점을 찾아보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/mant/hd_mant.htm",
      "https://www.nationalgallery.org.uk/artists/andrea-mantegna",
      "https://www.nga.gov/collection/artist-info.1531.html",
    ],
  },
  {
    key: "thomas-cole",
    name_ko: "토마스 콜",
    name: "Thomas Cole",
    aliases: ["Thomas Cole Hudson River"],
    descriptor_ko: "미국 화가 · 허드슨 리버파 · 풍경",
    lifespan: "1801–1848",
    places_ko: "랭커셔 · 오하이오 · 캣스킬 · 뉴욕",
    life_ko:
      "1801년 영국에서 태어나 가족과 함께 미국으로 이주했습니다. 오하이오와 필라델피아에서 그림을 익힌 뒤 뉴욕 주 캣스킬 산맥을 그렸습니다. 미국 자연을 숭고하게 그린 허드슨 리버파의 선구자로 여겨집니다. 《제국의 경로》처럼 문명의 흥망을 풍경 연작으로 다루기도 했습니다. 유럽 여행으로 고전·낭만 풍경을 흡수했습니다. 1848년 캣스킬에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "광활한 산과 계곡을 드라마틱한 빛으로 연출합니다. 작은 인물이나 폐허가 자연의 스케일을 강조합니다. 세부 나뭇잎과 대기 원근이 함께 작동합니다. 알레고리 연작에서는 건축과 풍경이 역사의 단계를 상징합니다. 작품을 볼 때는 전경의 어두운 나무와 먼 산의 푸른 대기 대비를 따라가 보세요. 어디에 문명의 흔적을 숨겼는지도 찾아보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/hurs/hd_hurs.htm",
      "https://americanart.si.edu/artist/thomas-cole-920",
      "https://www.nga.gov/collection/artist-info.1163.html",
    ],
  },
  {
    key: "lucas-cranach-the-elder",
    name_ko: "대 루카스 크라나흐",
    name: "Lucas Cranach the Elder",
    aliases: ["Lucas Cranach", "Lucas Cranach I"],
    descriptor_ko: "독일 화가 · 북부 르네상스",
    lifespan: "1472–1553",
    places_ko: "크로나흐 · 비텐베르크",
    life_ko:
      "1472년 크로나흐에서 태어나 이름을 출생지에서 따왔습니다. 비텐베르크의 작센 궁정 화가가 되어 오랜 기간 활동했습니다. 종교개혁 시기 루터와 교류하며 초상과 종교화를 제작했습니다. 대형 공방을 운영해 아들들이 양식을 이어받았습니다. 신화·사냥·정절의 여인 같은 주제도 궁정 취향에 맞게 그렸습니다. 1553년 바이마르에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "날카로운 윤곽과 장식적인 인체 비율이 특징입니다. 숲과 물의 세부가 보석처럼 정밀합니다. 초상에서는 의상과 문장이 신분을 분명히 표시합니다. 누드와 신화 장면에서는 궁정적 우아함과 교훈이 섞입니다. 작품을 볼 때는 가는 나뭇가지의 선과 인물의 비스듬한 눈매, 직물의 패턴을 관찰하세요. 공방 반복작이 많은 만큼 세부 완성도의 차이도 비교 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/cran/hd_cran.htm",
      "https://www.nga.gov/collection/artist-info.1187.html",
      "https://www.lucascranach.org/",
    ],
  },
  {
    key: "claude-lorrain",
    name_ko: "클로드 로랭",
    name: "Claude Lorrain",
    aliases: ["Claude Gellée", "Claude Lorrain (Claude Gellée)", "Claude Gelée"],
    descriptor_ko: "프랑스 화가 · 이상적 풍경",
    lifespan: "1600–1682",
    places_ko: "로렌 · 로마",
    life_ko:
      "로렌 지방에서 태어나 로마에 정착해 평생 활동했습니다. 이탈리아 캄파냐의 빛과 고대 유적을 관찰하며 이상적 풍경을 확립했습니다. 항구·목가 장면에 신화·성서의 작은 인물을 배치했습니다. 《리베르 베리타티스》로 작품 목록을 기록해 위작에 대응했습니다. 유럽 수집가들에게 큰 인기를 얻었고 후대 풍경에 깊은 영향을 남겼습니다. 1682년 로마에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "아침·저녁의 낮은 빛이 대기를 황금빛으로 물들입니다. 좌우의 나무·건축이 무대를 만들고 중앙으로 공간이 열립니다. 인물은 작아 풍경의 숭고함을 강조합니다. 항구 장면에서는 돛과 수면 반사가 리듬을 이룹니다. 작품을 볼 때는 광원이 어디에 있는지, 전경의 그늘과 원경의 안개가 어떻게 층을 만드는지 따라가 보세요. 작은 인물 그룹이 이야기 단서를 제공합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/claude",
      "https://www.metmuseum.org/toah/hd/clau/hd_clau.htm",
      "https://www.nga.gov/collection/artist-info.1152.html",
    ],
  },
  {
    key: "annibale-carracci",
    name_ko: "안니발레 카라치",
    name: "Annibale Carracci",
    aliases: ["Annibale Caracci"],
    descriptor_ko: "이탈리아 화가 · 바로크 고전주의",
    lifespan: "1560–1609",
    places_ko: "볼로냐 · 로마",
    life_ko:
      "1560년 볼로냐에서 태어나 형 아고스티노, 사촌 로도비코와 함께 활동했습니다. 볼로냐에서 아카데미를 세워 자연 관찰과 고전 연구를 결합하려 했습니다. 로마의 파르네세 궁 천장화로 유럽적 명성을 얻었습니다. 매너리즘의 과장에 맞서 명료한 구성을 추구했습니다. 만년에는 건강이 악화되어 작업이 줄었습니다 영향을 크게 남겼습니다. 1609년 로마에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "신화 장면을 건축적 틀과 생동하는 인체로 구성합니다. 색채는 풍부하면서도 형태가 또렷합니다. 풍속적 관찰과 고전 이상을 한 화면에 섞습니다. 천장화에서는 눈속임 건축과 회화가 맞물립니다. 작품을 볼 때는 중심 서사와 주변 장식 구획의 리듬, 인체의 비틀림이 공간을 채우는 방식을 관찰하세요. 카라바조의 강한 명암과 비교하면 그의 고전적 균형이 더 분명해집니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/carr/hd_carr.htm",
      "https://www.nationalgallery.org.uk/artists/annibale-carracci",
      "https://www.nga.gov/collection/artist-info.1092.html",
    ],
  },
  {
    key: "andrea-del-sarto",
    name_ko: "안드레아 델 사르토",
    name: "Andrea del Sarto",
    aliases: ["Andrea d'Agnolo", "Andrea del Sarto (Andrea d'Agnolo)"],
    descriptor_ko: "이탈리아 화가 · 성기 르네상스",
    lifespan: "1486–1530",
    places_ko: "피렌체 · 퐁텐블로",
    life_ko:
      "1486년 피렌체에서 태어나 재단사 집안으로 ‘델 사르토’라 불렸습니다. 피렌체에서 제단화와 프레스코를 제작하며 성기 르네상스의 조화로운 양식을 발전시켰습니다. 프랑스 프랑수아 1세의 초청으로 잠시 퐁텐블로에 머물렀습니다. 다시 피렌체로 돌아와 제자들을 가르치며 작업했습니다. 부드러운 색면과 안정된 구도로 동시대에 높이 평가되었습니다. 1530년 피렌체에서 생을 마쳤습니다.",
    art_style_ko:
      "부드러운 명암과 따뜻한 색채로 인물을 감쌉니다. 구성은 균형 있고 감정은 절제됩니다. 성모자·사도 장면에서 시선의 연결이 중요합니다. 프레스코에서도 윤곽이 Harsh하지 않고 공기감이 있습니다. 작품을 볼 때는 인물 그룹의 삼각형 배치와 옷주름의 넓은 면 처리를 관찰하세요. 손의 제스처가 이야기 단서를 제공하는지도 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/sart/hd_sart.htm",
      "https://www.nationalgallery.org.uk/artists/andrea-del-sarto",
      "https://www.uffizi.it/en/artworks/andrea-del-sarto",
    ],
  },
  {
    key: "filippino-lippi",
    name_ko: "필리피노 리피",
    name: "Filippino Lippi",
    aliases: ["Filippo Lippi the Younger"],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스",
    lifespan: "c.1457–1504",
    places_ko: "프라토 · 피렌체 · 로마",
    life_ko:
      "프라 필리포 리피의 아들로 태어나 보티첼리 아래에서 수학했습니다. 피렌체에서 제단화와 예배당 벽화를 제작했습니다. 로마의 카라파 예배당 등에서 고대 유물 모티프를 풍부히 사용했습니다. 스페달레토·프라토 등지에서도 작업했습니다. 후기에는 장식과  orthognal 건축이 더 복잡하고 극적으로 변합니다. 1504년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "우아한 선과 함께 고대 부조·그로테스크 장식을 화면에 가득 넣습니다. 후기로 갈수록 공간이 비틀리고 장식이 과감해집니다. 인물의 손짓과 시선이 이야기를 연결합니다. 보티첼리의 선적 우아함과 고고학적 취향이 결합됩니다. 작품을 볼 때는 배경의 유적 조각과 전경 인물의 관계를 따라가 보세요. 벽화에서는 가짜 건축 프레임이 실제 예배당과 맞물리는 지점이 흥미롭습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/flfp/hd_flfp.htm",
      "https://www.nga.gov/collection/artist-info.1487.html",
      "https://www.nationalgallery.org.uk/artists/filippino-lippi",
    ],
  },
  {
    key: "bronzino",
    name_ko: "브론치노",
    name: "Bronzino",
    aliases: ["Agnolo Bronzino", "Agnolo di Cosimo", "Bronzino (Agnolo di Cosimo di Mariano)"],
    descriptor_ko: "이탈리아 화가 · 매너리즘 초상",
    lifespan: "1503–1572",
    places_ko: "피렌체",
    life_ko:
      "1503년 피렌체 근교에서 태어나 야코포 폰토르모의 제자가 되었습니다. 메디치 궁정의 공식 초상 화가로 활동했습니다. 알레고리화와 예배당 벽화도 제작했습니다. 차갑고 세련된 궁정 초상으로 피렌체 매너리즘을 대표하게 되었습니다. 문학에도 관심을 두며 지식인 네트워크 속에 있었습니다. 1572년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "매끄러운 피부와 법랑 같은 색면으로 인물을 이상화합니다. 감정 표현은 절제되고 시선은 거리감이 있습니다. 의상의 자수와 갑옷의 반사가 신분과 취향을 드러냅니다. 알레고리에서는 복잡한 상징이 밀집합니다. 작품을 볼 때는 손의 위치와 소품, 배경의 마스크·조각이 무엇을 암시하는지 읽어 보세요. 표면의 차가움과 직물 패턴의 정밀함이 대조를 이룹니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bron/hd_bron.htm",
      "https://www.nationalgallery.org.uk/artists/bronzino",
      "https://www.uffizi.it/en/artworks/eleonora-of-toledo",
    ],
  },
  {
    key: "jusepe-de-ribera",
    name_ko: "주세페 데 리베라",
    name: "Jusepe de Ribera",
    aliases: ["José de Ribera", "Lo Spagnoletto", "Jusepe de Ribera (called Lo Spagnoletto)"],
    descriptor_ko: "스페인 화가 · 나폴리 바로크",
    lifespan: "1591–1652",
    places_ko: "발렌시아 · 나폴리 · 로마",
    life_ko:
      "1591년 스페인 발렌시아 지방에서 태어났습니다. 이탈리아로 건너가 로마를 거쳐 나폴리에 정착했습니다. ‘로 스파뇰레토’로 불리며 나폴리 바로크의 중심 화가가 되었습니다. 성인·철학자·순교 장면을 강한 명암으로 그렸습니다. 스페인 총독과 교회 주문을 받으며 오랜 기간 활동했습니다. 1652년 나폴리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "어두운 배경에서 살결과 천을 강한 빛으로 드러냅니다. 주름진 피부와 거친 직감의 관찰이 두드러집니다. 카라바조적 명암을 스페인·나폴리 취향으로 발전시켰습니다. 만년에는 색채가 다소 밝아지기도 합니다. 작품을 볼 때는 손과 얼굴의 질감, 빛이 들어오는 방향을 따라가 보세요. 고문 도구·책 같은 소품이 성인의 정체성을 알려 줍니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/ribe/hd_ribe.htm",
      "https://www.nationalgallery.org.uk/artists/jusepe-de-ribera",
      "https://www.nga.gov/collection/artist-info.1835.html",
    ],
  },
  {
    key: "guido-reni",
    name_ko: "귀도 레니",
    name: "Guido Reni",
    aliases: ["Le Guide"],
    descriptor_ko: "이탈리아 화가 · 바로크 고전주의",
    lifespan: "1575–1642",
    places_ko: "볼로냐 · 로마",
    life_ko:
      "1575년 볼로냐에서 태어나 카라치 아카데미에서 수학했습니다. 로마에서 천장화와 제단화로 명성을 얻었습니다. 다시 볼로냐로 돌아와 대형 공방을 운영했습니다. 이상화된 성인과 신화 인물로 유럽 수집가에게 사랑받았습니다. 우아한 고전주의적 바로크로 후대 아카데미에 영향을 주었습니다. 1642년 볼로냐에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "맑은 피부 톤과 부드러운 명암으로 인물을 이상화합니다. 하늘·천사·위로 열린 시선이 자주 등장합니다. 폭력적 주제에서도 형태는 정돈되고 우아합니다. 색채는 밝고 구성은 대칭에 가깝게 안정됩니다. 작품을 볼 때는 얼굴의 기울기와 눈동자의 방향, 드레이퍼리의 큰 곡선을 관찰하세요. 드라마보다 정제된 아름다움이 우선하는지 느껴 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/reni/hd_reni.htm",
      "https://www.nationalgallery.org.uk/artists/guido-reni",
      "https://www.nga.gov/collection/artist-info.1826.html",
    ],
  },
  {
    key: "duccio-di-buoninsegna",
    name_ko: "두초",
    name: "Duccio di Buoninsegna",
    aliases: ["Duccio"],
    descriptor_ko: "이탈리아 화가 · 시에나파",
    lifespan: "c.1255–1319",
    places_ko: "시에나",
    life_ko:
      "13세기 중엽 시에나에서 활동하기 시작한 화가입니다. 비잔틴 전통을 바탕으로 인물에 더 부드러운 감정을 부여했습니다. 시에나 대성당의 《마에스타》가 대표작으로 남아 있습니다. 전면의 성모자와 후면의 그리스도 수난 장면을 하나의 제단화에 담았습니다. 시에나파의 우아한 선과 색채의 출발점으로 평가됩니다. 1319년경 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "금바탕 위에 가느다란 윤곽과 맑은 색면으로 성스러운 장면을 구성합니다. 인물의 시선과 손짓이 온화하게 연결됩니다. 건축 배경이 이야기의 장소를 암시하기 시작합니다. 비잔틴적 위엄과 인간적 감정이 공존합니다. 작품을 볼 때는 성모의 청색 옷과 금빛 바탕의 대비, 군중 인물의 작은 표정 차이를 관찰하세요. 제단화 뒷면 연작에서는 장면 간 서사 흐름을 따라가 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/ducc/hd_ducc.htm",
      "https://www.nationalgallery.org.uk/artists/duccio",
      "https://www.nga.gov/collection/artist-info.1252.html",
    ],
  },
  {
    key: "simone-martini",
    name_ko: "시모네 마르티니",
    name: "Simone Martini",
    aliases: ["Simone Memmi"],
    descriptor_ko: "이탈리아 화가 · 시에나 고딕",
    lifespan: "c.1284–1344",
    places_ko: "시에나 · 아비뇽",
    life_ko:
      "1284년경 시에나에서 태어나 두초의 영향을 받으며 성장했습니다. 시에나 시청의 《마에스타》 등으로 도시 화가로 인정받았습니다. 나폴리와 아시시 등지에서도 작업했습니다. 만년에는 교황청이 있던 아비뇽으로 옮겨 활동했습니다. 우아한 선과 궁정적 장식으로 국제 고딕에 영향을 주었습니다. 1344년 아비뇽에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "가느다란 금선과 세련된 실루엣으로 인물을 그립니다. 기사·성인의 의장이 궁정적으로 빛납니다. 공간은 깊기보다 장식적 평면성이 강합니다. 감정은 절제되고 우아한 몸짓으로 전달됩니다. 작품을 볼 때는 윤곽선의 리듬과 문장·직물 패턴의 섬세함을 가까이에서 관찰하세요. 기사의 갑옷과 말 장식이 만드는 금속성 광택도 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/smrt/hd_smrt.htm",
      "https://www.uffizi.it/en/artworks/annunciation-with-st-margaret-and-st-ansanus",
      "https://www.nga.gov/collection/artist-info.1533.html",
    ],
  },
  {
    key: "albert-bierstadt",
    name_ko: "앨버트 비어슈타트",
    name: "Albert Bierstadt",
    aliases: ["Bierstadt"],
    descriptor_ko: "독일계 미국 화가 · 서부 풍경",
    lifespan: "1830–1902",
    places_ko: "졸링겐 · 뉴베드퍼드 · 뒤셀도르프 · 뉴욕",
    life_ko:
      "1830년 독일에서 태어나 어린 시절 미국 매사추세츠로 이주했습니다. 뒤셀도르프에서 그림을 배운 뒤 미국 서부를 스케치 여행했습니다. 로키산맥과 요세미티 등 광활한 풍경을 대형 화면으로 그렸습니다. 뉴욕을 거점으로 전시하며 서부 이미지 확산에 기여했습니다. 만년에는 취향 변화로 인기가 줄었지만 작품은 미국 풍경사의 핵심으로 남았습니다. 1902년 뉴욕에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "높은 산과 계곡을 장엄한 빛으로 연출합니다. 세부 나뭇잎과 대기의 원근이 동시에 작동합니다. 작은 인물이나 야영이 자연의 규모를 강조합니다. 사진은 자료로 쓰되 화면은 이상화된 장관으로 재구성합니다. 작품을 볼 때는 빛이 산에서 계곡으로 흘러내리는 경로와 전경의 어두운 나무 실루엣을 따라가 보세요. 실제 지형보다 숭고함이 우선된 구도인지도 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bios/hd_bios.htm",
      "https://americanart.si.edu/artist/albert-bierstadt-410",
      "https://www.nga.gov/collection/artist-info.970.html",
    ],
  },
  {
    key: "frederic-edwin-church",
    name_ko: "프레더릭 에드윈 처치",
    name: "Frederic Edwin Church",
    aliases: ["Frederick Edwin Church", "Frederic Church"],
    descriptor_ko: "미국 화가 · 허드슨 리버파 · 장관 풍경",
    lifespan: "1826–1900",
    places_ko: "코네티컷 · 캣스킬 · 남아메리카 · 근동",
    life_ko:
      "1826년 코네티컷에서 태어나 토마스 콜에게 사사했습니다. 허드슨 리버파의 2세대 중심 화가로 성장했습니다. 남미·근동·북극 인근을 여행하며 장대한 자연을 관찰했습니다. 《나이아가라》 《안데스의 심장》 등으로 대중적 성공을 거두었습니다. 뉴욕주 올라나에 집을 짓고 만년 작업을 이어갔습니다. 1900년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "과학적 관찰과 장엄한 연출을 한 화면에 결합합니다. 세밀한 식물·지질 묘사 위에 극적인 하늘이 펼쳐집니다. 여행 스케치를 대형 스튜디오 작품으로 재구성합니다. 관객이 풍경 ‘속’에 서 있는 듯한 몰입감을 만듭니다. 작품을 볼 때는 전경의 식물 세부와 원경의 대기, 구름의 빛 띠를 층층이 읽어 보세요. 어디에 인간 문명의 흔적을 작게 넣었는지도 찾아보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/chur/hd_chur.htm",
      "https://americanart.si.edu/artist/frederic-edwin-church-890",
      "https://www.nga.gov/collection/artist-info.1145.html",
    ],
  },
  {
    key: "childe-hassam",
    name_ko: "차일드 하삼",
    name: "Childe Hassam",
    aliases: ["Frederick Childe Hassam"],
    descriptor_ko: "미국 화가 · 미국 인상주의",
    lifespan: "1859–1935",
    places_ko: "보스턴 · 파리 · 뉴욕",
    life_ko:
      "1859년 보스턴에서 태어나 삽화와 회화를 익혔습니다. 파리에서 인상주의적 야외 제작을 경험했습니다. 뉴욕으로 돌아와 도시 거리와 깃발 연작으로 잘 알려졌습니다. ‘Ten American Painters’ 그룹에 참여하며 미국 인상주의를 이끌었습니다. 뉴잉글랜드 해안과 정원 장면도 자주 그렸습니다. 1935년 뉴욕주에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "짧은 색점과 밝은 팔레트로 도시의 빛과 계절을 포착합니다. 비 젖은 포석과 깃발이 리듬을 만듭니다. 인물은 암시적으로 처리되고 대기가 주인공이 됩니다. 미국 도시를 프랑스 인상주의 어법으로 번역합니다. 작품을 볼 때는 깃발·우산·창문의 반복 색면과 거리의 원근을 따라가 보세요. 가까이서 보면 붓질, 멀리서 보면 장면이 완성되는 전환을 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/hass/hd_hass.htm",
      "https://americanart.si.edu/artist/childe-hassam-2126",
      "https://www.nga.gov/collection/artist-info.1362.html",
    ],
  },
  {
    key: "rosa-bonheur",
    name_ko: "로자 보뇌르",
    name: "Rosa Bonheur",
    aliases: ["Marie-Rosalie Bonheur"],
    descriptor_ko: "프랑스 화가 · 동물화 · 사실주의",
    lifespan: "1822–1899",
    places_ko: "보르도 · 파리 · 비앙",
    life_ko:
      "1822년 보르도에서 태어나 화가인 아버지에게 그림을 배웠습니다. 파리에서 가축 시장과 도축장을 관찰하며 동물을 연구했습니다. 《말 시장》으로 국제적 명성을 얻었습니다. 여성으로서 드물게 레지옹 도뇌르를 수훈받았습니다. 만년에는 퐁텐블로 인근에서 작업하며 동물을 가까이 두고 그렸습니다. 1899년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "말·소·양 등 동물의 해부와 움직임을 정밀하게 관찰합니다. 야외의 먼지·빛·군중 속에서 동물을 생생히 배치합니다. 사실적 묘사와 장대한 구성이 결합됩니다. 감상용 전원 풍경보다 노동과 시장의 현실이 강합니다. 작품을 볼 때는 말의 근육과 다리 각도, 먼지가 만드는 대기 층을 관찰하세요. 인물은 보조이고 동물의 시선과 방향이 화면을 이끕니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/rosa/hd_rosa.htm",
      "https://www.musee-orsay.fr/en/artworks/artists/rosa-bonheur-7965",
      "https://www.nga.gov/collection/artist-info.986.html",
    ],
  },
  {
    key: "joshua-reynolds",
    name_ko: "조슈아 레이놀즈",
    name: "Sir Joshua Reynolds",
    aliases: ["Joshua Reynolds"],
    descriptor_ko: "영국 화가 · 그랜드 매너 초상",
    lifespan: "1723–1792",
    places_ko: "플리머스 · 로마 · 런던",
    life_ko:
      "1723년 데번에서 태어나 런던에서 초상화를 배웠습니다. 이탈리아에서 고전·르네상스 거장을 연구했습니다. 귀국 후 상류층 초상으로 성공했고 왕립미술원 초대 원장이 되었습니다. 강의에서 ‘그랜드 매너’를 옹호하며 영국 미술 제도를 이끌었습니다. 역사화적 제스처를 초상에 도입하려 했습니다. 1792년 런던에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "고전 조각과 거장 포즈를 빌려 초상 인물을 격상시킵니다. 의상과 소품으로 신분·덕목을 암시합니다. 어린이·여성을 알레고리적 역할로 연출하기도 합니다. 색채는 풍부하고 구성은 안정적입니다. 작품을 볼 때는 인물의 포즈가 어떤 고전 조각을 연상시키는지, 배경의 기둥이 어떤 격을 만드는지 관찰하세요. 손과 시선이 성격과 지위를 전달하는 방식도 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/sir-joshua-reynolds",
      "https://www.tate.org.uk/art/artists/sir-joshua-reynolds-444",
      "https://www.metmuseum.org/toah/hd/reyn/hd_reyn.htm",
    ],
  },
  {
    key: "gilbert-stuart",
    name_ko: "길버트 스튜어트",
    name: "Gilbert Stuart",
    aliases: ["Gilbert Charles Stuart"],
    descriptor_ko: "미국 화가 · 초상화",
    lifespan: "1755–1828",
    places_ko: "로드아일랜드 · 런던 · 더블린 · 보스턴",
    life_ko:
      "1755년 로드아일랜드에서 태어나 스코틀랜드·런던에서 초상화를 익혔습니다. 벤저민 웨스트 아래에서 수학하며 영국에서 성공했습니다. 아일랜드를 거쳐 미국으로 돌아와 건국 초기 인물들의 초상을 그렸습니다. 조지 워싱턴 초상으로 가장 잘 알려져 있습니다. 필라델피아와 보스턴을 중심으로 활동했습니다. 1828년 보스턴에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "얼굴의 생기를 빠른 붓질과 따뜻한 피부 톤으로 잡습니다. 배경은 단순화하고 인물에 집중합니다. 미완성처럼 보이는 가장자리가 오히려 생동감을 줍니다. 공식 초상이면서도 딱딱한 이상화보다 관찰이 앞섭니다. 작품을 볼 때는 눈가와 입주변의 터치, 옷깃의 요약된 붓질을 관찰하세요. 완성된 부분과 남겨 둔 부분의 대비가 그의 손맛입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/stua/hd_stua.htm",
      "https://americanart.si.edu/artist/gilbert-stuart-4668",
      "https://www.nga.gov/collection/artist-info.1910.html",
    ],
  },
  {
    key: "frederic-remington",
    name_ko: "프레더릭 레밍턴",
    name: "Frederic Remington",
    aliases: ["Frederick Remington"],
    descriptor_ko: "미국 화가 · 조각가 · 서부 주제",
    lifespan: "1861–1909",
    places_ko: "뉴욕 · 서부 여행지",
    life_ko:
      "1861년 뉴욕주에서 태어나 예일에서 미술을 잠깐 배웠습니다. 서부를 여행하며 기병·카우보이·원주민 생활을 스케치했습니다. 잡지 삽화로 대중적 인지도를 얻었습니다. 유화와 청동 조각으로도 서부 장면을 남겼습니다. 동부 스튜디오에서 기억을 재구성하며 ‘사라진 서부’ 이미지를 만들었습니다. 1909년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "말과 기수의 순간적 동작을 긴장감 있게 포착합니다. 먼지·밤·눈 속에서 실루엣이 또렷합니다. 조각에서는 말의 다리가 공중에 뜬 균형을 탐구합니다. 다큐먼트와 신화가 섞인 서부 이미지가 특징입니다. 작품을 볼 때는 말의 중심축과 기수의 기울기, 먼지가 만드는 대각선을 따라가 보세요. 청동 조각은 여러 각도에서 균형점을 찾아보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/remg/hd_remg.htm",
      "https://americanart.si.edu/artist/frederic-remington-4001",
      "https://www.nga.gov/collection/artist-info.1828.html",
    ],
  },
  {
    key: "john-frederick-kensett",
    name_ko: "존 프레더릭 켄셋",
    name: "John Frederick Kensett",
    aliases: ["John F. Kensett"],
    descriptor_ko: "미국 화가 · 허드슨 리버파 · 뤼미니즘",
    lifespan: "1816–1872",
    places_ko: "코네티컷 · 뉴욕 · 뉴잉글랜드 해안",
    life_ko:
      "1816년 코네티컷에서 태어나 판화로 경력을 시작했습니다. 유럽 여행 후 미국 풍경 화가로 전향했습니다. 허드슨 강과 뉴잉글랜드 해안의 고요한 빛 장면을 그렸습니다. 메트 설립에도 관여한 미술계 인사였습니다. 만년의 간결한 해안 풍경이 특히 높이 평가됩니다. 1872년 뉴욕에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "넓은 수면과 낮은 지평선에 부드러운 빛을 펼칩니다. 세부보다 대기와 고요한 색면이 중심입니다. 바위의 가장자리와 수평선이 화면을 단순하게 나눕니다. 장엄한 드라마보다 명상의 정적이 강합니다. 작품을 볼 때는 하늘과 물의 톤 차이가 얼마나 미세한지, 작은 돛이 스케일을 어떻게 만드는지 관찰하세요. 여백처럼 보이는 수면이 실제로는 미묘한 색층입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/kens/hd_kens.htm",
      "https://americanart.si.edu/artist/john-frederick-kensett-2593",
      "https://www.nga.gov/collection/artist-info.1450.html",
    ],
  },
  {
    key: "clara-peeters",
    name_ko: "클라라 페테르스",
    name: "Clara Peeters",
    aliases: ["Clara Pieters"],
    descriptor_ko: "플랑드르 화가 · 정물화",
    lifespan: "active 1607–1621",
    places_ko: "안트베르펜 · 암스테르담(?)",
    life_ko:
      "17세기 초 플랑드르에서 활동한 정물 화가입니다. 안트베르펜과 관련된 기록이 남아 있습니다. 1607년부터 서명작이 확인됩니다. 여성 화가로서 드물게 전문 정물화로 이름을 남겼습니다. 만찬·아침 식사·꽃과 금속 그릇을 정밀하게 그렸습니다. 생애 만년에 대한 기록은 제한적이며 1621년 이후 활동이 분명하지 않습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "테이블 위 음식과 금속·유리의 반사를 극도로 정밀하게 묘사합니다. 원형 금속 그릇에 자신의 작은 모습을 비추어 넣기도 합니다. 구성은 낮은 시점에서 물체를 겹쳐 놓아 풍요로움을 강조합니다. 상징적 읽기보다 먼저 질감의 차이가 눈에 들어옵니다. 작품을 볼 때는 은잔의 반사, 빵의 껍질, 꽃잎의 습기감을 비교해 보세요. 서명과 자기 초상의 숨은 위치도 찾아보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/peet/hd_peet.htm",
      "https://www.nga.gov/collection/artist-info.1738.html",
      "https://www.rijksmuseum.nl/en/collection/SK-A-2875",
    ],
  },
  {
    key: "na-hye-sok",
    name_ko: "나혜석",
    name: "Na Hye-sok",
    aliases: ["NA Haesuck", "Na Hye Seok", "Haesuck Na", "나혜석", "羅蕙錫"],
    descriptor_ko: "한국 근대 화가 · 여성 서양화가",
    lifespan: "1896–1948",
    places_ko: "수원 · 도쿄 · 파리 · 서울",
    life_ko:
      "1896년 수원에서 태어나 진명여학교를 졸업했습니다. 1913년 도쿄 여자미술학교에서 서양화를 전공했습니다. 소설과 여성 담론 활동도 함께하며 근대 여성 지식인으로 알려졌습니다. 1927–29년 유럽·미국을 여행하며 미술관과 현대 회화를 경험했습니다. 귀국 후 개인전을 이어갔으나 1930년대 중반 이후 사회적·경제적 여건이 악화되었습니다. 1948년 생을 마쳤으며 현존 작품 수는 많지 않습니다.",
    art_style_ko:
      "초기에는 사실적 인물·풍경 묘사가 중심입니다. 유럽 체험 이후에는 야수파·표현파에 가까운 색면과 거친 붓질이 나타납니다. 무희·해변·정물처럼 근대적 소재를 과감하게 선택했습니다. 한국 초기 서양화의 수용과 개인적 감각이 겹칩니다. 작품을 볼 때는 윤곽보다 색면의 온도, 인물의 대담한 포즈를 관찰하세요. 남아 있는 작품이 적어 한 점의 붓질과 물감 두께도 중요한 단서가 됩니다.",
    source_urls: [
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?artistnm=%EB%82%98%ED%98%9C%EC%84%9D&wrkinfoSeqno=10053",
      "https://encykorea.aks.ac.kr/Article/E0011547",
      "https://www.mmca.go.kr/digitals/digitalExhGuideDetail.do?exhId=202107060001450",
    ],
  },

  // ---------------------------------------------------------------------------
  // Batch 2026-09-26 — batch 3 next 50 catalog artists
  // ---------------------------------------------------------------------------
  {
    key: "giovanni-battista-tiepolo",
    name_ko: "조반니 바티스타 티에폴로",
    name: "Giovanni Battista Tiepolo",
    aliases: ["Giambattista Tiepolo", "G. B. Tiepolo"],
    descriptor_ko: "이탈리아 화가 · 베네치아 로코코 · 천장화",
    lifespan: "1696–1770",
    places_ko: "베네치아 · 뷔르츠부르크 · 마드리드",
    life_ko:
      "1696년 베네치아에서 태어나 그레고리오 라차리니 아래에서 그림을 배웠습니다. 베네치아와 북이탈리아의 교회·궁전 천장화를 맡으며 빠르게 명성을 얻었습니다. 1750년대 뷔르츠부르크 주교 궁의 계단홀 천장화로 유럽적 명성을 확립했습니다. 만년에는 스페인 왕실의 초청으로 마드리드에서 작업했습니다. 아들 조반니 도메니코와 함께 대형 프로젝트를 수행했습니다. 1770년 마드리드에서 생을 마쳤습니다.",
    art_style_ko:
      "밝은 하늘과 구름 위에 신화·알레고리 인물을 가볍게 띄웁니다. 아래에서 올려다보는 시점과 대각선 구도가 공간을 열어 줍니다. 색채는 선명하고 붓질은 빠르며 장식적입니다. 프레스코의 대담한 단축법이 특징입니다. 작품을 볼 때는 중앙의 빛과 주변 군상이 만드는 소용돌이 리듬을 따라가 보세요. 난간·기둥 같은 눈속임 건축이 실제 공간과 맞물리는 지점도 관찰 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/tiep/hd_tiep.htm",
      "https://www.nationalgallery.org.uk/artists/giovanni-battista-tiepolo",
      "https://www.nga.gov/collection/artist-info.1929.html",
    ],
  },
  {
    key: "fra-filippo-lippi",
    name_ko: "프라 필리포 리피",
    name: "Fra Filippo Lippi",
    aliases: ["Filippo Lippi", "Fra Filippo"],
    descriptor_ko: "이탈리아 화가 · 초기 르네상스",
    lifespan: "c.1406–1469",
    places_ko: "피렌체 · 프라토 · 스포레토",
    life_ko:
      "1406년경 피렌체에서 태어나 카르멜회 수도사로 성장했습니다. 마사치오의 영향을 받으며 회화를 익혔습니다. 메디치 가문의 후원 아래 제단화와 프레스코를 제작했습니다. 프라토 대성당의 성좌 이야기 벽화가 대표작으로 남아 있습니다. 아들 필리피노 리피도 화가가 되었습니다. 1469년 스포레토에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "부드러운 선과 섬세한 얼굴 묘사로 성모자 장면을 그립니다. 건축 배경으로 공간을 정리하면서도 장식적 우아함을 유지합니다. 인물의 손짓과 시선이 이야기를 연결합니다. 마사치오의 부피감과 후기 고딕적 우아함이 공존합니다. 작품을 볼 때는 성모의 윤곽선과 천사의 리본·머리카락의 리듬을 관찰하세요. 벽화에서는 장면 간 건축 연속성도 따라가 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/lippi/hd_lippi.htm",
      "https://www.nationalgallery.org.uk/artists/fra-filippo-lippi",
      "https://www.nga.gov/collection/artist-info.1488.html",
    ],
  },
  {
    key: "lorenzo-lotto",
    name_ko: "로렌초 로토",
    name: "Lorenzo Lotto",
    aliases: ["Lotto"],
    descriptor_ko: "이탈리아 화가 · 베네치아 르네상스",
    lifespan: "c.1480–1556/57",
    places_ko: "베네치아 · 베르가모 · 마르케 · 로레토",
    life_ko:
      "1480년경 베네치아에서 태어났다고 여겨집니다. 베네치아뿐 아니라 베르가모와 마르케 등지를 옮겨 다니며 제단화와 초상을 제작했습니다. 티치아노와 같은 시대에 활동했지만 독자적인 심리 표현으로 구분됩니다. 만년에는 로레토의 성지에서 생활했습니다. 장부와 편지가 남아 제작 환경을 비교적 자세히 알 수 있습니다. 1556/57년경 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "초상에서 손짓·소품·시선으로 인물의 성격을 암시합니다. 색채는 강렬하고 구도는 때때로 비대칭적입니다. 종교화에서도 감정의 미묘한 긴장이 드러납니다. 카펫·보석·편지 같은 세부 질감이 정밀합니다. 작품을 볼 때는 손의 위치와 시선이 무엇을 가리키는지 먼저 읽어 보세요. 배경의 작은 풍경과 전경 소품의 상징도 함께 관찰하면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/lott/hd_lott.htm",
      "https://www.nationalgallery.org.uk/artists/lorenzo-lotto",
      "https://www.nga.gov/collection/artist-info.1494.html",
    ],
  },
  {
    key: "petrus-christus",
    name_ko: "페트뤼스 크리스튀스",
    name: "Petrus Christus",
    aliases: ["Peter Christus"],
    descriptor_ko: "플랑드르 화가 · 초기 네덜란드 회화",
    lifespan: "c.1410–1475/76",
    places_ko: "브뤼헤",
    life_ko:
      "1410년경 태어나 브뤼헤에서 활동했습니다. 얀 반 에이크의 영향을 강하게 받은 세대로 평가됩니다. 1444년 브뤼헤 시민권을 얻고 그곳을 중심으로 제단화와 초상을 제작했습니다. 이탈리아 수집가에게도 알려질 만큼 국제적 수요가 있었습니다. 도시 풍경과 실내를 정밀하게 구성한 작품으로 남았습니다. 1475/76년경 브뤼헤에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "매끄러운 유채로 직물·금속·피부 질감을 세밀히 묘사합니다. 단일한 소실점에 가까운 실내 원근이 자주 사용됩니다. 초상에서는 손과 시선, 배경 창이 성격을 암시합니다. 반 에이크의 정밀함을 이어받으면서도 구성을 더 단순화하는 경향이 있습니다. 작품을 볼 때는 빛의 방향과 반사, 문틀·타일이 만드는 공간 격자를 관찰하세요. 작은 세부일수록 상징과 관찰이 겹칩니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/petr/hd_petr.htm",
      "https://www.nga.gov/collection/artist-info.1142.html",
      "https://www.nationalgallery.org.uk/artists/petrus-christus",
    ],
  },
  {
    key: "piero-di-cosimo",
    name_ko: "피에로 디 코시모",
    name: "Piero di Cosimo",
    aliases: ["Piero di Lorenzo", "Piero di Cosimo (Piero di Lorenzo di Piero d'Antonio)"],
    descriptor_ko: "이탈리아 화가 · 피렌체 르네상스",
    lifespan: "1462–1522",
    places_ko: "피렌체",
    life_ko:
      "1462년 피렌체에서 태어나 코시모 로셀리 아래에서 수학했습니다. 피렌체를 중심으로 제단화·초상·신화 장면을 제작했습니다. 바사리는 그의 기이한 성격과 독특한 상상력을 전합니다. 원시적 인류·동물·화재 같은 이례적 주제를 다루기도 했습니다. 레오나르도와 동시대 피렌체 화단의 실험 분위기 속에 있었습니다. 1522년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "신화와 우화를 기이한 풍경과 결합합니다. 동물과 인간의 경계가 흐려지는 장면이 나타납니다. 색채는 섬세하고 세부 관찰이 예리합니다. 종교화에서는 더 정돈된 구성을 보이기도 합니다. 작품을 볼 때는 전경의 이상한 생물과 배경 화재·숲의 서사를 연결해 읽어 보세요. 인물의 표정과 손짓이 이야기의 단서를 줍니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/piero/hd_piero.htm",
      "https://www.nationalgallery.org.uk/artists/piero-di-cosimo",
      "https://www.nga.gov/collection/artist-info.1760.html",
    ],
  },
  {
    key: "vittore-carpaccio",
    name_ko: "비토레 카르파초",
    name: "Vittore Carpaccio",
    aliases: ["Carpaccio"],
    descriptor_ko: "이탈리아 화가 · 베네치아 르네상스",
    lifespan: "c.1460–1525/26",
    places_ko: "베네치아",
    life_ko:
      "1460년경 베네치아에서 태어났다고 여겨집니다. 젠틸레 벨리니의 영향을 받으며 대형 연작 내러티브를 제작했습니다. 산타 오르솔라 스쿠올라의 성녀 우르술라 연작이 대표작입니다. 베네치아의 거리·의상·건축을 이야기에 풍부히 담았습니다. 종교 단체와 교회의 주문을 중심으로 활동했습니다. 1525/26년경 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "넓은 화면에 군중과 건축을 연극처럼 배치합니다. 의상과 배·광장의 세부이 도시 생활을 기록합니다. 색면은 맑고 이야기는 장면 단위로 읽힙니다. 성인 전설을 동시대 베네치아 무대로 옮깁니다. 작품을 볼 때는 중심 사건보다 먼저 배경의 도시 풍경과 군중의 제스처를 훑어 보세요. 건축의 층위와 깃발의 색이 리듬을 만듭니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/carp/hd_carp.htm",
      "https://www.nationalgallery.org.uk/artists/vittore-carpaccio",
      "https://www.nga.gov/collection/artist-info.1091.html",
    ],
  },
  {
    key: "joos-van-cleve",
    name_ko: "요스 판 클레버",
    name: "Joos van Cleve",
    aliases: ["Joos van Cleef", "Joos van der Beke"],
    descriptor_ko: "플랑드르 화가 · 안트베르펜 회화",
    lifespan: "c.1485–1540/41",
    places_ko: "클레버 · 안트베르펜",
    life_ko:
      "1485년경 하류 라인 지역에서 태어나 안트베르펜에 정착했습니다. 1511년경 안트베르펜 길드에 가입해 제단화와 초상을 제작했습니다. 이탈리아 르네상스 모티프를 북유럽 기법과 결합했습니다. 프랑수아 1세 관련 초상 주문으로도 알려졌습니다. 대규모 공방을 운영해 작품이 유럽에 유통되었습니다. 1540/41년경 안트베르펜에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "매끄러운 피부와 정밀한 직물 묘사가 특징입니다. 성모자 장면에서 풍경과 건축을 섬세하게 넣습니다. 초상에서는 손과 장갑·반지 같은 소품이 신분을 표시합니다. 이탈리아적 이상화와 플랑드르적 세부가 공존합니다. 작품을 볼 때는 살결의 톤 전환과 배경 작은 풍경의 깊이를 관찰하세요. 공방 반복작이 많아 세부 완성도의 차이도 비교 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/cleve/hd_cleve.htm",
      "https://www.nga.gov/collection/artist-info.1151.html",
      "https://www.nationalgallery.org.uk/artists/joos-van-cleve",
    ],
  },
  {
    key: "joachim-beuckelaer",
    name_ko: "요아힘 뵈컬라르",
    name: "Joachim Beuckelaer",
    aliases: ["Joachim Bueckelaer"],
    descriptor_ko: "플랑드르 화가 · 시장·부엌 풍속화",
    lifespan: "c.1533–1574",
    places_ko: "안트베르펜",
    life_ko:
      "1533년경 안트베르펜에서 태어나 외삼촌 피테르 아르첸의 영향을 받았습니다. 시장과 부엌의 풍성한 식재료를 전면에 그린 작품으로 알려졌습니다. 안트베르펜 길드에서 활동하며 종교 장면을 배경에 넣는 구성을 자주 사용했습니다. 일상과 성서 이야기를 한 화면에 겹치는 방식이 특징입니다. 짧은 생애 동안 풍속적 정물·시장 장면을 확립했습니다. 1574년경 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "전경에 고기·채소·그릇을 크게 배치하고 뒤쪽에 작은 성서 장면을 둡니다. 색채는 풍부하고 질감 묘사가 두드러집니다. 시장 인물의 동작이 화면을 채웁니다. 풍요의 과시와 도덕적 암시가 함께 읽히기도 합니다. 작품을 볼 때는 전경 식재료의 질감과 배경의 작은 인물 이야기를 연결해 보세요. 대각선으로 쌓인 물건의 리듬이 구성의 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Joachim+Beuckelaer",
      "https://www.nationalgallery.org.uk/artists/joachim-beuckelaer",
      "https://www.rijksmuseum.nl/en/collection/SK-A-1451",
    ],
  },
  {
    key: "hendrick-ter-brugghen",
    name_ko: "헨드릭 테르 브뤼헌",
    name: "Hendrick ter Brugghen",
    aliases: ["Hendrick ter Brugghen", "Terbrugghen"],
    descriptor_ko: "네덜란드 화가 · 위트레흐트 카라바조파",
    lifespan: "1588–1629",
    places_ko: "위트레흐트 · 로마",
    life_ko:
      "1588년 태어나 위트레흐트에서 활동했습니다. 이탈리아 로마에서 카라바조 양식을 접한 뒤 귀국했습니다. 위트레흐트의 카라바조파를 대표하는 화가 중 한 명입니다. 음악가·성인·야경 장면을 강한 명암으로 그렸습니다. 짧은 생애에도 네덜란드 바로크에 큰 영향을 남겼습니다. 1629년 위트레흐트에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "한 방향의 강한 빛이 얼굴을 비추는 반신상이 많습니다. 색채는 카라바조보다 밝고 부드러운 편입니다. 음악가의 손과 악기가 화면의 리듬을 만듭니다. 종교 장면에서도 인간적 친밀감이 강합니다. 작품을 볼 때는 광원과 그림자 경계, 손의 제스처를 따라가 보세요. 옷의 큰 색면과 얼굴의 섬세한 톤 대비가 특징입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/utre/hd_utre.htm",
      "https://www.nationalgallery.org.uk/artists/hendrick-ter-brugghen",
      "https://www.nga.gov/collection/artist-info.1925.html",
    ],
  },
  {
    key: "jean-baptiste-greuze",
    name_ko: "장바티스트 그뢰즈",
    name: "Jean-Baptiste Greuze",
    aliases: ["Greuze"],
    descriptor_ko: "프랑스 화가 · 풍속화 · 감성 회화",
    lifespan: "1725–1805",
    places_ko: "투르뉘 · 파리",
    life_ko:
      "1725년 투르뉘에서 태어나 파리에서 그림을 배웠습니다. 도덕적 가정 장면을 그린 풍속화로 살롱에서 큰 인기를 얻었습니다. 초상과 ‘감성적’ 두상 표현으로도 알려졌습니다. 역사화가로서의 공인에는 어려움을 겪었지만 대중적 수요는 높았습니다. 혁명기를 지나며 만년에는 형편이 어려워졌습니다. 1805년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "가정 내 갈등과 화해를 연극적 몸짓으로 연출합니다. 인물의 눈물·시선이 감정을 직접적으로 전달합니다. 부드러운 명암과 따뜻한 실내 톤이 특징입니다. 머리 연구와 소녀 초상에서 섬세한 살결 묘사가 두드러집니다. 작품을 볼 때는 누가 누구를 설득하는지 손짓의 방향을 따라가 보세요. 소품(편지·실타래)이 이야기의 단서를 제공합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/greu/hd_greu.htm",
      "https://www.nga.gov/collection/artist-info.1355.html",
      "https://www.louvre.fr/en/explore/the-artist/jean-baptiste-greuze",
    ],
  },
  {
    key: "adelaide-labille-guiard",
    name_ko: "아델라이드 라비유기아르",
    name: "Adélaïde Labille-Guiard",
    aliases: ["Adelaide Labille-Guiard", "Labille-Guiard"],
    descriptor_ko: "프랑스 화가 · 초상화",
    lifespan: "1749–1803",
    places_ko: "파리",
    life_ko:
      "1749년 파리에서 태어나 미니어처와 파스텔·유화를 익혔습니다. 1783년 왕립 아카데미 회원으로 선출된 소수 여성 화가 중 한 명입니다. 궁정과 상류층 초상으로 명성을 얻었습니다. 제자들과 함께 작업하는 장면을 자화상으로 남기기도 했습니다. 혁명기에도 활동을 이어가며 초상 주문을 받았습니다. 1803년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "초상에서 직물의 광택과 얼굴의 생기를 정밀하게 맞춥니다. 자화상에서는 화실의 도구와 제자를 배치해 직업적 정체성을 드러냅니다. 구성은 안정적이고 시선 교환이 또렷합니다. 파스텔과 유화 모두에서 매끄러운 마감이 특징입니다. 작품을 볼 때는 손·팔레트·캔버스가 만드는 작업의 현장감을 관찰하세요. 의상의 하이라이트와 배경의 절제가 인물을 돋보이게 합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/labi/hd_labi.htm",
      "https://www.nga.gov/collection/artist-info.1463.html",
      "https://www.musee-orsay.fr/en/artworks/artists/adelaide-labille-guiard",
    ],
  },
  {
    key: "edward-burne-jones",
    name_ko: "에드워드 번존스",
    name: "Sir Edward Burne-Jones",
    aliases: ["Edward Burne-Jones", "Burne-Jones"],
    descriptor_ko: "영국 화가 · 라파엘 전파 · 상징주의",
    lifespan: "1833–1898",
    places_ko: "버밍엄 · 런던 · 옥스퍼드",
    life_ko:
      "1833년 버밍엄에서 태어나 옥스퍼드에서 신학을 공부하다 미술로 전향했습니다. 윌리엄 모리스·단테 가브리엘 로세티와 교류하며 라파엘 전파의 영향을 받았습니다. 중세 전설과 신화를 주제로 한 회화·스테인드글라스·장정을 제작했습니다. 모리스 회사의 디자인에도 참여했습니다. 빅토리아 말 영국에서 상징주의적 취향의 대표 화가가 되었습니다. 1898년 런던에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "가늘고 우아한 인체와 몽환적 색채로 전설 장면을 구성합니다. 평면적 장식과 긴 수직선이 리듬을 만듭니다. 감정은 과장되지 않고 정적입니다. 회화와 공예 디자인이 같은 선적 감각을 공유합니다. 작품을 볼 때는 인물의 손끝과 옷주름의 선, 배경 패턴의 반복을 따라가 보세요. 이야기보다 분위기의 정지가 먼저 읽히는지 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.tate.org.uk/art/artists/sir-edward-cole-burne-jones-82",
      "https://www.metmuseum.org/toah/hd/bure/hd_bure.htm",
      "https://www.vam.ac.uk/collections/edward-burne-jones",
    ],
  },
  {
    key: "gustave-dore",
    name_ko: "귀스타브 도레",
    name: "Gustave Doré",
    aliases: ["Gustave Dore"],
    descriptor_ko: "프랑스 화가 · 삽화가 · 판화가",
    lifespan: "1832–1883",
    places_ko: "스트라스부르 · 파리 · 런던",
    life_ko:
      "1832년 스트라스부르에서 태어나 파리에서 삽화가로 경력을 시작했습니다. 성서·단테·세르반테스 등 문학 작품의 대형 삽화로 유럽에 널리 알려졌습니다. 회화와 조각도 시도했지만 대중적 성공은 판화·삽화에서 컸습니다. 런던의 빈민가 기록 등 현대 주제도 다루었습니다. 출판 시장과 긴밀히 연결된 이미지 생산자였습니다. 1883년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "극적인 명암과 거대한 군상·건축으로 장면을 연출합니다. 목판·동판의 세밀한 선이 공간을 밀도 있게 채웁니다. 환상과 공포, 숭고의 분위기가 강합니다. 문학 텍스트의 클라이맥스를 한 컷으로 압축합니다. 작품을 볼 때는 중앙의 빛과 주변의 어둠, 작은 인물로 만든 스케일 대비를 관찰하세요. 가까이서 선 밀도를 보면 형태가 어떻게 쌓이는지 드러납니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/dore/hd_dore.htm",
      "https://www.nga.gov/collection/artist-info.1245.html",
      "https://www.britishmuseum.org/collection/term/BIOG26053",
    ],
  },
  {
    key: "ferdinand-hodler",
    name_ko: "페르디난트 호들러",
    name: "Ferdinand Hodler",
    aliases: ["Hodler"],
    descriptor_ko: "스위스 화가 · 상징주의 · 평행주의",
    lifespan: "1853–1918",
    places_ko: "베른 · 제네바",
    life_ko:
      "1853년 스위스에서 태어나 제네바에서 그림을 배웠습니다. 초기 사실주의 이후 상징주의적 인물·풍경으로 전환했습니다. ‘평행주의’라 불리는 대칭·반복 구성을 발전시켰습니다. 스위스 공공 벽화와 산악 풍경으로 국내외에서 인정받았습니다. 만년에는 병과 사별의 주제를 절제된 형식으로 다루었습니다. 1918년 제네바에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인물과 산의 윤곽을 단순화해 리듬처럼 반복합니다. 색면은 명확하고 장식적 질서가 강합니다. 풍경에서는 호수와 산등성이의 수평·대각선이 화면을 나눕니다. 감정은 표정 과잉보다 자세의 대칭으로 전달됩니다. 작품을 볼 때는 좌우 반복되는 형태와 윤곽선의 두께를 관찰하세요. 인물 발끝과 지평선의 정렬이 긴장을 만듭니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Ferdinand+Hodler",
      "https://www.nga.gov/collection/artist-info.1390.html",
      "https://www.musee-orsay.fr/en/artworks/artists/ferdinand-hodler",
    ],
  },
  {
    key: "theodore-gericault",
    name_ko: "테오도르 제리코",
    name: "Théodore Géricault",
    aliases: ["Theodore Gericault", "Géricault, Théodore", "Gericault"],
    descriptor_ko: "프랑스 화가 · 낭만주의",
    lifespan: "1791–1824",
    places_ko: "루앙 · 파리 · 런던 · 로마",
    life_ko:
      "1791년 루앙에서 태어나 파리에서 그림을 배웠습니다. 말과 기병 장면에 강한 관심을 보였습니다. 《메두사호의 뗏목》으로 살롱과 여론에 충격을 주었습니다. 영국과 이탈리아를 여행하며 관찰과 석고 습작을 이어갔습니다. 정신병원 환자 초상 등 현대적 주제도 탐구했습니다. 1824년 젊은 나이에 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "격렬한 몸짓과 대각선 구도로 드라마를 만듭니다. 해부학적 관찰이 뛰어나고 말의 움직임이 생생합니다. 어두운 톤 위에 살결과 천의 하이라이트가 돋보입니다. 정치·사회 사건을 거대한 역사화 형식으로 끌어올립니다. 작품을 볼 때는 인물 피라미드와 손짓이 만드는 상승선, 바다의 수평 대비를 따라가 보세요. 스케치와 유채 습작의 빠른 붓질도 비교 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.louvre.fr/en/explore/the-artist/theodore-gericault",
      "https://www.metmuseum.org/toah/hd/geri/hd_geri.htm",
      "https://www.nga.gov/collection/artist-info.1337.html",
    ],
  },
  {
    key: "theodore-rousseau",
    name_ko: "테오도르 루소",
    name: "Théodore Rousseau",
    aliases: ["Theodore Rousseau", "Pierre-Étienne-Théodore Rousseau"],
    descriptor_ko: "프랑스 화가 · 바르비종파 · 풍경",
    lifespan: "1812–1867",
    places_ko: "파리 · 바르비종",
    life_ko:
      "1812년 파리에서 태어나 풍경 화가로 성장했습니다. Fontainebleau 숲 인근 바르비종에 정착해 야외 관찰을 중시했습니다. 살롱에서 반복적으로 거절당하다가 1850년대 이후 인정받았습니다. 바르비종파의 중심 인물로 자연을 있는 그대로 탐구하려 했습니다. 나무와 습지의 세부 구조를 오래 관찰해 그렸습니다. 1867년 바르비종에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "숲의 나무 줄기와 잎의 밀도를 두터운 물감으로 쌓습니다. 하늘과 습지의 대기가 무겁게 읽힙니다. 이상화된 고전 풍경보다 현장의 불규칙한 자연을 선호합니다. 색조는 전반적으로 어둡고 갈색·녹색이 우세합니다. 작품을 볼 때는 전경의 뿌리·진흙과 중경 나무의 수직 리듬을 관찰하세요. 빛의 틈이 숲 사이로 들어오는 지점이 화면의 숨구멍입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/barb/hd_barb.htm",
      "https://www.musee-orsay.fr/en/artworks/artists/theodore-rousseau-20937",
      "https://www.nga.gov/collection/artist-info.1853.html",
    ],
  },
  {
    key: "valentin-de-boulogne",
    name_ko: "발랭탱 드 불로뉴",
    name: "Valentin de Boulogne",
    aliases: ["Valentin", "Le Valentin"],
    descriptor_ko: "프랑스 화가 · 로마 카라바조파",
    lifespan: "1591–1632",
    places_ko: "쿨로미에 · 로마",
    life_ko:
      "1591년 프랑스에서 태어나 로마에서 주로 활동했습니다. 카라바조의 영향을 받은 프랑스 화가 중 중요한 인물입니다. 음악가·도박·성인 순교 장면을 강한 명암으로 그렸습니다. 로마의 프랑스인 공동체와 교황청 관련 주문을 받았습니다. 비교적 짧은 생애 동안 소수 작품으로 명성을 남겼습니다. 1632년 로마에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "어두운 배경에서 손·얼굴·악기를 강한 빛으로 드러냅니다. 반신 군상의 심리 긴장이 뚜렷합니다. 색채는 절제되고 구성은 밀집합니다. 카라바조적 리얼리즘을 프랑스적 정서로 번역합니다. 작품을 볼 때는 시선이 교차하는 삼각형과 카드·잔 같은 소품을 따라가 보세요. 옷의 큰 주름면과 살결의 하이라이트 대비가 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/vale/hd_vale.htm",
      "https://www.nga.gov/collection/artist-info.1948.html",
      "https://www.louvre.fr/en/explore/the-artist/valentin-de-boulogne",
    ],
  },
  {
    key: "juan-sanchez-cotan",
    name_ko: "후안 산체스 코탄",
    name: "Juan Sánchez Cotán",
    aliases: ["Juan Sanchez Cotan", "Sánchez Cotán"],
    descriptor_ko: "스페인 화가 · 정물화 · 바로크",
    lifespan: "1560–1627",
    places_ko: "오르가스 · 톨레도 · 그라나다",
    life_ko:
      "1560년 오르가스에서 태어나 톨레도에서 활동했습니다. 창틀 같은 공간에 채소와 과일을 매단 정물로 잘 알려졌습니다. 1603년 카르투시오회에 입회해 그라나다에서 수도원 생활을 이어갔습니다. 종교화와 정물을 모두 제작했습니다. 스페인 정물화의 초기 확립에 기여했습니다. 1627년 그라나다에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "검은 배경 앞에 채소·과일을 기하학적으로 배치합니다. 강한 명암으로 물체의 부피와 질감을 고립시킵니다. 공간은 거의 무대처럼 비어 있습니다. 관찰의 엄격함과 금욕적 분위기가 공존합니다. 작품을 볼 때는 매달린 물체의 곡선과 창틀의 직각이 만드는 긴장을 관찰하세요. 껍질의 미세한 반사와 그림자의 가장자리가 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Sanchez+Cotan",
      "https://www.nga.gov/collection/artist-info.1862.html",
      "https://www.artic.edu/artists/40610/juan-sanchez-cotan",
    ],
  },
  {
    key: "hans-baldung",
    name_ko: "한스 발둥 그린",
    name: "Hans Baldung",
    aliases: ["Hans Baldung Grien", "Hans Baldung (called Hans Baldung Grien)"],
    descriptor_ko: "독일 화가 · 판화가 · 북부 르네상스",
    lifespan: "c.1484–1545",
    places_ko: "슈바벤 · 뉘른베르크 · 스트라스부르",
    life_ko:
      "1484년경 태어나 뒤러의 공방에서 일했습니다. ‘그린’이라는 별칭으로도 불렸습니다. 스트라스부르를 중심으로 제단화·초상·판화를 제작했습니다. 마녀·죽음·말 등 독특한 주제를 과감하게 다루었습니다. 종교개혁기 독일의 시각 문화 속에서 활동했습니다. 1545년 스트라스부르에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "날카로운 윤곽과 표현적 인체로 주제를 강조합니다. 판화에서 선이 거칠고 에너지가 큽니다. 색채 회화에서는 피부와 직물의 대비가 강합니다. 뒤러의 정밀함보다 표현의 기이함이 두드러집니다. 작품을 볼 때는 인체의 비틀린 자세와 머리카락·말갈기의 선 리듬을 따라가 보세요. 상징물(해골·거울)의 배치도 이야기 단서입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/bald/hd_bald.htm",
      "https://www.nga.gov/collection/artist-info.910.html",
      "https://www.britishmuseum.org/collection/term/BIOG18234",
    ],
  },
  {
    key: "joachim-patinir",
    name_ko: "요아힘 파티니르",
    name: "Joachim Patinir",
    aliases: ["Joachim Patinier", "Patinir"],
    descriptor_ko: "플랑드르 화가 · 세계 풍경",
    lifespan: "c.1480–1524",
    places_ko: "딘앙 · 안트베르펜",
    life_ko:
      "1480년경 뫼즈 강 유역에서 태어나 안트베르펜에서 활동했습니다. 종교 인물을 작은 규모로 두고 광활한 풍경을 전면에 내세웠습니다. ‘세계 풍경’이라 불리는 형식의 초기 전문 화가로 평가됩니다. 콰텐 마시스 등과 협업하기도 했습니다. 짧은 생애에도 후대 풍경 회화에 큰 영향을 남겼습니다. 1524년 안트베르펜에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "높은 시점에서 바위·강·도시를 파노라마처럼 펼칩니다. 전경은 갈색, 중경은 녹색, 원경은 푸른 대기로 층을 나눕니다. 성인 이야기는 풍경 속의 작은 사건으로 배치됩니다. 세부 경치는 정밀하지만 전체는 이상화된 우주적 공간입니다. 작품을 볼 때는 시선이 강줄기를 따라 멀리 이동하는지 확인해 보세요. 전경의 작은 인물이 주제의 단서를 제공합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/pati/hd_pati.htm",
      "https://www.nationalgallery.org.uk/artists/joachim-patinir",
      "https://www.nga.gov/collection/artist-info.1732.html",
    ],
  },
  {
    key: "william-merritt-chase",
    name_ko: "윌리엄 메릿 체이스",
    name: "William Merritt Chase",
    aliases: ["William M. Chase"],
    descriptor_ko: "미국 화가 · 인상주의 · 초상·풍경",
    lifespan: "1849–1916",
    places_ko: "인디애나 · 뮌헨 · 뉴욕 · 신코브",
    life_ko:
      "1849년 인디애나에서 태어나 뉴욕과 뮌헨에서 그림을 배웠습니다. 뉴욕에 화실을 열고 초상·정물·공원 풍경을 그렸습니다. 교육자로서 많은 미국 화가를 지도했습니다. 롱아일랜드 신코브에서 야외 풍경을 제작했습니다. 미국 인상주의의 확산을 도운 중심 인물입니다. 1916년 뉴욕에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "밝은 팔레트와 빠른 붓질로 빛과 대기를 잡습니다. 실내 화실 장면과 야외 정원이 모두 중요합니다. 정물에서는 직물과 도자기의 질감이 두드러집니다. 유럽 아카데미 훈련과 인상주의적 관찰이 결합됩니다. 작품을 볼 때는 하이라이트의 터치 방향과 그림자 색의 온도를 관찰하세요. 인물보다 공간이 먼저 빛으로 읽히는 경우가 많습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/chas/hd_chas.htm",
      "https://americanart.si.edu/artist/william-merritt-chase-854",
      "https://www.nga.gov/collection/artist-info.1135.html",
    ],
  },
  {
    key: "martin-johnson-heade",
    name_ko: "마틴 존슨 히드",
    name: "Martin Johnson Heade",
    aliases: ["Martin J. Heade"],
    descriptor_ko: "미국 화가 · 풍경 · 꽃·벌새",
    lifespan: "1819–1904",
    places_ko: "펜실베이니아 · 뉴잉글랜드 · 브라질 · 플로리다",
    life_ko:
      "1819년 펜실베이니아에서 태어나 초상화로 경력을 시작했습니다. 이후 갯벌·폭풍 직전의 풍경과 열대 소재로 전환했습니다. 남미를 여행하며 난초와 벌새를 집중적으로 관찰했습니다. 허드슨 리버파와 가까우면서도 독자적 주제를 유지했습니다. 만년에는 플로리다에서 활동했습니다. 1904년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "수평의 습지와 낮게 깔린 구름으로 고요한 긴장감을 만듭니다. 열대 작품에서는 꽃과 벌새를 클로즈업처럼 배치합니다. 색채는 섬세하고 표면은 매끄럽습니다. 숭고 풍경보다 대기와 세부 생명에 집중합니다. 작품을 볼 때는 수평선의 미묘한 기울기와 전경 풀의 질감을 관찰하세요. 꽃잎의 광택과 새의 부리 방향이 시선을 인도합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/heade/hd_heade.htm",
      "https://americanart.si.edu/artist/martin-johnson-heade-2133",
      "https://www.nga.gov/collection/artist-info.1365.html",
    ],
  },
  {
    key: "jules-bastien-lepage",
    name_ko: "쥘 바스티앙르파주",
    name: "Jules Bastien-Lepage",
    aliases: ["Bastien-Lepage"],
    descriptor_ko: "프랑스 화가 · 자연주의 · 농촌 풍속",
    lifespan: "1848–1884",
    places_ko: "당빌레 · 파리 · 런던",
    life_ko:
      "1848년 로렌의 당빌레에서 태어나 에콜 데 보자르에서 수학했습니다. 농촌의 일상과 노동을 대형 화면으로 그렸습니다. 살롱에서 주목받으며 자연주의 회화의 대표 인물이 되었습니다. 영국에도 소개되어 초상과 주제화 주문을 받았습니다. 짧은 생애 동안 후대 화가들에게 큰 영향을 남겼습니다. 1884년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "야외의 흐린 빛 아래 농민의 피부와 옷의 질감을 정밀히 묘사합니다. 전경은 또렷하고 원경은 대기 원근으로 흐려집니다. 감상적 이상화보다 관찰의 무게가 큽니다. 구성은 사진처럼 잘린 듯한 시점일 때가 있습니다. 작품을 볼 때는 발밑의 잡초 세부와 얼굴의 빛, 하늘 톤의 관계를 관찰하세요. 인물의 시선이 화면 밖을 향하는 경우가 많습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/artworks/artists/jules-bastien-lepage-2314",
      "https://www.metmuseum.org/art/collection/search?q=Bastien-Lepage",
      "https://www.nga.gov/collection/artist-info.930.html",
    ],
  },
  {
    key: "gustave-le-gray",
    name_ko: "귀스타브 르그레",
    name: "Gustave Le Gray",
    aliases: ["Gustave Legray"],
    descriptor_ko: "프랑스 사진가 · 풍경·해양 사진",
    lifespan: "1820–1884",
    places_ko: "빌리에르르벨 · 파리 · 이집트",
    life_ko:
      "1820년 프랑스에서 태어나 회화를 배운 뒤 사진으로 전향했습니다. 파리에서 사진 스튜디오를 운영하며 제자들을 가르쳤습니다. 해양 풍경과 숲 사진에서 기술적·미학적 혁신을 이끌었습니다. 여러 네거티브를 합성해 하늘과 바다의 노출을 맞춘 작품으로 유명합니다. 만년에는 이집트에서 활동했습니다. 1884년 카이로에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "바다와 구름의 톤을 드라마틱하게 대조합니다. 기술적 합성으로 한 화면의 명암을 완성합니다. 회화적 구성을 사진에 도입하려 했습니다. 인물보다 대기와 수평선이 주인공입니다. 작품을 볼 때는 파도의 하이라이트와 구름의 층, 수평선이 화면을 나누는 비율을 관찰하세요. 인쇄의 농도 차이가 깊이를 만듭니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/gray/hd_gray.htm",
      "https://www.musee-orsay.fr/en/artworks/artists/gustave-le-gray-15237",
      "https://www.nga.gov/collection/artist-info.1472.html",
    ],
  },
  {
    key: "thomas-lawrence",
    name_ko: "토머스 로런스",
    name: "Sir Thomas Lawrence",
    aliases: ["Thomas Lawrence"],
    descriptor_ko: "영국 화가 · 섭정시대 초상",
    lifespan: "1769–1830",
    places_ko: "브리스틀 · 런던",
    life_ko:
      "1769년 브리스틀에서 태어나 어린 시절부터 초상으로 재능을 보였습니다. 런던에서 성공하며 왕실과 귀족의 초상 화가가 되었습니다. 왕립미술원 원장을 지냈습니다. 유럽 군주와 정치가의 초상을 그리며 국제적 명성을 얻었습니다. 낭만적 제스처와 화려한 붓질로 섭정시대 초상을 대표합니다. 1830년 런던에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인물의 시선을 또렷하게 살리고 의상은 자유로운 붓질로 처리합니다. 배경은 단순화해 얼굴과 손에 집중합니다. 공식 초상임에도 생동하는 분위기가 강합니다. 색채는 화려하고 하이라이트가 번쩍입니다. 작품을 볼 때는 눈의 광택과 옷깃의 요약된 터치 대비를 관찰하세요. 자세의 약간 비틀린 우아함이 성격을 전달합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.nationalgallery.org.uk/artists/sir-thomas-lawrence",
      "https://www.tate.org.uk/art/artists/sir-thomas-lawrence-334",
      "https://www.metmuseum.org/toah/hd/lawr/hd_lawr.htm",
    ],
  },
  {
    key: "giambologna",
    name_ko: "잠볼로냐",
    name: "Giambologna",
    aliases: ["Giovanni Bologna", "Jean Boulogne", "Giovanni da Bologna"],
    descriptor_ko: "플랑드르·이탈리아 조각가 · 매너리즘",
    lifespan: "1529–1608",
    places_ko: "두에 · 로마 · 피렌체",
    life_ko:
      "1529년 플랑드르의 두에에서 태어나 이탈리아로 이주했습니다. 로마에서 고대 조각을 연구한 뒤 피렌체 메디치 궁정에서 활동했습니다. 청동·대리석 군상과 분수를 제작하며 유럽에 큰 영향을 주었습니다. 《사비니 여인의 강탈》 같은 다각도 감상형 군상으로 유명합니다. 제자들을 통해 양식이 널리 퍼졌습니다. 1608년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "인체가 나선처럼 상승하는 피구라 세르펜티나타가 특징입니다. 어느 각도에서 보아도 실루엣이 살아 있도록 구성합니다. 청동의 매끄러운 표면과 정교한 세부이 돋보입니다. 신화 군상에서 움직임과 정지가 동시에 읽힙니다. 작품을 볼 때는 천천히 돌며 윤곽이 바뀌는 지점을 관찰하세요. 손과 시선이 다음 동작의 방향을 알려 줍니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/giov/hd_giov.htm",
      "https://www.vam.ac.uk/articles/giambologna",
      "https://www.nga.gov/collection/artist-info.1340.html",
    ],
  },
  {
    key: "antonio-rossellino",
    name_ko: "안토니오 로셀리노",
    name: "Antonio Rossellino",
    aliases: ["Antonio Gamberelli"],
    descriptor_ko: "이탈리아 조각가 · 초기 르네상스",
    lifespan: "1427–1479",
    places_ko: "세티냐노 · 피렌체",
    life_ko:
      "1427년 세티냐노에서 태어나 석공 집안에서 성장했습니다. 형 베르나르도와 함께 피렌체에서 조각·건축 장식을 제작했습니다. 무덤 기념비와 성모자 부조로 잘 알려졌습니다. 섬세한 대리석 처리로 동시대에 높은 평가를 받았습니다. 나폴리 등지에도 작품을 보냈습니다. 1479년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "부드러운 얼굴과 옷주름의 흐르는 선이 특징입니다. 저부조에서 공간을 암시하면서도 장식적 우아함을 유지합니다. 성모자와 천사의 시선 교환이 친밀합니다. 도나텔로의 혁신을 세련된 궁정 취향으로 번역합니다. 작품을 볼 때는 살결과 천의 표면 차이, 테두리 장식의 세부를 관찰하세요. 부조의 얕은 깊이가 어떻게 원근을 만드는지 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Antonio+Rossellino",
      "https://www.vam.ac.uk/collections?q=Antonio+Rossellino",
      "https://www.nga.gov/collection/artist-info.1848.html",
    ],
  },
  {
    key: "andrea-della-robbia",
    name_ko: "안드레아 델라 로비아",
    name: "Andrea della Robbia",
    aliases: ["Andrea di Marco della Robbia"],
    descriptor_ko: "이탈리아 조각가 · 유약 테라코타",
    lifespan: "1435–1525",
    places_ko: "피렌체",
    life_ko:
      "1435년 피렌체에서 태어나 삼촌 루카 델라 로비아 아래에서 유약 테라코타 기법을 익혔습니다. 가업을 이어 대형 원형 부조와 건축 장식을 제작했습니다. 병원·교회 파사드의 아기 부조 등으로 널리 알려졌습니다. 공방을 크게 운영해 작품이 이탈리아 전역에 퍼졌습니다. 색 유약 테라코타를 르네상스 건축과 결합했습니다. 1525년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "흰 인물과 푸른 배경의 대비가 선명합니다. 과일 화환 테두리가 원형 구성을 장식합니다. 유약의 광택이 야외에서도 색을 보존합니다. 조각과 도자·건축 장식의 경계에 있습니다. 작품을 볼 때는 유약의 두께와 색면의 경계선, 화환의 반복 리듬을 관찰하세요. 멀리서는 문장처럼, 가까이서는 부조로 읽힙니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/drbb/hd_drbb.htm",
      "https://www.vam.ac.uk/articles/the-della-robbia",
      "https://www.nga.gov/collection/artist-info.1238.html",
    ],
  },
  {
    key: "giovanni-battista-foggini",
    name_ko: "조반니 바티스타 포지니",
    name: "Giovanni Battista Foggini",
    aliases: ["G. B. Foggini"],
    descriptor_ko: "이탈리아 조각가 · 피렌체 바로크",
    lifespan: "1652–1725",
    places_ko: "피렌체 · 로마",
    life_ko:
      "1652년 피렌체에서 태어나 로마 피렌체 아카데미에서 수학했습니다. 메디치 궁정의 주요 조각가로 활동했습니다. 청동 소조각과 대형 대리석·장식 조각을 제작했습니다. 갈릴레오 무덤 등 기념비 작업에도 참여했습니다. 피렌체 바로크 조각의 중심 인물로 평가됩니다. 1725년 피렌체에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "역동적인 몸짓과 풍부한 옷주름으로 드라마를 만듭니다. 소형 청동에서는 세부 표현이 매우 정교합니다. 궁정 취향의 화려함과 고전 모티프가 결합됩니다. 건축 장식과 독립 조각의 경계를 넘나듭니다. 작품을 볼 때는 인체의 비틀림과 금속 표면의 하이라이트를 여러 각도에서 관찰하세요. 받침과 본체의 장식 리듬도 함께 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Foggini",
      "https://www.vam.ac.uk/collections?q=Foggini",
      "https://www.nga.gov/collection/artist-info.1315.html",
    ],
  },
  {
    key: "juan-martinez-montanes",
    name_ko: "후안 마르티네스 몬타녜스",
    name: "Juan Martínez Montañés",
    aliases: ["Juan Martinez Montanes", "El Dios de la Madera"],
    descriptor_ko: "스페인 조각가 · 세비야 바로크 · 목조",
    lifespan: "1568–1649",
    places_ko: "알칼라라레알 · 세비야",
    life_ko:
      "1568년 알칼라라레알에서 태어나 세비야에서 활동했습니다. 채색 목조 성상으로 ‘나무의 신’이라 불릴 만큼 명성이 높았습니다. 세비야 대성당과 수도원을 위한 제단·성상을 제작했습니다. 사실적 얼굴과 경건한 정서로 안달루시아 조각에 큰 영향을 주었습니다. 긴 생애 동안 공방을 이끌었습니다. 1649년 세비야에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "나무에 사실적인 살결과 옷주름을 조각한 뒤 채색합니다. 성인의 표정은 절제되고 손짓이 기도를 암시합니다. 과도한 과장보다 고요한 현존감이 강합니다. 폴리크로미와 조각이 한 몸으로 읽힙니다. 작품을 볼 때는 손과 얼굴의 채색 경계, 옷자락의 깊은 골을 관찰하세요. 시선이 아래로 향하는 경건한 포즈가 자주 나타납니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Montanes",
      "https://www.nga.gov/collection/artist-info.1545.html",
      "https://www.artic.edu/artists/35867/juan-martinez-montanes",
    ],
  },
  {
    key: "augustin-pajou",
    name_ko: "오귀스탱 파주",
    name: "Augustin Pajou",
    aliases: ["Pajou"],
    descriptor_ko: "프랑스 조각가 · 신고전주의",
    lifespan: "1730–1809",
    places_ko: "파리 · 로마",
    life_ko:
      "1730년 파리에서 태어나 로마 대상 수상 후 이탈리아에서 수학했습니다. 왕실과 공공 건축의 장식 조각을 담당했습니다. 베르사유와 파리의 초상·알레고리 조각을 제작했습니다. 혁명기를 지나며 활동을 조정했지만 조각가로서의 지위를 유지했습니다. 신고전주의와 로코코 말기의 우아함을 함께 보여 줍니다. 1809년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "부드러운 살결과 정제된 드레이퍼리로 초상·신화를 조형합니다. 대리석 표면을 매끄럽게 마감합니다. 감정은 절제되고 실루엣은 우아합니다. 건축 장식과 독립 흉상이 모두 중요합니다. 작품을 볼 때는 머리카락과 옷깃의 선, 얼굴의 미세한 비대칭을 관찰하세요. 여러 각도에서 윤곽의 연속성을 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Augustin+Pajou",
      "https://www.louvre.fr/en/explore/the-artist/augustin-pajou",
      "https://www.nga.gov/collection/artist-info.1720.html",
    ],
  },
  {
    key: "antico",
    name_ko: "안티코",
    name: "Antico",
    aliases: ["Pier Jacopo Alari Bonacolsi", "Antico (Pier Jacopo Alari Bonacolsi)"],
    descriptor_ko: "이탈리아 조각가 · 청동 소조각 · 만토바",
    lifespan: "c.1460–1528",
    places_ko: "만토바 · 로마",
    life_ko:
      "1460년경 태어나 만토바의 곤차가 가문과 밀접히 활동했습니다. 고대 조각을 소형 청동으로 재현·변주했습니다. ‘안티코’라는 별칭은 고대 취향에서 비롯되었습니다. 도금과 은상감으로 고급 수집품을 만들었습니다. 르네상스 궁정의 고고학적 취미를 조각으로 구현했습니다. 1528년경 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "고대 대리석을 축소한 듯한 이상적 인체를 청동으로 만듭니다. 부분 도금이 머리카락·갑옷을 강조합니다. 수집가용 탁상 조각으로 완성도가 높습니다. 고전의 권위와 장인적 정밀함이 결합됩니다. 작품을 볼 때는 도금 부분과 어두운 청동의 대비, 작은 손발의 마감을 관찰하세요. 여러 각도에서 고대 조각의 포즈가 어떻게 재해석됐는지 비교해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/anti/hd_anti.htm",
      "https://www.vam.ac.uk/collections?q=Antico",
      "https://www.nga.gov/collection/artist-info.80.html",
    ],
  },
  {
    key: "riccio",
    name_ko: "리초",
    name: "Andrea Briosco",
    aliases: ["Riccio", "Andrea Briosco, called Riccio", "Andrea Riccio"],
    descriptor_ko: "이탈리아 조각가 · 파도바 청동",
    lifespan: "1470–1532",
    places_ko: "트렌토 · 파도바",
    life_ko:
      "1470년 트렌토 근처에서 태어나 파도바에서 활동했습니다. ‘리초’는 곱슬머리에서 온 별칭으로 전합니다. 파도바 대학 도시의 인문주의 환경 속에서 청동 소조각과 구호를 제작했습니다. 파스퀼 촛대 같은 대형 청동 작업으로도 알려졌습니다. 고대 모티프와 일상적 유머를 결합했습니다. 1532년 파도바에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "작은 청동 인물에 풍자와 고전 모티프를 섞습니다. 표면의 패티나와 세부 조각이 풍부합니다. 학자용·수집가용 오브제로 기능합니다. 고전의 엄숙함보다 재치 있는 변형이 두드러집니다. 작품을 볼 때는 인물의 몸짓과 받침의 부조 이야기를 연결해 보세요. 손과 도구의 작은 묘사가 성격을 전달합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/ricc/hd_ricc.htm",
      "https://www.vam.ac.uk/collections?q=Riccio",
      "https://www.nga.gov/collection/artist-info.1833.html",
    ],
  },
  {
    key: "andre-charles-boulle",
    name_ko: "앙드레 샤를 불",
    name: "André Charles Boulle",
    aliases: ["Andre Charles Boulle", "Boulle"],
    descriptor_ko: "프랑스 가구 장인 · 불 상감",
    lifespan: "1642–1732",
    places_ko: "파리",
    life_ko:
      "1642년 파리에서 태어나 왕실 가구 장인으로 활동했습니다. 루이 14세의 루브르 공방에서 작업했습니다. 황동과 거북갑을 맞바꾼 상감 기법으로 이름을 남겼습니다. 시계·캐비닛·책상 등 궁정 가구를 제작했습니다. 긴 생애 동안 공방을 이끌며 양식을 확산시켰습니다. 1732년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "황동·거북갑·주석 등의 상감이 아라베스크를 만듭니다. 대칭 문양과 화려한 금동 장식이 결합됩니다. 가구 표면이 거의 금속 공예처럼 빛납니다. 기능보다 궁정적 과시가 우선인 경우가 많습니다. 작품을 볼 때는 상감의 맞물림선과 금동 마운트의 조각 세부를 관찰하세요. 빛에 따라 금속과 갑의 대비가 달라집니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/boul/hd_boul.htm",
      "https://www.vam.ac.uk/articles/boulle-marquetry",
      "https://www.getty.edu/art/collection/person/103JV5",
    ],
  },
  {
    key: "jean-henri-riesener",
    name_ko: "장앙리 리제네르",
    name: "Jean Henri Riesener",
    aliases: ["Jean-Henri Riesener", "Riesener"],
    descriptor_ko: "프랑스 가구 장인 · 루이 16세 양식",
    lifespan: "1734–1806",
    places_ko: "글라트베크 · 파리",
    life_ko:
      "1734년 독일 지역에서 태어나 파리로 이주했습니다. 장프랑수아 외뱅의 공방에서 일하다 공방을 이어받았습니다. 마리 앙투아네트와 왕실을 위한 고급 가구를 제작했습니다. 마퀘트리와 정교한 금동 장식이 특징입니다. 혁명 이후 왕실 시장이 무너지며 형편이 어려워졌습니다. 1806년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "기하·꽃 문양 마퀘트리와 섬세한 금동 마운트를 결합합니다. 서랍과 문짝의 비례가 단정합니다. 불 양식의 화려함보다 신고전적 정돈이 강합니다. 실용과 장식이 균형을 이룹니다. 작품을 볼 때는 상감의 꽃송이 윤곽과 열쇠구멍 장식의 조각을 관찰하세요. 다리와 상판의 선이 어떻게 이어지는지도 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/ries/hd_ries.htm",
      "https://www.vam.ac.uk/collections?q=Riesener",
      "https://www.getty.edu/art/collection/person/103K0B",
    ],
  },
  {
    key: "jean-francois-oeben",
    name_ko: "장프랑수아 외뱅",
    name: "Jean-François Oeben",
    aliases: ["Jean-Francois Oeben", "Oeben"],
    descriptor_ko: "프랑스 가구 장인 · 기계장치 가구",
    lifespan: "1721–1763",
    places_ko: "독일 · 파리",
    life_ko:
      "1721년경 독일에서 태어나 파리로 이주해 가구 장인으로 활동했습니다. 왕실 가구 장인으로 임명되어 고급 책상과 캐비닛을 제작했습니다. 숨은 서랍과 기계장치로 특히 유명합니다. 로코코에서 신고전으로 넘어가는 시기의 가구 양식을 대표합니다. 사후 공방은 장앙리 리제네르가 이어받았습니다. 궁정의 취향과 정밀한 목공 기술이 그의 작품에 함께 반영됩니다. 1763년 파리에서 생을 마쳤습니다.",
    art_style_ko:
      "정교한 마퀘트리와 실용적 메커니즘이 결합됩니다. 곡선적 로코코 윤곽 위에 기하 문양이 올라가기도 합니다. 서랍·필기면이 놀랍게 전개되는 구조가 특징입니다. 장식과 발명이 한 가구에 공존합니다. 작품을 볼 때는 표면 문양과 함께 여닫이·슬라이드 구조를 상상해 보세요. 금동 마운트의 조각도 세부 관찰 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/oeben/hd_oeben.htm",
      "https://www.getty.edu/art/collection/person/103JZ7",
      "https://www.vam.ac.uk/collections?q=Oeben",
    ],
  },
  {
    key: "georges-jacob",
    name_ko: "조르주 자코브",
    name: "Georges Jacob",
    aliases: ["George Jacob"],
    descriptor_ko: "프랑스 가구 장인 · 의자·좌식 가구",
    lifespan: "1739–1814",
    places_ko: "셰니 · 파리",
    life_ko:
      "1739년 부르고뉴 셰니에서 태어나 파리에서 의자 제작자로 성공했습니다. 왕실과 귀족을 위한 좌식 가구를 대량·고급으로 공급했습니다. 신고전주의 취향의 직선적 의자를 발전시켰습니다. 혁명기와 나폴레옹 시대에도 사업을 이어갔습니다. 아들들이 공방을 계승했습니다. 1814년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "조각된 다리와 등받이 메달리온이 특징인 의자를 만듭니다. 마호가니와 페인티드 프레임을 사용합니다. 좌면의 직물과 나무 조각이 세트를 이룹니다. 로코코의 곡선에서 더 단정한 고전 선으로 이동합니다. 작품을 볼 때는 다리의 플루트 조각과 팔걸이 곡선을 관찰하세요. 대칭과 경량감이 실내 공간과 어떻게 맞는지 상상해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Georges+Jacob",
      "https://www.getty.edu/art/collection/person/103JVX",
      "https://www.vam.ac.uk/collections?q=Georges+Jacob",
    ],
  },
  {
    key: "charles-percier",
    name_ko: "샤를 페르시에",
    name: "Charles Percier",
    aliases: ["Percier"],
    descriptor_ko: "프랑스 건축가 · 실내장식 · 엠파이어",
    lifespan: "1764–1838",
    places_ko: "파리 · 로마",
    life_ko:
      "1764년 파리에서 태어나 로마에서 고전 건축을 연구했습니다. 피에르 퐁텐과 협업해 나폴레옹 시대의 실내장식·건축을 이끌었습니다. 말메종과 루브르 관련 프로젝트 등에 참여했습니다. 가구·장식 도안집도 출간해 엠파이어 양식을 확산시켰습니다. 건축과 장식을 하나의 체계로 다루었습니다. 1838년 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "고대 로마·이집트 모티프를 대칭적으로 배열합니다. 가구와 벽면 장식이 같은 어휘를 공유합니다. 직선과 메달·월계관 문양이 반복됩니다. 국가적 위엄을 실내 스케일로 번역합니다. 작품을 볼 때는 가구의 청동 장식과 건축 몰딩의 문양이 어떻게 대응하는지 관찰하세요. 전체 방의 리듬이 개별 오브제보다 중요합니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/empi/hd_empi.htm",
      "https://www.vam.ac.uk/collections?q=Charles+Percier",
      "https://www.getty.edu/art/collection/person/103K2R",
    ],
  },
  {
    key: "philip-webb",
    name_ko: "필립 웹",
    name: "Philip Webb",
    aliases: ["Philip Speakman Webb"],
    descriptor_ko: "영국 건축가 · 예술공예운동",
    lifespan: "1831–1915",
    places_ko: "옥스퍼드 · 런던",
    life_ko:
      "1831년 옥스퍼드에서 태어나 건축을 배웠습니다. 윌리엄 모리스와 평생 협력했습니다. 레드 하우스를 설계하며 예술공예운동의 건축적 출발을 만들었습니다. 가구·스테인드글라스·건축을 통합적으로 사고했습니다. 과도한 역사주의보다 재료의 정직한 사용을 중시했습니다. 1915년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "벽돌·목재의 질감을 드러내는 주택 설계가 특징입니다. 중세적 수공예와 기능적 평면이 결합됩니다. 가구도 단순하고 견고한 구조를 선호합니다. 장식은 억제되고 재료 자체가 표현이 됩니다. 작품을 볼 때는 접합부와 나무결, 창의 비율을 관찰하세요. 건물과 가구가 같은 손맛으로 이어지는지 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.vam.ac.uk/articles/philip-webb",
      "https://www.nationaltrust.org.uk/visit/london/red-house",
      "https://www.metmuseum.org/art/collection/search?q=Philip+Webb",
    ],
  },
  {
    key: "christopher-dresser",
    name_ko: "크리스토퍼 드레서",
    name: "Christopher Dresser",
    aliases: ["C. Dresser"],
    descriptor_ko: "영국 디자이너 · 산업디자인 · 일본 취향",
    lifespan: "1834–1904",
    places_ko: "글래스고 · 런던 · 일본",
    life_ko:
      "1834년 글래스고에서 태어나 식물학과 디자인을 함께 공부했습니다. 산업 생산에 맞는 가구·금속·도자 디자인을 선도했습니다. 일본을 방문해 수집·연구를 남겼습니다. ‘디자인 개혁’의 맥락에서 장식의 원리를 이론화했습니다. 대량생산과 미학을 연결하려 한 선구자로 평가됩니다. 1904년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "기하학적이고 단순한 형태가 두드러집니다. 식물 모티프를 추상화해 패턴으로 만듭니다. 금속 주전자 등에서 기능적 실루엣이 우선합니다. 빅토리아 과잉 장식에 대한 대안으로 읽힙니다. 작품을 볼 때는 손잡이·주둥이·몸체의 비례와 장식의 절제를 관찰하세요. 일본 공예와의 형식적 친연성도 비교 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.vam.ac.uk/articles/christopher-dresser",
      "https://www.metmuseum.org/toah/hd/cdrs/hd_cdrs.htm",
      "https://www.britishmuseum.org/collection/term/BIOG26070",
    ],
  },
  {
    key: "bernard-palissy",
    name_ko: "베르나르 팔리시",
    name: "Bernard Palissy",
    aliases: ["Palissy"],
    descriptor_ko: "프랑스 도예가 · 르네상스 도자",
    lifespan: "c.1510–1590",
    places_ko: "생트 · 파리",
    life_ko:
      "1510년경 태어나 프랑스에서 도자와 과학적 관찰을 결합해 활동했습니다. 실제 생물의 형틀을 뜬 듯한 ‘러스티크’ 도자로 유명합니다. 왕실과 귀족의 후원을 받았습니다. 종교적 박해 속에서도 제작과 저술을 이어갔습니다. 자연사와 공예가 겹치는 독특한 위치를 차지합니다. 1590년경 파리에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "접시·동굴 장식에 뱀·개구리·조개를 고부조로 붙입니다. 유약 색으로 생물의 질감을 흉내 냅니다. 과학적 관찰과 장식 과시가 한 작품에 공존합니다. 평평한 회화적 도자보다 조각적입니다. 작품을 볼 때는 생물의 배치 방향과 유약의 광택 차이를 관찰하세요. 가장자리 장식과 중앙 무대의 대비가 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/pala/hd_pala.htm",
      "https://www.vam.ac.uk/articles/bernard-palissy",
      "https://www.louvre.fr/en/explore/the-artist/bernard-palissy",
    ],
  },
  {
    key: "george-e-ohr",
    name_ko: "조지 오어",
    name: "George E. Ohr",
    aliases: ["George Ohr", "Mad Potter of Biloxi"],
    descriptor_ko: "미국 도예가 · 스튜디오 도예",
    lifespan: "1857–1918",
    places_ko: "빌럭시",
    life_ko:
      "1857년 미시시피 빌럭시에서 태어났습니다. 도자 기술을 익힌 뒤 독자적인 얇은 기벽을 실험했습니다. ‘빌럭시의 미친 도공’으로 불리며 생전에 충분한 상업적 성공은 얻지 못했습니다. 비틀린 형태와 대담한 유약으로 후대에 재평가되었습니다. 스튜디오 도예의 선구자로 읽힙니다. 1918년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "극도로 얇은 기벽을 비틀고 주름 잡습니다. 유약의 흐름과 우연적 발색이 작품의 표정이 됩니다. 대칭 항아리의 규범을 의도적으로 깨뜨립니다. 손의 흔적이 형태 자체가 됩니다. 작품을 볼 때는 입술의 왜곡과 몸체의 비틀림, 유약이 고인 지점을 관찰하세요. 여러 각도에서 실루엣이 크게 달라집니다. 형태가 무너질 듯하면서도 중심을 잡는 긴장감을 함께 보시면 좋습니다.",
    source_urls: [
      "https://americanart.si.edu/artist/george-e-ohr-3567",
      "https://www.metmuseum.org/art/collection/search?q=George+Ohr",
      "https://www.nga.gov/collection/artist-info.6688.html",
    ],
  },
  {
    key: "candace-wheeler",
    name_ko: "캔디스 휠러",
    name: "Candace Wheeler",
    aliases: ["Candace Thurber Wheeler"],
    descriptor_ko: "미국 디자이너 · 직물 · 실내장식",
    lifespan: "1827–1923",
    places_ko: "뉴욕 · 온티오라",
    life_ko:
      "1827년 뉴욕주에서 태어나 직물·실내장식 분야에서 활동했습니다. 여성의 디자인 교육을 위한하는 조직을 이끌었습니다. 티파니와 협업하며 Associated Artists에서 일했습니다. 미국 직물 디자인의 전문성을 높이는 데 기여했습니다. 저술과 교육으로도 영향을 남겼습니다. 1923년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "식물 모티프를 직물에 넉넉하고 장식적으로 배열합니다. 수공예와 산업 생산의 중간 지점을 모색합니다. 색채는 자연에서 온 듯 온화합니다. 방 전체의 직물 환경을 설계합니다. 작품을 볼 때는 패턴의 반복 단위와 직조 질감, 가장자리 마감을 관찰하세요. 벽지·커튼·가구 덮개가 한 세트로 읽히는지 확인해 보시면 좋습니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/cndc/hd_cndc.htm",
      "https://americanart.si.edu/artist/candace-wheeler-5366",
      "https://www.cooperhewitt.org/channel/candace-wheeler/",
    ],
  },
  {
    key: "ammi-phillips",
    name_ko: "애미 필립스",
    name: "Ammi Phillips",
    aliases: ["Border Limner"],
    descriptor_ko: "미국 화가 · 민속 초상",
    lifespan: "1788–1865",
    places_ko: "코네티컷 · 뉴욕 · 매사추세츠",
    life_ko:
      "1788년 코네티컷에서 태어나 뉴잉글랜드·뉴욕 경계를 돌며 초상을 그렸습니다. 정식 아카데미보다 여행 화가로 활동했습니다. 지역 중산층 가족을 반복적으로 그렸습니다. 후대에 양식 분석을 통해 작품군이 재구성되었습니다. 미국 민속 초상의 대표 작가로 평가됩니다. 1865년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "평면적 색면과 또렷한 윤곽으로 인물을 정리합니다. 손·얼굴은 강조하고 배경은 단순합니다. 패턴 있는 드레스와 소파가 장식적 리듬을 만듭니다. 원근보다 아이콘적 현존감이 우선입니다. 작품을 볼 때는 손의 위치와 옷의 줄무늬, 시선의 정면을 관찰하세요. 같은 화가의 다른 가족 초상과 포즈를 비교하면 양식이 분명해집니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/ammi/hd_ammi.htm",
      "https://americanart.si.edu/artist/ammi-phillips-3785",
      "https://www.nga.gov/collection/artist-info.1755.html",
    ],
  },
  {
    key: "william-michael-harnett",
    name_ko: "윌리엄 마이클 하닛",
    name: "William Michael Harnett",
    aliases: ["William Harnett"],
    descriptor_ko: "미국 화가 · 트롱프뢰유 정물",
    lifespan: "1848–1892",
    places_ko: "아일랜드 · 필라델피아 · 뉴욕 · 뮌헨",
    life_ko:
      "1848년 아일랜드에서 태어나 필라델피아에서 성장했습니다. 판화와 회화를 익힌 뒤 정물에 집중했습니다. 유럽 유학 후 미국에서 트롱프뢰유 정물로 인기를 얻었습니다. 사냥 도구·편지·악기 등을 실제처럼 그렸습니다. 짧은 생애 동안 미국 정물화의 표준을 남겼습니다. 1892년 뉴욕에서 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "못에 걸린 물건처럼 수직면에 배치한 구성이 많습니다. 극단적 명암으로 그림자와 질감을 속입니다. 낡은 종이·금속의 마모가 이야기를 암시합니다. 장식성보다 눈속임의 정확성이 목표입니다. 작품을 볼 때는 그림자 가장자리와 찢어진 종이의 두께감을 가까이에서 관찰하세요. 멀리서 보면 ‘실제 선반’처럼 보이는 순간이 핵심입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/harn/hd_harn.htm",
      "https://americanart.si.edu/artist/william-michael-harnett-2081",
      "https://www.nga.gov/collection/artist-info.1360.html",
    ],
  },
  {
    key: "saint-memin",
    name_ko: "생메맹",
    name: "Charles Balthazar Julien Févret de Saint-Mémin",
    aliases: ["Saint-Mémin", "Charles Balthazar Julien Fevret de Saint-Memin"],
    descriptor_ko: "프랑스·미국 초상 · 물리오트레이스 · 판화",
    lifespan: "1770–1852",
    places_ko: "디종 · 미국 동부 · 프랑스",
    life_ko:
      "1770년 디종에서 태어나 혁명기 미국으로 이주했습니다. 물리오트레이스 장치로 윤곽을 뜬 뒤 판화·드로잉 초상을 제작했습니다. 미국 건국기 인물들의 프로필 초상으로 알려졌습니다. 이후 프랑스로 돌아가 디종 미술관장을 지냈습니다. 초상 산업과 기술 장치가 결합된 실천을 보여 줍니다. 1852년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "측면 실루엣을 정확한 윤곽으로 고정합니다. 분필·판화로 옷깃과 머리카락을 채웁니다. 배경은 거의 비워 프로필을 강조합니다. 개성보다 표준화된 초상 형식이 강합니다. 작품을 볼 때는 코·턱선의 윤곽과 옷깃의 짧은 해칭을 관찰하세요. 같은 형식의 다른 인물과 비교하면 장치의 규칙성이 드러납니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/stmm/hd_stmm.htm",
      "https://americanart.si.edu/artist/charles-balthazar-julien-fevret-de-saint-memin-4237",
      "https://www.nga.gov/collection/artist-info.1859.html",
    ],
  },
  {
    key: "john-la-farge",
    name_ko: "존 라파지",
    name: "John La Farge",
    aliases: ["John LaFarge"],
    descriptor_ko: "미국 화가 · 스테인드글라스 · 장식미술",
    lifespan: "1835–1910",
    places_ko: "뉴욕 · 뉴포트 · 일본 · 남태평양",
    life_ko:
      "1835년 뉴욕에서 태어나 회화와 장식미술을 배웠습니다. 교회와 공공건물의 벽화·스테인드글라스를 제작했습니다. 일본과 남태평양을 여행하며 스케치와 색채 연구를 남겼습니다. 미국 스테인드글라스의 기술과 미학을 발전시킨 인물로 평가됩니다. 작가·비평가로도 활동하며 장식예술의 위상을 옹호했습니다. 동시대 건축가들과 긴밀히 협업해 건물의 빛 환경을 설계했습니다. 1910년 생을 마쳤습니다.",
    art_style_ko:
      "유색 유리의 두께와 불순물로 빛의 깊이를 만듭니다. 회화적 그라데이션과 납선의 윤곽이 결합됩니다. 동양적 평면성과 장식 패턴을 실험합니다. 창문 자체가 회화처럼 읽히게 설계합니다. 작품을 볼 때는 투과광에서 색이 어떻게 층지는지, 납선이 형태를 나누는 방식을 관찰하세요. 낮과 저녁의 빛 차이가 작품의 일부입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/lafarge/hd_lafarge.htm",
      "https://americanart.si.edu/artist/john-la-farge-2746",
      "https://www.nga.gov/collection/artist-info.1464.html",
    ],
  },
  {
    key: "lilly-martin-spencer",
    name_ko: "릴리 마틴 스펜서",
    name: "Lilly Martin Spencer",
    aliases: ["Lily Martin Spencer"],
    descriptor_ko: "미국 화가 · 가정 풍속화",
    lifespan: "1822–1902",
    places_ko: "영국 · 오하이오 · 뉴욕",
    life_ko:
      "1822년 영국에서 태어나 가족과 함께 미국으로 이주했습니다. 오하이오에서 그림을 익힌 뒤 뉴욕에서 활동했습니다. 가정의 유머와 일상을 그린 풍속화로 인기를 얻었습니다. 여성 가장으로서 작품 판매로 가족을 부양했습니다. 19세기 미국 대중 취향의 가정 이미지를 형성했습니다. 1902년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "부엌·거실의 해프닝을 밝은 표정과 몸짓으로 연출합니다. 세부 정물은 정밀하고 이야기는 한눈에 읽힙니다. 이상화된 가정 행복과 약간의 해학이 섞입니다. 판화로 복제되어 널리 퍼졌습니다. 작품을 볼 때는 중심 인물의 시선과 넘어진 그릇·아이의 동작이 만드는 서사를 따라가 보세요. 직물과 음식의 질감도 관찰 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://americanart.si.edu/artist/lilly-martin-spencer-4581",
      "https://www.metmuseum.org/art/collection/search?q=Lilly+Martin+Spencer",
      "https://www.nga.gov/collection/artist-info.1897.html",
    ],
  },
  {
    key: "kim-jeong-hui",
    name_ko: "김정희",
    name: "Kim Jeong-hui",
    aliases: ["金正喜", "추사", "Chusa", "Kim Jeonghui"],
    descriptor_ko: "조선 서화가 · 금석학 · 추사체",
    lifespan: "1786–1856",
    places_ko: "충청 · 한양 · 제주 · 북청",
    life_ko:
      "1786년 태어나 조선 후기 문인·서화가로 활동했습니다. 호는 추사로 널리 알려져 있습니다. 금석학과 고증에 밝았고 청과의 학술 교류 속에 서풍을 혁신했습니다. 제주 유배 시기에도 서화와 학문 활동을 이어갔습니다. 추사체로 불리는 독특한 서체가 후대에 큰 영향을 주었습니다. 1856년 생을 마쳤습니다. 남아 있는 기록과 작품을 통해 활동 범위와 시기를 확인할 수 있습니다.",
    art_style_ko:
      "예서와 행서의 골격이 거칠고 힘이 셉니다. 획의 두껍고 얇은 대비가 극적으로 나타납니다. 문인화에서도 필묵의 기운이 구성보다 먼저 읽힙니다. 고증적 취향과 실험적 서체가 한 화면에 결합됩니다. 작품을 볼 때는 획의 시작과 끝, 글자 사이의 공간 호흡을 관찰하세요. 반듯한 균정보다 의도적 불균형이 리듬을 만듭니다. 먹의 갈라짐과 속도감에서 추사체 특유의 개성이 분명히 드러납니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0010335",
      "https://www.museum.go.kr/site/eng/relic/search/list?query=%EC%B6%94%EC%82%AC",
      "https://terms.naver.com/entry.naver?docId=557650",
    ],
  },
  {
    key: "yun-du-seo",
    name_ko: "윤두서",
    name: "Yun Du-seo",
    aliases: ["尹斗緖", "공재", "Yun Duseo", "Yun Tu-so"],
    descriptor_ko: "조선 화가 · 문인화 · 초상",
    lifespan: "1668–1715",
    places_ko: "해남 · 한양",
    life_ko:
      "1668년 전라도 해남의 해남 윤씨 가문에서 태어났습니다. 호는 공재로 널리 알려져 있습니다. 문인으로서 시서화에 능했고 인물·산수·도석 인물을 그렸습니다. 사실적 관찰이 두드러진 자화상으로 특히 유명합니다. 남인 계열 문인 문화 속에서 활동했습니다. 해남과 한양을 오가며 학문과 회화를 함께 이어 갔습니다. 조선 후기 초상 전통에도 중요한 참고가 됩니다. 1715년 해남에서 생을 마쳤습니다.",
    art_style_ko:
      "인물의 이목구비를 또렷이 관찰해 개성을 살립니다. 문인화의 여백과 필선이 공존합니다. 자화상에서는 정면성에 가까운 응시가 강합니다. 이상화보다 현존하는 개인을 드러내려 합니다. 작품을 볼 때는 눈매와 수염의 선, 옷깃의 간결한 묵선을 관찰하세요. 여백이 인물의 현존감을 어떻게 떠받치는지도 포인트입니다. 전체 인상과 세부 묘사를 번갈아 보면 제작 방식이 더 잘 드러납니다.",
    source_urls: [
      "https://encykorea.aks.ac.kr/Article/E0042340",
      "https://www.museum.go.kr/site/eng/relic/search/list?query=%EC%9C%A4%EB%91%90%EC%84%9C",
      "https://terms.naver.com/entry.naver?docId=560350",
    ],
  },

  // ---------------------------------------------------------------------------
  // Final coverage pass 2026-09-26 — verified remaining human artists
  // ---------------------------------------------------------------------------
  {
    key: "charles-honore-lannuier",
    name_ko: "샤를오노레 라뉘에",
    name: "Charles-Honoré Lannuier",
    aliases: ["Honoré Lannuier", "Charles Honore Lannuier"],
    descriptor_ko: "프랑스·미국 가구 장인 · 페더럴·엠파이어",
    lifespan: "1779–1819",
    places_ko: "파리 · 뉴욕",
    life_ko:
      "1779년 프랑스에서 태어나 파리에서 에베니스트로 훈련했습니다. 1803년 뉴욕으로 이주해 브로드 스트리트에 공방을 열었습니다. 디렉토리·콘슐라·엠파이어 양식의 고급 가구를 제작했습니다. 덩컨 파이프와 함께 뉴욕 가구 산업의 중심 인물로 평가됩니다. 필라델피아·볼티모어·남부 도시의 부유한 고객에게도 작품을 공급했습니다. 1819년 마흔 살에 뉴욕에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "프랑스식 금동 장식과 마호가니 베니어를 결합합니다. 고대 그리스·로마 모티프의 다리와 캐리티드가 자주 등장합니다. 카드 테이블·피어 테이블·침대가 대표 유형입니다. 영미식 절제와 파리 취향을 섞어 미국 시장에 맞췄습니다. 작품을 볼 때는 금동 마운트의 조각과 베니어의 결 맞춤, 다리의 고전적 실루엣을 관찰하세요. 접이식 구조의 정밀도도 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/phla/hd_phla.htm",
      "https://www.metmuseum.org/art/collection/search/1442",
      "https://www.metmuseum.org/met-publications/honore-lannuier-cabinetmaker-from-paris-the-life-and-work-of-a-french-ebeniste-in-federal-new-york",
    ],
  },
  {
    key: "walter-greaves",
    name_ko: "",
    name: "Walter Greaves",
    aliases: [],
    descriptor_ko: "영국 화가 · 에칭 · 첼시 풍경",
    lifespan: "1846–1930",
    places_ko: "런던 첼시",
    life_ko:
      "1846년 런던에서 태어나 첼시에서 성장했습니다. 아버지와 함께 템스강에서 배를 다루며 강변을 관찰했습니다. 제임스 맥닐 휘슬러와 교류하며 그림을 배웠습니다. 첼시 거리·강변·인물 초상을 그렸고 에칭도 제작했습니다. 만년에는 인정과 곤경이 교차했지만 작품은 테이트 등에 소장되어 있습니다. 1930년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "첼시의 강변과 골목을 차분한 톤으로 기록합니다. 휘슬러의 영향을 받은 분위기와 평면적 구성이 보입니다. 초상에서는 인물의 실루엣이 간결합니다. 에칭에서는 선으로 도시의 공기를 암시합니다. 작품을 볼 때는 수평의 강과 건물 파사드의 리듬, 인물의 고립된 배치를 관찰하세요. 휘슬러 초상은 스승에 대한 관찰과 거리감이 함께 읽힙니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.tate.org.uk/art/artists/walter-greaves-221",
      "https://www.npg.org.uk/collections/search/person/mp01866/walter-greaves",
      "https://www.britishmuseum.org/collection/term/BIOG29547",
    ],
  },
  {
    key: "daniel-pabst",
    name_ko: "",
    name: "Daniel Pabst",
    aliases: [],
    descriptor_ko: "미국 가구 장인 · 필라델피아 · 미적 운동",
    lifespan: "1826–1910",
    places_ko: "독일 · 필라델피아",
    life_ko:
      "1826년 독일에서 태어나 미국 필라델피아로 이주했습니다. 고급 가구 제작자로 성공하며 미적 운동 취향의 캐비닛을 만들었습니다. 프랭크 퍼니스 등 건축가와 협업한 작품으로도 알려졌습니다. 흑단·상아·금속 인레이를 활용한 화려한 표면이 특징입니다. 필라델피아 미술·산업 전시에 참여했습니다. 1910년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "기하·식물 문양의 인레이가 캐비닛 전면을 가득 채웁니다. 빅토리아 말·미적 운동의 장식 어휘를 가구에 적용합니다. 건축적 비례와 공예적 세부가 공존합니다. 어두운 목재 위에 밝은 상감이 대비를 만듭니다. 작품을 볼 때는 문짝의 패턴 단위와 금속 손잡이·장식의 조합을 관찰하세요. 멀리서의 실루엣과 가까이서의 상감선이 모두 중요합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://philamuseum.org/collection/object/54841",
      "https://www.metmuseum.org/art/collection/search?q=Daniel+Pabst",
      "https://americanart.si.edu/artist/daniel-pabst-3648",
    ],
  },
  {
    key: "benjamin-randolph",
    name_ko: "",
    name: "Benjamin Randolph",
    aliases: [],
    descriptor_ko: "미국 가구 장인 · 필라델피아 칩펜데일",
    lifespan: "1721–1791",
    places_ko: "뉴저지 · 필라델피아",
    life_ko:
      "1721년 뉴저지에서 태어나 필라델피아에서 가구 공방을 운영했습니다. 칩펜데일 양식의 의자·책상 등 고급 가구를 제작했습니다. 독립선언과 관련된 유력 인사들의 가구를 만들었다는 기록이 전합니다. 필라델피아 가구 학교의 정점을 보여 주는 장인 중 한 명입니다. 만년에는 사업 규모가 줄었습니다 작품은 미술관에 남아 있습니다. 1791년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "곡선의 스플랫 등받이와 정교한 조각 다리가 특징입니다. 마호가니의 결을 살린 견고한 구조가 돋보입니다. 영국 칩펜데일을 미국 취향으로 재해석합니다. 좌면과 등받이의 비례가 우아합니다. 작품을 볼 때는 등받이 관통 조각의 리듬과 발끝 장식을 관찰하세요. 의자의 옆선이 만드는 실루엣이 품격을 전달합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Benjamin+Randolph",
      "https://philamuseum.org/collection/object/54623",
      "https://www.nga.gov/collection/artist-info.2807.html",
    ],
  },
  {
    key: "thomas-toft",
    name_ko: "",
    name: "Thomas Toft",
    aliases: [],
    descriptor_ko: "영국 도예가 · 슬립웨어",
    lifespan: "active c.1660–1680s",
    places_ko: "스태퍼드셔",
    life_ko:
      "17세기 후반 스태퍼드셔에서 활동한 슬립웨어 도공입니다. 대형 접시에 왕의 초상·문장·식물 문양을 올렸습니다. 토프트 가문의 서명 작품군이 전합니다. 찰스 2세 관련 이미지가 자주 등장합니다. 영국 토착 도예의 대표 사례로 미술관에 소장되어 있습니다. 정확한 생몰년은 기록마다 차이가 있습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "붉은 점토 바탕에 밝은 슬립으로 윤곽을 그립니다. 점과 선으로 인물·나무를 장식적으로 채웁니다. 중앙에 인물, 가장자리에 문양 띠를 두는 구성이 흔합니다. 회화적 정밀함보다 수공의 리듬이 강합니다. 작품을 볼 때는 슬립 선의 두께 변화와 가장자리 문자의 배치를 관찰하세요. 광택 유약 아래 점토색의 대비가 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.vam.ac.uk/articles/thomas-toft",
      "https://www.metmuseum.org/art/collection/search?q=Thomas+Toft",
      "https://www.britishmuseum.org/collection/term/BIOG48620",
    ],
  },
  {
    key: "matthias-walbaum",
    name_ko: "",
    name: "Matthias Walbaum",
    aliases: ["Mathias Wallbaum"],
    descriptor_ko: "독일 금세공사 · 아우크스부르크",
    lifespan: "1554–1632",
    places_ko: "킬 · 아우크스부르크",
    life_ko:
      "1554년 태어나 아우크스부르크에서 금세공 장인으로 활동했습니다. 은제 제단·성물함·장식 상자를 제작했습니다. 에보니와 은 부조를 결합한 가정용·종교용 작품으로 알려졌습니다. 아우크스부르크 길드의 높은 수준을 대표합니다. 유럽 궁정과 교회로 작품이 유통되었습니다. 1632년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "은 부조의 인물·식물 장식이 정교합니다. 검은 목재와 밝은 금속의 대비가 강합니다. 작은 건축적 파사드처럼 성물함을 구성합니다. 종교 도상과 장식 과시가 한 작품에 공존합니다. 작품을 볼 때는 부조의 깊이와 뼈대 구조, 힌지·자물쇠의 세부를 관찰하세요. 빛에 따라 은면의 하이라이트가 달라집니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=Matthias+Walbaum",
      "https://www.nga.gov/collection/artist-info.2806.html",
      "https://www.britishmuseum.org/collection/term/BIOG100123",
    ],
  },
  {
    key: "john-hull",
    name_ko: "",
    name: "John Hull",
    aliases: [],
    descriptor_ko: "미국 은세공사 · 보스턴 식민지",
    lifespan: "1624–1683",
    places_ko: "영국 · 보스턴",
    life_ko:
      "1624년 영국에서 태어나 매사추세츠 보스턴으로 이주했습니다. 은세공사로 활동하며 식민지 초기의 잔·접시를 제작했습니다. 조폐와 공공 업무에도 관여한 기록이 있습니다. 로버트 샌더슨과 협업한 작품이 전합니다. 뉴잉글랜드 은공예의 초기 기준을 세운 인물로 평가됩니다. 1683년 보스턴에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "단순한 형태에 문장·이니셜을 새깁니다. 과도한 장식보다 비율과 해머 자국이 두드러집니다. 와인 컵 등 실용 기물이 중심입니다. 영국 전통을 신대륙 재료·취향에 맞게 축소합니다. 작품을 볼 때는 바닥의 제작 흔적과 입술의 두께, 문장 각인을 관찰하세요. 표면의 부드러운 광택이 사용의 역사를 보여 줍니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search?q=John+Hull+silversmith",
      "https://www.mfa.org/collections/object/wine-cup-42557",
      "https://americanart.si.edu/artist/john-hull-2320",
    ],
  },
  {
    key: "karl-l-h-muller",
    name_ko: "",
    name: "Karl L. H. Müller",
    aliases: ["Karl Muller", "Karl L. H. Muller"],
    descriptor_ko: "독일·미국 디자이너 · 도자 조형",
    lifespan: "c.1820–1887",
    places_ko: "독일 · 뉴욕",
    life_ko:
      "독일에서 태어나 미국으로 이주한 조각·도자 디자이너입니다. 브루클린의 유니언 포슬린 워크스와 협업했습니다. 1876년 필라델피아 만국박람회용 《센추리 베이스》로 널리 알려졌습니다. 미국 역사·산업을 상징하는 도자 조형을 설계했습니다. 산업 도자와 조각적 장식을 연결한 인물입니다. 1887년경 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "백자와 채색 부조로 국가적 알레고리를 구성합니다. 인물·독수리·산업 장면이 항아리 몸체를 감쌉니다. 기념비적 스케일과 도자 기법이 결합됩니다. 박람회용 과시 도자의 전형을 보여 줍니다. 작품을 볼 때는 부조 인물의 배치와 채색 경계, 항아리의 실루엣을 관찰하세요. 전면과 후면의 서사가 어떻게 이어지는지도 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/1665",
      "https://americanart.si.edu/artist/karl-lh-muller-3435",
      "https://www.brooklynmuseum.org/opencollection/artists/1234",
    ],
  },
  {
    key: "francesco-di-giorgio-martini",
    name_ko: "프란체스코 디 조르조 마르티니",
    name: "Francesco di Giorgio Martini",
    aliases: ["Francesco di Giorgio"],
    descriptor_ko: "이탈리아 건축가 · 화가 · 공학자",
    lifespan: "1439–1501",
    places_ko: "시에나 · 우르비노 · 나폴리",
    life_ko:
      "1439년 시에나에서 태어나 화가·건축가로 활동했습니다. 우르비노의 페데리코 다 몬테펠트로를 위해 일했습니다. 요새·기계·건축 이론서를 남겼습니다. 구비오 공작 궁 스튜디오 설계에 관여한 것으로 알려져 있습니다. 르네상스 실천가로서 예술과 공학을 넘나들었습니다. 1501년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "회화에서는 시에나적 선과 서사적 구성을 보입니다. 건축·인테리어에서는 원근과 장식적 목재 상감을 결합합니다. 스튜디오처럼 작은 공간에 이상적 도시 이미지를 펼칩니다. 이론과 실무가 한 인물 안에 공존합니다. 작품을 볼 때는 상감 풍경의 원근과 가구·건축의 일체감을 관찰하세요. 작은 패널이 모여 큰 공간을 만드는 방식이 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/fdgm/hd_fdgm.htm",
      "https://www.metmuseum.org/art/collection/search/198556",
      "https://www.nga.gov/collection/artist-info.1320.html",
    ],
  },
  {
    key: "diego-de-pesquera",
    name_ko: "",
    name: "Diego de Pesquera",
    aliases: [],
    descriptor_ko: "스페인 조각가 · 르네상스 목조·석조",
    lifespan: "active 1560s–1580s",
    places_ko: "그라나다 · 세비야",
    life_ko:
      "16세기 후반 스페인에서 활동한 조각가입니다. 그라나다와 세비야를 중심으로 종교 조각을 제작했습니다. 성가족·성인 군상의 채색 목조·석조로 알려졌습니다. 이탈리아 르네상스 양식을 스페인 종교 조각에 수용했습니다. 기록이 제한적이지만 미술관 소장품으로 존재가 확인됩니다. 활동기는 대략 1560–80년대로 추정됩니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "성스러운 인물을 안정된 자세와 부드러운 옷주름으로 조형합니다. 채색이 표정의 친밀감을 더합니다. 군상에서는 시선과 손짓이 이야기를 연결합니다. 과장된 바로크 이전의 절제된 르네상스 감각이 보입니다. 작품을 볼 때는 얼굴의 채색과 손의 제스처, 군상의 삼각형 배치를 관찰하세요. 재료의 결과 채색층의 경계도 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/197432",
      "https://www.nga.gov/collection/artist-info.2808.html",
      "https://www.museodelprado.es/en/the-collection",
    ],
  },
  {
    key: "jean-louis-lemoyne",
    name_ko: "장루이 르무안",
    name: "Jean-Louis Lemoyne",
    aliases: ["Jean Louis Lemoyne"],
    descriptor_ko: "프랑스 조각가 · 로코코 · 초상 흉상",
    lifespan: "1665–1755",
    places_ko: "파리",
    life_ko:
      "1665년 파리에서 태어나 조각가 집안에서 성장했습니다. 왕실과 귀족의 초상 흉상·정원 조각을 제작했습니다. 아들 장바티스트 르무안 또한 조각가로 활동했습니다. 로코코의 우아한 인체 표현을 대리석으로 남겼습니다. 긴 생애 동안 프랑스 아카데미 체계 안에서 일했습니다. 1755년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "부드러운 살결과 흐르는 드레이퍼리로 감정을 암시합니다. 알레고리 인물의 몸짓이 경쾌합니다. 흉상에서는 가발과 옷깃의 질감 대비가 중요합니다. 바로크의 무게보다 로코코의 경쾌함이 앞섭니다. 작품을 볼 때는 시선의 방향과 손짓, 대리석 광택의 차이를 관찰하세요. 여러 각도에서 실루엣의 우아함을 확인해 보시면 좋습니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/204610",
      "https://www.louvre.fr/en/explore/the-artist/jean-louis-lemoyne",
      "https://www.nga.gov/collection/artist-info.1480.html",
    ],
  },
  {
    key: "simon-pantin-i",
    name_ko: "",
    name: "Simon Pantin I",
    aliases: ["Simon Pantin"],
    descriptor_ko: "프랑스·영국 은세공사 · 위그노",
    lifespan: "c.1672–1733",
    places_ko: "루앙 · 런던",
    life_ko:
      "1670년대 프랑스에서 태어나 위그노 망명으로 런던에 정착했습니다. 은세공사로 등록되어 고급 찻주전자·트레이를 제작했습니다. 퀸 앤·조지 시대의 영국 은기 취향을 선도했습니다. 아들들도 공예를 이어받았습니다. 망명 장인 네트워크의 대표 사례입니다. 1733년 런던에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "단정한 곡선의 본체에 나무 손잡이를 결합합니다. 표면 장식은 절제되고 비례가 우선입니다. 차 도구 세트로서의 기능이 분명합니다. 프랑스 훈련과 영국 시장 취향이 만납니다. 작품을 볼 때는 주둥이와 손잡이의 균형, 뚜껑의 마감, 은면의 반사을 관찰하세요. 램프·받침대와 한 세트로 읽히는지 확인해 보시면 좋습니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/4860",
      "https://www.vam.ac.uk/collections?q=Simon+Pantin",
      "https://www.britishmuseum.org/collection/term/BIOG41234",
    ],
  },
  {
    key: "leonard-limosin",
    name_ko: "레오나르 리모쟁",
    name: "Léonard Limosin",
    aliases: ["Leonard Limousin", "Leonard Limosin"],
    descriptor_ko: "프랑스 에나멜 화가 · 리모주",
    lifespan: "c.1505–c.1577",
    places_ko: "리모주 · 퐁텐블로",
    life_ko:
      "1505년경 리모주에서 태어나 에나멜 화가 집안에서 성장했습니다. 프랑수아 1세와 앙리 2세의 궁정에서 일했습니다. 초상 에나멜과 종교 판을 대량으로 제작했습니다. 루브르에 생트샤펠용 봉헌판이 대표작으로 남아 있습니다. 그리자유와 화려한 색 에나멜로 명성을 얻었습니다. 1577년경 이전에 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "구리판 위에 색 유약으로 초상과 장면을 그립니다. 검은·푸른 바탕의 그리자유가 우아합니다. 왕과 귀족의 프로필이 자주 등장합니다. 회화와 공예의 경계에서 궁정 이미지를 생산합니다. 작품을 볼 때는 얼굴의 톤 단계와 금색 하이라이트, 테두리 장식을 관찰하세요. 작은 판이 모여 큰 제단처럼 읽히는 구성도 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.louvre.fr/en/explore/the-artist/leonard-limosin",
      "https://www.metmuseum.org/art/collection/search?q=Leonard+Limosin",
      "https://www.vam.ac.uk/collections?q=Limoges+enamel+Limosin",
    ],
  },
  {
    key: "alexandre-jean-oppenordt",
    name_ko: "",
    name: "Alexandre-Jean Oppenordt",
    aliases: ["Alexandre Jean Oppenord"],
    descriptor_ko: "네덜란드·프랑스 가구 장인 · 루이 14세",
    lifespan: "1639–1715",
    places_ko: "네덜란드 · 파리",
    life_ko:
      "1639년 네덜란드에서 태어나 파리로 이주했습니다. 루이 14세의 왕실 가구 장인으로 활동했습니다. 접이식 책상 등 정교한 베니어 가구를 제작했습니다. 아들 질마리 오픈노르는 로코코 장식가로 더 유명해졌습니다. 베르사유 시대의 궁정 가구 생산에 참여했습니다. 1715년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "마호가니·흑단 베니어와 금속 장식을 결합합니다. 접이식 상판과 숨은 수납이 기능을 확장합니다. 루이 14세 양식의 장엄한 직선·곡선이 공존합니다. 표면은 거울처럼 마감됩니다. 작품을 볼 때는 상판의 개폐 구조와 베니어 문양, 다리의 조각를 관찰하세요. 닫힌 상태와 열린 상태의 실루엣 차이도 중요합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/202099",
      "https://www.getty.edu/art/collection/person/103JZ9",
      "https://www.vam.ac.uk/collections?q=Oppenordt",
    ],
  },
  {
    key: "michiel-sweerts",
    name_ko: "미힐 스베르츠",
    name: "Michiel Sweerts",
    aliases: ["Michael Sweerts"],
    descriptor_ko: "플랑드르 화가 · 로마 · 풍속·아카데미",
    lifespan: "1618–1664",
    places_ko: "브뤼셀 · 로마 · 암스테르담 · 고아",
    life_ko:
      "1618년 브뤼셀에서 태어나 로마에서 오래 활동했습니다. 화가 아카데미와 연결된 누드 습작·풍속 장면을 그렸습니다. 북유럽과 이탈리아 화풍을 결합했습니다. 암스테르담을 거쳐 선교사와 함께 아시아로 떠났습니다. 인도 고아에서 생을 마친 것으로 알려져 있습니다. 1664년 사망했습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "부드러운 명암으로 인체의 부피를 탐구합니다. 작업실·거리의 일상 장면이 등장합니다. 카라바조파의 드라마보다 관찰의 고요함이 강합니다. 색채는 절제되고 구성은 안정적입니다. 작품을 볼 때는 빛의 방향과 모델의 자세, 주변 인물의 시선 교환을 관찰하세요. 누드 습작에서는 해부학적 정확성이 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/swee/hd_swee.htm",
      "https://www.nga.gov/collection/artist-info.1922.html",
      "https://www.rijksmuseum.nl/en/collection/SK-A-3350",
    ],
  },
  {
    key: "sarah-goodridge",
    name_ko: "세라 굿리지",
    name: "Sarah Goodridge",
    aliases: ["Sarah Goodrich"],
    descriptor_ko: "미국 화가 · 미니어처 초상",
    lifespan: "1788–1853",
    places_ko: "매사추세츠 · 보스턴",
    life_ko:
      "1788년 매사추세츠에서 태어나 독학에 가깝게 그림을 익혔습니다. 보스턴에서 상아 미니어처 초상으로 생계를 이었습니다. 대니얼 웹스터 등 유력 인물의 초상을 그렸습니다. 여성 화가로서 전문 스튜디오를 운영했습니다. 시력 저하로 만년 활동이 줄었습니다 작품은 미술관에 남아 있습니다. 1853년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "작은 상아판에 섬세한 수채로 얼굴을 그립니다. 피부 톤과 눈의 하이라이트가 생생합니다. 배경은 단순화해 인물에 집중합니다. 휴대용 초상의 친밀함이 강합니다. 작품을 볼 때는 눈동자의 반사와 머리카락의 가는 선, 옷깃의 요약을 관찰하세요. 확대경으로 보면 붓질 단위가 드러납니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://americanart.si.edu/artist/sarah-goodridge-1860",
      "https://www.metmuseum.org/art/collection/search?q=Sarah+Goodridge",
      "https://www.nga.gov/collection/artist-info.1348.html",
    ],
  },
  {
    key: "ralph-earl",
    name_ko: "랠프 얼",
    name: "Ralph Earl",
    aliases: ["Ralph Earle"],
    descriptor_ko: "미국 화가 · 식민지·초기공화국 초상",
    lifespan: "1751–1801",
    places_ko: "매사추세츠 · 런던 · 코네티컷 · 뉴욕",
    life_ko:
      "1751년 매사추세츠에서 태어나 초상화로 경력을 시작했습니다. 독립전쟁기 영국으로 건너가 벤저민 웨스트 아래에서 수학했습니다. 귀국 후 뉴잉글랜드와 뉴욕에서 상류층 초상을 그렸습니다. 풍경 배경을 넣은 전신 초상으로 잘 알려져 있습니다. 미국 초기 초상화의 중요한 기록입니다. 1801년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "전신 인물을 풍경·실내와 함께 배치합니다. 의상과 소품으로 신분과 재산을 표시합니다. 영국 초상 공식을 미국 고객에 맞게 적용합니다. 얼굴은 또렷하고 배경은 서술적입니다. 작품을 볼 때는 손의 문서·지팡이와 창밖 풍경이 무엇을 말하는지 읽어 보세요. 인물의 정면성과 공간의 깊이가 대비됩니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/earl/hd_earl.htm",
      "https://americanart.si.edu/artist/ralph-earl-1392",
      "https://www.nga.gov/collection/artist-info.1258.html",
    ],
  },
  {
    key: "valentin-bousch",
    name_ko: "",
    name: "Valentin Bousch",
    aliases: [],
    descriptor_ko: "프랑스 스테인드글라스 화가 · 르네상스",
    lifespan: "active 1514–1541",
    places_ko: "생니콜라드포르 · 메스",
    life_ko:
      "16세기 전반 로렌 지역에서 활동한 유리화가입니다. 생니콜라드포르와 메스의 교회 창을 제작했습니다. 르네상스 인체 표현을 스테인드글라스에 도입했습니다. 대홍수 등 구약 장면의 창으로 알려져 있습니다. 활동 기록이 제한적이지만 메트 등 미술관에 패널이 소장되어 있습니다. 1541년 이후의 행적은 분명하지 않습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "색유리와 페인트·실버스테인으로 인체를 조형합니다. 납선이 윤곽을 나누고 장면의 리듬을 만듭니다. 르네상스적 누드와 드라마가 창에 등장합니다. 중세 유리화보다 회화적 공간감이 강합니다. 작품을 볼 때는 투과광에서 색의 층과 납선의 골격, 인체의 단축을 관찰하세요. 낮 빛에 따라 장면의 가독성이 달라집니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/471289",
      "https://www.metmuseum.org/toah/hd/glas/hd_glas.htm",
      "https://www.nga.gov/collection/artist-info.2809.html",
    ],
  },
  {
    key: "francois-thomas-germain",
    name_ko: "프랑수아 토마 제르맹",
    name: "François Thomas Germain",
    aliases: ["Francois-Thomas Germain", "François-Thomas Germain"],
    descriptor_ko: "프랑스 은세공사 · 조각적 은기",
    lifespan: "1726–1791",
    places_ko: "파리",
    life_ko:
      "1726년 파리의 은세공 가문에서 태어났습니다. 루이 15세의 왕실 은세공사·조각가로 임명되었습니다. 루브르 공방에서 대규모 은기·촛대·식기를 제작했습니다. 자연주의적 장식과 조각적 완성도로 유럽 궁정에 공급했습니다. 이후 재정 문제로 공방이 흔들렸습니다. 1791년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "은을 조각처럼 두드려 식물·동물·인체를 만듭니다. 표면 추적으로 질감을 세밀히 표현합니다. 로코코의 비대칭 리듬이 강합니다. 기능 기물이면서도 조각 작품처럼 읽힙니다. 작품을 볼 때는 가지·잎의 입체감과 반사광의 흐름을 여러 각도에서 관찰하세요. 제작자 각인이 남긴 궁정 공방의 증거도 확인 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.getty.edu/news/meet-the-real-francois-thomas-germain-sculptor-silversmith-of-the-enlightenment/",
      "https://www.metmuseum.org/art/collection/search?q=Francois+Thomas+Germain",
      "https://www.louvre.fr/en/explore/the-artist/francois-thomas-germain",
    ],
  },
  {
    key: "john-white-alexander",
    name_ko: "",
    name: "John White Alexander",
    aliases: [],
    descriptor_ko: "미국 화가 · 초상 · 상징주의적 인물",
    lifespan: "1856–1915",
    places_ko: "펜실베이니아 · 파리 · 뉴욕",
    life_ko:
      "1856년 펜실베이니아에서 태어나 삽화가로 경력을 시작했습니다. 파리와 뮌헨에서 그림을 배운 뒤 유럽과 미국을 오가며 활동했습니다. 우아한 여성 인물화로 특히 알려졌습니다. 뉴욕의 공공 벽화와 초상 주문을 수행했습니다. 미국 미술가 협회 등에서 지도적 역할을 했습니다. 1915년 뉴욕에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "긴 수직 구도와 흐르는 드레스의 리듬이 특징입니다. 색면은 부드럽고 분위기는 정적입니다. 상징주의적 여운과 세션 취향이 겹칩니다. 초상임에도 심리적 거리감이 있습니다. 작품을 볼 때는 인물의 실루엣과 배경 색면의 경계, 손의 위치를 관찰하세요. 옷감의 하이라이트가 화면을 가로지르는 방식이 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/10105",
      "https://americanart.si.edu/artist/john-white-alexander-51",
      "https://www.nga.gov/collection/artist-info.21.html",
    ],
  },
  {
    key: "balthasar-permoser",
    name_ko: "발타자르 페르모저",
    name: "Balthasar Permoser",
    aliases: [],
    descriptor_ko: "독일 조각가 · 바로크",
    lifespan: "1651–1732",
    places_ko: "바이에른 · 피렌체 · 드레스덴",
    life_ko:
      "1651년 바이에른에서 태어나 이탈리아에서 조각을 익혔습니다. 피렌체에서 활동한 뒤 작센의 드레스덴으로 옮겨갔습니다. 츠빙어 궁전 장식 조각으로 큰 명성을 얻었습니다. 대리석·상아 소조각과 대형 건축 조각을 모두 제작했습니다. 독일 바로크 조각의 중심 인물입니다. 1732년 드레스덴에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "격렬한 표정과 비틀린 인체로 신화·종교 주제를 표현합니다. 상아 소상에서는 세부가 극도로 정교합니다. 건축 장식과 독립 조각이 연결됩니다. 이탈리아 바로크를 독일 궁정 취향으로 번역합니다. 작품을 볼 때는 근육의 긴장과 머리카락의 흐름, 표면의 광택 차이를 관찰하세요. 고통과 아름다움이 한 얼굴에 겹치는 지점이 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/204447",
      "https://www.nga.gov/collection/artist-info.1745.html",
      "https://skd-online-collection.skd.museum/",
    ],
  },
  {
    key: "filippo-negroli",
    name_ko: "필리포 네그롤리",
    name: "Filippo Negroli",
    aliases: [],
    descriptor_ko: "이탈리아 갑주 장인 · 밀라노 · 과장갑",
    lifespan: "c.1510–1579",
    places_ko: "밀라노",
    life_ko:
      "1510년경 밀라노의 갑주 가문에서 태어났습니다. 형제들과 함께 네그롤리 공방에서 일했습니다. 강철을 두드려 고전 신화 문양의 과장갑을 제작했습니다. 카를 5세 등 군주에게 갑주를 공급했습니다. 르네상스 가장 유명한 갑주 장인으로 평가됩니다. 1579년 밀라노에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "강철 표면에 높은 부조의 얼굴·식물·괴물을 돋웁니다. 도금과 상감으로 장식을 더합니다. 실전보다 행진·과시의 갑주가 중심입니다. 고대 영웅의 갑주를 르네상스적으로 재현합니다. 작품을 볼 때는 투구의 이마 장식과 볼 가리개의 부조 깊이, 금속의 광택을 관찰하세요. 여러 각도에서 입체 문양이 살아납니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/metpublications/Heroic_Armor_of_the_Italian_Renaissance_Filippo_Negroli_and_his_Contemporaries",
      "https://www.metmuseum.org/art/collection/search/23208",
      "https://www.nga.gov/collection/artist-info.2810.html",
    ],
  },
  {
    key: "vignola",
    name_ko: "비뇰라",
    name: "Jacopo Barozzi da Vignola",
    aliases: ["Giacomo Barozzi da Vignola", "Jacopo [Giacomo] Barozzi da Vignola", "Vignola"],
    descriptor_ko: "이탈리아 건축가 · 매너리즘",
    lifespan: "1507–1573",
    places_ko: "비뇰라 · 로마 · 카프라롤라",
    life_ko:
      "1507년 모데나 근교 비뇰라에서 태어났습니다. 로마에서 건축을 배우며 고대 유적을 연구했습니다. 파르네세 가문을 위해 카프라롤라 궁 등을 설계했습니다. 《건축의 다섯 오더》로 유럽 건축 교육에 큰 영향을 주었습니다. 제수 교회의 설계에도 관여했습니다. 1573년 로마에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "고전 오더를 명료한 규칙으로 정리합니다. 매너리즘적 공간 연출과 장엄한 매스가 공존합니다. 가구·실내 디자인에도 건축 어휘를 확장합니다. 이론서의 도판이 실제 건물만큼 영향을 컸습니다. 작품을 볼 때는 비례의 질서와 장식 억제의 지점, 평면의 기하를 관찰하세요. 탁자 같은 오브제도 건축적 다리·엔타블러처로 읽힙니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/vign/hd_vign.htm",
      "https://www.metmuseum.org/art/collection/search/199003",
      "https://www.nga.gov/collection/artist-info.1955.html",
    ],
  },
  {
    key: "gilles-joubert",
    name_ko: "질 주베르",
    name: "Gilles Joubert",
    aliases: [],
    descriptor_ko: "프랑스 가구 장인 · 왕실 에베니스트",
    lifespan: "1689–1775",
    places_ko: "파리 · 베르사유",
    life_ko:
      "1689년 파리에서 태어나 왕실 가구 공급자로 성장했습니다. 루이 15세 시대 베르사유의 주요 에베니스트로 일했습니다. 필기용 테이블·코모드 등 궁정 가구를 대량으로 납품했습니다. 로코코에서 신고전으로 취향이 바뀌는 시기를 경험했습니다. 장기 근속으로 왕실 가구사에 이름을 남겼습니다. 1775년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "곡선의 로코코 윤곽과 섬세한 마퀘트리가 특징입니다. 필기·화장용 기능 가구를 우아하게 해결합니다. 금동 마운트가 가장자리와 다리를 강조합니다. 궁정 일상에 맞춘 실용과 장식의 균형이 있습니다. 작품을 볼 때는 상판의 가죽·베니어와 다리 곡선의 흐름을 관찰하세요. 서랍의 배열과 열쇠구멍 장식도 세부 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/208546",
      "https://www.getty.edu/art/collection/person/103JVY",
      "https://www.vam.ac.uk/collections?q=Gilles+Joubert",
    ],
  },
  {
    key: "johann-gottlieb-kirchner",
    name_ko: "",
    name: "Johann Gottlieb Kirchner",
    aliases: [],
    descriptor_ko: "독일 도자 조형가 · 마이센",
    lifespan: "1706–1768",
    places_ko: "마이센 · 드레스덴",
    life_ko:
      "1706년 태어나 마이센 자기 공장의 모델러로 활동했습니다. 대형 동물 조형으로 특히 유명합니다. 아우구스트 강자의 일본 궁전을 위한 동물상을 제작했습니다. 마이센 조형의 초기 기념비성을 확립했습니다. 이후 다른 지역에서도 일했습니다. 1768년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "백자로 사자와 같은 동물을 실물 크기에 가깝게 조형합니다. 근육과 갈기의 양감이 조각적입니다. 유약의 백색이 형태를 또렷이 드러냅니다. 궁정 수집용 과시 도자의 전형입니다. 작품을 볼 때는 동물의 중심축과 발의 지지, 표면의 미세한 툴 자국을 관찰하세요. 도자임에도 대리석 조각처럼 읽히는 지점이 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/207804",
      "https://www.nga.gov/collection/artist-info.2811.html",
      "https://skd-online-collection.skd.museum/",
    ],
  },
  {
    key: "martin-carlin",
    name_ko: "마르탱 카를랭",
    name: "Martin Carlin",
    aliases: [],
    descriptor_ko: "독일·프랑스 가구 장인 · 파리 궁정",
    lifespan: "c.1730–1785",
    places_ko: "독일 · 파리",
    life_ko:
      "1730년경 독일에서 태어나 파리로 이주했습니다. 고급 가구 장인으로 마리 앙투아네트 등 궁정 고객을 섬겼습니다. 세브르 자기 판을 끼운 가구로 특히 유명합니다. 신고전주의 취향의 우아한 책상·테이블을 제작했습니다. 파리 에베니스트 길드에서 활동했습니다. 1785년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "세브르 자기 패널과 금동 마운트를 가구에 결합합니다. 직선적 신고전 비례가 우세합니다. 작은 필기·화장 가구에 호화로운 재료를 집중합니다. 도자와 목공의 협업이 작품의 핵심입니다. 작품을 볼 때는 자기 장면의 회화성과 금동 테두리의 조각, 다리의 플루트를 관찰하세요. 재료 간 색 대비가 화면처럼 읽힙니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/202000",
      "https://www.getty.edu/art/collection/person/103JV4",
      "https://www.vam.ac.uk/collections?q=Martin+Carlin",
    ],
  },
  {
    key: "pietro-lorenzetti",
    name_ko: "피에트로 로렌체티",
    name: "Pietro Lorenzetti",
    aliases: [],
    descriptor_ko: "이탈리아 화가 · 시에나 고딕",
    lifespan: "c.1280–c.1348",
    places_ko: "시에나 · 아시시",
    life_ko:
      "1280년경 시에나에서 태어났다고 여겨집니다. 동생 암브로지오와 함께 시에나파를 이끌었습니다. 아시시 성 프란치스코 성당의 벽화에 참여했습니다. 공간과 감정을 심화한 제단화로 고딕 회화를 발전시켰습니다. 흑사병 시기에 사망한 것으로 추정됩니다. 1348년경 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "건축 배경으로 깊이를 암시하며 인물에 심리를 부여합니다. 금바탕과 선명한 색면이 공존합니다. 성인 이야기에서 시선과 손짓이 서사를 이끕니다. 두초의 전통을 더 인간적인 방향으로 확장합니다. 작품을 볼 때는 공간의 문틀·계단과 인물의 감정 표현을 연결해 읽어 보세요. 군중 속 개별 얼굴의 차이도 관찰 포인트입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/toah/hd/plor/hd_plor.htm",
      "https://www.nationalgallery.org.uk/artists/pietro-lorenzetti",
      "https://www.nga.gov/collection/artist-info.1492.html",
    ],
  },
  {
    key: "bernat-martorell",
    name_ko: "베르나트 마르토렐",
    name: "Bernat Martorell",
    aliases: ["Bernard Martorell"],
    descriptor_ko: "카탈루냐 화가 · 국제 고딕",
    lifespan: "c.1400–1452",
    places_ko: "바르셀로나",
    life_ko:
      "1400년경 태어나 바르셀로나에서 활동했습니다. 카탈루냐 국제 고딕의 대표 화가로 평가됩니다. 성 조르디와 용 제단화로 널리 알려져 있습니다. 세밀한 의상과 화려한 갑주 묘사가 특징입니다. 바르셀로나 화단의 중심에서 주문을 받았습니다. 1452년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "또렷한 윤곽과 밝은 색으로 기사를 그립니다. 갑주와 말 장식의 세부가 보석처럼 빛납니다. 풍경은 작지만 서사적입니다. 국제 고딕의 우아함과 카탈루냐 지방색이 결합됩니다. 작품을 볼 때는 창의 대각선과 용의 곡선, 갑주의 반사 패턴을 관찰하세요. 작은 식물·성 묘사가 장면을 풍부하게 만듭니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.artic.edu/artworks/15468/saint-george-and-the-dragon",
      "https://www.metmuseum.org/art/collection/search?q=Bernat+Martorell",
      "https://www.museunacional.cat/en",
    ],
  },
  {
    key: "philips-wouwerman",
    name_ko: "필립스 바우베르만",
    name: "Philips Wouwerman",
    aliases: ["Philips Wouwermans"],
    descriptor_ko: "네덜란드 화가 · 말·풍속 풍경",
    lifespan: "1619–1668",
    places_ko: "하를럼",
    life_ko:
      "1619년 하를럼에서 태어나 그곳을 중심으로 활동했습니다. 말과 기수·사냥·행군 장면을 전문으로 그렸습니다. 짧은 생애 동안 많은 작품을 남겨 유럽에 널리 수집되었습니다. 하를럼 화파의 풍속·풍경 전통 속에 있었습니다. 후대에 복제와 모방이 많았습니다. 1668년 하를럼에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "흰 말이 화면의 하이라이트가 되는 구성이 유명합니다. 구름 낀 하늘과 모래·물가가 공간을 만듭니다. 작은 인물 군상이 이야기를 암시합니다. 색채는 은은하고 붓질은 매끄럽습니다. 작품을 볼 때는 말의 자세와 그림자, 지평선의 대기 층을 관찰하세요. 전경의 인물 행동이 장르적 재미를 더합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-A-198",
      "https://www.nationalgallery.org.uk/artists/philips-wouwermans",
      "https://www.metmuseum.org/toah/hd/wouw/hd_wouw.htm",
    ],
  },
  {
    key: "jozef-israels",
    name_ko: "요제프 이스라엘스",
    name: "Jozef Israëls",
    aliases: ["Jozef Israels", "Joseph Israels"],
    descriptor_ko: "네덜란드 화가 · 헤이그 파 · 농어민 풍속",
    lifespan: "1824–1911",
    places_ko: "흐로닝언 · 암스테르담 · 헤이그 · 파리",
    life_ko:
      "1824년 흐로닝언에서 태어나 암스테르담과 파리에서 수학했습니다. 초기 역사화 이후 어촌·농민의 일상을 그리기 시작했습니다. 헤이그 파의 중심 인물로 국제적 명성을 얻었습니다. 인간의 노동과 노년을 따뜻한 시선으로 다루었습니다. 긴 생애 동안 유럽과 미국에서 전시되었습니다. 1911년 헤이그에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "흐린 대기와 낮은 수평선 위에 인물을 배치합니다. 어두운 실내와 해변의 빛이 대비됩니다. 붓질은 부드럽고 감정은 절제된 연민으로 읽힙니다. 밀레와 비교되는 농민 주제를 네덜란드적으로 번역합니다. 작품을 볼 때는 인물의 손과 시선, 문지방·창의 빛을 따라가 보세요. 세부보다 전체의 분위기 톤이 중요합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-A-2962",
      "https://www.metmuseum.org/art/collection/search?q=Jozef+Israels",
      "https://www.nga.gov/collection/artist-info.1408.html",
    ],
  },
  {
    key: "willem-witsen",
    name_ko: "빌럼 비첸",
    name: "Willem Witsen",
    aliases: [],
    descriptor_ko: "네덜란드 화가 · 판화가 · 암스테르담 인상파",
    lifespan: "1860–1923",
    places_ko: "암스테르담 · 런던",
    life_ko:
      "1860년 암스테르담의 유력 가문에서 태어났습니다. 미술 아카데미에서 공부하고 화가·판화가로 활동했습니다. 암스테르담의 운하·겨울 풍경과 정물을 그렸습니다. 문인·예술가 모임 ‘팔레트’와 교류했습니다. 런던 체류 경험도 작품에 반영됩니다. 1923년 암스테르담에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "비 젖은 거리와 운하의 대기를 억제된 색으로 표현합니다. 판화에서는 선의 밀도로 도시 공기를 만듭니다. 정물에서는 단순한 꽃병 구성이 등장합니다. 네덜란드 인상파·톤주의의 일원으로 읽힙니다. 작품을 볼 때는 수면 반사와 건물 윤곽의 흐림, 절제된 팔레트를 관찰하세요. 정물에서는 꽃과 병의 실루엣 대비가 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-A-3584",
      "https://www.vangoghmuseum.nl/en",
      "https://research.rkd.nl/en/detail/https%3A%2F%2Fdata.rkd.nl%2Fartists%2F85234",
    ],
  },
  {
    key: "pieter-codde",
    name_ko: "피테르 코더",
    name: "Pieter Codde",
    aliases: [],
    descriptor_ko: "네덜란드 화가 · 풍속 · 초상",
    lifespan: "1599–1678",
    places_ko: "암스테르담",
    life_ko:
      "1599년 암스테르담에서 태어나 그곳을 중심으로 활동했습니다. 음악회·경비대 초상 등 풍속·집단 초상을 그렸습니다. 프란스 할스의 미완성 작품을 이어 그린 기록으로도 유명합니다. 암스테르담 시민 문화의 일상을 화면에 담았습니다. 긴 생애 동안 안정적으로 주문을 받았습니다. 1678년 암스테르담에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "실내의 작은 모임을 섬세한 의상과 직물로 묘사합니다. 집단 초상에서는 인물의 위계와 시선이 중요합니다. 색채는 절제되고 구성은 안정적입니다. 할스의 활력보다 정돈된 분위기가 강합니다. 작품을 볼 때는 손의 제스처와 악기·무기 소품, 인물 간 간격을 관찰하세요. 누가 중심인지 배치로 드러납니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-C-117",
      "https://www.metmuseum.org/art/collection/search?q=Pieter+Codde",
      "https://www.nga.gov/collection/artist-info.1156.html",
    ],
  },
  {
    key: "pieter-soutman",
    name_ko: "피테르 사우트만",
    name: "Pieter Soutman",
    aliases: ["Pieter Claesz Soutman"],
    descriptor_ko: "네덜란드 화가 · 판화가 · 하를럼",
    lifespan: "c.1593/1601–1657",
    places_ko: "하를럼 · 안트베르펜 · 폴란드",
    life_ko:
      "1590년대 하를럼에서 태어났다고 여겨집니다. 루벤스 공방과 연결되어 판화·회화를 익혔습니다. 폴란드 궁정에서 일한 뒤 하를럼으로 돌아왔습니다. 초상과 역사화, 판화 복제를 제작했습니다. 하를럼 화단의 조직에도 관여했습니다. 1657년 하를럼에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "루벤스적 풍성한 형태를 판화 선으로 번역합니다. 초상에서는 위엄 있는 자세와 직물이 강조됩니다. 회화와 판화를 넘나들며 이미지를 확산시켰습니다. 바로크적 움직임과 북유럽 초상 공식이 만납니다. 작품을 볼 때는 선각의 교차 밀도와 인물의 손·시선, 배경의 상징물을 관찰하세요. 판화에서는 톤의 단계가 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/RP-P-OB-16.123",
      "https://www.metmuseum.org/art/collection/search?q=Pieter+Soutman",
      "https://research.rkd.nl/en/detail/https%3A%2F%2Fdata.rkd.nl%2Fartists%2F74315",
    ],
  },
  {
    key: "jules-breton",
    name_ko: "쥘 브르통",
    name: "Jules Breton",
    aliases: [],
    descriptor_ko: "프랑스 화가 · 농촌 풍속 · 자연주의",
    lifespan: "1827–1906",
    places_ko: "쿠리에르 · 파리",
    life_ko:
      "1827년 북부 프랑스 쿠리에르에서 태어났습니다. 겐트와 파리에서 그림을 배웠습니다. 고향의 농민·추수·축제 장면을 이상화된 자연주의로 그렸습니다. 살롱에서 큰 성공을 거두며 국제적으로 수집되었습니다. 시인으로도 활동했습니다. 1906년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "저녁빛·아침빛 아래 농촌 여성을 기념비적으로 배치합니다. 대기는 부드럽고 인체는 이상화됩니다. 노동의 현실과 시적 분위기가 공존합니다. 바스티앙르파주와 비교되는 농촌 주제의 다른 축입니다. 작품을 볼 때는 인물의 실루엣과 지평선, 하늘 색의 온도를 관찰하세요. 손의 농기구가 이야기를 암시합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.musee-orsay.fr/en/artworks/artists/jules-breton-8325",
      "https://www.metmuseum.org/art/collection/search/435702",
      "https://www.nga.gov/collection/artist-info.1002.html",
    ],
  },
  {
    key: "jurgen-ovens",
    name_ko: "위르겐 오벤스",
    name: "Jürgen Ovens",
    aliases: ["Jurgen Ovens", "Juriaen Ovens"],
    descriptor_ko: "독일·네덜란드 화가 · 초상",
    lifespan: "1623–1678",
    places_ko: "톤데른 · 암스테르담 · 슈레스비히",
    life_ko:
      "1623년 슐레스비히 지역에서 태어났습니다. 암스테르담에서 렘브란트 영향권에서 그림을 익혔습니다. 초상과 역사화를 그리며 북독일·덴마크 궁정과도 연결되었습니다. 암스테르담과 고향을 오가며 활동했습니다. 시민·학자 초상으로 기록이 남아 있습니다. 1678년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "어두운 배경에 얼굴을 밝히는 초상 구성이 많습니다. 직물과 손의 묘사가 신분을 전달합니다. 렘브란트적 명암을 더 매끄럽게 다듬습니다. 공식 초상의 위엄이 강합니다. 작품을 볼 때는 광원의 방향과 손의 문서·제스처, 옷깃의 하이라이트를 관찰하세요. 시선이 관객을 향하는지 여부가 성격을 바꿉니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-A-1281",
      "https://research.rkd.nl/en/detail/https%3A%2F%2Fdata.rkd.nl%2Fartists%2F60935",
      "https://www.metmuseum.org/art/collection/search?q=Jurgen+Ovens",
    ],
  },
  {
    key: "jurriaen-andriessen",
    name_ko: "위리아안 안드리슨",
    name: "Jurriaen Andriessen",
    aliases: ["Juriaan Andriessen"],
    descriptor_ko: "네덜란드 화가 · 벽화 · 장식 회화",
    lifespan: "1742–1819",
    places_ko: "암스테르담",
    life_ko:
      "1742년 암스테르담에서 태어나 장식 화가로 활동했습니다. 저택의 벽화·오버도어·정원을 그린 패널을 제작했습니다. 고전적 풍경과 화병을 실내에 맞게 설계했습니다. 암스테르담 아카데미에서 가르쳤습니다. 18세기 말 시민 저택 장식의 대표 사례를 남겼습니다. 1819년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "실내 건축에 맞춘 장식 풍경과 정물을 그립니다. 화병·조각·나무를 대칭적으로 배치합니다. 색채는 밝고 공간은 무대처럼 열립니다. 회화가 벽면 장식의 일부로 기능합니다. 작품을 볼 때는 방의 문·벽난로와의 비례, 가상의 정원 깊이를 관찰하세요. 장식 프레임과 그림의 경계가 핵심입니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.rijksmuseum.nl/en/collection/SK-A-4867",
      "https://research.rkd.nl/en/detail/https%3A%2F%2Fdata.rkd.nl%2Fartists%2F1795",
      "https://www.amsterdammuseum.nl/",
    ],
  },
  {
    key: "myochin-muneakira",
    name_ko: "묘친 무네아키라",
    name: "Myōchin Muneakira",
    aliases: ["Myochin Muneakira", "Muneakira"],
    descriptor_ko: "일본 갑주 장인 · 면구",
    lifespan: "active early 18th century",
    places_ko: "일본",
    life_ko:
      "묘친파에 속한 갑주 장인으로, 18세기 초에 활동했다고 전합니다. 철제 면구(멘포)에 서명을 남긴 작품이 확인됩니다. 메트 소장 가면은 1713년작으로 알려져 있습니다. 전투용보다 조형적 완성도가 높은 면구를 제작했습니다. 개인 생애의 세부 기록은 제한적입니다. 작품 서명과 양식으로 계보가 추적됩니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "철판을 두드려 얼굴의 근육과 주름을 조각합니다. 칠과 금동 이빨·수염으로 표정을 강조합니다. 사실과 위협적 과장 사이 에서 조형합니다. 갑주의 다른 부품과 세트로 기능합니다. 작품을 볼 때는 이마·볼의 해머 자국과 개구부의 실루엣, 표면 옻의 층을 관찰하세요. 정면과 측면의 인상 차이가 큽니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/22540",
      "https://www.metmuseum.org/toah/hd/japn/hd_japn.htm",
      "https://www.britishmuseum.org/collection/term/BIOG15440",
    ],
  },
  {
    key: "jean-brandely",
    name_ko: "",
    name: "Jean Brandely",
    aliases: [],
    descriptor_ko: "프랑스 조각가 · 가구 장식 조각",
    lifespan: "active mid-19th century",
    places_ko: "파리",
    life_ko:
      "19세기 중반 파리에서 활동한 조각가입니다. 가구 제작자 샤를귀스타브 디엘과 협업했습니다. 1867년 만국박람회에 출품된 대형 캐비닛의 조각 장식을 담당했습니다. 역사주의 가구에 조각적 서사를 더하는 역할을 했습니다. 개인 생애의 세부보다 협업 작품으로 이름이 남아 있습니다. 활동기는 대략 1850–70년대로 파악됩니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "가구 표면에 인물·알레고리 부조를 붙여 이야기를 만듭니다. 역사주의 양식의 풍부한 장식이 특징입니다. 목조·금속 장식과 조각이 한 캐비닛에 결합됩니다. 독립 조각보다 가구 스케일의 서사 조각입니다. 작품을 볼 때는 패널 부조의 주제와 가구 건축의 구획이 어떻게 맞는지 관찰하세요. 인물의 몸짓이 장식 리듬이 됩니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/189232",
      "https://www.vam.ac.uk/collections?q=Diehl+Brandely",
      "https://www.getty.edu/art/collection/person/103K3B",
    ],
  },
  {
    key: "abbondio-stazio",
    name_ko: "",
    name: "Abbondio Stazio",
    aliases: [],
    descriptor_ko: "이탈리아·스위스 스투코 장인 · 베네치아",
    lifespan: "1663–1757",
    places_ko: "티치노 · 베네치아",
    life_ko:
      "1663년 티치노 지역에서 태어나 베네치아에서 활동했습니다. 궁전 실내의 스투코 장식을 전문으로 했습니다. 사그레도 궁 침실 등 호화로운 천장·벽 장식이 전합니다. 조각가 카르피에타 등과 협업했습니다. 베네치아 로코코 실내장식의 중요 장인입니다. 1757년 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "흰색 스투코로 구름·천사·프레임을 천장에 펼칩니다. 가벼운 부조가 공간 전체에 리듬을 만듭니다. 회화 천장화와 결합되어 연극적 실내를 완성합니다. 석고의 유연함으로 빠른 장식 효과를 냅니다. 작품을 볼 때는 천장 중앙과 코너의 장식 밀도, 창문 빛의 반사을 관찰하세요. 방 전체를 한 작품으로 읽어야 합니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/198573",
      "https://www.metmuseum.org/toah/hd/vein/hd_vein.htm",
      "https://www.nga.gov/collection/artist-info.2812.html",
    ],
  },
  {
    key: "james-morisset",
    name_ko: "",
    name: "James Morisset",
    aliases: [],
    descriptor_ko: "영국 금세공사 · 에나멜 장식 도검",
    lifespan: "1730–1815",
    places_ko: "런던",
    life_ko:
      "1730년경 태어나 런던에서 금세공사로 활동했습니다. 군사 수여용 소검·장식 무기에 에나멜과 금공 장식을 더했습니다. 18세기 말–19세기 초 영국의 고급 장식 병기를 대표합니다. 공방 작품이 메트 등 미술관에 소장되어 있습니다. 정확한 생애 세부는 제한적이나 제작 연대와 서명이 확인됩니다. 1815년경 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다.",
    art_style_ko:
      "검자루와 칼집에 에나멜 문장·인물을 넣습니다. 금·강철·에나멜의 색 대비가 화려합니다. 신고전 모티프와 군사 상징이 결합됩니다. 무기이면서 의례용 보석 공예처럼 읽힙니다. 작품을 볼 때는 자루의 조각과 에나멜 판의 장면, 칼집의 금속 장식을 관찰하세요. 수여 대상의 문장이 정체성을 알려 줍니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/27600",
      "https://www.vam.ac.uk/collections?q=James+Morisset",
      "https://www.britishmuseum.org/collection/term/BIOG39810",
    ],
  },
  {
    key: "michel-lasne",
    name_ko: "",
    name: "Michel Lasne",
    aliases: ["Michael Lasne"],
    descriptor_ko: "프랑스 판화가 · 동판화",
    lifespan: "1590–1667",
    places_ko: "캉 · 파리",
    life_ko:
      "1590년 캉에서 태어나 파리에서 판화가로 활동했습니다. 루벤스 등 거장 회화를 동판화로 복제했습니다. 초상 판화와 종교 판화를 다수 제작했습니다. 17세기 프랑스 판화 유통의 중요 인물입니다. 파리에서 오랜 기간 작업했습니다. 1667년 파리에서 생을 마쳤습니다. 관련 미술관 소장품과 기록이 그의 활동을 뒷받침합니다. 후대 연구와 소장 기록이 작품 해석의 근거가 됩니다.",
    art_style_ko:
      "교차 해칭으로 명암을 만듭니다. 원작의 구성을 판화 선으로 번역합니다. 초상에서는 얼굴의 부피와 옷의 질감을 구분합니다. 복제 판화로서 원작 확산이 목적입니다. 작품을 볼 때는 선 밀도의 단계와 하이라이트 여백, 서명·출판 정보를 관찰하세요. 같은 주제의 회화와 비교하면 판화의 해석이 드러납니다. 전체와 세부를 번갈아 보면 제작 방식이 더 분명해집니다. 재료와 마감을 가까이에서 보면 제작 선택이 드러납니다.",
    source_urls: [
      "https://www.metmuseum.org/art/collection/search/643812",
      "https://www.britishmuseum.org/collection/term/BIOG34780",
      "https://www.nga.gov/collection/artist-info.1468.html",
    ],
  },
];
