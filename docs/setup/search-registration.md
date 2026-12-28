# jungho.dev 검색 등록

jungho.dev를 Google Search Console과 네이버 서치어드바이저에 등록한 상태와, 등록을 유지하려고 할 일을 적는다. 메뉴마다 할 일과 확인 시기는 skills `docs/SEARCH-REGISTRATION.md`에 있다. 두 곳 모두 2026-12-29에 화면을 읽어 확인했다.

## 1. 등록 상태

열마다 검색 서비스 하나이고, 경로는 모두 `https://jungho.dev` 아래의 주소다.

| 항목 | Google Search Console | 네이버 서치어드바이저 |
| --- | --- | --- |
| 사이트 주소 | `https://jungho.dev/` ('URL 접두어' 속성) | `https://jungho.dev` |
| 소유 확인 방법 | HTML 파일 | HTML 파일 |
| 확인 파일 | `/google9f62a9c82acabd69.html` | `/naver03184505c881f733b84344e59aed0666.html` |
| 제출한 사이트맵 | `/sitemap.xml`, `/blog/sitemap-index.xml` | `/sitemap.xml`, `/blog/sitemap-index.xml` |
| 제출한 RSS | 없음 | `/blog/rss.xml` |
| 바뀐 주소 알리기 | 사이트맵 | IndexNow, 사이트맵 |

등록한 뒤에 보낸 요청은 아래와 같다. 2026-12-29 04:38부터 04:49까지 네이버 화면과 사이트 앞단의 접속 기록을 읽어 확인했다.

| 요청 | 페이지 경로 | 상태 |
| --- | --- | --- |
| 네이버 robots.txt 수집 | `/robots.txt` | 04:33:45에 수집 완료(사이트맵 두 줄 포함) |
| 네이버 웹 페이지 수집 | `/`, `/blog/en-ko-mt-llm-judge` | 04:34에 접수 |
| 네이버 간단체크 | `/` | 결과 화면은 닫힘. 안내의 확인 항목으로 직접 대조해 문제 없음 |
| Google 색인 생성 | `/`, `/blog/en-ko-mt-llm-judge` | 04:44에 두 주소 모두 접속. 색인 요청의 실시간 검사로 추정 |

Google의 접속은 04:44:21의 `/robots.txt`에서 시작해 `/`와 글 주소를 두 번씩 거의 동시에 읽었다. 접속 기록에 로봇 이름이 남지 않아 추정으로 적는다. 간단체크 항목은 [사이트 간단 체크](https://searchadvisor.naver.com/guide/diagnose-site)에서 가져왔고, 첫 화면은 제목 36자, 설명 77자로 권장 길이 안이다.

두 서비스의 리포트는 아직 비어 있다. 2027-01-05 이후 이 문서를 읽는 세션이 아래를 확인하고, 결과를 위 표에 적은 뒤 끝난 줄을 지운다.

- [ ] Google '페이지': 새 글의 색인 여부와 색인되지 않은 이유
- [ ] Google '실적': 검색어와 노출수
- [ ] 네이버 '사이트 진단', '수집 현황': 오류로 적힌 주소
- [ ] 네이버 '콘텐츠 노출/클릭': 검색어

## 2. 확인 파일을 지우지 않는다

확인 파일은 `packages/ingress-reverse-proxy/public/root/`에 있고, `assets/prodassets.go`와 `assets/devassets.go`에 경로가 있다. Google은 확인 파일이 남아 있는지 정기적으로 검사하고, 없으면 유예 기간 뒤에 권한을 만료시킨다([소유권 확인 도움말](https://support.google.com/webmasters/answer/9008080?hl=ko)).

경로가 빠지면 404가 나온다(2026-12-29 전에는 첫 화면이 200으로 나왔다). 배포한 뒤에는 내용까지 본다. 경로가 있는지는 `assets/verification_test.go`가 검사한다.

```bash
curl -s https://jungho.dev/google9f62a9c82acabd69.html
curl -s https://jungho.dev/naver03184505c881f733b84344e59aed0666.html
```

파일 이름이 든 `site-verification` 한 줄이 나와야 한다.

## 3. 네이버 소유확인 연장

네이버는 소유확인을 1년마다 다시 한다([아임웹 도움말](https://imweb.me/faq/71780)). 등록한 날이 2026-12-29이므로 만료일은 2027-12-29 무렵으로 추정한다. 네이버 화면에는 아직 만료일이 나오지 않는다. '알람 수신 설정'의 '소유확인 만료 알림'이 켜져 있어, 만료 30일 전에 네이버 계정의 메일로 알림이 온다.

1. 그 메일을 받거나 2027년 12월 초가 되면 서치어드바이저의 '웹마스터 도구'를 열고, 사이트 목록의 '메시지' 칸에서 '소유확인 연장'을 누른다.
2. 네이버가 새 확인 파일을 주면 2절의 폴더와 두 목록에 더하고 배포한 뒤 '소유확인'을 누른다.

## 4. 새 글을 올린 뒤

새 글과 고친 글은 사이트맵과 RSS에 저절로 들어가고, 네이버에는 IndexNow로도 알린다. 사람이 할 일은 없다.

- **블로그 글:** 컨테이너의 cron이 10분마다 글을 다시 빌드한다. 사이트맵이 바뀌었으면 `packages/blog-backend/scripts/build-blog.sh`가 `indexnow.mjs`를 실행해 새 주소와 날짜가 바뀐 주소만 보낸다. 고친 글은 머리말의 `updated`를 바꿔야 보내진다.
- **블로그 밖 페이지:** `scripts/deploy.sh`가 배포한 뒤 사이트맵의 `lastmod`가 어제나 오늘인 주소를 보낸다. 페이지를 고치면 `packages/ingress-reverse-proxy/public/root/sitemap.xml`의 날짜도 고친다.
- **IndexNow 수동 제출:** `node packages/blog-backend/scripts/indexnow.mjs --all --dry-run`이 보낼 주소를 찍고, `--dry-run`을 빼면 보낸다.
- **Google:** IndexNow에 참여하지 않는다. 중요한 글은 'URL 검사'에 주소를 넣고 '색인 생성 요청'을 누른다.

키는 `packages/ingress-reverse-proxy/public/root/`의 이름이 32자리인 `.txt` 파일이다. 사이트 주인이 보냈다는 것을 보이려고 공개하는 값이라 비밀값이 아니다.

## 5. 배포 후 점검

```bash
python3 ~/code/skills/scripts/check-site-search.py https://jungho.dev
```

페이지마다의 제목과 설명은 `packages/blog-frontend/src/pages.json`에 있다. 라우트를 더하면 이 파일과 사이트맵에도 더해야 하고, 빠뜨리면 `packages/blog-frontend/__tests__/pages.test.mts`가 실패한다.
