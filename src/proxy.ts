import { NextResponse, type NextRequest } from 'next/server'

import { DIL_COOKIE, internalPath, prefersEnglish, resolvePath, samePathIn } from '@/i18n/config'

const NOT_FOUND_PATH = '/_yok'

/**
 * Yol çözümü (öneksiz Türkçe, `/en` İngilizce), `/tr/...` → kanonik 308 ve ilk ziyarette dil tercihi.
 * Sayfalar statik kalır: dil yönlendirmesi yalnızca burada yapılır, HTML dil tercihine göre değişmez.
 */
export function proxy(request: NextRequest) {
  const result = resolvePath(request.nextUrl.pathname)
  const url = request.nextUrl.clone()

  // Bilinmeyen yol: hiçbir sayfaya karşılık gelmeyen iç yola yönlendir (kesin 404).
  if (!result) {
    url.pathname = NOT_FOUND_PATH
    return NextResponse.rewrite(url)
  }

  if ('redirect' in result) {
    url.pathname = result.redirect
    return NextResponse.redirect(url, 308)
  }

  // Çerez yoksa ve tarayıcı İngilizceyi Türkçeden önde tutuyorsa Türkçe sayfadan İngilizcesine (307).
  if (
    result.locale === 'tr' &&
    !request.cookies.has(DIL_COOKIE) &&
    prefersEnglish(request.headers.get('accept-language'))
  ) {
    url.pathname = samePathIn(result, 'en')
    return NextResponse.redirect(url, 307)
  }

  url.pathname = internalPath(result)
  return NextResponse.rewrite(url)
}

export const config = {
  // _vercel: Vercel'in kendi uçları (Speed Insights, Analytics) proxy'den geçmez.
  matcher: ['/((?!(?:admin|api|_next|_vercel|media)(?:/|$)|.*\\..*).*)'],
}
