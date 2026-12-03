# 로컬 확인 금지

당분간 `npx next dev`, `npm run dev`, localhost 브라우저 확인을 하지 않는다. 포트 3456은 이미 점유되어 있고, 로컬 서버를 다시 띄우면 런타임 오류가 난다. 화면 변경은 로컬 확인 없이 커밋·푸시 후 라이브에 올린다. 자세한 내용은 `.cursor/rules/no-local-preview.mdc`에 있다.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
