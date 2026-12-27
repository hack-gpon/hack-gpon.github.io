<script setup lang="ts">
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import AsideSpecs from './components/AsideSpecs.vue'
import ChildPages from './components/ChildPages.vue'
import NotFound from './components/NotFound.vue'
import PageHeader from './components/PageHeader.vue'
import SiteFooter from './components/SiteFooter.vue'

const { frontmatter } = useData()
</script>

<template>
  <DefaultTheme.Layout>
    <template #doc-before>
      <!-- the home page has its own title -->
      <PageHeader v-if="frontmatter.header !== false" />
    </template>
    <template #aside-outline-before>
      <AsideSpecs />
    </template>
    <template #doc-after>
      <ChildPages />
      <SiteFooter />
    </template>
    <template #not-found>
      <NotFound />
    </template>
  </DefaultTheme.Layout>
</template>
