# jungho.dev 검색 등록

jungho.dev를 Google Search Console과 네이버 서치어드바이저에 등록한 상태와, 등록을 유지하려고 할 일을 적는다. 두 곳 모두 2026-12-29에 화면을 읽어 확인했다.

## 1. 등록 상태

열마다 검색 서비스 하나이고, 경로는 모두 `https://jungho.dev` 아래의 주소다.

| 항목 | Google Search Console | 네이버 서치어드바이저 |
| --- | --- | --- |
| 사이트 주소 | `https://jungho.dev/` ('URL 접두어' 속성) | `https://jungho.dev` |
| 소유 확인 방법 | HTML 파일 | HTML 파일 |
| 확인 파일 | `/google9f62a9c82acabd69.html` | `/naver03184505c881f733b84344e59aed0666.html` |
| 제출한 사이트맵 | `/sitemap.xml`, `/blog/sitemap-index.xml` | `/sitemap.xml`, `/blog/sitemap-index.xml` |
| 제출한 RSS | 없음 | `/blog/rss.xml` |

## 2. 확인 파일을 지우지 않는다

확인 파일은 `packages/ingress-reverse-proxy/public/root/`에 있고, `assets/prodassets.go`와 `assets/devassets.go`에 경로가 있다. Google은 확인 파일이 남아 있는지 정기적으로 검사하고, 없으면 유예 기간 뒤에 권한을 만료시킨다([소유권 확인 도움말](https://support.google.com/webmasters/answer/9008080?hl=ko)).

경로가 빠지면 사이트가 오류 대신 첫 화면을 200으로 돌려준다. 그래서 배포한 뒤에는 응답 코드가 아니라 내용을 본다. 경로가 있는지는 `assets/verification_test.go`가 검사한다.

```bash
curl -s https://jungho.dev/google9f62a9c82acabd69.html
curl -s https://jungho.dev/naver03184505c881f733b84344e59aed0666.html
```

파일 이름이 든 `site-verification` 한 줄이 나와야 한다.

## 3. 네이버 소유확인 연장

네이버는 소유확인을 1년마다 다시 한다([아임웹 도움말](https://imweb.me/faq/71780)). 등록한 날이 2026-12-29이므로 만료일은 2027-12-29 무렵으로 추정한다. 네이버 화면에는 아직 만료일이 나오지 않는다.

1. 2027년 12월 초에 서치어드바이저의 '웹마스터 도구'를 열고, 사이트 목록의 '메시지' 칸에서 '소유확인 연장'을 누른다.
2. 네이버가 새 확인 파일을 주면 2절의 폴더와 두 목록에 더하고 배포한 뒤 '소유확인'을 누른다.

## 4. 새 글을 올린 뒤

사이트맵과 RSS에 새 글이 저절로 들어가므로 다시 제출하지 않는다. 빨리 검색에 나오게 하려면 Google은 'URL 검사'의 '색인 생성 요청', 네이버는 '요청'의 '웹 페이지 수집'에 글 주소를 넣는다.
