-- 고객 홈 히어로 3장. 관리자 설정에서 수정한다.
INSERT INTO admin_config (key, value) VALUES (
  'home_hero',
  '{
    "slides": [
      {
        "title": "오늘 저녁 11:59까지 신청하면 내일 무료 픽업",
        "body": "우체국이 방문합니다. 주말과 공휴일은 픽업하지 않습니다.",
        "cta": "신청서 작성하기",
        "href": "/send",
        "tone": "amber",
        "imageUrl": ""
      },
      {
        "title": "가진 박스는 픽업, 쇼핑몰 주문은 센터로",
        "body": "배송대행은 방문 픽업, 묶음배송은 센터 입고 후 합포장합니다.",
        "cta": "신청하기",
        "href": "/send",
        "tone": "ink",
        "imageUrl": ""
      },
      {
        "title": "EMS 요금 10%",
        "body": "호주·뉴질랜드 포함. 그 외 아시아는 제외합니다.",
        "cta": "요금 계산",
        "href": "/shipping-calc",
        "tone": "white",
        "imageUrl": ""
      }
    ]
  }'::jsonb
) ON CONFLICT (key) DO NOTHING;
