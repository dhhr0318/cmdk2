# 아이 칼마디K2 완.벽.선택가이드

약사아빠(yak.filter)의 아이 칼슘·마그네슘·비타민D·K2 16종 비교 사이트입니다.

## 자주 고치는 곳 (전부 `data.js`)

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 공동구매 기간/링크 | `CONFIG.groupBuyStart`, `groupBuyEnd`, `groupBuyLink` |
| 카톡 링크 | `CONFIG.kakaoGroup`, `kakaoConsult` |
| 제품 추가·수정 | `PRODUCTS` 목록 (기존 제품 하나 복사해서 바꾸기, 사진은 `img/`) |
| 마그네슘 형태 분류 | 제품의 `mg.type` 값 (`MG_TYPES`에 있는 이름) |

K2·폴리감마글루탐산 값: 숫자 = 함량 표기, `"has"` = 들어는 있지만 함량 미표기, `null` = 없음

`data.js`, `app.js`, `style.css`를 고쳤다면 `index.html` 아래쪽 `?v=날짜` 숫자도 바꿔주세요.
