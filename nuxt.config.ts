import './preset/edgeone';
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // runtimeConfig: {
  //   data: {
  //     // kv 绑定名称
  //     binding: 'my_kv'
  //   }
  // },
  modules: ['@nuxtjs/robots', '@nuxtjs/sitemap'],

  site: {
    // 站点地址 必须填写
    url: 'https://test.kxyr.top'
  },
  robots: {
    blockNonSeoBots: true,
    blockAiBots: true
  },

  nitro: {
    baseURL: '/',
    preset: './preset',
    prerender: {
      crawlLinks: true,
      // 预渲染 sitemap.xml 和 robots.txt
      routes: ['/sitemap.xml', '/robots.txt']
    }
    // // edgeone 配置
    // edgeone: {
    //   // 手动添加路由
    //   routes: [
    //     // 解析为 /api/[[default]].ts
    //     '/api/**:default',
    //     // 解析为 /api/test/[id].ts
    //     '/api/test/:id',
    //     // 解析为 /api/test.ts
    //     '/api/test'
    //   ]
    // }
    // kv 通过 server/plugins/storage.ts 配置
    // storage: {},
  }
});
