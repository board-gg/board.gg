/** Chrome DevTools가 프로브하는 /.well-known/appspecific/com.chrome.devtools.json
 *  에 200 응답해 개발 서버 로그의 404 노이즈를 제거한다. */
export function GET() {
  return Response.json({});
}
