import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/catalog",
      name: "catalog",
      component: () => import("../views/CatalogView.vue"),
    },
    {
      path: "/new-chapters",
      name: "new-chapters",
      component: () => import("../views/NewChaptersView.vue"),
    },
    {
      path: "/manga/:id",
      name: "manga-detail",
      component: () => import("../views/MangaView.vue"),
    },
    {
      path: "/manga/:id/chapter/:chapterId",
      name: "manga-reader",
      component: () => import("../views/ReaderView.vue"),
    },
    {
      path: "/about-us",
      name: "about",
      component: () => import("../views/AboutView.vue"),
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("../views/NotFoundView.vue"),
    },
  ],
});

export default router;
