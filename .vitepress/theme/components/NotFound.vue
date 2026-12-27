<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { onMounted } from 'vue'

const { site, theme } = useData()

/**
 * Old URLs with a different case (`/ont-ZTE-F601`) or with the `.html` extension: goes to the page with the
 * same path in lower case, if it exists. The dev server also needs it for the `redirect_from` URLs.
 */
onMounted(async () => {
  const { pathname, search, hash } = window.location
  if (!pathname.startsWith(site.value.base)) return
  const current = '/' + pathname.slice(site.value.base.length)
  const path = current.toLowerCase().replace(/(\.html|\/)?$/, '/')
  const redirect = (theme.value.redirects as Record<string, string>)[path]
  const target = redirect ?? path
  if (target === current) return
  if (!redirect) {
    const response = await fetch(withBase(target), { method: 'HEAD' }).catch(() => undefined)
    if (!response?.ok) return
  }
  window.location.replace(withBase(target) + search + hash)
})
</script>

<template>
  <div class="not-found">
    <p class="code">404</p>
    <h1>Page not found</h1>
    <p>
      This is not the ONT you are looking for. Try using the navigation bar or search to find what
      you're looking for or go to the <a :href="withBase('/')">website's home page</a>.
    </p>
    <div class="ont-404">
      <svg viewBox="0 0 116.52087 36.783329" version="1.1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path id="path31930" d="m 0,11.403492 v 6.35 c 0,0.584491 0.473832,1.058334 1.058334,1.058334 0.102211,0 0.19827,0 0.290938,0 h 2.8840618 v 1.058333 c 0,0.264583 0.529166,0.529167 1.058333,0.529167 l 12.4286992,0.517789 c 0.49499,0.684954 1.162822,1.069287 1.858801,1.069711 H 32.808333 V 20.928492 H 34.925 v -1.058333 c 1.169003,0 2.116666,-0.71075 2.116666,-1.5875 0,-0.87675 -0.947663,-1.5875 -2.116666,-1.5875 V 15.636826 H 32.808333 V 14.578492 H 19.579167 c -0.67963,0.01667 -1.328582,0.399071 -1.812293,1.067647 L 5.2916668,16.165992 c -0.529167,0 -1.058333,0.264584 -1.058333,0.529167 v 1.058333 H 1.490348 c -0.131088,-0.0042 -0.276807,0 -0.432014,0 v -6.35 z m 19.579167,4.233334 h 1.5875 v 2.645833 2.645833 h -1.5875 c -0.876753,0 -1.5875,-1.184592 -1.5875,-2.645833 0,-1.461241 0.710747,-2.645833 1.5875,-2.645833 z m 2.645833,0 h 1.058333 v 5.291666 H 22.225 Z m 2.116667,0 H 25.4 v 5.291666 h -1.058333 z m 2.116666,0 H 31.75 v 5.291666 H 26.458333 Z M 15.875,16.695159 h 1.058333 v 3.175 h -3.175 V 17.753492 H 12.7 v 1.852084 H 9.5249998 v -1.5875 h -1.058333 v 1.322916 h -3.175 v -2.116666 h 1.058333 v 1.058333 h 1.058333 v -1.058333 h 3.1750002 v 1.322916 h 1.058334 v -1.5875 h 3.175 v 1.852084 H 15.875 Z m 16.933333,0 h 1.058334 v 3.175 h -1.058334 z m 2.091862,1.058333 c 0.587095,0 1.083138,0.236908 1.083138,0.529167 0,0.292259 -0.496043,0.529167 -1.083138,0.529167 z"></path>
          <path d="M 44.906979,27.034723 H 116.52088 V 9.7486096 H 44.906979 Z m 11.641664,-1.058334 h -10.58333 v -1.940278 h 8.11389 V 12.410555 h -8.11389 v -1.603611 h 10.58333 z m 43.744457,0 H 57.606983 V 10.806944 H 100.2931 Z m 15.16945,0 h -14.11112 v -1.940278 h 12.02973 l -0.0353,-11.1125 h -11.99445 v -2.116667 h 14.11112 z M 53.020873,13.276388 v 9.877779 h -7.05556 v -9.877779 h 3.81 z M 109.46532,14.6875 v 0.705555 h -1.76389 v 0.705556 h 1.76389 v 0.705555 h -1.76389 v 0.705556 h 1.76389 v 0.705556 h -1.76389 v 0.705555 h 1.76389 v 0.705556 h -1.76389 v 0.705555 h 1.76389 V 21.0375 h -1.76389 v 0.705556 h 1.76389 v 1.411111 h -8.11389 l 0.0706,-4.198056 -0.0706,-4.974167 h 8.11389 z m 2.82223,8.466667 h -1.76389 v -9.172223 l 1.75727,-0.01654" id="path2"></path>
          <rect id="rect13056" height="8.8194437" x="33.669872" y="20.397436" width="1.058" transform="rotate(-30.427871)"></rect>
          <rect id="rect13056-0" height="8.8194437" x="19.819189" y="29.127432" width="1.058" transform="rotate(-47.800842)"></rect>
          <rect id="rect13056-3" height="8.8194437" x="52.298908" y="-11.319631" width="1.058" transform="matrix(0.86226741,0.50645327,0.50645327,-0.86226741,0,0)"></rect>
          <rect id="rect13056-0-9" height="8.8194437" x="47.068806" y="4.4197102" width="1.058" transform="matrix(0.6717097,0.74081447,0.74081447,-0.6717097,0,0)"></rect>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  max-width: 768px;
  margin: 0 auto;
  padding: 64px 24px 96px;
  text-align: center;
}

.code {
  font-size: 64px;
  font-weight: 600;
  line-height: 64px;
}

h1 {
  margin: 24px 0 16px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
}

p {
  color: var(--vp-c-text-2);
}

a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}

.ont-404 {
  margin-top: 48px;
}

.ont-404 svg {
  width: 100%;
  fill: var(--vp-c-text-1);
}
</style>
