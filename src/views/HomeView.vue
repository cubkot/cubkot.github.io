<template>
  <main>
    <FirstCard />
    <Carousel
      title="Каталог"
      title-link="/catalog"
      :items="filteredCatalog"
      max-width="900px"
      base-path="/catalog"
    />
    <Carousel
      title="Новинки"
      :items="newReleases"
      max-width="1300px"
      base-path="/manga"
    />
    <Carousel
      title="Популярное"
      :items="popularManga"
      max-width="1800px"
      base-path="/manga"
    />
    <Carousel
      title="Новые главы"
      title-link="/new-chapters"
      :items="mostChaptersManga"
      max-width="2300px"
      base-path="/manga"
    />
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";
import FirstCard from "../components/FirstCard.vue";
import Carousel from "../components/Carousel.vue";
import { mangaList, createCategoryCover } from "../data/manga";
import { useSearchStore } from "../stores/searchStore";

const searchStore = useSearchStore();

const catalogItems = computed(() => {
  const uniqueTypes = Array.from(new Set(mangaList.map((m) => m.type)));
  const uniqueTags = Array.from(new Set(mangaList.flatMap((m) => m.tags)));

  const typeCards = uniqueTypes.map((type, idx) => ({
    id: `type-${type}`,
    title: type,
    cover: createCategoryCover(type, "type", idx),
    filterKey: "type",
  }));

  const tagCards = uniqueTags.map((tag, idx) => ({
    id: `tag-${tag}`,
    title: tag,
    cover: createCategoryCover(tag, "tag", idx + 2),
    filterKey: "tag",
  }));

  return [...typeCards, ...tagCards];
});

const filterByQuery = <T extends { title: string }>(list: T[]) => {
  const q = searchStore.query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((item) => item.title.toLowerCase().includes(q));
};

const filteredCatalog = computed(() => filterByQuery(catalogItems.value));

const newReleases = computed(() => {
  const sorted = [...mangaList].sort((a, b) => b.year - a.year);
  return filterByQuery(sorted);
});

const popularManga = computed(() => {
  const sorted = [...mangaList].sort(
    (a, b) => b.publishedCount - a.publishedCount,
  );
  return filterByQuery(sorted);
});

const mostChaptersManga = computed(() => {
  const sorted = [...mangaList].sort(
    (a, b) => b.chapters.length - a.chapters.length,
  );
  return filterByQuery(sorted);
});
</script>
