<template>
  <Header />
  <RouterView />
  <Footer v-if="route.name === 'home'" />
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import Header from "./components/Header.vue";
import Footer from "./components/Footer.vue";
import "@vscode/codicons/dist/codicon.css";
import "./assets/main.css";

const route = useRoute();
</script>
