import Script from 'next/script'

/** Google Tag Manager kapsayıcısı; `GTM_ID` ortam değişkeniyle değiştirilebilir. */
const GTM_ID = process.env.GTM_ID || 'GTM-N492KXFK'

/**
 * Google Tag Manager (Google Analytics bu kapsayıcıdan yönetilir). Yalnızca canlıda (Vercel Production)
 * yüklenir: yerel geliştirme ve önizleme dağıtımları ölçümü kirletmez. Çerez yazdığı için aydınlatma metninde
 * belirtilir.
 */
export function GoogleTagManager() {
  if (process.env.VERCEL_ENV !== 'production' || !/^GTM-[A-Z0-9]+$/.test(GTM_ID)) return null
  return (
    <>
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
          height="0"
          width="0"
          style={{ display: 'none', visibility: 'hidden' }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  )
}
