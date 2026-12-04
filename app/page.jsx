import Image from "next/image";
import Link from "next/link";
import ProductsGrid from '@/components/ProductsGrid';
import IntroAnimation from '@/components/IntroAnimation';
import JsonLd from '@/components/JsonLd';
import { getProductsSafe } from '@/lib/products';
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site';
import { FAQ } from '@/lib/faq';
import styles from './page.module.css';

// الصفحة تنبني على السيرفر (جوجل بيشوف المنتجات مباشرة) وتتحدث كل 10 دقائق،
// وفوراً لما تعدّل منتج من لوحة التحكم
export const revalidate = 600;

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.3.8-.4.4-.6.8-.8 1.3-.2.4-.3 1-.4 2.1C2.6 9.9 2.6 10.3 2.6 12s0 3.5.1 4.7c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.3.4.4.8.6 1.3.8.4.2 1 .3 2.1.4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.3-.8.4-.4.6-.8.8-1.3.2-.4.3-1 .4-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.3-.4-.4-.8-.6-1.3-.8-.4-.2-1-.3-2.1-.4C15.5 4 15.1 4 12 4zm0 3.1a4.9 4.9 0 110 9.8 4.9 4.9 0 010-9.8zm0 8.1a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zm6.2-8.3a1.1 1.1 0 11-2.3 0 1.1 1.1 0 012.3 0z" />
    </svg>
  );
}

function buildStructuredData(products) {
  const storeId = `${SITE_URL}/#store`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": storeId,
      name: SITE.name,
      alternateName: [SITE.arabicName, SITE.shortName, "شموع هيا", "natureby.haya"],
      description:
        "Handmade soy scented candles and candle gift sets, hand-poured in Amman, Jordan, with delivery across Amman.",
      url: SITE_URL,
      logo: absoluteUrl(SITE.logo),
      image: [absoluteUrl(SITE.ogImage)],
      sameAs: [SITE.instagram],
      address: { "@type": "PostalAddress", addressLocality: "Amman", addressCountry: "JO" },
      areaServed: { "@type": "City", name: "Amman" },
      currenciesAccepted: "JOD",
      paymentAccepted: "Cash",
      priceRange: "JOD",
      knowsLanguage: ["en", "ar"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      alternateName: [SITE.arabicName, SITE.shortName],
      url: SITE_URL,
      inLanguage: ["en", "ar"],
      publisher: { "@id": storeId },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.flatMap((item) => [
        { "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } },
        { "@type": "Question", name: item.qAr, acceptedAnswer: { "@type": "Answer", text: item.aAr } },
      ]),
    },
    ...(products.length > 0
      ? [{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Haya handmade candles",
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/product/${p.id}`,
            name: p.name,
          })),
        }]
      : []),
  ];
}

export default async function HomePage() {
  const products = await getProductsSafe();

  return (
    <main className={styles.page} style={{ direction: 'ltr', textAlign: 'left' }}>
      <JsonLd data={buildStructuredData(products)} />
      <IntroAnimation />

      {/* ── 1. Hero & Navbar ── */}
      <header className={`${styles.hero} ${styles.isolate}`} id="home">
        <div className={`${styles.heroBg} ${styles.isolate}`}>
          <Image
            src="/products/Candleengagement.png"
            alt="Handmade scented candles by Haya, Amman"
            fill
            priority
            sizes="100vw"
            className={styles.bgImg}
          />
        </div>
        <nav className={styles.nav} aria-label="Main">
          <div className={styles.navLinks}>
            <a href="#home">Home</a>
            <a href="#products">Products</a>
          </div>
          <a className={styles.brand} href="#home" aria-label="Haya Candle Store, home">
            <div className={styles.brandMain}>HAYA</div>
            <div className={styles.brandSub}>CANDLE STORE</div>
          </a>
          <div className={styles.navLinks}>
            <a href="#story">Our Story</a>
            <a href="#faq">FAQ</a>
          </div>
        </nav>

        <div className={styles.heroCopy} style={{ direction: 'ltr', textAlign: 'right', marginLeft: 'auto', marginRight: '5%' }}>
          <div className={styles.kicker} style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>HANDMADE CANDLES · AMMAN, JORDAN</div>
          <h1 className={styles.heroTitle} style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>
            Warmth<br /><em>in Every</em> Detail
            <span className={styles.srOnly}> - Handmade Scented Candles in Amman, Jordan</span>
          </h1>
          <p style={{ direction: 'ltr', unicodeBidi: 'plaintext', textAlign: 'right' }}>
            Hand-poured natural soy candles with cozy scents and elegant designs, delivered across Amman.
          </p>
          <p lang="ar" dir="rtl" className={styles.heroArabic}>شموع معطرة مصنوعة يدوياً في عمّان</p>
          <a className={styles.cta} href="#products" style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>Shop Collection</a>
        </div>
      </header>

      {/* ── 2. Info Strip ── */}
      <section className={styles.infoStrip} aria-label="Why shop with Haya">
        <div className={styles.infoTitle}>
          <span>Discover</span>
          <strong>The Haya Experience</strong>
        </div>
        <div className={styles.infoField}>
          <div className={styles.infoIcon} aria-hidden="true">🚚</div>
          <div><small>Delivery</small><span>Across Amman</span></div>
        </div>
        <div className={styles.infoField}>
          <div className={styles.infoIcon} aria-hidden="true">🎁</div>
          <div><small>Discount</small><span>15% Over 13 JOD</span></div>
        </div>
        <div className={styles.infoField}>
          <div className={styles.infoIcon} aria-hidden="true">💵</div>
          <div><small>Payment</small><span>Cash on Delivery</span></div>
        </div>
        <a href="#products" className={styles.bookBtn}>Shop Now</a>
      </section>

      {/* ── 3. Highlights Preview ── */}
      <section className={`${styles.section} ${styles.center}`}>
        <div className={styles.eyebrow}>Our Collection</div>
        <h2 className={styles.sectionTitle}>Featured Candles</h2>
        <div className={styles.dishes}>
          <article className={styles.dish}>
            <div className={styles.dishImg}>
              <Image src="/products/pack.jpg" alt="Natural citrus soy candle with dried orange slices" fill sizes="(max-width: 850px) 100vw, 33vw" />
            </div>
            <div className={styles.dishInfo}>
              <h3>Citrus Delight</h3>
              <p>Natural soy wax, dried orange slices, invigorating fresh aroma</p>
            </div>
          </article>
          <article className={styles.dish}>
            <div className={styles.dishImg}>
              <Image src="/products/wood.jpeg" alt="Scented candle on a rustic wooden base" fill sizes="(max-width: 850px) 100vw, 33vw" />
            </div>
            <div className={styles.dishInfo}>
              <h3>Wooden Base Candle</h3>
              <p>Natural rustic wooden base, double wick, a touch of pure elegance</p>
            </div>
          </article>
          <article className={styles.dish}>
            <div className={styles.dishImg}>
              <Image src="/products/pakege.jpg" alt="Luxury candle gift set in gift packaging" fill sizes="(max-width: 850px) 100vw, 33vw" />
            </div>
            <div className={styles.dishInfo}>
              <h3>Luxury Gift Set</h3>
              <p>Exquisite gift packaging combining a signature candle and companion piece</p>
            </div>
          </article>
        </div>
      </section>

      {/* ── 4. Main Products Section ── */}
      <section id="products" className={styles.section}>
        <div className={styles.center}>
          <div className={styles.eyebrow}>Shop</div>
          <h2 className={styles.sectionTitle}>Scented Candles &amp; Gift Sets</h2>
        </div>

        <ProductsGrid products={products} />
        {products.length === 0 && (
          <p style={{ textAlign: 'center', color: '#6E6656' }}>No products available at the moment.</p>
        )}
      </section>

      {/* ── 5. Story Section ── */}
      <section className={styles.story} id="story" style={{ direction: 'ltr' }}>
        <div className={`${styles.storyImg} ${styles.imgBox}`}>
          <Image src="/products/CandlePalestine.png" alt="Hand-poured candle made in Amman" fill sizes="(max-width: 850px) 100vw, 48vw" className={styles.bgImg} />
        </div>
        <div className={styles.storyCopy} style={{ textAlign: 'left', direction: 'ltr' }}>
          <div className={styles.eyebrow}>Our Philosophy</div>
          <h2 className={styles.sectionTitle}>Every Candle Tells a Story</h2>
          <p>
            At Haya Store, every candle starts with a simple vision: bringing warmth to your home. We hand-pour every batch in Amman, curate captivating fragrances, and package each piece as a treasured gift for you or your loved ones.
          </p>
          <a
            className={styles.storyLink}
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Follow Our Journey
          </a>
        </div>
      </section>

      {/* ── 6. Why Haya Store ── */}
      <section className={styles.experience} style={{ direction: 'ltr' }}>
        <article className={styles.exp} style={{ textAlign: 'left' }}>
          <div className={styles.expNumber}>01</div>
          <h3>Handcrafted Artistry</h3>
          <p>Each candle is poured and decorated by hand with meticulous care, free from automated production lines.</p>
        </article>
        <article className={styles.exp} style={{ textAlign: 'left' }}>
          <div className={styles.expNumber}>02</div>
          <h3>Natural Ingredients</h3>
          <p>Pure soy wax and premium fragrance oils for a clean, non-toxic, and long-lasting aroma.</p>
        </article>
        <article className={styles.exp} style={{ textAlign: 'left' }}>
          <div className={styles.expNumber}>03</div>
          <h3>Gift-Ready Packaging</h3>
          <p>Elegant and refined presentation makes every order ready to delight as a gift upon arrival.</p>
        </article>
      </section>

      {/* ── 7. Arabic intro (most searches in Jordan are in Arabic) ── */}
      <section className={styles.arabicSection} lang="ar" dir="rtl" aria-labelledby="ar-title">
        <div className={styles.eyebrow}>متجر هيا للشموع</div>
        <h2 id="ar-title" className={styles.arabicTitle}>شموع معطرة مصنوعة يدوياً في عمّان، الأردن</h2>
        <p>
          في متجر هيا بنصنع كل شمعة بإيدينا من شمع الصويا الطبيعي وزيوت عطرية فاخرة، عشان تعطي بيتك دفا ورائحة بتدوم.
          عنا شموع فردية وبكجات هدايا بتقدر تختار روائحها بنفسك، مثالية لأعياد الميلاد والخطوبة والمناسبات وهدايا الأحباب.
        </p>
        <ul className={styles.arabicList}>
          <li>🚚 توصيل لجميع مناطق عمّان</li>
          <li>💵 الدفع عند الاستلام</li>
          <li>🎁 خصم 15% على الطلبات فوق 13 دينار</li>
          <li>🕯️ صناعة يدوية 100%</li>
        </ul>
        <a href="#products" className={styles.cta}>تسوّق الآن</a>
      </section>

      {/* ── 8. Gallery ── */}
      <section className={styles.section} id="gallery" style={{ paddingBottom: 0 }}>
        <div className={styles.center}>
          <div className={styles.eyebrow}>From Our Studio</div>
          <h2 className={styles.sectionTitle}>Visual Moments</h2>
        </div>
        <div className={styles.gallery}>
          <div className={`${styles.g1} ${styles.imgBox}`}><Image src="/products/malod.jpg" alt="Handmade candle details" fill sizes="(max-width: 850px) 50vw, 30vw" /></div>
          <div className={styles.imgBox}><Image src="/products/ward.jpg" alt="Heart design scented candle" fill sizes="(max-width: 850px) 50vw, 23vw" /></div>
          <div className={`${styles.g3} ${styles.imgBox}`}><Image src="/products/gard.jpg" alt="Candle for special occasions" fill sizes="(max-width: 850px) 50vw, 43vw" /></div>
          <div className={styles.imgBox}><Image src="/products/cup.jpeg" alt="Candle in a cup with wooden lid" fill sizes="(max-width: 850px) 50vw, 23vw" /></div>
        </div>
      </section>

      {/* ── 9. FAQ (English + Arabic) ── */}
      <section className={styles.section} id="faq">
        <div className={styles.center}>
          <div className={styles.eyebrow}>Good to Know · أسئلة شائعة</div>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        </div>
        <div className={styles.faqList}>
          {FAQ.map((item) => (
            <details key={item.q} className={styles.faqItem}>
              <summary>
                <span className={styles.faqQ}>
                  <span>{item.q}</span>
                  <span lang="ar" dir="rtl" className={styles.faqAr}>{item.qAr}</span>
                </span>
              </summary>
              <p>{item.a}</p>
              <p lang="ar" dir="rtl" className={styles.faqAr}>{item.aAr}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── 10. Brand Story ── */}
      <section className={styles.brandStory} style={{ direction: 'ltr' }}>
        <div className={`${styles.brandStoryImg} ${styles.imgBox}`}>
          <Image src="/products/cup.jpeg" alt="Haya candle in a cup" fill sizes="(max-width: 850px) 100vw, 50vw" className={styles.bgImg} />
        </div>
        <div className={styles.brandStoryCopy} style={{ textAlign: 'left', direction: 'ltr' }}>
          <h2 className={styles.brandStoryHeading}>The Brand Story</h2>
          <p>
            Haya Store started from a simple passion for candle-making at home, evolving into a haven for anyone seeking warmth, serenity, and beauty in their day. Every collection we create carries our signature touch.
          </p>
          <a className={styles.brandStoryBtn} href="#products">Shop Now</a>
        </div>
      </section>

      {/* ── 11. Final CTA ── */}
      <section
        className={`${styles.finalCta} ${styles.isolate}`}
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', direction: 'ltr', padding: '0 20px' }}
      >
        <Image src="/products/sham3.jpg" alt="" fill sizes="100vw" className={styles.bgImg} />
        <div className={styles.finalCtaContent} style={{ alignItems: 'center', textAlign: 'center', direction: 'ltr' }}>
          <div className={styles.eyebrow} style={{ letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '10px' }}>DON&apos;T MISS OUT</div>
          <h2 className={styles.sectionTitle} style={{ color: '#fff', direction: 'ltr', unicodeBidi: 'plaintext', fontSize: '3rem', marginBottom: '25px' }}>Ready to Light Up Your Evening?</h2>
          <a className={styles.cta} href="#products" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Shop Now
          </a>
        </div>
      </section>

      {/* ── 12. Footer ── */}
      <footer className={styles.siteFooter} id="contact" style={{ direction: 'ltr', textAlign: 'left' }}>
        <div className={styles.footerTop} style={{ direction: 'ltr', textAlign: 'left' }}>
          <div>
            <div className={styles.footerBrand}>HAYA</div>
            <div className={styles.footerSub}>CANDLE STORE</div>
            <p lang="ar" dir="rtl" className={styles.footerArabic}>متجر هيا للشموع · عمّان</p>
          </div>
          <div className={styles.footerCols} style={{ direction: 'ltr', textAlign: 'left' }}>
            <div>
              <h3 className={styles.footerHeading}>Location</h3>
              <p>Amman, Jordan</p>
              <p>Delivery across Amman</p>
              <p>Cash on delivery</p>
            </div>
            <div>
              <h3 className={styles.footerHeading}>Quick Links</h3>
              <a href="#products">Products</a>
              <a href="#story">Our Story</a>
              <a href="#faq">FAQ</a>
              <Link href="/checkout" prefetch={false}>Checkout</Link>
            </div>
            <div>
              <h3 className={styles.footerHeading}>Follow Us</h3>
              <div className={styles.socialRow} style={{ justifyContent: 'flex-start' }}>
                <a
                  className={styles.socialIcon}
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Haya candles on Instagram"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)' }}
                >
                  <InstagramIcon />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.copyright} style={{ direction: 'ltr', textAlign: 'left' }}>© {new Date().getFullYear()} HAYA CANDLE STORE · All rights reserved</div>
      </footer>
    </main>
  );
}
