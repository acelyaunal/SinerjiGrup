import { strict as assert } from "node:assert";
import { test } from "node:test";
import { drafts } from "../src/features/insights/drafts.ts";
import { detail,districtNames,insightHref,isComplete,publicInsight } from "../src/features/insights/model.ts";

const draft=drafts.find(item=>item.slug==="sinopta-ev-alirken")!;
const review={...draft.editorial,author:"Test Author",expertise:"Test-only expertise"};
const dates={published_at:"2026-12-01T10:00:00Z",reviewed_at:"2026-12-01T10:00:00Z",updated_at:"2026-12-01T10:00:00Z"};

test("local drafts contain no fabricated author and do not satisfy the public contract",()=>{
  assert.equal(new Set(drafts.map(item=>item.slug)).size,drafts.length);
  for(const slug of ["sinopta-satis-sureci","konut-kredisi","tarla-ve-imarli-arsa","gayrimenkul-yatirim-riski","isletmelerde-finansal-yonetim","kooperatif-yonetimi"]) {
    assert.ok(drafts.some(item=>item.kind==="article"&&item.slug===slug),slug);
  }
  assert.equal(Object.keys(districtNames).length,9);
  for(const item of drafts)assert.equal(publicInsight.safeParse({...item,...dates,district:null,neighborhood:null}).success,false);
  assert.equal(publicInsight.safeParse({...draft,...dates,editorial:review,district:null,neighborhood:null}).success,true);
});

test("regional routing and report measurement checks preserve editorial meaning",()=>{
  assert.equal(insightHref({kind:"regional_guide",slug:"unused",district:"merkez",neighborhood:"ada"}),"/bolgeler/merkez/ada");
  const article=detail.parse(review);
  assert.equal(isComplete("regional_guide",article),false);
  const methodology="A bounded synthetic method used only for this regression test.";
  const limitations="The observations in this case are not real market information.";
  const market={period:"Aralık test dönemi",basis:"asking",methodology,limitations,median:100};
  assert.equal(detail.safeParse({...review,market}).success,false);
  assert.equal(detail.safeParse({...review,market:{...market,sampleSize:10}}).success,true);
  assert.equal(detail.safeParse({...review,market:{...market,basis:"index",unit:"Endeks",series:[{period:"Test",value:100}]}}).success,false);
});
