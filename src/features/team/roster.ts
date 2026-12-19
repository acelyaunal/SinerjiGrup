import { company } from "@/config/company";
import { founderSlug } from "./model";

// Public names and roles supplied for the current directory.
export const companyRoster = [
  { slug: founderSlug, name: company.history.founder, title: "Kurucu ve şirket müdürü" },
  { slug: "mustafa-oz", name: "Mustafa Öz", title: "Gayrimenkul danışmanı" },
  { slug: "kemal-u", name: "Kemal Ü.", title: "Gayrimenkul danışmanı" },
  { slug: "filiz-ozdemir", name: "Filiz Özdemir", title: "Gayrimenkul danışmanı" },
  { slug: "turan-yilmaz", name: "Turan Yılmaz", title: "Gayrimenkul danışmanı" },
] as const;
