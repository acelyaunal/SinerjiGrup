import { DistrictGuide, type DistrictSlug } from "./district-guide";
import { PageHero } from "@/components/layout/page-hero";
import { TabNav } from "@/components/layout/tab-nav";
import { linkedAuthor } from "@/features/team/repository";
import { personPath } from "@/features/team/model";
import Image from "next/image";
import { NeighborhoodLinks } from "./neighborhood-links";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Heading,Text } from "@/components/ui/typography";
import { inceburunPhoto,merkezPhoto } from "@/features/home/editorial";
import { EditorialPhoto,PhotoCredit } from "@/features/home/photography";
import { propertyRepository } from "@/features/property/repository";
import { parseCriteria } from "@/features/property/search";
import { ListingCard } from "@/features/property/listing-card";
import { pageMetadata } from "@/lib/seo/metadata";
import { editorialSeo } from "@/lib/seo/repository";
import { entityIds, entityUrl, JsonLd } from "@/lib/seo/schema";
import { basisLabels,districtNames,insightHref,neighborhoodNames,type Insight } from "./model";
import { insights } from "./repository";
import { KnowledgeCenter } from "./knowledge-center";
import { DistrictOverview } from "./district-overview";
import "./insights.css";
import "@/features/property/property.css";

const number=new Intl.NumberFormat("tr-TR",{ maximumFractionDigits:2 });
const date=new Intl.DateTimeFormat("tr-TR",{dateStyle:"long",timeZone:"Europe/Istanbul"});
const kindNames={article:"Rehber",regional_guide:"Bölge dosyası",market_report:"Piyasa analizi"};
const categories = {
  0: {title:"Sinop Gayrimenkul Bilgi Merkezi",href:"/bilgi-merkezi",description:"Sinop’ta ev ve arsa alırken ya da mülkünüzü satışa hazırlarken kullanabileceğiniz kontrol listelerini, resmî kaynakları ve ilçe rehberlerini inceleyin."},
  2: {title:"Sinop bölge rehberleri",href:"/bolgeler",description:"Sinop’un dokuz ilçesini, konumlarını ve gayrimenkul araştırırken dikkat edilecek noktaları keşfedin."},
} as const;

type HubIndex = keyof typeof categories;
type Photo=Insight["editorial"]["photo"];

function sharingPhoto(photo?: Photo) {
  if (!photo) return undefined;
  if (typeof photo === "object") return { url: photo.url, alt: photo.alt };
  return photo === "sinop-merkez"
    ? { url: "/media/sinop-merkez-960.webp", alt: merkezPhoto.alt }
    : { url: "/media/sinop-inceburun-1440.webp", alt: inceburunPhoto.alt };
}

export async function insightMetadata(item: Insight) {
  const path = insightHref(item);
  const override = await editorialSeo(path);
  return pageMetadata(override?.title?.trim() || item.title, override?.description?.trim() || item.editorial.summary, path,
    { article: true, image: sharingPhoto(item.editorial.photo) });
}

const hubPageSize = 24;
export type HubQuery = { sayfa?: string | string[] };

async function hubEntries(index: HubIndex, query: HubQuery) {
  if (query.sayfa !== undefined && (typeof query.sayfa !== "string" || !/^[1-9]\d{0,4}$/.test(query.sayfa))) notFound();
  const page = Number(query.sayfa ?? 1);
  const filter = { limit: hubPageSize + 1, offset: (page - 1) * hubPageSize };
  const rows = await insights(index === 0 ? { ...filter, kind: "article" }
    : { ...filter, kind: "regional_guide", districtOnly: true });
  if (page > 1 && !rows.length) notFound();
  return { page, items: rows.slice(0, hubPageSize), next: rows.length > hubPageSize };
}

const hubHref = (path: string, page: number) => page > 1 ? `${path}?sayfa=${page}` : path;

export async function hubMetadata(index: HubIndex, query: HubQuery) {
  const {title,description,href}=categories[index];
  const { page, items } = await hubEntries(index, query);
  return pageMetadata(page > 1 ? `${title} · Sayfa ${page}` : title,
    page > 1 ? `${description} Arşivin ${page}. sayfası.` : description,
    hubHref(href, page), { index: items.length > 0 || page === 1, image: index === 2 ? sharingPhoto("sinop-merkez") : undefined });
}

export function InsightPhoto({photo,eager=false}:{photo:NonNullable<Photo>;eager?:boolean}) {
  if(typeof photo==="object"){
    return <figure className="insight-photo">
      <Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} unoptimized loading={eager?"eager":"lazy"} referrerPolicy="no-referrer"/>
      <figcaption><a href={photo.source}>{photo.credit}</a> · <a href={photo.license}>Kullanım lisansı</a></figcaption>
    </figure>;
  }
  const item=photo==="sinop-merkez"?merkezPhoto:inceburunPhoto;
  return <figure className="insight-photo"><EditorialPhoto photo={item} sizes="(min-width: 64rem) 920px, 100vw" eager={eager}/>
    <figcaption><PhotoCredit photo={item}/></figcaption>
  </figure>;
}

export function InsightCards({items, editorial = false}:{items:readonly Insight[]; editorial?: boolean}) {
  if(!items.length)return null;
  return <div className={editorial ? "insight-cards insight-editorial-list" : "insight-cards"}>{items.map(item=><article key={insightHref(item)}>
    <p className="insight-eyebrow">{kindNames[item.kind]} · <time dateTime={item.published_at}>{date.format(new Date(item.published_at))}</time></p>
    <Heading as="h3" size="title"><Link href={insightHref(item)}>{item.title} <span aria-hidden="true">↗</span></Link></Heading>
    <Text>{item.editorial.summary}</Text>
    <p>{item.editorial.author}</p>
  </article>)}</div>;
}

export async function InsightHub({index,query}:{index:HubIndex;query:HubQuery}) {
  const category=categories[index];
  const { items, page, next } = await hubEntries(index, query);
  const regions = index === 2;
  const HubHero = index === 0 ? "header" : PageHero;
  return <main id="main-content" tabIndex={-1} className={regions ? "insight-page district-page" : index === 0 ? "insight-page insight-archive knowledge-page" : "insight-page insight-archive"}>
    <HubHero className="insight-hero">
      {regions && <div className="district-hero-image"><EditorialPhoto photo={merkezPhoto} sizes="(min-width: 48rem) 72vw, 100vw" eager /></div>}
      <Container>
        {index !== 0 && <Breadcrumbs ancestors={[{href:"/",label:"Ana Sayfa"}]} current={category.title} path={hubHref(category.href, page)}/>}
        {index === 0 ? <>
          <div className="knowledge-hero-photo">
            <EditorialPhoto photo={inceburunPhoto} sizes="(min-width: 48rem) 50vw, 100vw" eager />
          </div>
          <div className="knowledge-hero-grid">
            <Heading as="h1" size="display">Sinop Gayrimenkul <span>Bilgi Merkezi</span></Heading>
            <Text>{category.description}</Text>
          </div>
          <p className="knowledge-hero-credit"><PhotoCredit photo={inceburunPhoto} /></p>
        </> : <div className="insight-hero-grid">
          <div><Heading as="h1" size="display">{category.title}</Heading><Text>{category.description}</Text></div>
        </div>}
        {regions && <>
          <nav className="district-hero-nav" aria-label="Bölge içeriği">
            <Link href="/bolgeler#ilceler"><PropertyIcon name="pin" /> İlçe profilleri</Link>
            <Link href="/bolgeler#ilceler"><PropertyIcon name="home" /> Yaşam ve ulaşım</Link>
            <Link href="/gayrimenkul"><PropertyIcon name="layers" /> Gayrimenkul portföyü</Link>
          </nav>
          <p className="district-hero-credit"><PhotoCredit photo={merkezPhoto} /></p>
        </>}
      </Container>
    </HubHero>
    <Container className="insight-content">
      {!regions && <TabNav label="Bilgi merkezi bölümleri" current={category.href} items={Object.values(categories).map(({href,title}) => ({href,label:title}))} />}
      {index === 2 && page === 1 && <DistrictOverview />}
      {index === 0 && page === 1 && <KnowledgeCenter />}
      {page === 1 && <NeighborhoodLinks />}
      {items.length > 0 && <section className="insight-stack"><Heading>{index===0?"Gayrimenkul rehberleri":"Yayımlanan ilçe rehberleri"}</Heading>
        <InsightCards items={items} editorial={index === 0} />
        {(page > 1 || next) && <nav className="home-actions" aria-label="Arşiv sayfaları">
          {page > 1 && <ButtonLink href={hubHref(category.href, page - 1)} variant="outline">Önceki sayfa</ButtonLink>}
          {next && <ButtonLink href={hubHref(category.href, page + 1)} variant="outline">Sonraki sayfa</ButtonLink>}
        </nav>}
      </section>}
    </Container>
  </main>;
}

function MarketData({item}:{item:Insight}) {
  const data=item.editorial.market;
  if(!data)return null;
  const series=data.series??[];
  const maximum=Math.max(1,...series.map(point=>point.value));
  const priceBasis=basisLabels[data.basis];
  return <section className="insight-stack" id="piyasa-verisi">
    <Heading>Rapor verileri</Heading>
    <dl className="insight-stats">
      <div><dt>Dönem</dt><dd>{data.period}</dd></div>
      <div><dt>Veri türü</dt><dd>{priceBasis}</dd></div>
      <div><dt>Örneklem</dt><dd>{data.sampleSize?number.format(data.sampleSize):"Kaynakta belirtilmedi"}</dd></div>
      {data.median&&<div><dt>Medyan {priceBasis.toLocaleLowerCase("tr-TR")}</dt><dd>{number.format(data.median)} TL</dd></div>}
      {data.average&&<div><dt>Ortalama {priceBasis.toLocaleLowerCase("tr-TR")}</dt><dd>{number.format(data.average)} TL</dd></div>}
      {data.pricePerM2&&<div><dt>m² başına {priceBasis.toLocaleLowerCase("tr-TR")}</dt><dd>{number.format(data.pricePerM2)} TL/m²</dd></div>}
    </dl>
    <Text>{data.basis==="asking"?"İlan fiyatları satıcıların talep ettiği bedellerdir.":data.basis==="transactions"?"Tablo kaynakta kaydedilen gerçekleşmiş satış bedellerini kullanır.":"Endeks fiyat düzeyini bir referans döneme göre karşılaştırır."}</Text>
    <Heading as="h3" size="title">Yöntem</Heading><Text>{data.methodology}</Text>
    {!!data.breakdown?.length&&<div className="insight-table" tabIndex={0} role="region" aria-label="Taşınmaz türü tablosu">
      <table><caption>Taşınmaz türüne göre dağılım</caption><thead><tr><th scope="col">Tür</th><th scope="col">Kayıt</th>{data.basis!=="index"&&<th scope="col">Medyan ({priceBasis}, TL)</th>}</tr></thead>
        <tbody>{data.breakdown.map((row,index)=><tr key={index}><th scope="row">{row.type}</th><td>{number.format(row.count)}</td>{data.basis!=="index"&&<td>{row.median?number.format(row.median):"—"}</td>}</tr>)}</tbody></table>
    </div>}
    {!!series.length&&<figure className="insight-trend"><figcaption><Heading as="h3" size="title">Dönemlere göre değişim · {data.unit}</Heading></figcaption>
      <ul>{series.map(point=><li key={point.period}><span>{point.period}</span><meter value={point.value} min={0} max={maximum} aria-label={`${point.period} ${data.unit}`}/><strong>{number.format(point.value)}</strong></li>)}</ul>
    </figure>}
    <Heading as="h3" size="title">Sınırlamalar</Heading><Text>{data.limitations}</Text>
  </section>;
}

async function LocalProperties({item}:{item:Insight}) {
  const label=item.district==="merkez"?"Merkez":item.district?districtNames[item.district]:undefined;
  const neighborhood=item.district&&item.neighborhood?(item.neighborhood_name??neighborhoodNames[item.district]?.[item.neighborhood])?.replace(/ Mahallesi$/,""):undefined;
  const query=parseCriteria({ilce:label,mahalle:neighborhood});
  if(!label||!query.success||(item.neighborhood&&!neighborhood))return null;
  const result=await propertyRepository.search(query.data);
  const available=result.items.filter(entry=>entry.origin==="verified"&&["published","reserved"].includes(entry.status)).slice(0,3);
  const filters=new URLSearchParams({ilce:label,...(neighborhood?{mahalle:neighborhood}:{})});
  return <section className="insight-stack" id="yerel-portfoy"><Heading>Bölgedeki güncel portföy</Heading>
    {available.length?<div className="property-result-grid">{available.map(property=><ListingCard key={property.slug} property={property}/>)}</div>:<Text>Bu rehberde gösterilecek yayımlanmış ilan bulunmuyor.</Text>}
    <ButtonLink href={available.length ? `/gayrimenkul?${filters}` : "/gayrimenkul"}
      rel={available.length ? "nofollow" : undefined} variant="text">
      {available.length ? "Bölgeye göre portföyü aç" : "Tüm portföye göz at"} <span aria-hidden="true">↗</span>
    </ButtonLink>
  </section>;
}

export async function InsightDetail({item, districtGuide}:{item:Insight; districtGuide?: DistrictSlug}) {
  const isRegional=item.kind==="regional_guide";
  const e=item.editorial;
  const parent=isRegional ? categories[2] : categories[0];
  const [related,nearby]=await Promise.all([
    insights({kind:isRegional?"article":item.kind,limit:5}),
    isRegional?insights({kind:"regional_guide",districtOnly:true,limit:6}):[],
  ]);
  const neighborhoods: Insight[] = [];
  if (isRegional && !item.neighborhood && item.district) {
    for (let offset = 0; ; offset += 40) {
      const rows = await insights({ kind: "regional_guide", district: item.district, limit: 40, offset });
      neighborhoods.push(...rows.filter(row => row.neighborhood));
      if (rows.length < 40) break;
    }
  }
  const sections=[...e.sections.map(({key,heading})=>({key:`bolum-${key}`,heading})),
    ...(item.kind==="market_report"?[{key:"piyasa-verisi",heading:"Rapor verileri"}]:[]),
    ...(e.commentary?[{key:"uzman-yorumu",heading:"Uzman yorumu"}]:[]),
    ...(e.faq?.length?[{key:"sss",heading:"Sık sorulan sorular"}]:[]),
    ...(isRegional && !districtGuide?[{key:"yerel-portfoy",heading:"Bölgedeki güncel portföy"}]:[]),
    {key:"kaynaklar",heading:"Kaynaklar"}];

  const authorProfile = await linkedAuthor(item.kind,item.slug);
  const authorPath = authorProfile ? personPath(authorProfile.slug) : undefined;
  const authorUrl = authorPath ? entityUrl(authorPath) : undefined;
  const path = insightHref(item);
  const url = entityUrl(path);
  const image = sharingPhoto(e.photo);
  const content = <>
    {url && <JsonLd data={{ "@type": item.kind === "article" ? "BlogPosting" : "Article", "@id": url + "#article",
      headline: item.title, description: e.summary, datePublished: item.published_at, dateModified: item.updated_at,
      inLanguage: "tr", mainEntityOfPage: { "@id": url + "#webpage" }, publisher: { "@id": entityIds().organization },
      author: { "@type": "Person", name: e.author, description: e.expertise, "@id": authorUrl ? authorUrl + "#person" : undefined, url: authorUrl },
      image: image ? entityUrl(image.url) : undefined }} />}
    {!districtGuide && <PageHero className="insight-hero"><Container>
      <Breadcrumbs ancestors={[{href:"/",label:"Ana Sayfa"},{href:parent.href,label:parent.title},
        ...(item.neighborhood&&item.district?[{href:`/bolgeler/${item.district}`,label:districtNames[item.district]}]:[])
       ]} current={item.title} path={path}/>
      <div className="insight-hero-grid">
        <div><p className="insight-eyebrow">{kindNames[item.kind]}</p><Heading as="h1" size="display">{item.title}</Heading><Text>{e.summary}</Text></div>
        {e.photo&&<InsightPhoto photo={e.photo} eager/>}
      </div>
    </Container></PageHero>}
    <Container className="insight-content">
      {districtGuide && <section className="insight-stack"><Heading>{item.title}</Heading><Text>{e.summary}</Text>{e.photo && <InsightPhoto photo={e.photo} />}</section>}
      <div className="insight-byline">
        <div><strong>{authorPath ? <a className="underline" href={authorPath}>{e.author}</a> : e.author}</strong><p>{e.expertise}</p></div>
        <dl><div><dt>Yayımlanma</dt><dd><time dateTime={item.published_at}>{date.format(new Date(item.published_at))}</time></dd></div>
          <div><dt>Güncelleme</dt><dd><time dateTime={item.updated_at}>{date.format(new Date(item.updated_at))}</time></dd></div>
          <div><dt>Editoryal inceleme</dt><dd><time dateTime={item.reviewed_at}>{date.format(new Date(item.reviewed_at))}</time> · Onaylandı</dd></div></dl>
      </div>
      <div className="insight-reading-grid">
        <nav className="insight-toc" aria-label="İçindekiler"><strong>İçindekiler</strong><ol>{sections.map(part=><li key={part.key}><a href={`#${part.key}`}>{part.heading}</a></li>)}</ol></nav>
        <article className="insight-stack">
          {e.sections.map(part=><section className="insight-stack" id={`bolum-${part.key}`} key={part.key}>
            <Heading size="title">{part.heading}</Heading>
            {part.body.split(/\n\s*\n/).map((paragraph,index)=><Text key={index}>{paragraph}</Text>)}
          </section>)}
          {item.kind==="market_report"&&<MarketData item={item}/>}
          {e.commentary&&<section className="insight-stack" id="uzman-yorumu"><Heading size="title">Uzman yorumu</Heading><p>{e.author} · {e.expertise}</p><Text>{e.commentary}</Text></section>}
          {!!e.faq?.length&&<section className="insight-stack" id="sss"><Heading size="title">Sık sorulan sorular</Heading>
            {e.faq.map(row=><details key={row.question}><summary>{row.question}</summary><Text>{row.answer}</Text></details>)}
          </section>}
          {isRegional && !districtGuide && <LocalProperties item={item} />}
          <section className="insight-stack" id="kaynaklar"><Heading size="title">Kaynaklar</Heading>
            <ul>{e.sources.map((source,index)=><li key={index}><a href={source.href}>{source.label}</a></li>)}</ul>
          </section>
        </article>
      </div>
      {!!neighborhoods.length&&<section className="insight-stack"><Heading>Mahalle rehberleri</Heading><InsightCards items={neighborhoods}/></section>}
      {nearby.some(row=>insightHref(row)!==insightHref(item))&&<section className="insight-stack"><Heading>İlgili bölgeler</Heading><InsightCards items={nearby.filter(row=>insightHref(row)!==insightHref(item)).slice(0,3)}/></section>}
      {related.some(row=>insightHref(row)!==insightHref(item))&&<section className="insight-stack"><Heading>İlgili yazılar</Heading><InsightCards items={related.filter(row=>insightHref(row)!==insightHref(item)).slice(0,3)}/></section>}
      <section className="insight-cta"><Heading size="title">Görüşmek istediğiniz konuyu paylaşın</Heading><ButtonLink href="/iletisim#iletisim-formu">Danışmanlık talebi</ButtonLink></section>
    </Container>
  </>;
  return districtGuide
    ? <DistrictGuide district={districtGuide}>{content}</DistrictGuide>
    : <main id="main-content" tabIndex={-1} className="insight-page">{content}</main>;
}

export async function guideBySlug(slug:string,kind:"article"|"market_report") {
  if(!/^[a-z0-9-]{1,100}$/.test(slug))notFound();
  const [row]=await insights({kind,slug,limit:1});
  if(!row)notFound();
  return row;
}

export async function regionBySlug(district:string,neighborhood?:string) {
  if(!Object.hasOwn(districtNames,district)||(neighborhood&&!/^[a-z0-9-]{1,100}$/.test(neighborhood)))notFound();
  const [row]=await insights({kind:"regional_guide",district,neighborhood,districtOnly:!neighborhood,limit:1});
  if(!row)notFound();
  return row;
}
