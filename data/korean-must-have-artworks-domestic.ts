/**
 * Domestic famous-work checklist only.
 * Do not insert these as database rows by themselves.
 * Identifiers and URLs below were checked against official CHA, e뮤지엄, or MMCA pages.
 */

export type DomesticImageReuseStatus =
  | "kogl_type1_official_url_ok"
  | "metadata_only_copyrighted_artwork"
  | "metadata_only_mmca_images_restricted"
  | "unclear_do_not_use_images";

export type KoreanMustHaveDomesticArtwork = {
  title: string;
  titleEn: string | null;
  artist: string;
  institution: string;
  source: "mmca" | "emuseum" | "cha";
  sourceIdentifier: string | null;
  sourceUrl: string;
  imageReuseStatus: DomesticImageReuseStatus;
  notes: string;
  yearText?: string | null;
  medium?: string | null;
};

export const KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC: KoreanMustHaveDomesticArtwork[] = [
  {
    title: "다다익선",
    titleEn: "The More, The Better",
    artist: "백남준",
    institution: "국립현대미술관",
    source: "mmca",
    sourceIdentifier: "wrkinfoSeqno:3036",
    sourceUrl:
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=3036",
    imageReuseStatus: "metadata_only_mmca_images_restricted",
    notes: "관리번호 03036. Official MMCA collection page. Artwork still in copyright.",
    yearText: "1988",
    medium: "영상 설치; 4채널 영상, 컬러, 사운드; 모니터 1,003대, 철 구조물",
  },
  {
    title: "론도",
    titleEn: "Rondo",
    artist: "김환기",
    institution: "국립현대미술관",
    source: "cha",
    sourceIdentifier: "cha:79:0005350000000:31",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005350000000&ccbaCtcd=31",
    imageReuseStatus: "metadata_only_copyrighted_artwork",
    notes: "국가등록문화유산. 1938년경. Artist died 1974; do not store images.",
  },
  {
    title: "부채를 든 자화상",
    titleEn: "Self-portrait Holding a Fan",
    artist: "고희동",
    institution: "국립현대미술관",
    source: "cha",
    sourceIdentifier: "cha:79:0004870000000:31",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0004870000000&ccbaCtcd=31",
    imageReuseStatus: "metadata_only_copyrighted_artwork",
    notes: "국가등록문화유산. Same work as MMCA wrkinfoSeqno 126 자화상.",
  },
  {
    title: "남향집",
    titleEn: null,
    artist: "오지호",
    institution: "국립현대미술관",
    source: "cha",
    sourceIdentifier: "cha:79:0005360000000:31",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005360000000&ccbaCtcd=31",
    imageReuseStatus: "metadata_only_copyrighted_artwork",
    notes: "국가등록문화유산. 1939년.",
  },
  {
    title: "초동",
    titleEn: null,
    artist: "이상범",
    institution: "국립현대미술관",
    source: "cha",
    sourceIdentifier: "cha:79:0005320000000:31",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005320000000&ccbaCtcd=31",
    imageReuseStatus: "metadata_only_copyrighted_artwork",
    notes: "국가등록문화유산. 1926년.",
  },
  {
    title: "시골소녀",
    titleEn: null,
    artist: "이영일",
    institution: "국립현대미술관",
    source: "cha",
    sourceIdentifier: "cha:79:0005330000000:31",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005330000000&ccbaCtcd=31",
    imageReuseStatus: "metadata_only_copyrighted_artwork",
    notes: "국가등록문화유산. 1928년.",
  },
  {
    title: "금동 반가 사유상",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "emuseum",
    sourceIdentifier: "PS0100100100100278900000",
    sourceUrl: "https://www.emuseum.go.kr/detail?relicId=PS0100100100100278900000",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. CHA 11/0000780000000/11 (금동미륵보살반가사유상 1962-1). CHA imageNuri A verified.",
  },
  {
    title: "금동미륵보살반가사유상(1962-2)",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000830000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000830000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보 83. e뮤지엄 id not recorded here (do not invent).",
  },
  {
    title: "정선 필 인왕제색도",
    titleEn: null,
    artist: "정선",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0002160000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0002160000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Artist named in the official title (필).",
  },
  {
    title: "김정희 필 세한도",
    titleEn: null,
    artist: "김정희",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001800000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001800000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "김홍도 필 풍속도 화첩",
    titleEn: null,
    artist: "김홍도",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0005270000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0005270000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물. 단원 풍속도첩.",
  },
  {
    title: "이제현 초상",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001100000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001100000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Sitter is 이제현; painter is not named in the CHA title.",
  },
  {
    title: "개성 경천사지 십층석탑",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000860000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000860000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Held at 국립중앙박물관.",
  },
  {
    title: "도기 기마인물형 명기",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000910000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000910000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청동 은입사 포류수금문 정병",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000920000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000920000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "금동연가7년명여래입상",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001190000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001190000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청자 참외모양 병",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000940000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000940000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청자 상감모란문 항아리",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000980000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000980000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청자 상감당초문 완",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001150000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001150000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청자 상감모란문 표주박모양 주전자",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001160000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001160000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "청자 상감운학문 매병",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0018690000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0018690000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물 at 국립중앙박물관. Distinct from 간송미술관 국보 11/0000680000000/11.",
  },
  {
    title: "청자 상감운학문 매병",
    titleEn: null,
    artist: "작가 미상",
    institution: "간송미술관",
    source: "cha",
    sourceIdentifier: "cha:11:0000680000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000680000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Famous educational example. Not a 국립중앙박물관 object — do not merge with the NMK 보물.",
  },
  {
    title: "백자 달항아리(2005-1)",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0014370000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0014370000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물.",
  },
  {
    title: "훈민정음",
    titleEn: null,
    artist: "작가 미상",
    institution: "간송미술관",
    source: "cha",
    sourceIdentifier: "cha:11:0000700000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000700000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Not a 국립중앙박물관 holding.",
  },
  {
    title: "금관총 금관 및 금제 관식",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립경주박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000870000000:37",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000870000000&ccbaCtcd=37",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. National museum network.",
  },
  {
    title: "금관총 금제 허리띠",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립경주박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000880000000:37",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000880000000&ccbaCtcd=37",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "성덕대왕신종",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립경주박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0000290000000:37",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000290000000&ccbaCtcd=37",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "백제 금동대향로",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립부여박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0002870000000:34",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0002870000000&ccbaCtcd=34",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. National museum network.",
  },
  {
    title: "청자 상감모란국화문 참외모양 병",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립광주박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0001140000000:24",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001140000000&ccbaCtcd=24",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보.",
  },
  {
    title: "신윤복 필 풍속도 화첩",
    titleEn: null,
    artist: "신윤복",
    institution: "간송미술관",
    source: "cha",
    sourceIdentifier: "cha:11:0001350000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001350000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Famous educational work; not NMK.",
  },
  {
    title: "신윤복 필 미인도",
    titleEn: null,
    artist: "신윤복",
    institution: "간송미술문화재단",
    source: "cha",
    sourceIdentifier: "cha:12:0019730000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0019730000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물. Not NMK.",
  },
  {
    title: "정선 필 금강전도",
    titleEn: null,
    artist: "정선",
    institution: "삼성문화재단",
    source: "cha",
    sourceIdentifier: "cha:11:0002170000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0002170000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Leeum/Samsung; not NMK.",
  },
  {
    title: "윤두서 자화상",
    titleEn: null,
    artist: "윤두서",
    institution: "고산 윤선도전시관",
    source: "cha",
    sourceIdentifier: "cha:11:0002400000000:36",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0002400000000&ccbaCtcd=36",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Not NMK.",
  },
  {
    title: "김홍도 필 군선도 병풍",
    titleEn: null,
    artist: "김홍도",
    institution: "삼성문화재단",
    source: "cha",
    sourceIdentifier: "cha:11:0001390000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001390000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. Not NMK.",
  },
  {
    title: "김홍도 필 추성부도",
    titleEn: null,
    artist: "김홍도",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0013930000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0013930000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물.",
  },
  {
    title: "백자 달항아리(2007-2)",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립고궁박물관",
    source: "cha",
    sourceIdentifier: "cha:11:0003100000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0003100000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "국보. 국립고궁박물관.",
  },
  {
    title: "금동미륵보살반가사유상(1963)",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0003310000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0003310000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물. Distinct from 국보 78 and 83.",
  },
  {
    title: "금동미륵보살반가사유상(1978)",
    titleEn: null,
    artist: "작가 미상",
    institution: "국립중앙박물관",
    source: "cha",
    sourceIdentifier: "cha:12:0006430000000:11",
    sourceUrl:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0006430000000&ccbaCtcd=11",
    imageReuseStatus: "kogl_type1_official_url_ok",
    notes: "보물.",
  },
];
