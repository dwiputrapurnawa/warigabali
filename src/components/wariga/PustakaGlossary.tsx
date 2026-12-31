"use client";

import { useState } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/Tabs";
import glossary from "@/lib/data/pustaka-glossary.json";

const categories = [
  { value: "all", id: "Semua", en: "All" },
  { value: "wewaran", id: "Wewaran", en: "Wewaran" },
  { value: "wuku", id: "Wuku", en: "Wuku" },
  { value: "sasih", id: "Sasih", en: "Sasih" },
  { value: "dewasa", id: "Dewasa", en: "Dewasa" },
];

export function PustakaGlossary() {
  const lang = useLanguage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const query = search.trim().toLocaleLowerCase(lang);
  const entries = glossary.filter((entry) => (category === "all" || entry.category === category)
    && [entry.term, entry.description[lang]].some((value) => value.toLocaleLowerCase(lang).includes(query)));

  return (
    <div className="wariga-view">
      <Input type="search" label={lang === "id" ? "Cari istilah Wariga" : "Search Wariga terms"}
        placeholder={lang === "id" ? "Cari istilah Wariga…" : "Search Wariga terms…"}
        value={search} onChange={(event) => setSearch(event.target.value)} />
      <Tabs value={category} onValueChange={setCategory}>
        <TabList className="pustaka-tabs" aria-label={lang === "id" ? "Kategori pustaka" : "Glossary categories"}>
          {categories.map((item) => <Tab key={item.value} value={item.value}>{item[lang]}</Tab>)}
        </TabList>
        {categories.map((item) => <TabPanel key={item.value} value={item.value} className="pustaka-results">
          {entries.length ? entries.map((entry) => <Card key={entry.id} className="pustaka-entry">
            <h2>{entry.term}</h2><p className="wariga-muted">{entry.description[lang]}</p>
          </Card>) : <p role="status">{lang === "id" ? "Tidak ada istilah yang cocok." : "No matching terms."}</p>}
        </TabPanel>)}
      </Tabs>
    </div>
  );
}
