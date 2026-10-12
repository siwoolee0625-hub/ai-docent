import type { Artwork as CatalogArtwork } from "@/lib/artwork";

/** Local catalog used only when image identification cannot reach Supabase. */

export type LocalArtwork = {
  id: string;
  title: string;
  titleKo: string;
  artist: string;
  year: string;
  movement: string;
  imageUrl: string;
  imageAlt: string;
  summary10s: string;
  suggestedQuestions: [string, string, string];
};

export const ARTWORKS: LocalArtwork[] = [
  {
    id: "starry-night",
    title: "The Starry Night",
    titleKo: "별이 빛나는 밤",
    artist: "Vincent van Gogh",
    year: "1889",
    movement: "후기인상주의",

    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
    

    imageAlt: "소용돌이치는 밤하늘과 사이프러스 나무가 있는 풍경화",
    summary10s:
      "1889년, 반 고흐가 생레미 요양원에서 그린 캔버스 유화입니다. 화면에는 밤하늘, 사이프러스, 산기슭 마을이 함께 등장합니다.",
    suggestedQuestions: [
      "이 그림은 어디에서 그려졌나요?",
      "사이프러스 나무는 실제로 어떤 모습이었나요?",
      "후기인상주의와 어떻게 연결되나요?",
    ],
  },
  {
    id: "pearl-earring",
    title: "Girl with a Pearl Earring",
    titleKo: "진주 귀걸이를 한 소녀",
    artist: "Johannes Vermeer",
    year: "c. 1665",
    movement: "네덜란드 황금시대",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/1665_Girl_with_a_Pearl_Earring.jpg/800px-1665_Girl_with_a_Pearl_Earring.jpg",
    imageAlt: "어두운 배경 앞에서 돌아보는 소녀의 초상",
    summary10s:
      "베르메르는 특정 인물의 초상이라기보다 ‘트로니(tronie)’로 분류되는 인물 연구를 남겼습니다. 정확한 모델 이름은 확인되지 않습니다.",
    suggestedQuestions: [
      "트로니는 초상화와 무엇이 다른가요?",
      "빛은 얼굴의 어디에 모여 있나요?",
      "이 작품의 제작 연도는 왜 추정인가요?",
    ],
  },
  {
    id: "great-wave",
    title: "The Great Wave off Kanagawa",
    titleKo: "가나가와 앞바다의 큰 파도",
    artist: "Katsushika Hokusai",
    year: "c. 1831",
    movement: "우키요에",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/800px-The_Great_Wave_off_Kanagawa.jpg",
    imageAlt: "큰 파도와 배, 멀리 후지산이 보이는 목판화",
    summary10s:
      "호쿠사이의 《후가쿠 삼십육경》 연작 중 한 점입니다. 전경에 파도와 배, 멀리 후지산이 배치되어 있습니다.",
    suggestedQuestions: [
      "이 작품은 어떤 연작에 속하나요?",
      "후지산은 화면의 어디에 있나요?",
      "우키요에 목판화는 어떻게 만들어지나요?",
    ],
  },
  {
    id: "impression-sunrise",
    title: "Impression, Sunrise",
    titleKo: "인상, 해돋이",
    artist: "Claude Monet",
    year: "1872",
    movement: "인상주의",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/800px-Monet_-_Impression%2C_Sunrise.jpg",
    imageAlt: "안개 낀 항구 위로 떠오르는 해를 그린 풍경화",
    summary10s:
      "르아브르 항구를 그린 이 작품의 제목에서 ‘인상주의’라는 이름이 퍼졌습니다. 해와 물 위의 반사, 배의 실루엣이 중심입니다.",
    suggestedQuestions: [
      "인상주의라는 이름은 어디서 왔나요?",
      "이 장면은 어느 항구인가요?",
      "빠른 붓질이 무엇을 포착하려 했나요?",
    ],
  },
  {
    id: "composition-ii",
    title: "Composition with Red, Blue and Yellow",
    titleKo: "빨강, 파랑, 노랑의 구성",
    artist: "Piet Mondrian",
    year: "1930",
    movement: "신조형주의",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/800px-Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg",
    imageAlt: "검은 격자와 원색 면으로 나뉜 추상화",
    summary10s:
      "몬드리안은 수직·수평 선과 삼원색, 흰색·검은색·회색으로 화면을 구성했습니다. 특정 풍경을 재현한 그림은 아닙니다.",
    suggestedQuestions: [
      "신조형주의는 어떤 조형 규칙을 쓰나요?",
      "왜 대각선이 거의 없나요?",
      "이 작품에서 확인할 수 있는 색은 무엇인가요?",
    ],
  },
  {
    id: "the-scream",
    title: "The Scream",
    titleKo: "절규",
    artist: "Edvard Munch",
    year: "1893",
    movement: "표현주의",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/800px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg",
    imageAlt: "다리 위에서 얼굴을 감싸 쥐고 서 있는 인물",
    summary10s:
      "뭉크는 이 주제로 여러 버전을 남겼습니다. 1893년 판은 판지 위에 유채·템페라·파스텔이 사용되었고, 현재 노르웨이 국립미술관에 있습니다.",
    suggestedQuestions: [
      "같은 주제의 다른 버전이 있나요?",
      "배경의 하늘과 피오르는 어디인가요?",
      "표현주의와 어떻게 연결해 볼 수 있나요?",
    ],
  },
  {
    id: "birth-of-venus",
    title: "The Birth of Venus",
    titleKo: "비너스의 탄생",
    artist: "Sandro Botticelli",
    year: "c. 1485",
    movement: "초기 르네상스",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg/800px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg",
    imageAlt: "조개껍데기 위에 서 있는 비너스와 바람의 신들",
    summary10s:
      "보티첼리가 템페라로 그린 대형 작품으로, 피렌체 우피치 미술관에 소장되어 있습니다. 화면은 바다 위의 비너스, 제피로스, 옷을 건네는 인물로 구성됩니다.",
    suggestedQuestions: [
      "이 그림은 어디에 소장되어 있나요?",
      "화면의 인물들은 누구로 알려져 있나요?",
      "템페라는 유화와 어떻게 다른가요?",
    ],
  },
  {
    id: "mona-lisa",
    title: "Mona Lisa",
    titleKo: "모나리자",
    artist: "Leonardo da Vinci",
    year: "c. 1503–1519",
    movement: "성기 르네상스",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/800px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg",
    imageAlt: "풍경을 배경으로 앉은 여인의 반신 초상",
    summary10s:
      "레오나르도가 포플러 패널에 그린 초상으로, 루브르 박물관에 소장되어 있습니다. 모델은 리사 델 조콘도로 보는 설이 유력하지만, 세부 제작 기간은 학자마다 다릅니다.",
    suggestedQuestions: [
      "이 작품은 어디에 있나요?",
      "스푸마토는 얼굴에서 어떻게 보이나요?",
      "제작 연도가 범위로 적히는 이유는 무엇인가요?",
    ],
  },
  {
    id: "the-kiss",
    title: "The Kiss",
    titleKo: "키스",
    artist: "Gustav Klimt",
    year: "1907–1908",
    movement: "빈 분리파",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/800px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg",
    imageAlt: "금빛 패턴 속에서 서로를 끌어안은 두 인물",
    summary10s:
      "클림트의 ‘황금기’에 속하는 캔버스 작품으로, 빈 벨베데레 미술관에 있습니다. 유화에 금박이 더해진 표면이 특징입니다.",
    suggestedQuestions: [
      "황금기는 클림트의 어느 시기를 말하나요?",
      "두 인물의 옷 무늬는 어떻게 다른가요?",
      "이 작품은 어디에 전시되어 있나요?",
    ],
  },
  {
    id: "water-lilies",
    title: "Water Lilies",
    titleKo: "수련",
    artist: "Claude Monet",
    year: "1906",
    movement: "인상주의",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/800px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg",
    imageAlt: "연못 위 수련과 반사된 하늘을 그린 그림",
    summary10s:
      "모네는 지베르니 정원 연못을 주제로 수백 점의 수련 연작을 그렸습니다. 이 1906년 점은 수면, 수련, 반사된 빛에 초점을 둡니다.",
    suggestedQuestions: [
      "지베르니 정원은 모네와 어떤 관계인가요?",
      "수련 연작은 왜 여러 점인가요?",
      "지평선이 거의 안 보이는 이유는 무엇인가요?",
    ],
  },
  {
    id: "grande-jatte",
    title: "A Sunday on La Grande Jatte",
    titleKo: "그랑드자트 섬의 일요일 오후",
    artist: "Georges Seurat",
    year: "1884–1886",
    movement: "신인상주의",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg/800px-A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg",
    imageAlt: "강변에서 휴식을 취하는 사람들이 점묘로 그려진 대작",
    summary10s:
      "쇠라는 작은 색점을 나란히 놓는 점묘 기법으로 파리 센강 그랑드자트 섬의 오후를 구성했습니다. 시카고 아트 인스티튜트에 소장되어 있습니다.",
    suggestedQuestions: [
      "점묘법은 색을 어떻게 다루나요?",
      "이 장면의 장소는 어디인가요?",
      "인물들이 거의 움직이지 않아 보이는 이유는요?",
    ],
  },
  {
    id: "night-watch",
    title: "The Night Watch",
    titleKo: "야경",
    artist: "Rembrandt van Rijn",
    year: "1642",
    movement: "네덜란드 황금시대",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/800px-The_Night_Watch_-_HD.jpg",
    imageAlt: "민병대원들이 출발하려는 듯 모여 있는 집단 초상",
    summary10s:
      "암스테르담 민병대 집단 초상으로, 현재 암스테르담 국립미술관에 있습니다. 어두운 밤 장면이 아니라, 세월에 따라 어두워져 ‘야경’으로 불리게 되었습니다.",
    suggestedQuestions: [
      "왜 ‘야경’이라는 이름이 붙었나요?",
      "이 그림의 실제 주제는 무엇인가요?",
      "빛은 어느 인물에 가장 강하게 떨어지나요?",
    ],
  },
];

export function toArtwork(local: LocalArtwork): CatalogArtwork {
  return {
    id: local.id,
    external_source: "local",
    external_id: local.id,
    title: local.title,
    title_ko: local.titleKo,
    artist: local.artist,
    artist_ko: null,
    year_text: local.year,
    movement: local.movement,
    period: null,
    medium: null,
    museum: null,
    country: null,
    short_description: local.summary10s,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: local.imageUrl,
    source_url: null,
    is_public_domain: true,
  };
}

export function getFallbackArtworks(): CatalogArtwork[] {
  return ARTWORKS.map(toArtwork);
}