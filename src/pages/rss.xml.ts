import rss from '@astrojs/rss';
import {posts} from '../lib/blog';
import type {APIRoute} from 'astro';
export const GET:APIRoute=async ({site})=>{
if (!site) return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>下班后记</title><link>https://example.invalid/</link><description>配置 SITE_URL 后启用文章订阅。</description></channel></rss>',{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
return rss({title:'下班后记',description:'AI、运维和生活',site,items:(await posts()).map(p=>({title:p.data.title,description:p.data.description,pubDate:p.data.date,link:'/blog/'+p.id+'/'})),customData:'<language>zh-CN</language>'});
};
