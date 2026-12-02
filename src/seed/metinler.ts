import type { IletisimMetinKey } from '@/globals/Iletisim'
import type { UiKey } from '@/globals/UiMetinleri'
import type { Locale } from '@/i18n/config'

import { p, root, text } from './lexical'

/** Arayüz metinleri: Türkçe taslaklardaki metinlerle birebir; İngilizcesi eski sitenin en.json'undan uyarlandı. */
export const UI: Record<Locale, Record<UiKey, string>> = {
  tr: {
    logoEk: 'Yazılım · Hat',
    navYazilar: 'Yazılar',
    navProjeler: 'Projeler',
    navFotograflar: 'Fotoğraflar',
    navIletisim: 'İletişim',
    anaMenu: 'Menü',
    telif: '© {yil} Mustafa Genç',
    hepsi: 'Hepsi',
    suzYazilar: 'Yazılar',
    suzProjeler: 'Projeler',
    suzFotograflar: 'Fotoğraflar',
    suzYerImleri: 'Yer imleri',
    yazilim: 'Yazılım',
    hat: 'Hat',
    turYazi: 'Yazı',
    turProje: 'Proje',
    turFotograf: 'Fotoğraf',
    turYerImi: 'Yer imi',
    sonPaylasimlar: 'Son paylaşımlar',
    dahaFazla: 'Daha fazla göster',
    okumaKisa: '{n} dk',
    okumaUzun: '{n} dk okuma',
    yazilarBaslik: 'Yazılar',
    yazilarAciklama: 'Yazılım, hat ve ikisinin arasında kalan şeyler üzerine notlar.',
    yazilarAra: 'Yazılarda ara…',
    yazilarBos: 'Aramanıza uyan yazı bulunamadı.',
    geriYazilar: '← Yazılar',
    buYazida: 'Bu yazıda',
    paylas: 'Paylaş',
    baglantiyiKopyala: 'Bağlantıyı kopyala',
    kopyalandi: 'Kopyalandı',
    onceki: 'Önceki',
    sonraki: 'Sonraki',
    projelerBaslik: 'Projeler',
    projelerAciklama: 'İşim dışında geliştirdiğim, çoğu açık kaynak projeler.',
    projeSayaci: '{n} proje',
    oneCikan: 'Öne çıkan',
    geriProjeler: '← Projeler',
    siteyiAc: 'Siteyi aç',
    kunyeTur: 'Tür',
    kunyeTeknolojiler: 'Teknolojiler',
    kunyeDurum: 'Durum',
    durumGelistiriliyor: 'Geliştiriliyor',
    durumTamamlandi: 'Tamamlandı',
    durumArsiv: 'Arşiv',
    ekranGoruntuleri: 'Ekran görüntüleri',
    ilgiliYazilar: 'İlgili yazılar',
    fotograflarBaslik: 'Fotoğraflar',
    fotograflarAciklama: 'Yoldan, doğadan ve gündelik hayattan gözüme takılan kareler.',
    fotografSayaci: '{n} fotoğraf',
    geriFotograflar: '← Fotoğraflar',
    kapat: 'Kapat',
    bulunamadiBaslik: 'Sayfa bulunamadı',
    bulunamadiMetin: 'Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.',
    anaSayfayaDon: '← Ana sayfaya dön',
  },
  en: {
    logoEk: 'Software · Calligraphy',
    navYazilar: 'Writings',
    navProjeler: 'Projects',
    navFotograflar: 'Photos',
    navIletisim: 'Contact',
    anaMenu: 'Menu',
    telif: '© {yil} Mustafa Genç',
    hepsi: 'All',
    suzYazilar: 'Writings',
    suzProjeler: 'Projects',
    suzFotograflar: 'Photos',
    suzYerImleri: 'Bookmarks',
    yazilim: 'Software',
    hat: 'Calligraphy',
    turYazi: 'Writing',
    turProje: 'Project',
    turFotograf: 'Photo',
    turYerImi: 'Bookmark',
    sonPaylasimlar: 'Recent',
    dahaFazla: 'Show more',
    okumaKisa: '{n} min',
    okumaUzun: '{n} min read',
    yazilarBaslik: 'Writings',
    yazilarAciklama: 'Notes on software, calligraphy and what lies between.',
    yazilarAra: 'Search writings…',
    yazilarBos: 'No writings match your search.',
    geriYazilar: '← Writings',
    buYazida: 'In this post',
    paylas: 'Share',
    baglantiyiKopyala: 'Copy link',
    kopyalandi: 'Copied',
    onceki: 'Previous',
    sonraki: 'Next',
    projelerBaslik: 'Projects',
    projelerAciklama: 'Projects I build outside my day job, most of them open source.',
    projeSayaci: '{n} projects',
    oneCikan: 'Featured',
    geriProjeler: '← Projects',
    siteyiAc: 'Open site',
    kunyeTur: 'Type',
    kunyeTeknolojiler: 'Technologies',
    kunyeDurum: 'Status',
    durumGelistiriliyor: 'In development',
    durumTamamlandi: 'Completed',
    durumArsiv: 'Archived',
    ekranGoruntuleri: 'Screenshots',
    ilgiliYazilar: 'Related writings',
    fotograflarBaslik: 'Photos',
    fotograflarAciklama: 'Frames that caught my eye from the road, nature and everyday life.',
    fotografSayaci: '{n} photos',
    geriFotograflar: '← Photos',
    kapat: 'Close',
    bulunamadiBaslik: 'Page not found',
    bulunamadiMetin: 'The page you are looking for may have moved or never existed.',
    anaSayfayaDon: '← Back to home',
  },
}

const link = (url: string, t: string, newTab = false) => ({
  type: 'link',
  version: 3,
  direction: 'ltr',
  format: '',
  indent: 0,
  fields: { url, newTab, linkType: 'custom' },
  children: [text(t)],
})

/** Ana sayfa: §8.3'teki metin. Bağlantılar: LinkedIn, ENKA bilgi kartı (#kart-enka), sitkicoban.com. */
export const ANASAYFA = {
  tr: {
    selam: 'Merhaba, ben Mustafa.',
    unvan: 'Full-stack geliştirici ve hat talebesi.',
    giris: root(
      p(
        text(
          '20 yılı aşkın süredir yazılım geliştirme alanında çalışıyorum. .NET ve web teknolojilerinde uzmanım ve farklı sektörlerdeki ',
        ),
        link('https://www.linkedin.com/in/mustafagenc', 'çeşitli projelerde', true) as never,
        text(' görev aldım. Şu anda '),
        link('#kart-enka', 'ENKA İnşaat ve Sanayi A.Ş.') as never,
        text(' bünyesinde Kıdemli Yazılım Geliştirici olarak çalışıyorum.'),
      ),
      p(
        text('Yazılımın dışında hat sanatıyla uğraşıyorum. Hattat '),
        link('https://sitkicoban.com', 'Sıtkı Çoban', true) as never,
        text("'dan Rik'a ve Sülüs dersleri alıyorum."),
      ),
      p(
        text(
          "Rik'a derslerinde Osmanlı Türkçesini okuyup yazma pratiğimi pekiştirmek için kendime bir öğrenme aracı olarak ",
        ),
        link('https://rikapp.tr', "Rik'a Hat Atölyesi", true) as never,
        text("'ni geliştirdim."),
      ),
    ),
    meta: {
      baslik: '',
      aciklama:
        'Mustafa Genç: 20 yılı aşkın deneyimli full-stack yazılım geliştirici ve hat talebesi. Yazılar, açık kaynak projeler ve hat çalışmaları.',
    },
    kartlar: {
      enka: {
        baslik: 'ENKA İnşaat ve Sanayi A.Ş.',
        aciklama:
          "ENKA, 1957'de kurulan, uluslararası inşaat ve sanayi devidir. Enerji, gayrimenkul ve üretim alanlarında da faaliyet gösterir. Türkiye ve dünyada büyük projelere imza atmıştır.",
        tarihMetni: "Mart 2019'da dahil oldum",
      },
    },
  },
  en: {
    selam: "Hi, I'm Mustafa.",
    unvan: 'Full-stack developer and calligraphy student.',
    giris: root(
      p(
        text(
          "I've been working in software development for over 20 years. I specialise in .NET and web technologies and have worked on ",
        ),
        link('https://www.linkedin.com/in/mustafagenc', 'various projects', true) as never,
        text(' across different industries. I currently work as a Senior Software Developer at '),
        link('#kart-enka', 'ENKA İnşaat ve Sanayi A.Ş.') as never,
        text('.'),
      ),
      p(
        text(
          'Outside of software, I practise the art of calligraphy. I take Riq’a and Thuluth lessons from calligrapher ',
        ),
        link('https://sitkicoban.com', 'Sıtkı Çoban', true) as never,
        text('.'),
      ),
      p(
        text("During my Riq'a lessons, I built "),
        link('https://rikapp.tr', "Rik'a Hat Atölyesi", true) as never,
        text(
          ' as a personal learning tool to strengthen my Ottoman Turkish reading and writing practice.',
        ),
      ),
    ),
    meta: {
      baslik: '',
      aciklama:
        'Mustafa Genç: full-stack software developer with over 20 years of experience and a student of Islamic calligraphy. Writings, open source projects and calligraphy work.',
    },
    kartlar: {
      enka: {
        baslik: 'ENKA İnşaat ve Sanayi A.Ş.',
        aciklama:
          'Founded in 1957, ENKA is an international construction and industrial giant, also active in energy, real estate and manufacturing, with major projects in Türkiye and around the world.',
        tarihMetni: 'Joined in March 2019',
      },
    },
  },
}

export const KART_URL = {
  enka: 'https://www.enka.com/',
} as const

export const SOSYAL = {
  github: 'https://github.com/mustafagenc',
  linkedin: 'https://www.linkedin.com/in/mustafagenc',
  instagram: 'https://instagram.com/mustafagenc',
}

export const ILETISIM: Record<
  Locale,
  {
    baslik: string
    aciklama: string
    konular: Record<string, string>
    metinler: Record<IletisimMetinKey, string>
    aydinlatma: unknown
  }
> = {
  tr: {
    baslik: 'İletişim',
    aciklama:
      'Bir proje, bir iş birliği ya da hat üzerine konuşmak isterseniz yazabilir veya kısa bir görüşme planlayabilirsiniz.',
    konular: { proje: 'Proje / iş birliği', yazilim: 'Yazılım', hat: 'Hat', diger: 'Diğer' },
    metinler: {
      formBaslik: 'Mesaj gönderin',
      formAd: 'Ad',
      formAdYer: 'Adınız',
      formEposta: 'E-posta',
      formEpostaYer: 'ornek@eposta.com',
      formKonu: 'Konu',
      formMesaj: 'Mesaj',
      formMesajYer: 'Mesajınız…',
      formOnayBaglanti: 'Aydınlatma metnini',
      formOnayMetin:
        'okudum; mesajıma yanıt verilebilmesi için bilgilerimin kullanılmasını kabul ediyorum.',
      formGonder: 'Gönder',
      formGonderiliyor: 'Gönderiliyor…',
      formIpucu: 'Genellikle birkaç gün içinde dönüyorum.',
      formBasariBaslik: 'Mesajınız iletildi.',
      formBasariMetin: 'Teşekkürler, en kısa sürede dönüş yapacağım.',
      formAdHata: 'Adınızı yazın.',
      formEpostaHata: 'Geçerli bir e-posta adresi yazın.',
      formKonuHata: 'Bir konu seçin.',
      formMesajHata: 'Mesajınızı yazın.',
      formOnayHata: 'Devam etmek için onaylayın.',
      formHata: 'Mesaj gönderilemedi. Lütfen biraz sonra yeniden deneyin.',
      formKullanilamaz: 'Form şu an gönderilemiyor. Lütfen daha sonra yeniden deneyin.',
      gorusmeBaslik: 'Görüşme planlayın',
      gorusmeAciklama: '15 dakikalık bir çevrim içi görüşme için uygun bir zaman seçin.',
      gorusmeAc: 'Takvimi aç',
      aydinlatmaBaslik: 'Aydınlatma metni',
      iletisimeDon: '← İletişim',
    },
    aydinlatma: root(
      p(
        text(
          'Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında, iletişim formu aracılığıyla paylaştığınız kişisel verilerin nasıl işlendiğini açıklar.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Hangi veriler işlenir?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(text('Formda yazdığınız ad, e-posta adresi, seçtiğiniz konu ve mesajınız.')),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Ne amaçla işlenir?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'Yalnızca mesajınıza yanıt verebilmek için. Mesajınız veritabanına kaydedilmez; e-posta olarak iletilir ve e-posta kutusunda saklanır.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Kimlerle paylaşılır?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'Mesajın e-posta olarak iletilmesi için e-posta hizmet sağlayıcısı (Resend) kullanılır. Veriler başka hiçbir üçüncü kişiyle paylaşılmaz ve pazarlama amacıyla kullanılmaz.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Haklarınız')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          "KVKK'nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini ya da silinmesini isteme haklarına sahipsiniz. Bunun için aynı form üzerinden yazabilirsiniz.",
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Çerezler ve ziyaret istatistikleri')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          "Sitenin nasıl kullanıldığını anlamak için Google Tag Manager üzerinden Google Analytics kullanılır. Google Analytics tarayıcınıza çerez yazar; ziyaret ettiğiniz sayfalar, tarayıcı ve cihaz bilgileri ile kısaltılmış IP adresiniz gibi teknik veriler Google'a (Google Ireland Ltd. ve Google LLC, ABD) iletilir ve yalnızca istatistik amacıyla kullanılır.",
        ),
      ),
      p(
        text(
          "Bu çerezleri tarayıcınızın ayarlarından silebilir ya da engelleyebilirsiniz. Google Analytics ölçümünden tamamen çıkmak için Google'ın tarayıcı eklentisini (tools.google.com/dlpage/gaoptout) kullanabilirsiniz. Ayrıca sayfa hızını ölçen Vercel Speed Insights ve Vercel Analytics çerez kullanmaz ve sizi tanımlamaz.",
        ),
      ),
    ),
  },
  en: {
    baslik: 'Contact',
    aciklama:
      'If you would like to talk about a project, a collaboration or calligraphy, you can write to me or schedule a short call.',
    konular: {
      proje: 'Project / collaboration',
      yazilim: 'Software',
      hat: 'Calligraphy',
      diger: 'Other',
    },
    metinler: {
      formBaslik: 'Send a message',
      formAd: 'Name',
      formAdYer: 'Your name',
      formEposta: 'Email',
      formEpostaYer: 'you@example.com',
      formKonu: 'Topic',
      formMesaj: 'Message',
      formMesajYer: 'Your message…',
      formOnayBaglanti: 'I have read the privacy notice',
      formOnayMetin: 'and agree that my details may be used to reply to my message.',
      formGonder: 'Send',
      formGonderiliyor: 'Sending…',
      formIpucu: 'I usually reply within a few days.',
      formBasariBaslik: 'Your message has been sent.',
      formBasariMetin: 'Thank you, I will get back to you soon.',
      formAdHata: 'Please enter your name.',
      formEpostaHata: 'Please enter a valid email address.',
      formKonuHata: 'Please choose a topic.',
      formMesajHata: 'Please write your message.',
      formOnayHata: 'Please confirm to continue.',
      formHata: 'The message could not be sent. Please try again shortly.',
      formKullanilamaz: 'The form is unavailable right now. Please try again later.',
      gorusmeBaslik: 'Schedule a call',
      gorusmeAciklama: 'Pick a suitable time for a 15-minute online call.',
      gorusmeAc: 'Open calendar',
      aydinlatmaBaslik: 'Privacy notice',
      iletisimeDon: '← Contact',
    },
    aydinlatma: root(
      p(
        text(
          'This notice explains how the personal data you share through the contact form is processed.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('What data is processed?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(text('The name, email address, topic and message you enter in the form.')),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Why?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'Only to reply to your message. Your message is not stored in a database; it is delivered and kept as an email.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Who is it shared with?')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'An email delivery provider (Resend) is used to deliver the message. Your data is not shared with anyone else or used for marketing.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Your rights')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'You may ask whether your data is processed and request that it be corrected or deleted by writing through the same form.',
        ),
      ),
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        children: [text('Cookies and visit statistics')],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
      p(
        text(
          'Google Analytics, loaded through Google Tag Manager, is used to understand how the site is used. Google Analytics sets cookies in your browser; technical data such as the pages you visit, browser and device information and your truncated IP address are sent to Google (Google Ireland Ltd. and Google LLC, USA) and used for statistics only.',
        ),
      ),
      p(
        text(
          "You can delete or block these cookies in your browser settings. To opt out of Google Analytics entirely, you can use Google's browser add-on (tools.google.com/dlpage/gaoptout). Vercel Speed Insights and Vercel Analytics, which measure page speed, use no cookies and do not identify you.",
        ),
      ),
    ),
  },
}

/** Fotoğraf etiketleri (seed): hat etiketlerinde `hatMi: true` (akışta "Fotoğraf · Hat" yazar). */
export const FOTOGRAF_ETIKETLERI = [
  { slug: 'rika', sira: 1, hatMi: true, ad: { tr: "Rik'a", en: 'Riq’a' } },
  { slug: 'sulus', sira: 2, hatMi: true, ad: { tr: 'Sülüs', en: 'Thuluth' } },
  { slug: 'mesk', sira: 3, hatMi: true, ad: { tr: 'Meşk', en: 'Practice' } },
  { slug: 'sehir', sira: 4, hatMi: false, ad: { tr: 'Şehir', en: 'City' } },
  { slug: 'doga', sira: 5, hatMi: false, ad: { tr: 'Doğa', en: 'Nature' } },
  { slug: 'yol', sira: 6, hatMi: false, ad: { tr: 'Yol', en: 'Road' } },
]
