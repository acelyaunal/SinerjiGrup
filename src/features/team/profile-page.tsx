import { PageHero } from "@/components/layout/page-hero";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { ContactIcon } from "@/components/layout/contact-icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PropertyIcon } from "@/components/ui/property-icon";
import { merkezPhoto } from "@/features/home/editorial";
import { EditorialPhoto, PhotoCredit } from "@/features/home/photography";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { displayCompanyPhone } from "@/lib/company-contact";
import { company } from "@/config/company";
import { founderHistory } from "@/features/corporate/company-content";
import { CorporateNavigation, CorporatePage } from "@/features/corporate/page-shell";
import { entityIds, entityUrl, JsonLd } from "@/lib/seo/schema";
import { founderSlug, personPath, teamPath } from "./model";
import { authoredArticles, type DirectoryProfile } from "./repository";
import { founderContent } from "./founder-content";
import "./team.css";

const specialtyIcons = ["coins", "building", "trend", "team", "layers", "home"] as const;

function careerParts(value: string) {
  const [period, ...entries] = value.split(" · ");
  return /^(?:19|20)\d{2}/.test(period) && entries.length ? [period, entries.join(" · ")] : ["", value];
}

export async function MemberProfile({ profile, founder = false, preview = false }: { profile?: DirectoryProfile; founder?: boolean; preview?: boolean }) {
  const articles = profile?.bio && !preview ? await authoredArticles(profile.slug) : [];
  const path = personPath(profile?.slug ?? founderSlug);
  const name = profile?.name ?? company.history.founder;
  const url = entityUrl(path);
  const linkedin = profile?.linkedin ?? (founder ? company.founderLinkedIn?.value : undefined);
  const bio = profile?.bio ?? (founder ? `${name}, Sinerji Group’un kurucusudur. Göktürk Danışmanlık ile başlayan çalışmalarını Sinop’ta yeni bir ekiple sürdürme kararını ${company.history.year} tarihli kuruluş duyurusunda paylaştı.` : undefined);
  const originalPortrait = profile?.portrait === founderContent.portrait;
  const portraitDimensions = originalPortrait
    ? { width: 204, height: 192 }
    : founder ? { width: 1200, height: 1129 } : { width: 480, height: 600 };
  const editorial = !preview;
  const starterBio = editorial && !founder && !bio;
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join("");
  const title = profile?.title ?? "Sinerji Group kurucusu";
  const content = <>
    {!preview && url && <JsonLd data={[
      { "@type": "ProfilePage", "@id": url + "#webpage", url, mainEntity: { "@id": url + "#person" } },
      { "@type": "Person", "@id": url + "#person", name, url, jobTitle: profile?.title ?? (founder ? "Kurucu" : undefined),
        worksFor: profile || founder ? { "@id": entityIds().organization } : undefined,
        knowsAbout: profile?.specialties, sameAs: linkedin ? [linkedin] : undefined,
        image: profile?.portrait ? entityUrl(profile.portrait) : undefined },
    ]} />}
    <div className="team-profile-layout corporate-article-layout">
      <div className="team-profile-content corporate-feature">
        {bio ? <section><Heading size="title">Biyografi</Heading>{bio.split(/\n\s*\n/).map((part,i)=><Text key={i}>{part}</Text>)}</section>
          : starterBio ? <section>
            <Heading size="title">Biyografi</Heading>
            <Text>{name}, Sinerji Group kadrosunda {title.toLocaleLowerCase("tr-TR")} olarak yer alır.</Text>
          </section> : <section><Heading size="title">Görev</Heading><Text>{profile?.title}</Text></section>}
        {starterBio && <section>
          <Heading size="title">Görüşmeye hazırlık</Heading>
          <Text>İlgilendiğiniz ilanın bağlantısını veya aradığınız bölgeyi, gayrimenkul türünü ve bütçe aralığını görüşme talebinizde paylaşabilirsiniz.</Text>
          <ButtonLink href="/gayrimenkul" variant="text">Portföyü inceleyin <span aria-hidden="true">↗</span></ButtonLink>
        </section>}
        {founder && !profile?.timeline?.length && <section>
          <Heading size="title">Danışmanlık geçmişi</Heading>
          <ol className="team-timeline">{founderHistory.map(entry => (
            <li key={entry.year}><time dateTime={String(entry.year)}>{entry.year}</time><Text>{entry.body}</Text></li>
          ))}</ol>
        </section>}
        {([
          ["Kariyer zaman çizelgesi",profile?.timeline], ["Uzmanlık alanları",profile?.specialties],
          ["Eğitim",profile?.education], ["Mesleki yeterlilikler",profile?.certificates],
        ] as const).map(([label, values]) => values?.length ? <section key={label} className={editorial && (label === "Uzmanlık alanları" || label === "Eğitim") ? "founder-half-panel" : undefined}><Heading size="title">{label}</Heading>
          {label === "Kariyer zaman çizelgesi"
            ? <ol className="team-career">{values.map((value, i) => {
              const [period, entry] = careerParts(value);
              return <li key={i}>{editorial ? <><span className="team-career-period" aria-hidden={!period}>{period || "–"}</span><span>{entry}</span></> : value}</li>;
            })}</ol>
            : <ul className={editorial && label === "Uzmanlık alanları" ? "founder-specialties" : editorial && label === "Eğitim" ? "founder-education" : undefined}>
              {values.map((value, i) => {
                if (editorial && label === "Uzmanlık alanları") return <li key={i}><PropertyIcon name={specialtyIcons[i] ?? "layers"} />{value}</li>;
                if (editorial && label === "Eğitim") {
                  const [school, ...details] = value.split(" · ");
                  return <li key={i}><PropertyIcon name="book" /><span><strong>{school}</strong>{details.length > 0 && <span>{details.join(" · ")}</span>}</span></li>;
                }
                return <li key={i}>{value}</li>;
              })}
            </ul>}</section> : null)}
        {profile?.message && <section><Heading size="title">{founder ? "Kurucu mesajı" : "Profil mesajı"}</Heading><Text>{profile.message}</Text></section>}
        {articles.length > 0 && <section><Heading size="title">Sinerji Insights yazıları</Heading>
          <ul>{articles.map(article => <li key={article.slug}><a className="underline" href={`/rehber/${article.slug}`}>{article.title}</a></li>)}</ul>
        </section>}
      </div>
      <aside className="team-profile-aside corporate-related">
        {profile?.portrait && <Image src={profile.portrait} alt={name} {...portraitDimensions}
          sizes={originalPortrait ? "204px" : founder ? "272px" : "(min-width: 768px) 28vw, 80vw"}
          unoptimized={originalPortrait} className="team-portrait" data-original-portrait={originalPortrait || undefined} />}
        {editorial && !profile?.portrait && <div className="team-profile-monogram" aria-hidden="true">{initials}</div>}
        {editorial && <div className="founder-aside-title"><Heading size="title">{name}</Heading><Text>{title}</Text></div>}
        {founder && <a href={company.history.href}>{editorial && <PropertyIcon name="chat" />}Kuruluş duyurusu · LinkedIn</a>}
        {linkedin && <a href={linkedin}>{editorial && <span className="founder-linkedin" aria-hidden="true">in</span>}LinkedIn profili</a>}
        {profile?.email && <a className="team-email" href={`mailto:${profile.email}`}>{editorial && <ContactIcon name="email" />}{profile.email}</a>}
        {founder && company.telephone && <a href={`tel:${company.telephone.value}`}>{editorial && <ContactIcon name="phone" />}{displayCompanyPhone(company.telephone.value)}</a>}
        <ButtonLink className={editorial ? "founder-gold" : undefined} href="/iletisim#iletisim-formu">Danışmanlık talebi {editorial && <span aria-hidden="true">↗</span>}</ButtonLink>
        {editorial && !founder && company.telephone && <a href={`tel:${company.telephone.value}`}><ContactIcon name="phone" />Ofis · {displayCompanyPhone(company.telephone.value)}</a>}
        <ButtonLink href="/iletisim" variant="text">Ofis iletişim bilgileri {editorial && <span aria-hidden="true">›</span>}</ButtonLink>
        {editorial && founder && !!profile?.specialties?.length && <ul className="founder-credentials">
          {profile.timeline?.some(entry => entry.startsWith("1988")) && <li><PropertyIcon name="calendar" /> 1988’de başlayan kariyer</li>}
          {profile.specialties.includes("Finans yönetimi") && <li><PropertyIcon name="layers" /> Finans yönetimi</li>}
          {profile.specialties.includes("Bankacılık") && <li><PropertyIcon name="building" /> Bankacılık deneyimi</li>}
        </ul>}
      </aside>
    </div>
  </>;

  if (!editorial) return <CorporatePage className="team-page" path={preview ? undefined : path} draft={preview} draftLabel="Özel profil önizlemesi" title={name}
    headline={title} intro={founder ? "Bankacılık, finans yönetimi ve danışmanlık kariyeri." : "Sinerji Group kadrosu"}
    ancestors={[{ href: "/kurumsal", label: "Kurumsal" }, ...(!founder ? [{ href: teamPath, label: "Kadromuz" }] : [])]}>{content}</CorporatePage>;

  return <main id="main-content" tabIndex={-1} className="team-page founder-page">
    <PageHero className="founder-hero">
      <div className="founder-hero-background"><EditorialPhoto photo={merkezPhoto} sizes="(min-width: 48rem) 75vw, 100vw" eager /></div>
      <Container className="founder-hero-layout">
        <div className="founder-hero-copy">
          <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, { href: "/kurumsal", label: "Kurumsal" }, ...(!founder ? [{ href: teamPath, label: "Kadromuz" }] : [])]} current={name} path={path} />
          <div className="founder-hero-heading"><Heading as="h1" size="display">{name}</Heading><p>{title}</p></div>
          <Text>{founder ? "Bankacılık, finans yönetimi ve danışmanlık alanlarında uzun yıllara dayanan deneyim." : "Sinerji Group gayrimenkul ekibi"}</Text>
          <p className="founder-photo-credit"><PhotoCredit photo={merkezPhoto} /></p>
        </div>
        {!founder && profile?.portrait && <div className="founder-hero-portrait" data-original-portrait={originalPortrait || undefined}><Image src={profile.portrait} alt="" {...portraitDimensions} unoptimized={originalPortrait} sizes={originalPortrait ? "204px" : "(min-width: 48rem) 330px, 220px"} /></div>}
      </Container>
    </PageHero>
    <Container className="founder-body">
      <CorporateNavigation path={path} className="founder-nav" />
      {content}
    </Container>
  </main>;
}
